#import "Brain.h"
#import "Item.h"
#import "Track.h"

NS_ASSUME_NONNULL_BEGIN

/** Человек вернул пропущенное. */
extern NSString *const AdSkipExtra;

/**
 * Жалоба на пропуск: ролик и журнал складываются в один файл, а отправлять ли его и кому, решает человек. Без его нажатия файл не
 * собирается и никуда не уходит.
 */
@interface AdSkipReport : NSObject
/** Без item отчёт будет о самом моде. at: где стоит ролик, в секундах. */
- (instancetype)initWithItem:(nullable AdSkipItem *)item track:(nullable AdSkipTrack *)track at:(double)at brain:(nullable AdSkipBrain *)brain;
/** Спрашивает, что не так. */
- (void)ask;
/** Что не так, уже известно. */
- (void)tell:(NSString *)what;
@end

NS_ASSUME_NONNULL_END
