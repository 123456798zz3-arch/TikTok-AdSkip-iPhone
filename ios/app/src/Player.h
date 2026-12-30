#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

/** Рекламная вставка. Время в секундах. Важен сам объект: по нему плеер отличает новую вставку от уже пропущенной. */
@interface AdSkipSeg : NSObject
@property (readonly) double start, end;
- (instancetype)initWithStart:(double)start end:(double)end;
@end

/** Ответ «ничего не делать». */
extern long long const AdSkipStay;

/**
 * Когда перематывать один ролик. Знает только время и найденные вставки, поэтому проверяется без телефона. Тот же, что Player.java в моде
 * для Android. Время в миллисекундах, работает только в главном потоке.
 */
@interface AdSkipPlayer : NSObject
/** Что сделано за этот вызов, для уведомления и журнала. */
@property (readonly, nullable) AdSkipSeg *skipped;
/** Вставка начнётся раньше следующего вызова: через wait мс надо позвать due. */
@property (readonly, nullable) AdSkipSeg *soon;
@property (readonly) long long wait;
/** Где стоял ролик в последний раз, в секундах. */
@property (readonly) double position;

/** Человек нажал «Вернуть». */
- (void)giveBack:(AdSkipSeg *)s;
/** Ролик показывают заново и с начала: реклама в нём пропускается снова. */
- (void)again;
/** Куда перемотать или AdSkipStay. */
- (long long)tick:(long long)now playing:(BOOL)playing at:(long long)pos of:(long long)length found:(NSArray<AdSkipSeg *> *)found draft:(nullable AdSkipSeg *)draft;
/** Назначенный миг настал. Ответ как у tick. */
- (long long)due:(long long)now at:(long long)pos of:(long long)length seg:(AdSkipSeg *)s;
@end

NS_ASSUME_NONNULL_END
