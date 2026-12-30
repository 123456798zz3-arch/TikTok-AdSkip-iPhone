#import "Track.h"

NS_ASSUME_NONNULL_BEGIN

/** Сколько вставок пропущено и сколько времени это сберегло. Хранится только на этом телефоне. */
@interface AdSkipStats : NSObject
@property (class, readonly) NSInteger count;
/** Сбережённое время в миллисекундах. */
@property (class, readonly) long long time;
+ (void)add:(AdSkipSum)more;
+ (void)take:(AdSkipSum)less;
/** «5 мин 37 с»: две самые крупные части. */
+ (NSString *)words:(long long)ms;
/** «71 реклама пропущена, сбережено 5 мин 37 с». */
@property (class, readonly) NSString *line;
@end

NS_ASSUME_NONNULL_END
