#import "Fake.h"
#import <QuartzCore/QuartzCore.h>

@implementation AWEURLModel
@end
@implementation AWEVideoBSModel
@end
@implementation FakeCaption
@end
@implementation FakeCaptions
@end
@implementation AWEVideoModel
@end
@implementation FakeAuthor
@end
@implementation FakeCommerce
@end
@implementation FakePhoto
@end
@implementation FakeAlbum
@end
@implementation AWEAwemeModel
@end

// --- Плеер ----------------------------------------------------------------

@implementation TTVideoEngine {
    double _at, _since;
    BOOL _on;
    UILabel *_clock;
}

- (instancetype)initWithLength:(double)length {
    if ((self = [super init])) {
        _duration = length;
        _jumps = [NSMutableArray array];
        _clock = [UILabel new];
        _clock.textColor = UIColor.whiteColor;
        _clock.textAlignment = NSTextAlignmentCenter;
        _clock.numberOfLines = 0;
        _clock.font = [UIFont monospacedDigitSystemFontOfSize:40 weight:UIFontWeightBold];
        _playerView = _clock;
        __weak TTVideoEngine *me = self;
        NSTimer *t = [NSTimer timerWithTimeInterval:.1 repeats:YES block:^(NSTimer *t) {
            if (!me) [t invalidate];
            [me draw];
        }];
        [NSRunLoop.mainRunLoop addTimer:t forMode:NSRunLoopCommonModes];
    }
    return self;
}

- (void)draw {
    _clock.text = [NSString stringWithFormat:@"%@\n%.1f / %.0f", _name, self.currentPlaybackTime, _duration];
}

- (double)currentPlaybackTime {
    return fmod(_at + (_on ? CACurrentMediaTime() - _since : 0), _duration);
}

- (NSInteger)playbackState {
    return _on ? 1 : 2;
}

- (void)hold {
    _at = self.currentPlaybackTime;
    _since = CACurrentMediaTime();
}

- (void)play {
    [self hold];
    _on = YES;
}

- (void)pause {
    [self hold];
    _on = NO;
}

/** Настоящий плеер слушается не сразу. */
- (void)setCurrentPlaybackTime:(double)time complete:(void (^)(BOOL))done {
    [_jumps addObject:@[@(self.currentPlaybackTime), @(time)]];
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 80 * NSEC_PER_MSEC), dispatch_get_main_queue(), ^{
        self->_at = time;
        self->_since = CACurrentMediaTime();
        if (done) done(YES);
    });
}

@end

@implementation TTKMediaVideoPlayerController

- (double)currentPlaybackTime { return _engine.currentPlaybackTime; }
- (double)duration { return _engine.duration; }
- (BOOL)isPlaying { return _engine.playbackState == 1; }

- (BOOL)play {
    [_engine play];
    return YES;
}

- (BOOL)pause {
    [_engine pause];
    return YES;
}

- (void)seekToTime:(double)time completion:(void (^)(BOOL))done {
    [_engine setCurrentPlaybackTime:time complete:done];
}

- (void)containerDidFullyDisplayWithReason:(NSInteger)reason {
    [_engine play];
}

- (void)containerDidEndDisplaying {
    [_engine pause];
    [_engine setCurrentPlaybackTime:0 complete:nil];
}

@end

// --- Лента ----------------------------------------------------------------

@implementation AWEAwemeBaseViewController

- (void)viewDidLoad {
    [super viewDidLoad];
    self.view.backgroundColor = [UIColor colorWithHue:(_model.itemID.integerValue % 7) / 7. saturation:.6 brightness:.35 alpha:1];
    // У эфира и у поста с фото плеера роликов нет.
    if (_model.awemeType == 101 || _model.photoAlbum) return;
    _player = [TTKMediaVideoPlayerController new];
    _player.model = _model;
    _player.container = self;
    _player.engine = [[TTVideoEngine alloc] initWithLength:_model.video.duration.doubleValue / 1000];
    _player.engine.name = _model.author.customID;
    UIView *v = _player.engine.playerView;
    v.frame = self.view.bounds;
    v.autoresizingMask = UIViewAutoresizingFlexibleWidth | UIViewAutoresizingFlexibleHeight;
    [self.view addSubview:v];
}

- (void)containerDidFullyDisplayWithReason:(NSInteger)reason {
}

@end

@implementation AWEHotListDataController

- (id)_refreshDataSourceWithArray:(NSArray *)all cleanRefresh:(BOOL)clean requestId:(id)request {
    self.awemes = clean ? all : [_awemes ?: @[] arrayByAddingObjectsFromArray:all];
    return self.awemes;
}

- (id)_loadmoreDataSourceWithArray:(NSArray *)all requestId:(id)request {
    self.awemes = [_awemes ?: @[] arrayByAddingObjectsFromArray:all];
    return self.awemes;
}

@end

@implementation TTKCommerceInteractionMidRollLongVideoManager
- (void)requestMidRollAd { _asked = YES; }
@end

@interface AWENewFeedTableViewController () <UIScrollViewDelegate>
@end

@implementation AWENewFeedTableViewController {
    UIScrollView *_scroll;
}

- (void)viewDidLoad {
    [super viewDidLoad];
    _scroll = [[UIScrollView alloc] initWithFrame:self.view.bounds];
    _scroll.pagingEnabled = YES;
    _scroll.contentInsetAdjustmentBehavior = UIScrollViewContentInsetAdjustmentNever;
    _scroll.delegate = self;
    [self.view addSubview:_scroll];
    CGSize s = _scroll.bounds.size;
    for (AWEAwemeModel *m in _dataController.awemes) {
        AWEAwemeBaseViewController *c = [AWEAwemeBaseViewController new];
        c.model = m;
        [self addChildViewController:c];
        c.view.frame = CGRectMake(0, _scroll.contentSize.height, s.width, s.height);
        [_scroll addSubview:c.view];
        [c didMoveToParentViewController:self];
        _scroll.contentSize = CGSizeMake(s.width, _scroll.contentSize.height + s.height);
    }
}

- (void)viewDidAppear:(BOOL)animated {
    [super viewDidAppear:animated];
    if (!_current) [self settle];
}

- (AWEAwemeModel *)currentAweme {
    return _current.model;
}

- (void)settle {
    NSUInteger at = (NSUInteger)lround(_scroll.contentOffset.y / _scroll.bounds.size.height);
    AWEAwemeBaseViewController *next = at < self.childViewControllers.count ? self.childViewControllers[at] : nil;
    if (next == _current) return;
    [_current.player containerDidEndDisplaying];
    _current = next;
    [next.player containerDidFullyDisplayWithReason:0];
    [next containerDidFullyDisplayWithReason:0];
}

- (void)scrollToNextVideo {
    CGFloat h = _scroll.bounds.size.height, to = MIN(_scroll.contentOffset.y + h, _scroll.contentSize.height - h);
    [_scroll setContentOffset:CGPointMake(0, to) animated:YES];
}

- (void)scrollViewDidEndScrollingAnimation:(UIScrollView *)s { [self settle]; }
- (void)scrollViewDidEndDecelerating:(UIScrollView *)s { [self settle]; }

@end

// --- Страна и настройки ---------------------------------------------------

@implementation TIKTOKRegionManager
+ (NSString *)region { return @"RU"; }
+ (NSString *)mccmnc { return @"25001"; }
@end

@implementation AWENetworkCommonParamUtilites
+ (NSDictionary *)commonParameters { return @{@"sys_region": @"RU", @"carrier_region": @"ru", @"account_region": @"RU", @"mcc_mnc": @"25001", @"aid": @"1233"}; }
@end

@implementation AWESettingItemModel
- (instancetype)initWithIdentifier:(NSString *)identifier {
    if ((self = [super init])) _identifier = identifier;
    return self;
}
@end

@implementation TTKSettingsBaseCellPlugin
- (instancetype)initWithPluginContext:(id)context {
    if ((self = [super init])) _context = context;
    return self;
}
- (AWESettingItemModel *)itemModel { return nil; }
- (void)didSelectItemAtIndex:(NSInteger)at {}
@end

@implementation AWESettingsNormalSectionViewModel
@end

// --- Приложение -----------------------------------------------------------

static NSString *const BASE = @"https://localhost:8443/";

static AWEURLModel *at(NSString *name) {
    AWEURLModel *u = [AWEURLModel new];
    // Первый адрес не отвечает: мод должен сам перейти ко второму.
    u.originURLList = @[[@"https://localhost:9/" stringByAppendingString:name], [BASE stringByAppendingString:name]];
    return u;
}

static AWEVideoBSModel *version(NSString *name, int w, int h, int rate, BOOL hevc) {
    AWEVideoBSModel *b = [AWEVideoBSModel new];
    b.playAddr = at(name);
    b.width = @(w);
    b.height = @(h);
    b.bitrate = @(rate);
    b.isBytevc1 = hevc;
    return b;
}

static AWEAwemeModel *clip(NSString *number, NSString *name, double seconds, NSArray *versions) {
    AWEAwemeModel *m = [AWEAwemeModel new];
    m.itemID = number;
    m.author = [FakeAuthor new];
    m.author.customID = name;
    m.video = [AWEVideoModel new];
    m.video.duration = @(seconds * 1000);
    m.video.bitrateModels = versions;
    return m;
}

@interface FakeDelegate : UIResponder <UIApplicationDelegate, UIWindowSceneDelegate>
@property (nonatomic, strong) UIWindow *window;
@end

@implementation FakeDelegate

- (UISceneConfiguration *)application:(UIApplication *)app configurationForConnectingSceneSession:(UISceneSession *)s options:(UISceneConnectionOptions *)o {
    UISceneConfiguration *c = [[UISceneConfiguration alloc] initWithName:nil sessionRole:s.role];
    c.delegateClass = FakeDelegate.class;
    return c;
}

- (void)scene:(UIScene *)scene willConnectToSession:(UISceneSession *)s options:(UISceneConnectionOptions *)o {
    AWEAwemeModel *middle = clip(@"7584000000000000001", @"middle", 24, @[version(@"gone.mp4", 480, 854, 100000, YES), version(@"middle.mp4", 480, 854, 220000, NO)]);
    FakeCaption *own = [FakeCaption new];
    own.url = [BASE stringByAppendingString:@"middle.vtt"];
    own.format = @"webvtt";
    own.isOriginalCaption = YES;
    middle.video.cla = [FakeCaptions new];
    middle.video.cla.captionList = @[own];
    AWEAwemeModel *clean = clip(@"7584000000000000002", @"clean", 12, @[version(@"clean.mp4", 480, 854, 220000, NO)]);
    AWEAwemeModel *end = clip(@"7584000000000000003", @"end", 18, @[version(@"end.mp4", 480, 854, 150000, YES)]);
    AWEAwemeModel *promo = clip(@"7584000000000000004", @"promo", 15, @[version(@"clean.mp4", 480, 854, 220000, NO)]);
    promo.isAds = YES;
    // Такая реклама отвечает, что она не реклама.
    AWEAwemeModel *sly = clip(@"7584000000000000006", @"sly", 15, @[version(@"clean.mp4", 480, 854, 220000, NO)]);
    sly.commerceModel = [FakeCommerce new];
    sly.commerceModel.isPseudoAd = YES;
    AWEAwemeModel *live = clip(@"7584000000000000005", @"live", 0, nil);
    live.awemeType = 101;
    AWENewFeedTableViewController *feed = [AWENewFeedTableViewController new];
    feed.dataController = [AWEHotListDataController new];
    [feed.dataController _refreshDataSourceWithArray:@[promo, middle, live] cleanRefresh:YES requestId:@"1"];
    [feed.dataController _loadmoreDataSourceWithArray:@[clean, sly, end] requestId:@"2"];
    // Первый ролик после запуска TikTok берёт из своих запасов, мимо списка. Реклама бывает и там.
    AWEAwemeModel *stale = clip(@"7584000000000000007", @"stale", 15, @[version(@"clean.mp4", 480, 854, 220000, NO)]);
    stale.isAds = YES;
    AWEAwemeModel *last = clip(@"7584000000000000008", @"last", 12, @[version(@"clean.mp4", 480, 854, 220000, NO)]), *album = clip(@"7584000000000000009", @"album", 0, nil);
    FakePhoto *one = [FakePhoto new], *two = [FakePhoto new];
    one.originPhotoURL = two.originPhotoURL = at(@"photo.jpg");
    album.photoAlbum = [FakeAlbum new];
    album.photoAlbum.photos = @[one, two];
    feed.dataController.awemes = [feed.dataController.awemes arrayByAddingObjectsFromArray:@[stale, last, album]];
    _window = [[UIWindow alloc] initWithWindowScene:(UIWindowScene *)scene];
    _window.rootViewController = [[UINavigationController alloc] initWithRootViewController:feed];
    ((UINavigationController *)_window.rootViewController).navigationBarHidden = YES;
    [_window makeKeyAndVisible];
    drive(feed);
}

@end

int main(int n, char *words[]) {
    @autoreleasepool { return UIApplicationMain(n, words, nil, @"FakeDelegate"); }
}
