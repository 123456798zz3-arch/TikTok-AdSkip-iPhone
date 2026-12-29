"""Разбор onnx без пакета onnx: читаем protobuf сами и сводим граф к десятку крупных действий.

Сети хранятся в раскладке «канал в конце», поэтому перестановки осей перед вниманием и после него исчезают.
Действие: словарь с полями t (вид), i (входы), o (выход) и параметрами. Вход сети имеет номер 0.
Поле act: [вид, множитель, добавка], множитель и добавка применяются после функции.
"""
import struct
import numpy as np

KINDS = {1: np.float32, 6: np.int32, 7: np.int64, 9: np.bool_, 11: np.float64}


# --- protobuf ---------------------------------------------------------------

def varint(b, i):
    x = s = 0
    while True:
        c = b[i]
        i += 1
        x |= (c & 127) << s
        if c < 128:
            return x, i
        s += 7


def fields(b):
    i = 0
    while i < len(b):
        key, i = varint(b, i)
        kind = key & 7
        if kind == 0:
            v, i = varint(b, i)
        elif kind == 2:
            n, i = varint(b, i)
            v, i = b[i:i + n], i + n
        elif kind in (1, 5):
            n = 8 if kind == 1 else 4
            v, i = b[i:i + n], i + n
        else:
            raise ValueError('неизвестный вид поля protobuf: %d' % kind)
        yield key >> 3, kind, v


def ints(v, kind):
    out, i = [], 0
    if kind == 0:
        out = [v]
    else:
        while i < len(v):
            x, i = varint(v, i)
            out.append(x)
    return [x - (1 << 64) if x >> 63 else x for x in out]


def tensor(b):
    dims, kind, raw, name, plain = [], 0, b'', '', []
    for f, k, v in fields(b):
        if f == 1:
            dims += ints(v, k)
        elif f == 2:
            kind = v
        elif f == 4:
            plain += struct.unpack('<%df' % (len(v) // 4), v)
        elif f in (5, 7):
            plain += ints(v, k)
        elif f == 8:
            name = v.decode()
        elif f == 9:
            raw = v
    if kind not in KINDS:
        raise ValueError('вид чисел %d не поддержан' % kind)
    a = np.frombuffer(raw, KINDS[kind]) if raw else np.array(plain, KINDS[kind])
    return name, a.reshape(dims)


def attribute(b):
    name, value, many, kind = '', None, [], 0
    for f, k, v in fields(b):
        if f == 1:
            name = v.decode()
        elif f == 2:
            value = struct.unpack('<f', v)[0]
        elif f == 3:
            value = ints(v, k)[0]
        elif f == 4:
            value = v.decode()
        elif f == 5:
            value = tensor(v)[1]
        elif f == 8:
            many += ints(v, k)
        elif f == 20:
            kind = v
    return name, many if kind == 7 else value


def load(path):
    """Узлы графа, постоянные и имя выхода. Переименования (Identity) убраны."""
    with open(path, 'rb') as file:
        graph = next(v for f, _, v in fields(file.read()) if f == 7)
    nodes, const, outputs = [], {}, []
    for f, _, v in fields(graph):
        if f == 5:
            name, a = tensor(v)
            const[name] = a
        elif f == 12:
            outputs.append(next(x.decode() for g, _, x in fields(v) if g == 1))
        elif f == 1:
            n = {'in': [], 'out': [], 'op': '', 'at': {}}
            for g, _, x in fields(v):
                if g == 1:
                    n['in'].append(x.decode())
                elif g == 2:
                    n['out'].append(x.decode())
                elif g == 4:
                    n['op'] = x.decode()
                elif g == 5:
                    k, a = attribute(x)
                    n['at'][k] = a
            nodes.append(n)
    alias, kept = {}, []
    for n in nodes:
        n['in'] = [alias.get(x, x) for x in n['in']]
        if n['op'] == 'Identity':
            alias[n['out'][0]] = n['in'][0]
        elif n['op'] == 'Constant':
            const[n['out'][0]] = n['at']['value']
        elif n['op'] == 'Reshape' and all(x in const for x in n['in']):
            const[n['out'][0]] = const[n['in'][0]].reshape(const[n['in'][1]])
        else:
            kept.append(n)
    return kept, const, [alias.get(x, x) for x in outputs]


# --- Сведение к крупным действиям -------------------------------------------

class Reader:
    def __init__(self, path):
        self.nodes, self.const, outputs = load(path)
        self.users = {}
        for n in self.nodes:
            for x in n['in']:
                self.users.setdefault(x, []).append(n)
        self.ops, self.of, self.done = [], {'x': {'o': 0}}, set()
        self.up, self.shapes = {}, set()
        for n in self.nodes:
            if id(n) not in self.done:
                self.step(n)
        last = self.of[outputs[0]]
        if last is not self.ops[-1]:
            raise ValueError('последнее действие не даёт выход сети')

    def new(self, t, sources, out, **more):
        op = dict(t=t, i=[self.of[x]['o'] for x in sources], o=len(self.ops) + 1, act=None, **more)
        self.ops.append(op)
        self.of[out] = op
        return op

    def only(self, name, *kinds):
        """Единственный потребитель, если он нужного вида."""
        u = self.users.get(name, [])
        if len(u) != 1 or u[0]['op'] not in kinds:
            raise ValueError('после %s ожидали %s, а там %s' % (name, kinds, [n['op'] for n in u]))
        self.done.add(id(u[0]))
        return u[0]

    def number(self, name):
        """Постоянное число или None."""
        a = self.const.get(name)
        return float(a.reshape(-1)[0]) if a is not None and a.size == 1 else None

    def pair(self, n):
        """Вход и постоянная часть узла Add или Mul."""
        a, b = n['in']
        return (b, a) if a in self.const else (a, b)

    def same(self, n, x):
        self.of[n['out'][0]] = self.of[x]

    def step(self, n):
        kind, out, at = n['op'], n['out'][0], n['at']
        x = n['in'][0]
        if kind == 'Shape' or x in self.shapes or x in self.const and kind in ('Unsqueeze', 'Concat'):
            self.shapes.add(out)       # вычисление размеров: они и так известны
        elif kind in ('Unsqueeze', 'Squeeze', 'Transpose') or kind == 'Reshape' and len(self.const.get(n['in'][1], ())) != 5:
            self.same(n, x)
        elif kind == 'Reshape':
            self.attention(n)
        elif kind == 'Conv':
            self.conv(n)
        elif kind == 'ConvTranspose':
            W = self.const[n['in'][1]]
            if at['strides'] != [2, 2] or W.shape[2:] != (2, 2) or at['pads'] != [0, 0, 0, 0] or at['group'] != 1:
                raise ValueError('такая обратная свёртка не поддержана')
            # Каждая точка входа даёт свои четыре точки выхода: четыре обычные матрицы.
            self.new('up', [x], out, W=W.transpose(2, 3, 1, 0).astype(np.float64), b=np.zeros(W.shape[1]))
        elif kind == 'MatMul':
            W = self.const[n['in'][1]].T
            self.new('conv', [x], out, W=W[:, None, None, :].astype(np.float64), b=np.zeros(W.shape[0]), s=[1, 1], p=[0, 0])
        elif kind == 'BatchNormalization':
            g, b, m, v = (self.const[y].astype(np.float64) for y in n['in'][1:5])
            op = self.bare(x)
            k = g / np.sqrt(v + at['epsilon'])
            self.scale(op, k)
            op['b'] += b - m * k
            self.same(n, x)
        elif kind == 'AveragePool':
            # Среднее по окну: послойная свёртка с одинаковыми весами.
            k = at['kernel_shape']
            if k != at['strides'] or any(at['pads']):
                raise ValueError('такое усреднение не поддержано')
            c = len(self.of[x]['b'])
            self.new('dw', [x], out, W=np.full((c, *k), 1 / (k[0] * k[1])), b=np.zeros(c), s=k, p=[0, 0])
        elif kind == 'Relu':
            self.act(n, x, 'relu')
        elif kind in ('Sigmoid', 'HardSigmoid'):
            self.gate(n, x)
        elif kind == 'GlobalAveragePool':
            self.squeeze(n)
        elif kind == 'Resize':
            f = self.const[n['in'][2]]
            if at.get('mode') != 'nearest' or f[2] != f[3] or f[0] != 1 or f[1] != 1:
                raise ValueError('такое увеличение не поддержано')
            self.up[out] = (x, int(f[2]))
        elif kind == 'Concat':
            parts = [self.up.get(y, (y, 1)) for y in n['in']]
            self.new('cat', [y for y, _ in parts], out, f=[f for _, f in parts])
        elif kind == 'ReduceMean':
            self.norm(n)
        elif kind == 'Softmax':
            self.act(n, x, 'softmax')
        elif kind in ('Add', 'Mul'):
            self.math(n)
        else:
            raise ValueError('действие %s не поддержано' % kind)

    def conv(self, n):
        x, W, at = n['in'][0], self.const[n['in'][1]].astype(np.float64), n['at']
        p = at['pads']
        if at['dilations'] != [1, 1] or p[:2] != p[2:]:
            raise ValueError('такая свёртка не поддержана')
        more = dict(b=np.zeros(W.shape[0]), s=at['strides'], p=p[:2])
        if at['group'] == 1:
            self.new('conv', [x], n['out'][0], W=W.transpose(0, 2, 3, 1), **more)
        elif at['group'] == W.shape[0] and W.shape[1] == 1:
            self.new('dw', [x], n['out'][0], W=W[:, 0], **more)
        else:
            raise ValueError('свёртка группами не поддержана')

    def bare(self, x):
        """Действие с весами, к которому ещё можно прибавить или домножить."""
        op = self.of[x]
        if 'W' not in op or op['act'] or len(self.users[x]) != 1:
            raise ValueError('после %s нельзя слить веса' % x)
        return op

    @staticmethod
    def scale(op, k):
        k = np.asarray(k, np.float64)
        axis = 2 if op['t'] == 'up' else 0
        op['W'] = op['W'] * (k.reshape([-1 if i == axis else 1 for i in range(op['W'].ndim)]) if k.ndim else k)
        op['b'] = op['b'] * k

    def act(self, n, x, kind):
        op = self.bare(x)
        op['act'] = [kind, 1., 0.]
        self.of[n['out'][0]] = op

    def gate(self, n, x):
        """Сигмоида сама по себе или умноженная на свой вход."""
        out, u = n['out'][0], self.users.get(n['out'][0], [])
        hard = n['op'] == 'HardSigmoid'
        if len(u) == 1 and u[0]['op'] == 'Mul' and sorted(u[0]['in']) == sorted([x, out]):
            op = self.of[x]
            if 'W' not in op or op['act'] or len(self.users[x]) != 2:
                raise ValueError('после %s нельзя поставить функцию' % x)
            if hard and (abs(n['at']['alpha'] - 1 / 6) > 1e-6 or n['at']['beta'] != .5):
                raise ValueError('непривычный HardSwish')
            op['act'] = ['hswish' if hard else 'swish', 1., 0.]
            self.done.add(id(u[0]))
            self.of[u[0]['out'][0]] = op
        elif hard:
            raise ValueError('отдельный HardSigmoid не поддержан')
        else:
            self.act(n, x, 'sigmoid')

    def squeeze(self, n):
        """Веса каналов по среднему: пара матриц, HardSigmoid и умножение, иногда с добавкой самого входа."""
        x, op = n['in'][0], {}
        y = n['out'][0]
        for k in '12':
            c = self.only(y, 'Conv')
            a = self.only(c['out'][0], 'Add')
            op['W' + k] = self.const[c['in'][1]][:, :, 0, 0].astype(np.float64)
            op['b' + k] = self.const[self.pair(a)[1]].reshape(-1).astype(np.float64)
            y = a['out'][0]
            if k == '1':
                y = self.only(y, 'Relu')['out'][0]
        h = self.only(y, 'HardSigmoid')
        m = self.only(h['out'][0], 'Mul')
        if x not in m['in']:
            raise ValueError('веса каналов умножаются не на свой вход')
        out, plus = m['out'][0], 0
        u = self.users[out]
        if len(u) == 1 and u[0]['op'] == 'Add' and x in u[0]['in']:
            self.done.add(id(u[0]))
            out, plus = u[0]['out'][0], 1
        self.new('se', [x], out, alpha=h['at']['alpha'], beta=h['at']['beta'], plus=plus, **op)

    def norm(self, n):
        x = n['in'][0]
        d = next(u for u in self.users[x] if u['op'] == 'Sub' and u['in'][1] == n['out'][0])
        self.done.add(id(d))
        by_kind = {u['op']: u for u in self.users[d['out'][0]]}
        if set(by_kind) != {'Pow', 'Div'}:
            raise ValueError('непривычное выравнивание')
        for u in by_kind.values():
            self.done.add(id(u))
        m = self.only(by_kind['Pow']['out'][0], 'ReduceMean')
        e = self.only(m['out'][0], 'Add')
        r = self.only(e['out'][0], 'Sqrt')
        if by_kind['Div']['in'][1] != r['out'][0]:
            raise ValueError('непривычное выравнивание')
        g = self.only(by_kind['Div']['out'][0], 'Mul')
        b = self.only(g['out'][0], 'Add')
        self.new('norm', [x], b['out'][0], eps=self.number(self.pair(e)[1]), g=self.const[self.pair(g)[1]].reshape(-1).astype(np.float64),
                 b=self.const[self.pair(b)[1]].reshape(-1).astype(np.float64))

    def attention(self, n):
        """Внимание целиком: от общей матрицы qkv до склейки голов."""
        _, _, three, heads, dim = self.const[n['in'][1]].tolist()
        t = self.only(n['out'][0], 'Transpose')
        if three != 3 or t['at']['perm'] != [2, 0, 3, 1, 4]:
            raise ValueError('непривычное внимание')
        part = {}
        for s in self.users[t['out'][0]]:
            self.done.add(id(s))
            part[s['at']['starts'][0]] = self.only(s['out'][0], 'Squeeze')['out'][0]
        m = self.only(part[0], 'Mul')
        k = self.number(self.pair(m)[1])
        z = self.only(m['out'][0], 'Add')
        if self.number(self.pair(z)[1]) != 0 or self.only(part[1], 'Transpose')['at']['perm'] != [0, 1, 3, 2]:
            raise ValueError('непривычное внимание')
        s = self.only(z['out'][0], 'MatMul')
        f = self.only(s['out'][0], 'Softmax')
        v = self.only(f['out'][0], 'MatMul')
        if v['in'][1] != part[2]:
            raise ValueError('непривычное внимание')
        self.done.add(id(v))
        p = self.only(v['out'][0], 'Transpose')
        r = self.only(p['out'][0], 'Reshape')
        self.new('attn', [n['in'][0]], r['out'][0], heads=heads, dim=dim, k=k)

    def math(self, n):
        x, y = self.pair(n)
        out, add = n['out'][0], n['op'] == 'Add'
        if y not in self.const:
            if not add:
                raise ValueError('умножение двух картинок не поддержано')
            (a, fa), (b, fb) = (self.up.get(z, (z, 1)) for z in (x, y))
            if fa > 1:
                a, fa, b, fb = b, fb, a, fa
            if fa > 1 or fb > 2:
                raise ValueError('такое сложение не поддержано')
            self.new('add', [a, b], out, f=fb)
            return
        c, k = self.const[y].reshape(-1).astype(np.float64), self.number(y)
        op = self.of[x]
        if add and not c.any():
            self.of[out] = op
            return
        if len(self.users[x]) != 1:
            raise ValueError('после %s нельзя слить число' % x)
        if op.get('act'):
            if k is None:
                raise ValueError('после функции можно слить только одно число')
            op['act'] = [op['act'][0], op['act'][1] * (1 if add else k), op['act'][2] + k if add else op['act'][2] * k]
        elif add:
            op['b'] = op['b'] + (c if k is None or len(op['b']) == 1 else k)
        else:
            self.scale(op, k if k is not None else c)
        self.of[out] = op


def merge(ops):
    """Две матрицы подряд без функции между ними: одна матрица, если так весов меньше."""
    while True:
        users = {}
        for op in ops:
            for x in op['i']:
                users.setdefault(x, []).append(op)
        for a in ops:
            b = users.get(a['o'], [None])[0]
            if b is None or len(users[a['o']]) != 1 or a['act'] or any(o['t'] != 'conv' or o['W'].shape[1:3] != (1, 1) for o in (a, b)):
                continue
            W = b['W'][:, 0, 0] @ a['W'][:, 0, 0]
            if W.size < a['W'].size + b['W'].size:
                b.update(W=W[:, None, None], b=b['b'] + b['W'][:, 0, 0] @ a['b'], i=a['i'])
                ops.remove(a)
                break
        else:
            break
    # Номера снова подряд: в файле номер выхода равен месту действия.
    names = {0: 0, **{op['o']: k + 1 for k, op in enumerate(ops)}}
    for op in ops:
        op['i'], op['o'] = [names[x] for x in op['i']], names[op['o']]
    return ops


def read(path):
    ops = merge(Reader(path).ops)
    for op in ops:
        for key in ('W', 'W1', 'W2'):
            if key in op:
                # Веса умерших каналов (1e-19 рядом с единицами) на ответ не влияют, а произведения с ними
                # выходят за край нормальных чисел, и такой слой Intel считает в сто раз дольше.
                W = op[key]
                op[key] = np.where(np.abs(W) < np.abs(W).max() * 1e-8, 0, W)
    return ops
