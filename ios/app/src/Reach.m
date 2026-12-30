#import "Reach.h"
#import "Log.h"
#import <objc/message.h>
#import <objc/runtime.h>

/** Первая буква типа без пометок вроде const. */
static char letter(const char *type) {
    while (*type && strchr("rnNoORVA", *type)) type++;
    return *type == 'c' ? 'B' : *type;
}

static NSString *shapeOf(Method m) {
    NSMutableString *out = [NSMutableString string];
    char *type = method_copyReturnType(m);
    [out appendFormat:@"%c", letter(type)];
    free(type);
    for (unsigned i = 0, n = method_getNumberOfArguments(m); i < n; i++) {
        type = method_copyArgumentType(m, i);
        [out appendFormat:@"%c", type ? letter(type) : '?'];
        free(type);
    }
    return out;
}

static id answer(id object, SEL name) {
    Method m = class_getInstanceMethod(object_getClass(object), name);
    if (!m || method_getNumberOfArguments(m) != 2) return nil;
    char *type = method_copyReturnType(m);
    const char *t = type;
    while (*t && strchr("rnNoORVA", *t)) t++;
    char kind = *t;
    free(type);
#define NUMBER(c, T) case c: return @(((T (*)(id, SEL))objc_msgSend)(object, name));
    switch (kind) {
        case '@': case '#': return ((id (*)(id, SEL))objc_msgSend)(object, name);
        NUMBER('B', bool)
        NUMBER('c', signed char)
        NUMBER('C', unsigned char)
        NUMBER('s', short)
        NUMBER('S', unsigned short)
        NUMBER('i', int)
        NUMBER('I', unsigned int)
        NUMBER('l', int)
        NUMBER('L', unsigned int)
        NUMBER('q', long long)
        NUMBER('Q', unsigned long long)
        NUMBER('f', float)
        NUMBER('d', double)
        default: return nil;
    }
#undef NUMBER
}

id ask(id object, NSArray<NSString *> *names) {
    if (!object) return nil;
    for (NSString *name in names) {
        id value = answer(object, NSSelectorFromString(name));
        if (value && value != NSNull.null) return value;
    }
    return nil;
}

NSString *askText(id object, NSArray<NSString *> *names) {
    for (NSString *name in names) {
        id value = ask(object, @[name]);
        if ([value isKindOfClass:NSString.class] && [value length]) return value;
    }
    return nil;
}

NSArray *askList(id object, NSArray<NSString *> *names) {
    for (NSString *name in names) {
        id value = ask(object, @[name]);
        if ([value isKindOfClass:NSOrderedSet.class]) value = [value array];
        // Списки TikTok могут меняться в других потоках.
        if ([value isKindOfClass:NSArray.class] && [value count]) return [value copy];
    }
    return nil;
}

double askNumber(id object, NSArray<NSString *> *names, double other) {
    for (NSString *name in names) {
        id value = ask(object, @[name]);
        if ([value isKindOfClass:NSNumber.class] || [value isKindOfClass:NSString.class] && [value length]) return [value doubleValue];
    }
    return other;
}

BOOL fits(Class type, SEL name, NSString *shape) {
    Method m = type ? class_getInstanceMethod(type, name) : NULL;
    return m && [shapeOf(m) isEqualToString:shape];
}

// --- Свойства -----------------------------------------------------------

@implementation AdSkipProperty {
    Ivar _place;
}

- (instancetype)initWithProperty:(objc_property_t)p of:(Class)type {
    if (!(self = [super init])) return nil;
    _name = @(property_getName(p));
    NSString *facts = @(property_getAttributes(p) ?: "");
    NSArray<NSString *> *parts = [facts componentsSeparatedByString:@","];
    _code = parts[0].length > 1 ? [parts[0] substringWithRange:NSMakeRange(1, 1)] : @"?";
    NSArray<NSString *> *quoted = [parts[0] componentsSeparatedByString:@"\""];
    _kind = quoted.count > 1 ? quoted[1] : @"";
    // Без пометки о владении переменная может указывать на уже удалённый объект. Списки только для чтения такими не бывают.
    BOOL held = [parts containsObject:@"&"] || [parts containsObject:@"C"] || [parts containsObject:@"W"] || [parts containsObject:@"R"] && [_kind hasSuffix:@"Array"];
    if ([_code isEqualToString:@"@"] && held && [parts.lastObject hasPrefix:@"V"]) _place = class_getInstanceVariable(type, [parts.lastObject substringFromIndex:1].UTF8String);
    return self;
}

- (id)valueIn:(id)object {
    return _place ? object_getIvar(object, _place) : nil;
}

@end

NSArray<AdSkipProperty *> *propertiesOf(Class type) {
    NSMutableArray<AdSkipProperty *> *out = [NSMutableArray array];
    for (Class c = type; c && c != NSObject.class; c = class_getSuperclass(c)) {
        if ([@(class_getName(c)) hasPrefix:@"UI"]) break;
        unsigned n = 0;
        objc_property_t *all = class_copyPropertyList(c, &n);
        for (unsigned i = 0; i < n; i++) [out addObject:[[AdSkipProperty alloc] initWithProperty:all[i] of:c]];
        free(all);
    }
    return out;
}

/** О чём спрашиваем TikTok. Остальные сотни методов в отчёте не нужны. */
static NSString *const TOPICS = @"seek|play|pause|time|durat|aweme|model|contain|video|url|isads|adinfo|live|list|datasource|datacontroller|scroll|display|itemid";
static NSUInteger const MOST = 220;

NSString *describe(Class type) {
    NSRegularExpression *topic = [NSRegularExpression regularExpressionWithPattern:TOPICS options:NSRegularExpressionCaseInsensitive error:NULL];
    NSMutableArray<NSString *> *out = [NSMutableArray array];
    unsigned n = 0;
    Method *all = class_copyMethodList(type, &n);
    for (unsigned i = 0; i < n; i++) {
        NSString *name = NSStringFromSelector(method_getName(all[i]));
        if ([topic firstMatchInString:name options:0 range:NSMakeRange(0, name.length)]) [out addObject:[NSString stringWithFormat:@"%@ %@", name, shapeOf(all[i])]];
    }
    free(all);
    [out sortUsingSelector:@selector(compare:)];
    NSString *more = out.count > MOST ? [NSString stringWithFormat:@" и ещё %lu", (unsigned long)(out.count - MOST)] : @"";
    if (more.length) [out removeObjectsInRange:NSMakeRange(MOST, out.count - MOST)];
    return [NSString stringWithFormat:@"предок %@, методов %u, похожие: %@%@", NSStringFromClass(class_getSuperclass(type)), n, [out componentsJoinedByString:@", "], more];
}

// --- Подмена ------------------------------------------------------------

static NSMutableArray<NSString *> *notes(void) {
    static NSMutableArray<NSString *> *all;
    static dispatch_once_t once;
    dispatch_once(&once, ^{ all = [NSMutableArray array]; });
    return all;
}

NSArray<NSString *> *hookNotes(void) {
    @synchronized (notes()) { return [notes() copy]; }
}

static BOOL note(Class type, SEL name, NSString *what) {
    NSString *line = [NSString stringWithFormat:@"%@%@ %@: %@", type && class_isMetaClass(type) ? @"+" : @"-", type ? NSStringFromClass(type) : @"?", NSStringFromSelector(name), what];
    @synchronized (notes()) { [notes() addObject:line]; }
    return [what isEqualToString:@"стоит"];
}

BOOL hook(Class type, SEL name, NSString *shape, id (^make)(IMP old)) {
    Method m = type ? class_getInstanceMethod(type, name) : NULL;
    if (!m) return note(type, name, type ? @"нет метода" : @"нет класса");
    NSString *real = shapeOf(m);
    if (![real isEqualToString:shape]) return note(type, name, [@"другие типы: " stringByAppendingString:real]);
    IMP fresh = imp_implementationWithBlock(make(method_getImplementation(m)));
    // Метод может быть описан у предка. Тогда новый кладём только в сам класс, чтобы не задеть соседей.
    if (!class_addMethod(type, name, fresh, method_getTypeEncoding(m))) method_setImplementation(m, fresh);
    return note(type, name, @"стоит");
}
