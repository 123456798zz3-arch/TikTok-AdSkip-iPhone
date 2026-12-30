#import "Region.h"
#import "Log.h"
#import "Note.h"
#import "Reach.h"
#import "Screen.h"
#import <CoreTelephony/CTCarrier.h>
#import <CoreTelephony/CTTelephonyNetworkInfo.h>
#import <objc/runtime.h>

typedef struct {
    __unsafe_unretained NSString *name, *iso, *mcc, *mnc, *carrier;
} AdSkipCountry;

/** Те же страны, что в моде для Android. Первая стоит сама, когда телефон российский: там есть ролики на русском. */
static AdSkipCountry const ALL[] = {
    {@"Казахстан", @"kz", @"401", @"01", @"Beeline KZ"},
    {@"Беларусь", @"by", @"257", @"01", @"A1 BY"},
    {@"Армения", @"am", @"283", @"05", @"Viva"},
    {@"Турция", @"tr", @"286", @"01", @"TURKCELL"},
};
static NSUInteger const COUNT = sizeof ALL / sizeof *ALL;
/** Настройка: пусто — мод решает сам, минус — страну не менять, иначе код страны. */
static NSString *const KEY = @"AdSkipRegion", *const OFF = @"-", *const RUSSIA = @"ru", *const CODE = @"250";
/** Часовые пояса России. */
static NSString *const ZONES = @" Europe/Moscow Europe/Kaliningrad Europe/Samara Europe/Volgograd Europe/Saratov Europe/Astrakhan Europe/Ulyanovsk Europe/Kirov Europe/Simferopol"
    " Asia/Yekaterinburg Asia/Omsk Asia/Novosibirsk Asia/Barnaul Asia/Tomsk Asia/Novokuznetsk Asia/Krasnoyarsk Asia/Irkutsk Asia/Chita Asia/Yakutsk Asia/Vladivostok"
    " Asia/Magadan Asia/Sakhalin Asia/Kamchatka Asia/Anadyr Asia/Srednekolymsk Asia/Khandyga Asia/Ust-Nera ";

/** Страна, которую называем с самого запуска. NULL: ничего не меняем. */
static AdSkipCountry const *now;
static BOOL russian;

static NSString *choice(void) {
    NSString *saved = [NSUserDefaults.standardUserDefaults stringForKey:KEY];
    return saved ?: @"";
}

static AdSkipCountry const *find(NSString *iso) {
    for (NSUInteger i = 0; i < COUNT; i++) if ([ALL[i].iso isEqualToString:iso]) return &ALL[i];
    return NULL;
}

@implementation AdSkipRegion

/** Решает карта. Новые iOS про неё не говорят, тогда решает часовой пояс: он меняется вместе с местом, где человек живёт. */
static BOOL fromRussia(void) {
    BOOL told = NO;
#pragma clang diagnostic push
#pragma clang diagnostic ignored "-Wdeprecated-declarations"
    for (CTCarrier *card in [[CTTelephonyNetworkInfo new] serviceSubscriberCellularProviders].allValues) {
        NSString *iso = card.isoCountryCode, *mcc = card.mobileCountryCode;
        if ([iso.lowercaseString isEqualToString:RUSSIA] || [mcc isEqualToString:CODE]) return YES;
        told |= iso.length == 2 && ![iso isEqualToString:@"--"];
    }
#pragma clang diagnostic pop
    return !told && [ZONES containsString:[NSString stringWithFormat:@" %@ ", NSTimeZone.systemTimeZone.name]];
}

/** Та же буква, что была: где-то TikTok ждёт страну большими буквами, где-то маленькими. */
static NSString *like(id real, NSString *iso) {
    return [real isKindOfClass:NSString.class] && [real isEqualToString:[real uppercaseString]] ? iso.uppercaseString : iso;
}

/** Ответ на вопрос без параметров. make получает настоящий ответ. */
static void answer(Class type, NSString *name, id (^make)(id real)) {
    SEL ask = NSSelectorFromString(name);
    if (!type || !class_getInstanceMethod(type, ask)) return;
    hook(type, ask, @"@@:", ^id(IMP old) {
        return ^id(id own) { return make(((id (*)(id, SEL))old)(own, ask)); };
    });
}

/** Тот же вопрос могут задавать и классу, и объекту. */
static void both(NSString *type, NSArray<NSString *> *names, id (^make)(id real)) {
    Class c = NSClassFromString(type);
    for (NSString *name in names) {
        answer(c, name, make);
        if (c) answer(object_getClass(c), name, make);
    }
}

/** Общие сведения, которые TikTok кладёт в каждый запрос. Меняем только то, что там уже есть. */
static id patched(id real) {
    if (![real isKindOfClass:NSDictionary.class]) return real;
    NSMutableDictionary *out = nil;
    for (NSString *key in @[@"region", @"sys_region", @"residence", @"current_region", @"carrier_region", @"op_region", @"store_region", @"carrier_region_v2"]) {
        id was = real[key];
        if (![was isKindOfClass:NSString.class] || ![was length]) continue;
        if (!out) out = [real mutableCopy];
        out[key] = like(was, now->iso);
    }
    if ([real[@"mcc_mnc"] isKindOfClass:NSString.class]) {
        if (!out) out = [real mutableCopy];
        out[@"mcc_mnc"] = [now->mcc stringByAppendingString:now->mnc];
    }
    return out ?: real;
}

+ (void)install {
    NSString *own = choice();
    russian = fromRussia();
    now = !own.length ? russian ? &ALL[0] : NULL : find(own);
    say(@"страна: %@", self.about);
    if (!now) return;
    Class card = CTCarrier.class;
    answer(card, @"isoCountryCode", ^id(id real) { return now->iso; });
    answer(card, @"mobileCountryCode", ^id(id real) { return now->mcc; });
    answer(card, @"mobileNetworkCode", ^id(id real) { return now->mnc; });
    answer(card, @"carrierName", ^id(id real) { return now->carrier; });
    id (^big)(id) = ^id(id real) { return now->iso.uppercaseString; };
    id (^same)(id) = ^id(id real) { return like(real, now->iso); };
    both(@"TIKTOKRegionManager", @[@"region", @"currentRegionV2", @"storeRegion", @"systemRegion", @"carrierRegion", @"localRegion"], big);
    both(@"TIKTOKRegionManager", @[@"mccmnc"], ^id(id real) { return [now->mcc stringByAppendingString:now->mnc]; });
    both(@"TTKStoreRegionService", @[@"storeRegion", @"getStoreRegion"], same);
    both(@"TTKStoreRegionModel", @[@"storeRegion"], same);
    for (NSString *name in @[@"AWENetworkCommonParamUtilites", @"AWENetworkCommonParamNonSensitive"]) {
        both(name, @[@"commonParameters", @"commonParams", @"buildConsistentCommonParams"], ^id(id real) { return patched(real); });
        Class type = NSClassFromString(name);
        if (!type) continue;
        for (Class c in @[type, object_getClass(type)]) for (NSString *with in @[@"commonParametersForURLString:", @"commonParamsForURLString:"]) {
            SEL ask = NSSelectorFromString(with);
            if (class_getInstanceMethod(c, ask)) hook(c, ask, @"@@:@", ^id(IMP old) {
                return ^id(id own, id url) { return patched(((id (*)(id, SEL, id))old)(own, ask, url)); };
            });
        }
        SEL ask = NSSelectorFromString(@"buildDynamicCommonParamsWithAuthStatus:");
        if (class_getInstanceMethod(type, ask)) hook(type, ask, @"@@:q", ^id(IMP old) {
            return ^id(id own, long long status) { return patched(((id (*)(id, SEL, long long))old)(own, ask, status)); };
        });
    }
    SEL ask = NSSelectorFromString(@"stringForKeyPath:defaultValue:");
    Class settings = NSClassFromString(@"AWEBaseSettings");
    if (settings && class_getInstanceMethod(settings, ask)) hook(settings, ask, @"@@:@@", ^id(IMP old) {
        return ^id(id own, id path, id other) {
            id real = ((id (*)(id, SEL, id, id))old)(own, ask, path, other);
            NSString *last = [path isKindOfClass:NSString.class] ? [path componentsSeparatedByString:@"."].lastObject : nil;
            return [@[@"current_region", @"region_of_residence", @"priority_region"] containsObject:last ?: @""] && [real isKindOfClass:NSString.class] && [real length] ? like(real, now->iso) : real;
        };
    });
}

// --- Выбор человека -----------------------------------------------------

+ (NSString *)label {
    NSString *own = choice();
    return [own isEqualToString:OFF] ? @"не меняется" : own.length && find(own) ? find(own)->name : now ? [now->name stringByAppendingString:@", авто"] : @"авто";
}

+ (NSString *)about {
    NSString *own = choice();
    return [NSString stringWithFormat:@"%@, TikTok видит %@", own.length ? @"выбрана человеком" : russian ? @"решает мод, телефон российский" : @"решает мод, телефон не российский", now ? now->iso : @"настоящую"];
}

+ (void)ask {
    UIAlertController *sheet = [UIAlertController alertControllerWithTitle:@"Страна для TikTok" message:@"В России TikTok показывает только старые ролики. Мод называет ему другую страну, и появляются новые." preferredStyle:UIAlertControllerStyleActionSheet];
    NSString *own = choice();
    void (^row)(NSString *, NSString *) = ^(NSString *text, NSString *key) {
        [sheet addAction:[UIAlertAction actionWithTitle:[own isEqualToString:key] ? [text stringByAppendingString:@"  ✓"] : text style:UIAlertActionStyleDefault handler:^(UIAlertAction *a) { [self set:key]; }]];
    };
    row([NSString stringWithFormat:@"Авто (для России %@)", ALL[0].name], @"");
    for (NSUInteger i = 0; i < COUNT; i++) row(ALL[i].name, ALL[i].iso);
    row(@"Не менять", OFF);
    [sheet addAction:[UIAlertAction actionWithTitle:@"Отмена" style:UIAlertActionStyleCancel handler:nil]];
    [AdSkipScreen open:sheet];
}

/** Старую страну TikTok уже запомнил, новая начинает действовать только с нового запуска. Сам себя iPhone перезапустить не даёт. */
+ (void)set:(NSString *)to {
    if ([to isEqualToString:choice()]) return;
    [NSUserDefaults.standardUserDefaults setObject:to forKey:KEY];
    UIAlertController *box = [UIAlertController alertControllerWithTitle:@"Осталось перезапустить TikTok" message:@"Закрой его и открой снова, тогда страна сменится." preferredStyle:UIAlertControllerStyleAlert];
    [box addAction:[UIAlertAction actionWithTitle:@"Позже" style:UIAlertActionStyleCancel handler:nil]];
    [box addAction:[UIAlertAction actionWithTitle:@"Закрыть TikTok" style:UIAlertActionStyleDefault handler:^(UIAlertAction *a) {
        [NSUserDefaults.standardUserDefaults synchronize];
        // Сначала сворачиваем: внезапно исчезнувшее приложение выглядит как поломка.
        [UIApplication.sharedApplication performSelector:@selector(suspend)];
        dispatch_after(dispatch_time(DISPATCH_TIME_NOW, NSEC_PER_SEC), dispatch_get_main_queue(), ^{ exit(0); });
    }]];
    [AdSkipScreen open:box];
}

@end
