// Поддельный TikTok для симулятора: те же названия и те же типы, за которые мод цепляется в настоящем, а внутри всё своё. Настоящий
// TikTok в симуляторе не запустить, поэтому эта проверка говорит только о моде: ищет ли он рекламу, перематывает ли, что показывает.
#import <UIKit/UIKit.h>

// Как выглядит для мода незнакомая версия TikTok: RENAMED переименовал плеер, GONE ещё и проигрыватель под ним.
#ifdef RENAMED
#define TTKMediaVideoPlayerController FakeRenamedPlayer
#endif
#ifdef GONE
#define TTVideoEngine FakeRenamedEngine
#endif

@interface AWEURLModel : NSObject
@property (copy) NSArray *originURLList;
@end

@interface AWEVideoBSModel : NSObject
@property (strong) NSNumber *bitrate, *width, *height;
@property (strong) AWEURLModel *playAddr;
@property BOOL isBytevc1;
@end

@interface FakeCaption : NSObject
@property (copy) NSString *url, *format;
@property BOOL isOriginalCaption;
@end

@interface FakeCaptions : NSObject
@property (copy) NSArray *captionList;
@end

@interface AWEVideoModel : NSObject
@property (strong) NSNumber *duration;
@property (copy) NSArray *bitrateModels;
@property (strong) AWEURLModel *playURL;
@property (strong) FakeCaptions *cla;
@end

@interface FakeAuthor : NSObject
@property (copy) NSString *customID;
@end

@interface FakeCommerce : NSObject
@property BOOL isPseudoAd;
@end

@interface FakePhoto : NSObject
@property (strong) AWEURLModel *originPhotoURL;
@end

@interface FakeAlbum : NSObject
@property (copy) NSArray *photos;
@end

@interface AWEAwemeModel : NSObject
@property (copy) NSString *itemID;
@property NSInteger awemeType;
@property BOOL isAds;
@property (strong) AWEVideoModel *video;
@property (strong) FakeAuthor *author;
@property (strong) FakeCommerce *commerceModel;
@property (strong) FakeAlbum *photoAlbum;
@property (strong) id cellRoom;
@end

/** Проигрыватель. Видео не показывает, только часы: моду от него нужны место, длина и перемотка. */
@interface TTVideoEngine : NSObject
@property (readonly) UIView *playerView;
@property (readonly) double currentPlaybackTime, duration;
@property (readonly) NSInteger playbackState;
@property (copy) NSString *name;
/** Все перемотки: откуда и куда. */
@property (readonly) NSMutableArray<NSArray<NSNumber *> *> *jumps;
- (instancetype)initWithLength:(double)length;
- (void)play;
- (void)pause;
- (void)setCurrentPlaybackTime:(double)time complete:(void (^)(BOOL))done;
@end

@class AWEAwemeBaseViewController;

@interface TTKMediaVideoPlayerController : NSObject
@property (strong) AWEAwemeModel *model;
@property (weak) AWEAwemeBaseViewController *container;
@property (strong) TTVideoEngine *engine;
@property (readonly) double currentPlaybackTime, duration;
- (BOOL)isPlaying;
- (BOOL)play;
- (BOOL)pause;
- (void)seekToTime:(double)time completion:(void (^)(BOOL))done;
- (void)containerDidFullyDisplayWithReason:(NSInteger)reason;
- (void)containerDidEndDisplaying;
@end

/** Одна карточка ленты. */
@interface AWEAwemeBaseViewController : UIViewController
@property (strong) AWEAwemeModel *model;
@property (strong) TTKMediaVideoPlayerController *player;
- (void)containerDidFullyDisplayWithReason:(NSInteger)reason;
@end

@interface AWEHotListDataController : NSObject
@property (copy) NSArray *awemes;
- (id)_refreshDataSourceWithArray:(NSArray *)all cleanRefresh:(BOOL)clean requestId:(id)request;
- (id)_loadmoreDataSourceWithArray:(NSArray *)all requestId:(id)request;
@end

/** Реклама внутри длинных роликов. */
@interface TTKCommerceInteractionMidRollLongVideoManager : NSObject
@property (readonly) BOOL asked;
- (void)requestMidRollAd;
@end

/** Лента. */
@interface AWENewFeedTableViewController : UIViewController
@property (strong) AWEHotListDataController *dataController;
@property (readonly) AWEAwemeModel *currentAweme;
@property (readonly) AWEAwemeBaseViewController *current;
- (void)scrollToNextVideo;
@end

@interface TIKTOKRegionManager : NSObject
+ (NSString *)region;
+ (NSString *)mccmnc;
@end

@interface AWENetworkCommonParamUtilites : NSObject
+ (NSDictionary *)commonParameters;
@end

@interface AWESettingItemModel : NSObject
@property (copy) NSString *identifier, *title, *detail;
@property (strong) UIImage *iconImage;
@property NSInteger type;
- (instancetype)initWithIdentifier:(NSString *)identifier;
@end

@interface TTKSettingsBaseCellPlugin : NSObject
@property (strong) id context;
- (instancetype)initWithPluginContext:(id)context;
- (AWESettingItemModel *)itemModel;
- (void)didSelectItemAtIndex:(NSInteger)at;
@end

@interface AWESettingsNormalSectionViewModel : NSObject
@property (copy) NSString *sectionIdentifier;
@property (strong) id context;
@property (copy) NSArray *modelsArray;
@end

/** Сама проверка: идёт по шагам, пока человек в настоящем TikTok листал бы ленту. */
void drive(AWENewFeedTableViewController *feed);
