#import "Note.h"
#import "Log.h"
#import "Screen.h"

/** Сколько секунд висят сообщение о ролике, кнопки на паузе и итог. */
static NSTimeInterval const STAYS = 3.5, QUIET = 6, LONGER = 5;
/** Второе касание подряд предназначалось прошлому сообщению: новое стоит на том же месте. */
static long long const TWICE = 400;
/** Сообщения стоят ниже вкладок ленты и в стороне от кнопок справа и подписи внизу. */
static CGFloat const TOP = 60, HIGH = 44, SIDE = 12;

typedef NS_ENUM(NSInteger, AdSkipSort) {AdSkipNothing, AdSkipWords, AdSkipHint, AdSkipGoing, AdSkipDone};

@implementation AdSkipAction

+ (instancetype)named:(NSString *)text run:(void (^)(void))run {
    AdSkipAction *a = [self new];
    a->_text = [text copy];
    a->_run = [run copy];
    return a;
}

@end

/** Столбик сообщений. Касания мимо них проходят насквозь, в TikTok. */
@interface AdSkipColumn : UIStackView
@end

@implementation AdSkipColumn

- (UIView *)hitTest:(CGPoint)at withEvent:(UIEvent *)event {
    UIView *hit = [super hitTest:at withEvent:event];
    return hit == self ? nil : hit;
}

@end

/** Место для одного сообщения. Новое сменяет прошлое. */
@interface AdSkipSpot : NSObject
@property AdSkipSort kind;
@property (nullable) UIView *box;
@property (nullable) UILabel *words;
@property NSUInteger turn;
/** Что отменит «Отмена». Плашка хода одна на всех, и кнопка относится к тому, о чём сейчас слова. */
@property (copy, nullable) void (^cancel)(void);
@end

@implementation AdSkipSpot
@end

@implementation AdSkipNote

static AdSkipColumn *column;
static void hide(AdSkipSpot *s);

static AdSkipSpot *clipSpot(void) {
    static AdSkipSpot *s;
    if (!s) s = [AdSkipSpot new];
    return s;
}

static AdSkipSpot *otherSpot(void) {
    static AdSkipSpot *s;
    if (!s) s = [AdSkipSpot new];
    return s;
}

// --- Вид ----------------------------------------------------------------

static UIColor *shade(CGFloat alpha) {
    return [UIColor colorWithRed:32 / 255. green:33 / 255. blue:36 / 255. alpha:alpha];
}

static UIView *pill(CGFloat alpha, CGFloat height) {
    UIView *v = [UIView new];
    v.backgroundColor = shade(alpha);
    v.layer.cornerRadius = height / 2;
    v.layer.cornerCurve = kCACornerCurveContinuous;
    v.layer.borderWidth = 1 / UIScreen.mainScreen.scale;
    v.layer.borderColor = [UIColor colorWithWhite:1 alpha:.2].CGColor;
    v.translatesAutoresizingMaskIntoConstraints = NO;
    return v;
}

static UIButton *button(AdSkipAction *a, UIColor *color, CGFloat size, void (^before)(void)) {
    long long since = nowMs();
    UIButton *b = [UIButton buttonWithType:UIButtonTypeSystem primaryAction:[UIAction actionWithTitle:a.text image:nil identifier:nil handler:^(UIAction *x) {
        if (nowMs() - since < TWICE) return;
        before();
        safely(a.text, a.run);
    }]];
    b.titleLabel.font = [UIFont systemFontOfSize:size weight:UIFontWeightMedium];
    [b setTitleColor:color forState:UIControlStateNormal];
    b.translatesAutoresizingMaskIntoConstraints = NO;
    [b.heightAnchor constraintEqualToConstant:HIGH].active = YES;
    [b setContentCompressionResistancePriority:UILayoutPriorityRequired forAxis:UILayoutConstraintAxisHorizontal];
    return b;
}

/** Слова и, если есть, одна кнопка справа. */
static UIView *line(AdSkipSpot *spot, NSString *text, AdSkipAction *action) {
    UIView *v = pill(.88, HIGH);
    UILabel *words = [UILabel new];
    words.text = text;
    words.textColor = UIColor.whiteColor;
    // Чтобы плашка не дёргалась, пока растёт число.
    words.font = [UIFont monospacedDigitSystemFontOfSize:14 weight:UIFontWeightRegular];
    words.translatesAutoresizingMaskIntoConstraints = NO;
    [words setContentCompressionResistancePriority:UILayoutPriorityDefaultHigh forAxis:UILayoutConstraintAxisHorizontal];
    [v addSubview:words];
    [v.heightAnchor constraintEqualToConstant:HIGH].active = YES;
    [words.leadingAnchor constraintEqualToAnchor:v.leadingAnchor constant:16].active = YES;
    [words.centerYAnchor constraintEqualToAnchor:v.centerYAnchor].active = YES;
    spot.words = words;
    if (!action) {
        [words.trailingAnchor constraintEqualToAnchor:v.trailingAnchor constant:-16].active = YES;
        return v;
    }
    UIButton *b = button(action, [UIColor colorWithRed:127 / 255. green:214 / 255. blue:1 alpha:1], 14, ^{ hide(spot); });
    [v addSubview:b];
    [b.leadingAnchor constraintEqualToAnchor:words.trailingAnchor constant:14].active = YES;
    [b.trailingAnchor constraintEqualToAnchor:v.trailingAnchor constant:-16].active = YES;
    [b.centerYAnchor constraintEqualToAnchor:v.centerYAnchor].active = YES;
    return v;
}

/** Столбик живёт в главном окне. TikTok может завести новое окно или открыть экран поверх, поэтому место проверяем каждый раз. */
static BOOL seat(void) {
    UIWindow *w = AdSkipScreen.window;
    if (!w) return NO;
    if (!column) {
        column = [AdSkipColumn new];
        column.axis = UILayoutConstraintAxisVertical;
        column.alignment = UIStackViewAlignmentCenter;
        column.spacing = 8;
        column.translatesAutoresizingMaskIntoConstraints = NO;
    }
    if (column.superview != w) {
        [column removeFromSuperview];
        [w addSubview:column];
        [NSLayoutConstraint activateConstraints:@[
            [column.topAnchor constraintEqualToAnchor:w.safeAreaLayoutGuide.topAnchor constant:TOP],
            [column.leadingAnchor constraintEqualToAnchor:w.leadingAnchor constant:SIDE],
            [column.trailingAnchor constraintEqualToAnchor:w.trailingAnchor constant:-SIDE],
        ]];
    }
    [w bringSubviewToFront:column];
    return YES;
}

static void hide(AdSkipSpot *s) {
    s.turn++;
    s.kind = AdSkipNothing;
    [s.box removeFromSuperview];
    s.box = nil;
    s.words = nil;
}

static void stay(AdSkipSpot *s, NSTimeInterval seconds) {
    NSUInteger turn = ++s.turn;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(seconds * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
        if (s.turn == turn) hide(s);
    });
}

static void put(AdSkipSpot *s, AdSkipSort kind, UIView *box, CGFloat alpha, NSTimeInterval seconds) {
    UILabel *words = s.words;
    hide(s);
    if (!seat()) return;
    // Сообщение о ролике стоит ниже остальных.
    if (s == clipSpot()) [column addArrangedSubview:box];
    else [column insertArrangedSubview:box atIndex:0];
    s.box = box;
    s.words = words;
    s.kind = kind;
    box.alpha = 0;
    [UIView animateWithDuration:.18 delay:0 options:UIViewAnimationOptionAllowUserInteraction animations:^{ box.alpha = alpha; } completion:nil];
    stay(s, seconds);
}

// --- О ролике -----------------------------------------------------------

+ (void)clip:(NSString *)text action:(AdSkipAction *)action {
    AdSkipSpot *s = clipSpot();
    put(s, AdSkipWords, line(s, text, action), 1, STAYS);
}

+ (BOOL)hint:(NSArray<AdSkipAction *> *)actions {
    AdSkipSpot *s = clipSpot();
    if (s.kind == AdSkipWords) return NO;
    UIView *v = pill(.92, HIGH - 8);
    UIStackView *row = [UIStackView new];
    row.translatesAutoresizingMaskIntoConstraints = NO;
    row.spacing = 0;
    for (AdSkipAction *a in actions) {
        if (row.arrangedSubviews.count) {
            UIView *gap = [UIView new];
            gap.backgroundColor = [UIColor colorWithWhite:1 alpha:.2];
            gap.translatesAutoresizingMaskIntoConstraints = NO;
            [gap.widthAnchor constraintEqualToConstant:1 / UIScreen.mainScreen.scale].active = YES;
            [gap.heightAnchor constraintEqualToConstant:18].active = YES;
            [row addArrangedSubview:gap];
        }
        UIButton *b = button(a, UIColor.whiteColor, 13, ^{ hide(s); });
        // Сама плашка низкая, а нажать можно на всю высоту строки.
        [b.widthAnchor constraintEqualToConstant:ceil(b.intrinsicContentSize.width) + 28].active = YES;
        [row addArrangedSubview:b];
    }
    row.alignment = UIStackViewAlignmentCenter;
    UIView *box = [UIView new];
    box.translatesAutoresizingMaskIntoConstraints = NO;
    [box addSubview:v];
    [box addSubview:row];
    [NSLayoutConstraint activateConstraints:@[
        [box.heightAnchor constraintEqualToConstant:HIGH],
        [v.heightAnchor constraintEqualToConstant:HIGH - 8],
        [v.centerYAnchor constraintEqualToAnchor:box.centerYAnchor],
        [v.leadingAnchor constraintEqualToAnchor:box.leadingAnchor],
        [v.trailingAnchor constraintEqualToAnchor:box.trailingAnchor],
        [row.leadingAnchor constraintEqualToAnchor:box.leadingAnchor],
        [row.trailingAnchor constraintEqualToAnchor:box.trailingAnchor],
        [row.topAnchor constraintEqualToAnchor:box.topAnchor],
        [row.bottomAnchor constraintEqualToAnchor:box.bottomAnchor],
    ]];
    put(s, AdSkipHint, box, .95, QUIET);
    return YES;
}

+ (void)resumed {
    if (clipSpot().kind == AdSkipHint) hide(clipSpot());
}

+ (void)left {
    hide(clipSpot());
}

// --- Обо всём остальном -------------------------------------------------

+ (void)going:(NSString *)text cancel:(void (^)(void))cancel {
    AdSkipSpot *s = otherSpot();
    s.cancel = cancel;
    if (s.kind != AdSkipGoing) put(s, AdSkipGoing, line(s, text, [AdSkipAction named:@"Отмена" run:^{ if (s.cancel) s.cancel(); }]), 1, LONGER);
    s.words.text = text;
    // Пока работа идёт, о ней напоминают. Замолчала совсем: сообщение уйдёт само.
    stay(s, 30);
}

+ (void)done:(NSString *)text action:(AdSkipAction *)action {
    [self done:text action:action stays:LONGER];
}

+ (void)done:(NSString *)text action:(AdSkipAction *)action stays:(NSTimeInterval)seconds {
    AdSkipSpot *s = otherSpot();
    s.cancel = nil;
    put(s, AdSkipDone, line(s, text, action), 1, seconds);
}

+ (void)stopped {
    otherSpot().cancel = nil;
    if (otherSpot().kind == AdSkipGoing) hide(otherSpot());
}

@end
