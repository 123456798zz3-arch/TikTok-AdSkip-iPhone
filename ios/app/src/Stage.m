#import "Stage.h"
#import "Item.h"
#import "Reach.h"
#import "Screen.h"
#import <objc/message.h>
#import <objc/runtime.h>

/** Какой доли ролика на виду хватает, чтобы считать его текущим: под открытыми комментариями он ужимается. */
static double const VISIBLE = .3;
/** Сколько предков проверить, пока ищем экран, к которому относится картинка. */
static NSInteger const DEEP = 40;

/** Плееры, которые TikTok уже показывал. Живут сами по себе, мы их не держим. */
static NSHashTable *players(void) {
    static NSHashTable *all;
    static dispatch_once_t once;
    dispatch_once(&once, ^{ all = [NSHashTable weakObjectsHashTable]; });
    return all;
}

/** То же для проигрывателя, который стоит под любым плеером TikTok. Запасной путь: названия плеера меняются чаще, чем его. */
static NSHashTable *engines(void) {
    static NSHashTable *all;
    static dispatch_once_t once;
    dispatch_once(&once, ^{ all = [NSHashTable weakObjectsHashTable]; });
    return all;
}

static void remember(NSHashTable *table, id one) {
    if (NSThread.isMainThread) [table addObject:one];
    else {
        __weak id weak = one;
        dispatch_async(dispatch_get_main_queue(), ^{
            id alive = weak;
            if (alive) [table addObject:alive];
        });
    }
}

static BOOL usable(id player) {
    return [player respondsToSelector:@selector(seekToTime:completion:)] || [player respondsToSelector:NSSelectorFromString(@"setPlayerSeekTime:completion:")];
}

@interface NSObject (AdSkipForeignPlayer)
- (void)seekToTime:(double)time completion:(nullable id)done;
- (void)setPlayerSeekTime:(double)time completion:(nullable id)done;
- (void)setCurrentPlaybackTime:(double)time complete:(nullable id)done;
@end

@implementation AdSkipShow {
    id _player;
    BOOL _engine;
}

- (instancetype)initWithPlayer:(id)player engine:(BOOL)engine model:(id)model page:(UIViewController *)page {
    if ((self = [super init])) {
        _player = player;
        _engine = engine;
        _model = model;
        _page = page;
    }
    return self;
}

- (double)time {
    return askNumber(_player, @[@"currentPlaybackTime", @"currentPlayTime", @"currentTime"], -1);
}

- (double)length {
    return askNumber(_player, @[@"duration", @"videoDuration"], -1);
}

- (NSNumber *)playing {
    if (_engine) {
        // У проигрывателя состояния по номерам: 1 играет, 2 на паузе.
        double state = askNumber(_player, @[@"playbackState"], -1);
        return state < 0 ? nil : @(state == 1);
    }
    double said = askNumber(_player, @[@"isPlaying"], -1);
    return said < 0 ? nil : @(said != 0);
}

- (BOOL)same:(AdSkipShow *)other {
    return other && other->_player == _player && [[AdSkipItem idOf:other.model] isEqual:[AdSkipItem idOf:_model]];
}

- (void)seekTo:(double)seconds {
    // Чужой код может позвать ответ не глядя, есть ли он, поэтому пустого не передаём.
    void (^done)(BOOL) = ^(BOOL ok) {};
    if ([_player respondsToSelector:@selector(seekToTime:completion:)]) [_player seekToTime:seconds completion:done];
    else if ([_player respondsToSelector:@selector(setPlayerSeekTime:completion:)]) [_player setPlayerSeekTime:seconds completion:done];
    else if ([_player respondsToSelector:@selector(setCurrentPlaybackTime:complete:)]) [_player setCurrentPlaybackTime:seconds complete:done];
}

- (void)play {
    // В одних версиях play отвечает, получилось ли, в других ничего не отвечает, и осторожный вопрос его не вызовет.
    SEL play = @selector(play);
    if (fits(object_getClass(_player), play, @"v@:")) ((void (*)(id, SEL))objc_msgSend)(_player, play);
    else ask(_player, @[@"play"]);
}

@end

@implementation AdSkipStage

/** Экран, на котором лежит ролик, ищем от плеера, а если он не говорит, то от его картинки вверх. */
static UIViewController *cellOf(id player) {
    id own = ask(player, @[@"container"]);
    if ([own isKindOfClass:UIViewController.class]) return own;
    UIResponder *r = ask(player, @[@"playerView", @"view"]);
    for (NSInteger i = 0; i < DEEP && [r isKindOfClass:UIResponder.class]; i++, r = r.nextResponder) {
        if ([r isKindOfClass:UIViewController.class] && [AdSkipItem isModel:ask(r, @[@"model"])]) return (UIViewController *)r;
    }
    return nil;
}

/** Список, в котором лежит этот экран. */
static UIViewController *pageOf(UIViewController *cell) {
    return cell.parentViewController ?: ({
        UIResponder *r = cell.view.superview;
        while (r && ![r isKindOfClass:UIViewController.class]) r = r.nextResponder;
        (UIViewController *)r;
    });
}

static AdSkipShow *best(NSHashTable *table, BOOL engine) {
    id player = nil, model = nil;
    UIViewController *cell = nil;
    double most = VISIBLE;
    for (id one in table.allObjects) {
        UIViewController *c = cellOf(one);
        double seen = c.isViewLoaded ? [AdSkipScreen shown:c.view] : 0;
        if (seen < most) continue;
        id m = engine ? nil : ask(one, @[@"model"]);
        if (![AdSkipItem isModel:m]) m = ask(c, @[@"model"]);
        if (![AdSkipItem isModel:m]) continue;
        // На виду могут быть двое: ролик и то, что открыли поверх. Из равных нужен тот, что играет.
        if (player && seen == most && ![[[AdSkipShow alloc] initWithPlayer:one engine:engine model:m page:nil].playing boolValue]) continue;
        most = seen;
        player = one;
        model = m;
        cell = c;
    }
    return player ? [[AdSkipShow alloc] initWithPlayer:player engine:engine model:model page:pageOf(cell)] : nil;
}

+ (AdSkipShow *)now {
    return best(players(), NO) ?: best(engines(), YES);
}

+ (NSString *)about {
    return [NSString stringWithFormat:@"плееров %lu, проигрывателей %lu", (unsigned long)players().allObjects.count, (unsigned long)engines().allObjects.count];
}

+ (void)install {
    // Начиная с 47-й версии плеер называется первым именем, раньше назывался вторым.
    for (NSString *name in @[@"TTKMediaVideoPlayerController", @"AWEPlayVideoPlayerController"]) {
        Class type = NSClassFromString(name);
        if (!type) continue;
        SEL shown = NSSelectorFromString(@"containerDidFullyDisplayWithReason:");
        hook(type, shown, @"v@:q", ^id(IMP old) {
            return ^(id own, long long reason) {
                ((void (*)(id, SEL, long long))old)(own, shown, reason);
                if (usable(own)) remember(players(), own);
            };
        });
    }
    SEL play = @selector(play);
    hook(NSClassFromString(@"TTVideoEngine"), play, @"v@:", ^id(IMP old) {
        return ^(id own) {
            ((void (*)(id, SEL))old)(own, play);
            remember(engines(), own);
        };
    });
}

@end
