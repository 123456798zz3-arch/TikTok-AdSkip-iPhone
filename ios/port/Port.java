import com.sun.source.util.JavacTask;
import com.sun.tools.javac.code.*;
import com.sun.tools.javac.code.Symbol.*;
import com.sun.tools.javac.tree.*;
import com.sun.tools.javac.tree.JCTree.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.stream.*;
import javax.tools.*;

/**
 * Переводит код поиска из Android-мода в JavaScript для Safari: Port ИТОГ.js КЛАССЫ_ДЛЯ_ПРОВЕРКИ_ТИПОВ исходники…
 * Один и тот же поиск работает на обоих телефонах, поэтому руками его для айфона не переписываем: исправили в Java, собрали снова.
 * Типы берём у самого javac. Целые остаются целыми, float округляется так же, порядок обхода HashMap тот же, поэтому и ответы совпадают.
 * Методы, которые ждут кадра или чтения, становятся async, вместе со всеми, кто их зовёт. Непонятное место останавливает сборку.
 */
public class Port {
    static final String PACKAGE = "app.adskip";
    /** Что переводить. Остальное в Safari написано отдельно. */
    static final List<String> EMIT = List.of("Words", "Speech", "Montage", "Traits", "Weights", "Verdict", "Bounds", "Scan", "TextReader", "Player", "Clip", "Report");
    /** Ожидание начинается здесь. */
    static final Set<String> WAITS = Set.of("app.adskip.Scan.Source.reach", "app.adskip.Scan.Source.read", "ai.onnxruntime.OrtSession.run");
    /** Собирает файл средствами Java. В Safari это делает pack.js. */
    static final Set<String> SKIP = Set.of("app.adskip.Report.pack");
    /** Здесь long служит набором из 64 бит. В остальных местах это просто большое число. */
    static final Set<String> WIDE = Set.of("app.adskip.Montage.Style");
    static final Set<String> RESERVED = Set.of("in", "let", "function", "var", "delete", "with", "export", "arguments", "eval", "yield", "await", "typeof", "of", "async", "static", "void", "debugger", "undefined", "NaN", "Infinity");
    static final Set<String> CALLS = Set.of("java.util.function", "java.lang.Runnable", "java.util.Comparator");

    static boolean check;
    static Types types;
    static final StringBuilder out = new StringBuilder(1 << 20);
    static final Map<ClassSymbol, JCClassDecl> decls = new LinkedHashMap<>();
    /** Родство классов: у методов с одним именем в одной семье должны быть разные имена. */
    static final Map<ClassSymbol, ClassSymbol> family = new HashMap<>();
    static final Map<ClassSymbol, Map<String, Set<String>>> names = new HashMap<>();
    static final Set<String> waits = new HashSet<>();
    static final Set<ClassSymbol> functions = new HashSet<>();
    static final Map<ClassSymbol, List<String[]>> statics = new LinkedHashMap<>();

    static RuntimeException bad(JCTree t, String why) {
        return new IllegalStateException(why + ": " + t.getClass().getSimpleName() + " «" + t.toString().replace('\n', ' ') + "» в " + where);
    }

    static String where = "";

    public static void main(String[] a) throws Exception {
        check = System.getProperty("check") != null;
        JavaCompiler tool = ToolProvider.getSystemJavaCompiler();
        StandardJavaFileManager files = tool.getStandardFileManager(null, Locale.ROOT, StandardCharsets.UTF_8);
        StringWriter said = new StringWriter();
        JavacTask task = (JavacTask) tool.getTask(said, files, null, List.of("-proc:none", "-nowarn", "--release", "11", "-cp", a[1]), null,
            files.getJavaFileObjects(Arrays.copyOfRange(a, 2, a.length)));
        List<JCCompilationUnit> units = new ArrayList<>();
        for (var u : task.parse()) units.add((JCCompilationUnit) u);
        task.analyze();
        if (said.toString().contains("error:")) throw new IllegalStateException(said.toString());
        held = ((com.sun.tools.javac.api.BasicJavacTask) task).getContext();
        types = Types.instance(held);
        Map<String, JCClassDecl> tops = new HashMap<>();
        for (JCCompilationUnit u : units) for (JCTree d : u.defs) if (d instanceof JCClassDecl c) tops.put(c.name.toString(), c);
        for (String name : EMIT) collect(Objects.requireNonNull(tops.get(name), name));
        // Описания, по которым узнаём родство, есть и у тех классов, которые не переводим.
        List<JCClassDecl> all = new ArrayList<>();
        for (JCClassDecl c : tops.values()) deep(c, all);
        for (JCClassDecl c : all) family.put(c.sym, c.sym);
        for (JCClassDecl c : all) for (Type t : types.directSupertypes(c.sym.type)) if (family.containsKey((ClassSymbol) t.tsym)) join(c.sym, (ClassSymbol) t.tsym);
        for (JCClassDecl c : all) for (JCTree d : c.defs) if (d instanceof JCMethodDecl m && !m.sym.isConstructor())
            names.computeIfAbsent(root(c.sym), k -> new HashMap<>()).computeIfAbsent(m.name.toString(), k -> new TreeSet<>()).add(signature(m.sym));
        // Описание с одним методом, которого не держится ни один класс, это просто функция.
        for (JCClassDecl c : all) if (c.sym.isInterface() && c.defs.stream().filter(d -> d instanceof JCMethodDecl m && m.body == null).count() == 1
            && all.stream().noneMatch(o -> o != c && o.sym.isSubClass(c.sym, types))) functions.add(c.sym);
        waiting();
        out.append("// Собрано из кода мода программой ios/port/Port.java. Руками не менять: правки пропадут при следующей сборке.\n");
        for (JCClassDecl c : decls.values()) type(c);
        initial();
        if (!unclear.isEmpty()) {
            unclear.forEach(System.out::println);
            System.exit(1);
        }
        out.append("export {").append(decls.keySet().stream().filter(c -> !functions.contains(c)).map(Port::js).collect(Collectors.joining(", "))).append("};\n");
        Files.writeString(Path.of(a[0]), "import {" + String.join(", ", new TreeSet<>(used())) + "} from './jre.js';\n" + out);
        System.out.println("классов " + decls.size() + ", ждущих методов " + waits.size() + ", " + out.length() / 1024 + " КБ");
    }

    /** Какие имена из jre.js понадобились. */
    static Set<String> used() {
        Set<String> list = new HashSet<>();
        var m = java.util.regex.Pattern.compile("(?<![\\w$.])\\$[A-Za-z]\\w*").matcher(out);
        while (m.find()) if (!m.group().matches("\\$(o|e|s|i|a|r|t)\\d*")) list.add(m.group());
        return list;
    }

    static void collect(JCClassDecl c) {
        for (JCTree d : c.defs) if (d instanceof JCClassDecl in) collect(in);
        decls.put(c.sym, c);
    }

    static void deep(JCClassDecl c, List<JCClassDecl> to) {
        to.add(c);
        for (JCTree d : c.defs) if (d instanceof JCClassDecl in) deep(in, to);
    }

    static ClassSymbol root(ClassSymbol c) {
        while (family.get(c) != c) c = family.get(c);
        return c;
    }

    static void join(ClassSymbol a, ClassSymbol b) {
        family.put(root(a), root(b));
    }

    static boolean ours(Symbol s) {
        return s != null && s.packge().toString().equals(PACKAGE);
    }

    static String js(ClassSymbol c) {
        return c.flatname.toString().substring(PACKAGE.length() + 1).replace('$', '_');
    }

    static String signature(MethodSymbol m) {
        return types.erasure(m.type).getParameterTypes().toString();
    }

    /** Имя метода. Если в семье есть другой с таким же именем, добавляем число параметров, а если и его мало, их типы. */
    static String js(MethodSymbol m) {
        String name = m.name.toString();
        Set<String> all = names.getOrDefault(root((ClassSymbol) m.owner), Map.of()).getOrDefault(name, Set.of());
        int n = m.type.getParameterTypes().size();
        if (all.size() < 2 || n == 0) return safe(name);
        long same = all.stream().filter(s -> count(s) == n).count();
        if (same == 1) return name + "$" + n;
        return name + "$" + types.erasure(m.type).getParameterTypes().stream().map(t -> t.toString().replaceAll("^.*[.$]", "").replace("[]", "s")).collect(Collectors.joining("_"));
    }

    static int count(String signature) {
        return signature.isEmpty() ? 0 : signature.split(",").length;
    }

    static String safe(String name) {
        return RESERVED.contains(name) ? name + "$" : name;
    }

    static String key(MethodSymbol m) {
        return js(root((ClassSymbol) m.owner)) + "#" + js(m);
    }

    // --- Кто ждёт --------------------------------------------------------

    static void waiting() {
        Map<String, Set<String>> calls = new HashMap<>();
        for (JCClassDecl c : decls.values()) for (JCTree d : c.defs) if (d instanceof JCMethodDecl m && m.body != null && !SKIP.contains(c.sym + "." + m.name)) {
            Set<String> to = calls.computeIfAbsent(key(m.sym), k -> new HashSet<>());
            m.body.accept(new TreeScanner() {
                @Override
                public void visitLambda(JCLambda l) {
                }

                @Override
                public void visitApply(JCMethodInvocation i) {
                    MethodSymbol s = (MethodSymbol) TreeInfo.symbol(i.meth);
                    if (WAITS.contains(s.owner + "." + s.name)) to.add("ждёт");
                    else if (ours(s)) to.add(key(s));
                    super.visitApply(i);
                }
            });
        }
        waits.add("ждёт");
        for (boolean more = true; more; ) {
            more = false;
            for (var e : calls.entrySet()) if (!waits.contains(e.getKey()) && !Collections.disjoint(e.getValue(), waits)) more |= waits.add(e.getKey());
        }
    }

    static boolean waits(MethodSymbol m) {
        return WAITS.contains(m.owner + "." + m.name) || ours(m) && waits.contains(key(m));
    }

    // --- Классы ----------------------------------------------------------

    /** Где мы сейчас: класс и слово, которым в нём называется this. У вложенного без static внешний лежит в $o. */
    record Place(ClassSymbol type, String self, Place outer) {
    }

    static Place here;
    static int depth;

    static void type(JCClassDecl c) {
        if (functions.contains(c.sym)) return;
        where = js(c.sym);
        Place before = here;
        here = new Place(c.sym, "this", c.sym.hasOuterInstance() ? new Place((ClassSymbol) c.sym.owner, "this.$o", null) : null);
        String name = js(c.sym);
        out.append("class ").append(name);
        if (c.extending != null) out.append(" extends ").append(ours(c.extending.type.tsym) ? js((ClassSymbol) c.extending.type.tsym) : library((ClassSymbol) c.extending.type.tsym, c));
        out.append(" {\n");
        members(c);
        // Снаружи статический метод зовут через класс. Поле класса, а не присваивание: имя name у функций занято.
        for (JCTree d : c.defs) if (d instanceof JCMethodDecl m && m.sym.isStatic() && !SKIP.contains(c.sym + "." + m.name))
            out.append("static ").append(js(m.sym)).append(" = ").append(name).append('$').append(js(m.sym)).append(";\n");
        out.append("}\n");
        // Статические методы и поля лежат отдельно: так их быстрее звать из самых горячих циклов.
        for (JCTree d : c.defs) if (d instanceof JCMethodDecl m && m.sym.isStatic() && !SKIP.contains(c.sym + "." + m.name)) {
            where = name + "." + m.name;
            out.append(waits(m.sym) ? "async " : "").append("function ").append(name).append('$').append(js(m.sym)).append(parameters(m.params)).append(' ').append(whole(m)).append('\n');
        }
        for (Type t : c.sym.getInterfaces()) if (ours(t.tsym) && !functions.contains(t.tsym)) out.append("$mix(").append(name).append(", ").append(js((ClassSymbol) t.tsym)).append(");\n");
        List<String[]> list = new ArrayList<>();
        for (JCTree d : c.defs) {
            if (d instanceof JCVariableDecl v && v.sym.isStatic() && v.sym.getConstValue() == null) {
                where = name + "." + v.name;
                list.add(new String[]{name + "$" + v.name, start(v)});
            } else if (d instanceof JCBlock b && b.isStatic()) list.add(new String[]{null, block(b)});
        }
        if (!list.isEmpty()) statics.put(c.sym, list);
        here = before;
    }

    static String start(JCVariableDecl v) {
        try {
            return v.init == null ? zero(v.type) : give(v.init, v.type);
        } catch (IllegalStateException e) {
            unclear.add(e.getMessage());
            return "null";
        }
    }

    static void members(JCClassDecl c) {
        List<JCVariableDecl> fields = new ArrayList<>();
        List<JCTree> starts = new ArrayList<>();
        List<JCMethodDecl> makers = new ArrayList<>();
        for (JCTree d : c.defs) {
            if (d instanceof JCVariableDecl v && !v.sym.isStatic()) {
                fields.add(v);
                if (v.init != null) starts.add(v);
            } else if (d instanceof JCBlock b && !b.isStatic()) starts.add(b);
            else if (d instanceof JCMethodDecl m && m.sym.isConstructor()) makers.add(m);
        }
        boolean inner = c.sym.hasOuterInstance() && !c.name.isEmpty(), child = c.extending != null;
        if (makers.size() > 1) throw bad(c, "несколько конструкторов");
        JCMethodDecl maker = makers.isEmpty() ? null : makers.get(0);
        // У безымянного класса конструктор от javac только передаёт всё дальше.
        if (!c.name.isEmpty() && !c.sym.isInterface()) {
            String args = maker == null ? "()" : parameters(maker.params);
            out.append("constructor").append(inner ? "($o" + (args.equals("()") ? ")" : ", " + args.substring(1)) : args).append(" {\n");
            List<JCStatement> body = maker == null ? List.of() : maker.body.stats;
            int from = 0;
            if (!body.isEmpty() && body.get(0) instanceof JCExpressionStatement x && x.expr instanceof JCMethodInvocation i && TreeInfo.name(i.meth).toString().equals("super")) {
                from = 1;
                if (child) out.append("super(").append(i.args.stream().map(Port::ex).collect(Collectors.joining(", "))).append(");\n");
            }
            if (inner) out.append("this.$o = $o;\n");
            for (JCVariableDecl v : fields) if (v.init == null) out.append("this._").append(v.name).append(" = ").append(zero(v.type)).append(";\n");
            for (JCTree s : starts) if (s instanceof JCVariableDecl v) out.append("this._").append(v.name).append(" = ").append(start(v)).append(";\n"); else out.append(block((JCBlock) s));
            for (JCStatement s : body.subList(from, body.size())) out.append(st(s));
            out.append("}\n");
        } else if (!fields.isEmpty() || !starts.isEmpty()) throw bad(c, "поля в безымянном классе");
        for (JCTree d : c.defs) if (d instanceof JCMethodDecl m && !m.sym.isConstructor() && !m.sym.isStatic() && m.body != null) {
            String was = where;
            where = js(c.sym) + "." + m.name;
            String name = ours(m.sym) && !c.name.isEmpty() ? js(m.sym) : m.name.toString();
            out.append(ours(m.sym) && !c.name.isEmpty() && waits(m.sym) ? "async " : "").append(name).append(parameters(m.params)).append(' ').append(whole(m)).append('\n');
            where = was;
        }
    }

    static String whole(JCMethodDecl m) {
        Type was = back;
        back = m.restype.type;
        String code = block(m.body);
        back = was;
        return code;
    }

    static String parameters(List<JCVariableDecl> list) {
        return list.stream().map(v -> safe(v.name.toString())).collect(Collectors.joining(", ", "(", ")"));
    }

    /** Статические поля: сначала те, от которых зависят остальные. */
    static void initial() {
        Set<ClassSymbol> done = new HashSet<>();
        for (ClassSymbol c : statics.keySet()) initial(c, done);
    }

    static void initial(ClassSymbol c, Set<ClassSymbol> done) {
        if (!done.add(c)) return;
        List<String[]> list = statics.get(c);
        for (ClassSymbol o : statics.keySet()) if (o != c && list.stream().anyMatch(s -> java.util.regex.Pattern.compile("\\b" + js(o) + "\\b").matcher(s[1]).find())) initial(o, done);
        // Держатель одного значения нужен затем, чтобы разбирать его только при первом обращении.
        boolean lazy = c.name.contentEquals("Ready");
        for (String[] s : list) {
            if (s[0] == null) out.append(s[1]).append('\n');
            else if (lazy) out.append("let ").append(s[0]).append("$one = null;\nfunction ").append(s[0]).append("() { return ").append(s[0]).append("$one ??= ").append(s[1]).append("; }\n");
            else {
                out.append("var ").append(s[0]).append(" = ").append(s[1]).append(";\n");
                out.append(s[0].replaceFirst("\\$", "._")).append(" = ").append(s[0]).append(";\n");
            }
        }
    }

    static String zero(Type type) {
        return switch (type.getTag()) {
            case BOOLEAN -> "false";
            case LONG -> wide() ? "0n" : "0";
            case CLASS, ARRAY, TYPEVAR -> "null";
            default -> "0";
        };
    }

    // --- Действия --------------------------------------------------------

    static String block(JCBlock b) {
        return b.stats.stream().map(Port::st).collect(Collectors.joining("", "{\n", "}\n"));
    }

    static String body(JCStatement s) {
        return s instanceof JCBlock b ? block(b) : "{\n" + st(s) + "}\n";
    }

    static String declare(JCVariableDecl v) {
        return safe(v.name.toString()) + (v.init == null ? "" : " = " + give(v.init, v.type));
    }

    static final Set<String> unclear = new LinkedHashSet<>();

    /** Непонятные места собираем все сразу, а не по одному за запуск. */
    static String st(JCStatement s) {
        try {
            return act(s);
        } catch (IllegalStateException e) {
            unclear.add(e.getMessage());
            return "";
        }
    }

    static String act(JCStatement s) {
        if (s instanceof JCBlock b) return block(b);
        if (s instanceof JCVariableDecl v) return "let " + declare(v) + ";\n";
        if (s instanceof JCExpressionStatement x) return line(x.expr) + ";\n";
        if (s instanceof JCIf x) return "if " + cond(x.cond) + " " + body(x.thenpart) + (x.elsepart == null ? "" : "else " + body(x.elsepart));
        if (s instanceof JCReturn x) return "return" + (x.expr == null ? "" : " " + give(x.expr, back)) + ";\n";
        if (s instanceof JCBreak x) return "break" + (x.label == null ? "" : " " + x.label) + ";\n";
        if (s instanceof JCContinue x) return "continue" + (x.label == null ? "" : " " + x.label) + ";\n";
        if (s instanceof JCThrow x) return "throw " + ex(x.expr) + ";\n";
        if (s instanceof JCSkip) return ";\n";
        if (s instanceof JCLabeledStatement x) return x.label + ": " + st(x.body);
        if (s instanceof JCSynchronized x) return block(x.body);
        if (s instanceof JCWhileLoop x) return "while " + cond(x.cond) + " " + body(x.body);
        if (s instanceof JCDoWhileLoop x) return "do " + body(x.body) + "while " + cond(x.cond) + ";\n";
        if (s instanceof JCForLoop x) {
            String init = "";
            if (!x.init.isEmpty()) init = x.init.get(0) instanceof JCVariableDecl
                ? "let " + x.init.stream().map(i -> declare((JCVariableDecl) i)).collect(Collectors.joining(", "))
                : x.init.stream().map(i -> line(((JCExpressionStatement) i).expr)).collect(Collectors.joining(", "));
            return "for (" + init + "; " + (x.cond == null ? "" : ex(x.cond)) + "; " + x.step.stream().map(i -> line(i.expr)).collect(Collectors.joining(", ")) + ") " + body(x.body);
        }
        if (s instanceof JCEnhancedForLoop x) {
            String name = safe(x.var.name.toString());
            if (x.expr.type.hasTag(TypeTag.ARRAY)) {
                int n = ++depth;
                String text = body(x.body);
                return "for (let $a" + n + " = " + ex(x.expr) + ", $i" + n + " = 0; $i" + n + " < $a" + n + ".length; $i" + n + "++) {\nlet " + name + " = $a" + n + "[$i" + n + "];\n" + text.substring(2);
            }
            return "for (let " + name + " of " + ex(x.expr) + ") " + body(x.body);
        }
        if (s instanceof JCSwitch x) {
            StringBuilder o = new StringBuilder("switch (" + ex(TreeInfo.skipParens(x.selector)) + ") {\n");
            for (JCCase c : x.cases) {
                for (JCCaseLabel l : c.labels) o.append(l instanceof JCConstantCaseLabel k ? "case " + ex(k.expr) + ":\n" : "default:\n");
                for (JCStatement i : c.stats) o.append(st(i));
            }
            return o + "}\n";
        }
        if (s instanceof JCTry x) return attempt(x, 0);
        throw bad(s, "неизвестное действие");
    }

    static String attempt(JCTry x, int i) {
        if (i < x.resources.size()) {
            JCVariableDecl v = (JCVariableDecl) x.resources.get(i);
            if (!x.catchers.isEmpty() || x.finalizer != null) throw bad(x, "ресурсы вместе с catch");
            return "{\nlet " + declare(v) + ";\ntry " + (i + 1 < x.resources.size() ? "{\n" + attempt(x, i + 1) + "}\n" : block(x.body)) + "finally { " + safe(v.name.toString()) + ".close(); }\n}\n";
        }
        StringBuilder o = new StringBuilder("try " + block(x.body));
        if (!x.catchers.isEmpty()) {
            int n = ++depth;
            o.append("catch ($e").append(n).append(") {\n");
            for (JCCatch c : x.catchers) {
                List<JCExpression> kinds = c.param.vartype instanceof JCTypeUnion u ? u.alternatives : List.of(c.param.vartype);
                o.append("if (").append(kinds.stream().map(k -> "$e" + n + " instanceof " + (ours(k.type.tsym) ? js((ClassSymbol) k.type.tsym) : library((ClassSymbol) k.type.tsym, k))).collect(Collectors.joining(" || ")))
                    .append(") {\nlet ").append(safe(c.param.name.toString())).append(" = $e").append(n).append(";\n").append(block(c.body).substring(2)).append("else ");
            }
            o.append("throw $e").append(n).append(";\n}\n");
        }
        if (x.finalizer != null) o.append("finally ").append(block(x.finalizer));
        return o.toString();
    }

    static String cond(JCExpression e) {
        return "(" + ex(TreeInfo.skipParens(e)) + ")";
    }

    /** Действие, ответ которого никому не нужен. */
    static String line(JCExpression e) {
        String s = ex(e);
        return matched(s) ? s.substring(1, s.length() - 1) : s;
    }

    /** Скобка в начале закрывается в самом конце. */
    static boolean matched(String s) {
        if (!s.startsWith("(")) return false;
        int n = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '"' || c == '`' || c == '\'') return false;
            if (c == '(') n++;
            else if (c == ')' && --n == 0) return i == s.length() - 1;
        }
        return false;
    }

    // --- Числа и типы ----------------------------------------------------

    static boolean wide() {
        return here != null && WIDE.contains(here.type.toString());
    }

    static boolean whole(Type t) {
        return switch (t.getTag()) {
            case INT, SHORT, BYTE, CHAR -> true;
            default -> false;
        };
    }

    static boolean is(Type t, TypeTag tag) {
        return t.hasTag(tag);
    }

    static boolean text(Type t) {
        return t.tsym != null && t.tsym.toString().equals("java.lang.String");
    }

    static Type raw(Type t) {
        Type p = types.unboxedType(t);
        return p.hasTag(TypeTag.NONE) ? t : p;
    }

    static String constant(Object v, Type t) {
        if (v instanceof String s) return quote(s);
        if (is(t, TypeTag.BOOLEAN)) return ((Integer) v) != 0 ? "true" : "false";
        if (v instanceof Long l) return wide() ? "(" + l + "n)" : Math.abs(l) < 1L << 53 ? l < 0 ? "(" + l + ")" : "" + l : never("большое число " + l);
        if (v instanceof Integer i) return i < 0 ? "(" + i + ")" : "" + i;
        double d = ((Number) v).doubleValue();
        if (Double.isNaN(d)) return "NaN";
        if (Double.isInfinite(d)) return d > 0 ? "Infinity" : "(-Infinity)";
        String s = d == Math.rint(d) && Math.abs(d) < 1e15 ? "" + (long) d : "" + d;
        return d < 0 || 1 / d < 0 ? "(" + (d == 0 ? "-0" : s) + ")" : s;
    }

    static String never(String why) {
        throw new IllegalStateException(why + " в " + where);
    }

    static String quote(String s) {
        StringBuilder o = new StringBuilder("\"");
        for (char c : s.toCharArray()) switch (c) {
            case '"' -> o.append("\\\"");
            case '\\' -> o.append("\\\\");
            case '\n' -> o.append("\\n");
            case '\r' -> o.append("\\r");
            case '\t' -> o.append("\\t");
            // Невидимые знаки и разделители строк пишем номером, чтобы файл не испортился при пересылке.
            default -> o.append(c < 32 || c == 0x7f || c >= 0x80 && !(c >= 0x400 && c < 0x460) && c != '«' && c != '»' && c != '—' && c != 'ё' && c != 'Ё' ? String.format("\\u%04x", (int) c) : "" + c);
        }
        return o.append('"').toString();
    }

    /** Значение для места другого типа. */
    static String fit(String code, Type from, Type to) {
        if (to == null) return code;
        if (is(to, TypeTag.FLOAT) && !is(raw(from), TypeTag.FLOAT)) return "$f(" + code + ")";
        if (is(to, TypeTag.LONG) && wide() && whole(from)) return "BigInt(" + code + ")";
        return code;
    }

    static String give(JCExpression e, JCTree type) {
        return give(e, type == null ? null : type.type);
    }

    static String give(JCExpression e, Type to) {
        if (e instanceof JCNewArray n && n.elemtype == null) return array(n, to);
        Object v = e.type == null ? null : e.type.constValue();
        if (v != null && to != null && to.isPrimitive() && !is(to, TypeTag.BOOLEAN)) {
            if (is(to, TypeTag.FLOAT)) return constant((double) ((Number) v).floatValue(), to);
            if (is(to, TypeTag.LONG)) return constant(((Number) v).longValue(), to);
            if (is(to, TypeTag.DOUBLE)) return constant(((Number) v).doubleValue(), to);
        }
        return fit(ex(e), e.type, to);
    }

    /** Кусок строки так, как его написала бы Java. */
    static String str(JCExpression e) {
        Object v = e.type.constValue();
        if (v != null) {
            if (is(e.type, TypeTag.CHAR)) return quote("" + (char) (int) (Integer) v);
            if (is(e.type, TypeTag.BOOLEAN)) return quote("" + ((Integer) v != 0));
            return quote("" + v);
        }
        return str(ex(e), e.type);
    }

    static String str(String code, Type t) {
        return switch (raw(t).getTag()) {
            case CHAR -> "$ch(" + code + ")";
            case DOUBLE -> "$d(" + code + ")";
            case FLOAT -> "$fl(" + code + ")";
            case BOOLEAN -> "(" + code + " ? \"true\" : \"false\")";
            case INT, LONG, SHORT, BYTE -> t.isPrimitive() ? code : "$str(" + code + ")";
            default -> text(t) ? code : "$str(" + code + ")";
        };
    }

    // --- Выражения -------------------------------------------------------

    static String self(Symbol owner, JCTree t) {
        for (Place p = here; p != null; p = p.outer) if (p.type.isSubClass(owner, types)) return p.self;
        throw bad(t, "чьё это поле");
    }

    static String ex(JCExpression e) {
        Object v = e.type == null ? null : e.type.constValue();
        if (v != null) return constant(v, e.type);
        if (e instanceof JCParens p) return ex(p.expr);
        if (e instanceof JCLiteral) return "null";
        if (e instanceof JCIdent i) return name(i);
        if (e instanceof JCFieldAccess f) return field(f);
        if (e instanceof JCArrayAccess a) return check ? "$at(" + ex(a.indexed) + ", " + ex(a.index) + ")" : ex(a.indexed) + "[" + index(a.index) + "]";
        if (e instanceof JCBinary b) return binary(b);
        if (e instanceof JCUnary u) return unary(u);
        if (e instanceof JCAssign a) return "(" + target(a.lhs) + " = " + give(a.rhs, a.lhs.type) + ")";
        if (e instanceof JCAssignOp a) return change(a);
        if (e instanceof JCConditional c) return "(" + ex(c.cond) + " ? " + give(c.truepart, c.type.isPrimitive() ? c.type : null) + " : " + give(c.falsepart, c.type.isPrimitive() ? c.type : null) + ")";
        if (e instanceof JCTypeCast c) return cast(c);
        if (e instanceof JCInstanceOf i) return "(" + ex(i.expr) + " instanceof " + (ours(i.pattern.type.tsym) ? js((ClassSymbol) i.pattern.type.tsym) : library((ClassSymbol) i.pattern.type.tsym, i)) + ")";
        if (e instanceof JCNewArray n) return array(n, n.type);
        if (e instanceof JCNewClass n) return make(n);
        if (e instanceof JCLambda l) return lambda(l);
        if (e instanceof JCMemberReference r) return reference(r);
        if (e instanceof JCMethodInvocation m) return call(m);
        throw bad(e, "неизвестное выражение");
    }

    static String index(JCExpression e) {
        String s = ex(TreeInfo.skipParens(e));
        return matched(s) ? s.substring(1, s.length() - 1) : s;
    }

    static String name(JCIdent i) {
        if (i.name.contentEquals("this")) return here.self;
        if (i.sym instanceof ClassSymbol c) return ours(c) ? js(c) : library(c, i);
        VarSymbol s = (VarSymbol) i.sym;
        if (s.owner.kind != Kinds.Kind.TYP) return safe(i.name.toString());
        if (s.isStatic()) return steady(s, i);
        return self(s.owner, i) + "._" + s.name;
    }

    static String steady(VarSymbol s, JCTree t) {
        if (!ours(s)) {
            if (s.toString().equals("ROOT")) return "null";
            throw bad(t, "чужое поле");
        }
        ClassSymbol c = (ClassSymbol) s.owner;
        if (!decls.containsKey(c)) throw bad(t, "класс не переводится");
        return js(c) + "$" + s.name + (c.name.contentEquals("Ready") ? "()" : "");
    }

    static String field(JCFieldAccess f) {
        if (f.sym instanceof ClassSymbol c) return ours(c) ? js(c) : library(c, f);
        VarSymbol s = (VarSymbol) f.sym;
        if (f.selected.type.hasTag(TypeTag.ARRAY)) return ex(f.selected) + ".length";
        if (s.isStatic()) return steady(s, f);
        return ex(f.selected) + "._" + s.name;
    }

    /** Место, куда пишем. */
    static String target(JCExpression e) {
        e = TreeInfo.skipParens(e);
        if (e instanceof JCArrayAccess a) return check ? ex(a.indexed) + "[$ix(" + ex(a.indexed) + ", " + ex(a.index) + ")]" : ex(a.indexed) + "[" + index(a.index) + "]";
        if (e instanceof JCIdent i) return name(i);
        if (e instanceof JCFieldAccess f) return field(f);
        throw bad(e, "куда писать");
    }

    static boolean plain(JCExpression e) {
        e = TreeInfo.skipParens(e);
        return e instanceof JCIdent || e instanceof JCFieldAccess f && plain(f.selected);
    }

    static String binary(JCBinary b) {
        JCTree.Tag tag = b.getTag();
        if (text(b.type)) return "(" + str(b.lhs) + " + " + str(b.rhs) + ")";
        String x, y;
        if (tag == Tag.EQ || tag == Tag.NE) {
            boolean none = TreeInfo.skipParens(b.rhs).type.hasTag(TypeTag.BOT) || TreeInfo.skipParens(b.lhs).type.hasTag(TypeTag.BOT);
            if (!b.lhs.type.isPrimitive() && !b.rhs.type.isPrimitive() && !none && (!raw(b.lhs.type).equals(b.lhs.type) || text(b.lhs.type))) throw bad(b, "сравнение коробок или строк по ссылке");
            // Элемент boolean[] здесь число 0 или 1.
            if (is(raw(b.lhs.type), TypeTag.BOOLEAN)) return "(!" + ex(b.lhs) + (tag == Tag.EQ ? " === !" : " !== !") + ex(b.rhs) + ")";
            return "(" + ex(b.lhs) + (none ? tag == Tag.EQ ? " == " : " != " : tag == Tag.EQ ? " === " : " !== ") + ex(b.rhs) + ")";
        }
        var p = b.operator.type.getParameterTypes();
        x = give(b.lhs, p.get(0));
        y = give(b.rhs, p.get(1));
        return math(tag, x, y, b.type, p.get(0), b);
    }

    /** kind: в чём считаем, type: тип ответа. */
    static String math(JCTree.Tag tag, String x, String y, Type type, Type kind, JCTree t) {
        String op = switch (tag) {
            case PLUS, PLUS_ASG -> "+";
            case MINUS, MINUS_ASG -> "-";
            case MUL, MUL_ASG -> "*";
            case DIV, DIV_ASG -> "/";
            case MOD, MOD_ASG -> "%";
            case LT -> "<";
            case GT -> ">";
            case LE -> "<=";
            case GE -> ">=";
            case AND -> "&&";
            case OR -> "||";
            case BITAND, BITAND_ASG -> "&";
            case BITOR, BITOR_ASG -> "|";
            case BITXOR, BITXOR_ASG -> "^";
            case SL, SL_ASG -> "<<";
            case SR, SR_ASG -> ">>";
            case USR, USR_ASG -> ">>>";
            default -> throw bad(t, "неизвестное действие с числами");
        };
        String code = "(" + x + " " + op + " " + y + ")";
        if ("< > <= >= && ||".contains(op) && !"<<>>>".contains(op) || op.equals("<") || op.equals(">")) return code;
        if (is(kind, TypeTag.BOOLEAN)) return op.equals("^") ? "(!" + x + " !== !" + y + ")" : "!!" + code;
        if (is(kind, TypeTag.DOUBLE)) return code;
        if (is(kind, TypeTag.FLOAT)) return "$f(" + code.substring(1);
        if (is(kind, TypeTag.LONG)) {
            if (wide()) return switch (op) {
                case "<<" -> "BigInt.asIntN(64, " + x + " << BigInt(" + y + " & 63))";
                case "|", "&", "^" -> code;
                default -> throw bad(t, "действие с набором бит");
            };
            return switch (op) {
                case "+", "-", "*", "%" -> code;
                case "/" -> "Math.trunc" + code;
                case "<<" -> "(" + x + " * 2 ** " + y + ")";
                default -> throw bad(t, "биты большого числа");
            };
        }
        return switch (op) {
            case "+", "-", "/", "%" -> "(" + x + " " + op + " " + y + " | 0)";
            case "*" -> "Math.imul(" + x + ", " + y + ")";
            case ">>>" -> "(" + x + " >>> " + y + " | 0)";
            default -> code;
        };
    }

    static String unary(JCUnary u) {
        Type t = u.type;
        switch (u.getTag()) {
            case NOT: return "!" + ex(u.arg);
            case NEG: return whole(raw(t)) ? "(-" + ex(u.arg) + " | 0)" : "(-" + ex(u.arg) + ")";
            case POS: return ex(u.arg);
            case COMPL: return "(~" + ex(u.arg) + ")";
            case PREINC, PREDEC, POSTINC, POSTDEC: {
                if (is(t, TypeTag.FLOAT) || is(t, TypeTag.LONG) && wide()) throw bad(u, "шаг для такого числа");
                String op = u.getTag() == Tag.PREINC || u.getTag() == Tag.POSTINC ? "++" : "--", x = target(u.arg);
                return u.getTag() == Tag.PREINC || u.getTag() == Tag.PREDEC ? "(" + op + x + ")" : "(" + x + op + ")";
            }
            default: throw bad(u, "неизвестный знак");
        }
    }

    /** x += y и подобные. */
    static String change(JCAssignOp a) {
        String x = target(a.lhs);
        Type t = a.lhs.type;
        if (text(t)) return "(" + x + " += " + str(a.rhs) + ")";
        var p = a.operator.type.getParameterTypes();
        Type kind = p.get(0);
        String y = give(a.rhs, p.get(1)), op = a.operator.name.toString();
        // У массива место считается один раз, а нужный тип даёт он сам.
        if (TreeInfo.skipParens(a.lhs) instanceof JCArrayAccess) {
            if (is(kind, TypeTag.BOOLEAN) || is(t, TypeTag.INT) && is(kind, TypeTag.INT) && !op.equals("*") || is(t, TypeTag.DOUBLE) || is(t, TypeTag.FLOAT) || is(t, TypeTag.LONG) && (wide() ? "|&^".contains(op) : "+-".contains(op)))
                return "(" + x + " " + op + "= " + y + ")";
            throw bad(a, "изменение элемента");
        }
        if (!plain(a.lhs)) throw bad(a, "место посчиталось бы дважды");
        String old = fit(ex(a.lhs), t, kind), code = math(a.getTag(), old, y, kind, kind, a);
        return "(" + x + " = " + narrow(code, kind, t, a) + ")";
    }

    static String narrow(String code, Type from, Type to, JCTree t) {
        if (from.getTag() == to.getTag() || !to.isPrimitive() || is(to, TypeTag.DOUBLE) || is(to, TypeTag.BOOLEAN)) return code;
        boolean real = is(from, TypeTag.DOUBLE) || is(from, TypeTag.FLOAT);
        return switch (to.getTag()) {
            case FLOAT -> "$f(" + code + ")";
            case LONG -> wide() ? whole(from) ? "BigInt(" + code + ")" : never("набор бит из дроби") : real ? "$long(" + code + ")" : code;
            case INT -> real ? "$int(" + code + ")" : whole(from) ? code : "(" + code + " | 0)";
            case CHAR -> "(" + (real ? "$int(" + code + ")" : code) + " & 65535)";
            case BYTE -> "(" + (real ? "$int(" + code + ")" : code) + " << 24 >> 24)";
            case SHORT -> "(" + (real ? "$int(" + code + ")" : code) + " << 16 >> 16)";
            default -> throw bad(t, "приведение");
        };
    }

    static String cast(JCTypeCast c) {
        return c.type.isPrimitive() ? narrow(ex(c.expr), raw(c.expr.type), c.type, c) : ex(c.expr);
    }

    static String cells(Type t, JCTree at) {
        return switch (t.getTag()) {
            case INT -> "Int32Array";
            case BYTE -> "Int8Array";
            case SHORT -> "Int16Array";
            case CHAR -> "Uint16Array";
            case BOOLEAN -> "Uint8Array";
            case FLOAT -> "Float32Array";
            case DOUBLE -> "Float64Array";
            case LONG -> wide() ? "BigInt64Array" : "Float64Array";
            default -> null;
        };
    }

    static String array(JCNewArray n, Type type) {
        Type cell = types.elemtype(type);
        String kind = cells(cell, n);
        if (n.elems != null) {
            String all = n.elems.stream().map(e -> give(e, cell)).collect(Collectors.joining(", "));
            return kind == null ? "[" + all + "]" : kind + ".of(" + all + ")";
        }
        String size = ex(n.dims.get(0));
        if (n.dims.size() == 2) return "$rows(" + size + ", " + ex(n.dims.get(1)) + ", " + cells(types.elemtype(cell), n) + ")";
        if (n.dims.size() > 2) throw bad(n, "трёхмерный массив");
        return kind == null ? "new Array(" + size + ").fill(null)" : "new " + kind + "(" + size + ")";
    }

    static Type back;

    static String lambda(JCLambda l) {
        if (l.body instanceof JCStatement == false && holds((JCExpression) l.body) || l.body instanceof JCBlock b && holds(b)) throw bad(l, "ожидание внутри функции");
        Type was = back;
        back = null;
        String code = l.body instanceof JCBlock b ? block(b) : ex((JCExpression) l.body);
        back = was;
        return "(" + parameters(l.params) + " => " + code.strip() + ")";
    }

    static boolean holds(JCTree t) {
        boolean[] any = new boolean[1];
        t.accept(new TreeScanner() {
            @Override
            public void visitApply(JCMethodInvocation i) {
                any[0] |= waits((MethodSymbol) TreeInfo.symbol(i.meth));
                super.visitApply(i);
            }
        });
        return any[0];
    }

    static String reference(JCMemberReference r) {
        MethodSymbol s = (MethodSymbol) r.sym;
        if (s.toString().equals("sum(int,int)")) return "((a, b) => (a + b | 0))";
        if (!ours(s) || s.isStatic() || waits(s)) throw bad(r, "ссылка на метод");
        String args = IntStream.range(0, s.type.getParameterTypes().size()).mapToObj(i -> "a" + i).collect(Collectors.joining(", "));
        // Владелец запоминается сразу, как в Java.
        return "(($r) => (" + args + ") => $r." + js(s) + "(" + args + "))(" + ex(r.expr) + ")";
    }

    static String arguments(List<JCExpression> args, Symbol s, Type element) {
        List<String> o = new ArrayList<>();
        List<Type> want = s.type.getParameterTypes();
        boolean many = element != null;
        for (int i = 0; i < args.size(); i++) {
            if (many && i == want.size() - 1) {
                Type cell = element;
                String kind = cells(cell, args.get(i)), all = args.subList(i, args.size()).stream().map(a -> give(a, cell)).collect(Collectors.joining(", "));
                o.add(kind == null ? "[" + all + "]" : kind + ".of(" + all + ")");
                return String.join(", ", o);
            }
            o.add(give(args.get(i), want.get(i)));
        }
        if (many && args.size() == want.size() - 1) o.add("[]");
        return String.join(", ", o);
    }

    static String make(JCNewClass n) {
        ClassSymbol c = (ClassSymbol) n.clazz.type.tsym;
        if (n.def != null) {
            // Безымянный класс: внешний this передаём внутрь под другим именем.
            int level = 1;
            for (Place p = here; p != null; p = p.outer) if (p.self.matches("\\$o\\d+")) level++;
            StringBuilder keep = new StringBuilder(out);
            out.setLength(0);
            Place before = here;
            String own = here.self;
            here = new Place(n.def.sym, "this", new Place(before.type, "$o" + level, before.outer == null ? null : new Place(before.outer.type, "$o" + level + ".$o", null)));
            members(n.def);
            here = before;
            String body = out.toString();
            out.setLength(0);
            out.append(keep);
            return "(($o" + level + ") => new (class extends " + library(c, n) + " {\n" + body + "})(" + n.args.stream().map(Port::ex).collect(Collectors.joining(", ")) + "))(" + own + ")";
        }
        String args = arguments(n.args, n.constructor, n.varargsElement);
        if (ours(c)) {
            if (!decls.containsKey(c)) throw bad(n, "класс не переводится");
            return "new " + js(c) + "(" + (c.hasOuterInstance() ? self(c.owner, n) + (args.isEmpty() ? "" : ", ") : "") + args + ")";
        }
        String name = library(c, n);
        if (text(n.type)) return "$S.of(" + args + ")";
        // У наборов и списков конструктор с другим набором значит «скопируй», а с числом «будет столько».
        Type first = n.args.isEmpty() ? null : n.constructor.type.getParameterTypes().get(0);
        if (first != null && !first.isPrimitive() && name.matches("\\$(List|HashSet|LinkedHashSet|TreeSet|HashMap|LinkedHashMap|TreeMap|Deque)")) return name + ".from(" + args + ")";
        return "new " + name + "(" + args + ")";
    }

    /** Как класс Java называется в jre.js. */
    static String library(ClassSymbol c, JCTree t) {
        return switch (c.flatname.toString()) {
            case "java.util.ArrayList", "java.util.List", "java.util.Collection" -> "$List";
            case "java.util.HashMap" -> "$HashMap";
            case "java.util.LinkedHashMap" -> "$LinkedHashMap";
            case "java.util.IdentityHashMap" -> "$IdentityMap";
            case "java.util.HashSet" -> "$HashSet";
            case "java.util.LinkedHashSet" -> "$LinkedHashSet";
            case "java.util.TreeSet" -> "$TreeSet";
            case "java.util.ArrayDeque" -> "$Deque";
            case "java.lang.StringBuilder" -> "$Text";
            case "java.lang.String" -> "$S";
            case "java.lang.Exception", "java.lang.Throwable" -> "$Fault";
            case "java.lang.IllegalArgumentException", "java.lang.IllegalStateException" -> "$Wrong";
            default -> throw bad(t, "класс " + c.flatname + " в jre.js не описан");
        };
    }

    static String call(JCMethodInvocation m) {
        MethodSymbol s = (MethodSymbol) TreeInfo.symbol(m.meth);
        JCExpression on = m.meth instanceof JCFieldAccess f ? f.selected : null;
        boolean parent = on instanceof JCIdent i && i.name.contentEquals("super");
        String args = arguments(m.args, s, m.varargsElement), code;
        ClassSymbol c = (ClassSymbol) s.owner;
        if (ours(s)) {
            if (functions.contains(c)) code = ex(on) + "(" + args + ")";
            else if (s.isStatic()) {
                if (!decls.containsKey(c) || SKIP.contains(c + "." + s.name)) throw bad(m, "метод не переводится");
                code = js(c) + "$" + js(s) + "(" + args + ")";
            } else code = (parent ? "super" : on == null ? self(c, m) : ex(on)) + "." + js(s) + "(" + args + ")";
        } else code = foreign(m, s, c, on, parent, args);
        return waits(s) ? "(await " + code + ")" : code;
    }

    /** Методы самой Java. */
    static String foreign(JCMethodInvocation m, MethodSymbol s, ClassSymbol c, JCExpression on, boolean parent, String args) {
        String type = c.flatname.toString(), name = s.name.toString();
        int n = m.args.size();
        Type first = n == 0 ? null : s.type.getParameterTypes().get(0);
        String a = n > 0 ? give(m.args.get(0), first) : "";
        if (type.startsWith("java.util.function.") || type.equals("java.util.Comparator") || type.equals("java.lang.Runnable")) return ex(on) + "(" + args + ")";
        String x = parent ? "super" : s.isStatic() ? "" : on == null ? self(s.owner, m) : ex(on);
        // У массива своих методов нет, кроме копии.
        if (name.equals("clone") && on != null && on.type.hasTag(TypeTag.ARRAY)) return x + ".slice()";
        switch (type) {
            case "java.lang.Math": {
                Type r = s.type.getReturnType();
                if (name.equals("round")) return is(first, TypeTag.FLOAT) ? "$int(Math.floor(" + a + " + .5))" : "$round(" + a + ")";
                if (name.equals("abs") && is(r, TypeTag.INT)) return "(Math.abs(" + a + ") | 0)";
                if (Set.of("min", "max", "abs", "floor", "ceil", "sqrt", "exp", "log", "pow", "hypot", "tanh", "signum", "log10", "log1p").contains(name)) {
                    String code = "Math." + (name.equals("signum") ? "sign" : name) + "(" + args + ")";
                    return is(r, TypeTag.FLOAT) ? "$f(" + code + ")" : code;
                }
                throw bad(m, "Math");
            }
            case "java.lang.Integer":
                if (name.equals("parseInt")) return "$S.int(" + a + ")";
                if (name.equals("compare")) return "$cmp(" + args + ")";
                break;
            case "java.lang.Long":
                if (name.equals("bitCount")) return wide() ? "$bits(" + a + ")" : never("биты большого числа");
                if (name.equals("toString")) return "(\"\" + " + a + ")";
                break;
            case "java.lang.Double":
                if (name.equals("compare")) return "$cmp(" + args + ")";
                if (name.equals("isNaN") && s.isStatic()) return "Number.isNaN(" + a + ")";
                if (name.equals("parseDouble")) return "$S.real(" + a + ")";
                break;
            case "java.lang.Float":
                if (name.equals("parseFloat")) return "$f($S.real(" + a + "))";
                break;
            case "java.lang.Character":
                if (Set.of("isLetter", "isDigit", "getType", "charCount").contains(name)) return "$C." + name + "(" + a + ")";
                break;
            case "java.lang.System":
                if (name.equals("nanoTime")) return "$nano()";
                if (name.equals("arraycopy")) return "$copy(" + args + ")";
                break;
            case "java.util.Arrays":
                if (name.equals("fill")) return n == 2 ? args(m, 0) + ".fill(" + args(m, 1) + ")" : args(m, 0) + ".fill(" + args(m, 3) + ", " + args(m, 1) + ", " + args(m, 2) + ")";
                if (name.equals("asList")) return m.varargsElement != null ? "new $List(" + args + ")" : "new $List(" + a + ".slice())";
                if (name.equals("sort") && cells(types.elemtype(first), m) != null) return n == 1 ? a + ".sort()" : args(m, 0) + ".subarray(" + args(m, 1) + ", " + args(m, 2) + ").sort()";
                if (name.equals("copyOf")) return "$resize(" + args + ")";
                if (name.equals("toString")) return "$show(" + a + ", " + is(types.elemtype(first), TypeTag.DOUBLE) + ")";
                break;
            case "java.util.Collections":
                if (name.startsWith("unmodifiable")) return a;
                if (name.equals("emptyList")) return "new $List()";
                if (name.equals("emptySet")) return "new $HashSet()";
                if (name.equals("sort")) return args(m, 0) + ".sort(" + (n > 1 ? args(m, 1) : "null") + ")";
                if (name.equals("emptyMap")) return "new $HashMap()";
                if (name.equals("singletonList")) return "new $List([" + a + "])";
                if (name.equals("singletonMap")) return "new $HashMap().with(" + args + ")";
                break;
            case "java.util.regex.Pattern":
                if (name.equals("compile") && n == 1) return "new $Pattern(" + a + ")";
                if (name.equals("matcher")) return x + ".matcher(" + a + ")";
                break;
            case "java.util.regex.Matcher":
                return x + "." + name + "(" + args + ")";
            case "java.lang.String": return string(m, s, name, x, a, first, n, args);
            case "java.lang.StringBuilder": case "java.lang.AbstractStringBuilder": {
                if (name.equals("append")) return x + ".append(" + str(m.args.get(0)) + ")";
                if (Set.of("appendCodePoint", "length", "charAt", "toString", "setLength", "substring").contains(name)) return x + "." + name + "(" + args + ")";
                break;
            }
            case "java.lang.Object":
                if (name.equals("equals")) return equal(on, m.args.get(0), m);
                break;
            case "java.util.Map$Entry": case "java.util.Iterator":
                return x + "." + name + "(" + args + ")";
            default:
        }
        if (type.startsWith("ai.onnxruntime.") || type.startsWith("java.nio.")) return s.isStatic() ? "$" + c.name + "." + name + "(" + args + ")" : x + "." + name + "(" + args + ")";
        if (type.startsWith("java.util.") && !s.isStatic()) {
            boolean list = ((on == null || parent ? here.type.type : on.type).tsym).isSubClass(Symtab.instance(held).listType.tsym, types);
            if (name.equals("equals")) return equal(on, m.args.get(0), m);
            if (list && name.equals("remove") && first.isPrimitive()) return x + ".removeAt(" + args + ")";
            if (list && name.equals("add") && n == 2) return x + ".insert(" + args + ")";
            if (name.equals("toArray")) return x + ".toArray()";
            return x + "." + name + "(" + args + ")";
        }
        throw bad(m, "метод " + type + "." + name + " не описан");
    }

    static com.sun.tools.javac.util.Context held;

    static String args(JCMethodInvocation m, int i) {
        return give(m.args.get(i), TreeInfo.symbol(m.meth).type.getParameterTypes().get(i));
    }

    static String equal(JCExpression a, JCExpression b, JCTree t) {
        if (text(a.type)) return "(" + ex(a) + " === " + ex(b) + ")";
        return ex(a) + ".equals(" + ex(b) + ")";
    }

    static String string(JCMethodInvocation m, MethodSymbol s, String name, String x, String a, Type first, int n, String args) {
        boolean sign = first != null && (is(first, TypeTag.INT) || is(first, TypeTag.CHAR));
        switch (name) {
            case "length": return x + ".length";
            case "toCharArray": return "$S.chars(" + x + ")";
            case "isEmpty": return "(" + x + ".length === 0)";
            case "charAt": return check ? "$S.at(" + x + ", " + a + ")" : x + ".charCodeAt(" + a + ")";
            case "codePointAt": return x + ".codePointAt(" + a + ")";
            case "equals": return "(" + x + " === " + a + ")";
            case "contains": return x + ".includes(" + a + ")";
            case "startsWith": case "endsWith": case "substring": return x + "." + name + "(" + args + ")";
            case "indexOf": case "lastIndexOf": return x + "." + name + "(" + (sign ? "$ch(" + a + ")" : a) + (n > 1 ? ", " + args(m, 1) : "") + ")";
            case "trim": return "$S.trim(" + x + ")";
            case "split": return "$S.split(" + x + ", " + args + ")";
            case "replace": return "$S.replace(" + x + ", " + (sign ? "$ch(" + a + "), $ch(" + args(m, 1) + ")" : args) + ")";
            case "replaceAll": return "$S.replaceAll(" + x + ", " + args + ")";
            case "toLowerCase": return x + ".toLowerCase()";
            case "join": return "$S.join(" + args + ")";
            case "format": {
                // Язык всегда ROOT, поэтому сразу образец и числа.
                List<JCExpression> list = m.args.subList(1, m.args.size());
                return "$S.format(" + ex(list.get(0)) + ", [" + list.subList(1, list.size()).stream().map(Port::ex).collect(Collectors.joining(", ")) + "])";
            }
            default: throw bad(m, "метод строки " + name);
        }
    }
}
