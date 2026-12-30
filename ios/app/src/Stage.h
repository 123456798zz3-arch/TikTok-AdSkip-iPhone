#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

/** Ролик, который сейчас показывает TikTok, и его плеер. */
@interface AdSkipShow : NSObject
/** Данные ролика: AWEAwemeModel. */
@property (readonly) id model;
/** Экран со списком, из которого показывают ролик: лента, профиль, чат. */
@property (readonly, nullable) UIViewController *page;
/** Где стоит ролик и какой он длины, в секундах. Меньше нуля: плеер пока не знает. */
@property (readonly) double time, length;
/** Играет ли. nil: плеер этого не говорит. */
@property (readonly, nullable) NSNumber *playing;
/** Тот же плеер показывает тот же ролик. */
- (BOOL)same:(nullable AdSkipShow *)other;
- (void)seekTo:(double)seconds;
- (void)play;
@end

/** Следит, какие плееры TikTok завёл и какой из них на виду. Только для главного потока. */
@interface AdSkipStage : NSObject
+ (void)install;
/** nil: на экране что-то другое. */
@property (class, readonly, nullable) AdSkipShow *now;
/** Для отчёта: через что видим плеер. */
@property (class, readonly) NSString *about;
@end

NS_ASSUME_NONNULL_END
