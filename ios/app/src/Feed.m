#import "Feed.h"
#import "Item.h"
#import "Log.h"
#import "Reach.h"
#import "Screen.h"
#import <objc/message.h>
#import <objc/runtime.h>

/** Столько роликов вперёд смотрим в списке. */
static NSUInteger const WINDOW = 10;
/** Через сколько мс снова обыскивать экран, на котором список не нашёлся. */
static long long const AGAIN = 3000;

static NSInteger ads, lives;
static NSMutableDictionary<NSString *, NSString *> *places;
static NSMutableDictionary<NSString *, NSNumber *> *tried;
/** Карточка, которую TikTok показал последней. */
static __weak UIViewController *card;

@implementation AdSkipFeed

// --- Чистка -------------------------------------------------------------

/** Список без рекламы и эфиров. Пустым его отдавать нельзя: лента решит, что роликов больше нет, и остановится. */
static id purge(id list) {
    if (![list isKindOfClass:NSArray.class] || ![list count]) return list;
    NSMutableArray *keep = [NSMutableArray array];
    __block NSInteger a = 0, l = 0;
    safely(@"чистка ленты", ^{
        for (id one in list) {
            if ([AdSkipItem isAd:one]) a++;
            else if ([AdSkipItem isLive:one]) l++;
            else [keep addObject:one];
        }
    });
    if (!a && !l || keep.count + a + l != [list count]) return list;
    if (!keep.count) [keep addObject:[list firstObject]];
    @synchronized (AdSkipFeed.class) {
        ads += a;
        lives += l;
    }
    say(@"лента: из %lu убрано реклам %ld, эфиров %ld", (unsigned long)[list count], (long)a, (long)l);
    return keep;
}

+ (void)install {
    places = [NSMutableDictionary dictionary];
    tried = [NSMutableDictionary dictionary];
    // Только «Рекомендации»: в профилях и переписке ничего не трогаем.
    Class list = NSClassFromString(@"AWEHotListDataController");
    SEL fresh = NSSelectorFromString(@"_refreshDataSourceWithArray:cleanRefresh:requestId:"), more = NSSelectorFromString(@"_loadmoreDataSourceWithArray:requestId:");
    hook(list, fresh, @"@@:@B@", ^id(IMP old) {
        return ^id(id own, id all, BOOL clean, id request) {
            return ((id (*)(id, SEL, id, BOOL, id))old)(own, fresh, purge(all), clean, request);
        };
    });
    hook(list, more, @"@@:@@", ^id(IMP old) {
        return ^id(id own, id all, id request) {
            return ((id (*)(id, SEL, id, id))old)(own, more, purge(all), request);
        };
    });
    // Рекламу внутри длинных роликов TikTok просит отдельно, через список она не проходит. Не попросит, и её не будет.
    hook(NSClassFromString(@"TTKCommerceInteractionMidRollLongVideoManager"), NSSelectorFromString(@"requestMidRollAd"), @"v@:", ^id(IMP old) { return ^(id own) {}; });
    SEL shown = NSSelectorFromString(@"containerDidFullyDisplayWithReason:");
    hook(NSClassFromString(@"AWEAwemeBaseViewController"), shown, @"v@:q", ^id(IMP old) {
        return ^(UIViewController *own, long long reason) {
            ((void (*)(id, SEL, long long))old)(own, shown, reason);
            card = own;
        };
    });
}

+ (UIViewController *)intruder {
    UIViewController *own = card;
    id model = own ? ask(own, @[@"model"]) : nil;
    if (![AdSkipItem isAd:model] && ![AdSkipItem isLive:model]) return nil;
    if (![ask(own.parentViewController, @[@"dataController"]) isKindOfClass:NSClassFromString(@"AWEHotListDataController")]) return nil;
    return own.isViewLoaded && [AdSkipScreen shown:own.view] > .95 ? own : nil;
}

+ (id)album {
    UIViewController *own = card;
    id model = own ? ask(own, @[@"model"]) : nil;
    return [AdSkipItem isAlbum:model] && own.isViewLoaded && [AdSkipScreen shown:own.view] > .5 ? model : nil;
}

+ (BOOL)next:(UIViewController *)page {
    SEL go = NSSelectorFromString(@"scrollToNextVideo");
    if (!page || !fits(object_getClass(page), go, @"v@:")) return NO;
    ((void (*)(id, SEL))objc_msgSend)(page, go);
    return YES;
}

// --- Соседи -------------------------------------------------------------

static NSUInteger placeOf(id model, NSArray *all) {
    NSUInteger at = [all indexOfObjectIdenticalTo:model];
    if (at != NSNotFound || !all.count || ![AdSkipItem isModel:all.firstObject]) return at;
    NSString *number = [AdSkipItem idOf:model];
    return number ? [all indexOfObjectPassingTest:^BOOL(id one, NSUInteger i, BOOL *stop) { return [[AdSkipItem idOf:one] isEqualToString:number]; }] : NSNotFound;
}

static id valueOf(id owner, NSString *name) {
    id value = ask(owner, @[name]);
    if (!value) for (AdSkipProperty *p in propertiesOf(object_getClass(owner))) if ([p.name isEqualToString:name]) return [p valueIn:owner];
    return value;
}

/** Список, в котором лежит этот ролик, внутри одного объекта. Где он нашёлся, помним: обыскивать каждый раз долго. */
static NSArray *listIn(id owner, id model) {
    if (!owner) return nil;
    NSString *type = NSStringFromClass(object_getClass(owner)), *known = places[type];
    NSMutableArray<NSString *> *names = [NSMutableArray array];
    if (known) [names addObject:known];
    [names addObjectsFromArray:@[@"dataSource", @"awemeList", @"dataArray", @"modelArray", @"models"]];
    for (NSString *name in names) {
        id all = valueOf(owner, name);
        if (![all isKindOfClass:NSArray.class] || placeOf(model, all) == NSNotFound) continue;
        places[type] = name;
        return [all copy];
    }
    if (nowMs() - tried[type].longLongValue < AGAIN) return nil;
    tried[type] = @(nowMs());
    for (AdSkipProperty *p in propertiesOf(object_getClass(owner))) {
        id all = [p valueIn:owner];
        if (![all isKindOfClass:NSArray.class] || placeOf(model, all) == NSNotFound) continue;
        places[type] = p.name;
        say(@"список роликов нашёлся: %@.%@", type, p.name);
        return [all copy];
    }
    return nil;
}

+ (NSArray *)after:(id)model on:(UIViewController *)page before:(id __autoreleasing *)before {
    NSArray *all = nil;
    for (id owner in @[ask(page, @[@"dataController"]) ?: NSNull.null, (id)page ?: NSNull.null, ask(page, @[@"viewModel"]) ?: NSNull.null]) {
        if (owner != NSNull.null && (all = listIn(owner, model))) break;
    }
    NSUInteger at = all ? placeOf(model, all) : NSNotFound;
    if (at == NSNotFound) return @[];
    if (before && at > 0) *before = all[at - 1];
    return [all subarrayWithRange:NSMakeRange(at + 1, MIN(WINDOW, all.count - at - 1))];
}

+ (NSString *)about {
    NSMutableArray<NSString *> *from = [NSMutableArray array];
    [places enumerateKeysAndObjectsUsingBlock:^(NSString *type, NSString *name, BOOL *stop) { [from addObject:[NSString stringWithFormat:@"%@.%@", type, name]]; }];
    @synchronized (AdSkipFeed.class) {
        return [NSString stringWithFormat:@"убрано реклам %ld, эфиров %ld, списки: %@", (long)ads, (long)lives, from.count ? [from componentsJoinedByString:@", "] : @"не нашлись"];
    }
}

@end
