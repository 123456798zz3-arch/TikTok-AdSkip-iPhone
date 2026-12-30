#import "Menu.h"
#import "Log.h"
#import "Main.h"
#import "Reach.h"
#import "Region.h"
#import "Screen.h"
#import "Skip.h"
#import "Stats.h"
#import <objc/message.h>
#import <objc/runtime.h>

static NSString *const ROW = @"AdSkip";
/** Так TikTok называет вид строки «значок, название, стрелка». */
static NSInteger const PLAIN = 99;

/** Так создаются строки настроек. Объявлено здесь, чтобы компилятор верно считал ссылки на объект. */
@interface NSObject (AdSkipForeignRow)
- (instancetype)initWithIdentifier:(NSString *)identifier;
- (instancetype)initWithPluginContext:(id)context;
@end

@implementation AdSkipMenu

+ (void)open {
    UIAlertController *sheet = [UIAlertController alertControllerWithTitle:[NSString stringWithFormat:@"TikTok AdSkip, версия %@", AdSkipVersion] message:AdSkipStats.line preferredStyle:UIAlertControllerStyleActionSheet];
    [sheet addAction:[UIAlertAction actionWithTitle:@"Скачать без водяного знака" style:UIAlertActionStyleDefault handler:^(UIAlertAction *a) { [AdSkipSkip save]; }]];
    [sheet addAction:[UIAlertAction actionWithTitle:@"Пожаловаться на пропуск" style:UIAlertActionStyleDefault handler:^(UIAlertAction *a) { [AdSkipSkip complain]; }]];
    [sheet addAction:[UIAlertAction actionWithTitle:[@"Страна: " stringByAppendingString:AdSkipRegion.label] style:UIAlertActionStyleDefault handler:^(UIAlertAction *a) { [AdSkipRegion ask]; }]];
    [sheet addAction:[UIAlertAction actionWithTitle:@"Отчёт о самом моде" style:UIAlertActionStyleDefault handler:^(UIAlertAction *a) { [AdSkipSkip diagnose:@"отчёт о самом моде"]; }]];
    [sheet addAction:[UIAlertAction actionWithTitle:@"Закрыть" style:UIAlertActionStyleCancel handler:nil]];
    [AdSkipScreen open:sheet];
}

// --- Касание тремя пальцами ---------------------------------------------

+ (void)listen {
    [NSNotificationCenter.defaultCenter addObserverForName:UIWindowDidBecomeKeyNotification object:nil queue:NSOperationQueue.mainQueue usingBlock:^(NSNotification *n) { [self watch:n.object]; }];
    if (AdSkipScreen.window) [self watch:AdSkipScreen.window];
}

+ (void)watch:(UIWindow *)w {
    static char mark;
    if (![w isKindOfClass:UIWindow.class] || objc_getAssociatedObject(w, &mark)) return;
    UILongPressGestureRecognizer *press = [[UILongPressGestureRecognizer alloc] initWithTarget:self action:@selector(pressed:)];
    press.numberOfTouchesRequired = 3;
    press.minimumPressDuration = .5;
    press.cancelsTouchesInView = NO;
    press.delegate = (id<UIGestureRecognizerDelegate>)self;
    [w addGestureRecognizer:press];
    objc_setAssociatedObject(w, &mark, press, OBJC_ASSOCIATION_RETAIN_NONATOMIC);
}

+ (void)pressed:(UILongPressGestureRecognizer *)press {
    if (press.state != UIGestureRecognizerStateBegan) return;
    [[UIImpactFeedbackGenerator new] impactOccurred];
    [self open];
}

/** Жесты TikTok продолжают работать, как работали. */
+ (BOOL)gestureRecognizer:(UIGestureRecognizer *)a shouldRecognizeSimultaneouslyWithGestureRecognizer:(UIGestureRecognizer *)b {
    return YES;
}

// --- Строка в настройках ------------------------------------------------

static id rowModel(id own);

/**
 * Строки настроек TikTok описывает объектами: в каждом модель строки и ответ на нажатие. Такой объект делаем на ходу, наследником его же
 * класса. Если хоть чего-то не хватает, строки просто не будет.
 */
static Class rowClass(void) {
    static Class made;
    if (made) return made;
    Class base = NSClassFromString(@"TTKSettingsBaseCellPlugin");
    SEL model = NSSelectorFromString(@"itemModel"), tap = NSSelectorFromString(@"didSelectItemAtIndex:");
    if (!fits(base, model, @"@@:") || !fits(base, tap, @"v@:q") || !fits(base, @selector(initWithPluginContext:), @"@@:@")) return nil;
    Class c = objc_allocateClassPair(base, "AdSkipSettingsRow", 0);
    if (!c) return nil;
    class_addMethod(c, model, imp_implementationWithBlock(^id(id own) { return rowModel(own); }), "@@:");
    class_addMethod(c, tap, imp_implementationWithBlock(^(id own, long long at) { [AdSkipMenu open]; }), "v@:q");
    objc_registerClassPair(c);
    return made = c;
}

static id rowModel(id own) {
    static char mark;
    id model = objc_getAssociatedObject(own, &mark);
    if (model) return model;
    Class type = NSClassFromString(@"AWESettingItemModel");
    if (!fits(type, @selector(initWithIdentifier:), @"@@:@")) return nil;
    model = [[type alloc] initWithIdentifier:ROW];
    if (!model) return nil;
    UIImage *icon = [UIImage systemImageNamed:@"forward.end.alt"];
    for (NSArray *pair in @[@[@"setTitle:", @"AdSkip"], @[@"setDetail:", @""], @[@"setIconImage:", (id)icon ?: NSNull.null]]) {
        SEL set = NSSelectorFromString(pair[0]);
        if (pair[1] != NSNull.null && fits(type, set, @"v@:@")) ((void (*)(id, SEL, id))objc_msgSend)(model, set, pair[1]);
    }
    SEL kind = NSSelectorFromString(@"setType:");
    if (fits(type, kind, @"v@:q") || fits(type, kind, @"v@:Q")) ((void (*)(id, SEL, NSInteger))objc_msgSend)(model, kind, PLAIN);
    objc_setAssociatedObject(own, &mark, model, OBJC_ASSOCIATION_RETAIN_NONATOMIC);
    return model;
}

/** Список строк раздела «Аккаунт» с нашей первой. */
static NSArray *withRow(id section, id rows) {
    if (![rows isKindOfClass:NSArray.class] || ![rows count] || ![askText(section, @[@"sectionIdentifier"]) isEqualToString:@"account"]) return rows;
    Class type = rowClass();
    for (id one in rows) if (!type || [one isKindOfClass:type]) return rows;
    id row = [[type alloc] initWithPluginContext:ask(section, @[@"context"])];
    if (!row || !rowModel(row)) return rows;
    NSMutableArray *all = [NSMutableArray arrayWithObject:row];
    [all addObjectsFromArray:rows];
    return all;
}

+ (void)install {
    Class section = NSClassFromString(@"AWESettingsNormalSectionViewModel");
    SEL set = NSSelectorFromString(@"setModelsArray:");
    hook(section, set, @"v@:@", ^id(IMP old) {
        return ^(id own, id rows) {
            __block id all = rows;
            safely(@"строка в настройках", ^{ all = withRow(own, rows); });
            ((void (*)(id, SEL, id))old)(own, set, all);
        };
    });
}

@end
