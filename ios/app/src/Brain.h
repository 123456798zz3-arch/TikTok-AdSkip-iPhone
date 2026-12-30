#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

/**
 * Поиск рекламы. Он тот же, что в версии для Safari, поэтому живёт в невидимой странице: своей, с собственным адресом, без сайтов и без
 * интернета. Файлы роликов ей приносим мы. Весь класс работает в главном потоке, сам поиск идёт в отдельном процессе iOS.
 */
@interface AdSkipBrain : NSObject
/** Новости о ролике: сообщение clip. */
@property (copy) void (^news)(NSDictionary *m);
/** Поиск начал заново и о роликах ничего не помнит. */
@property (copy) void (^fell)(void);
/** Для отчёта: где идёт поиск и жив ли он. */
@property (readonly) NSString *place;
/** Сообщение поиску: want или at. */
- (void)tell:(NSDictionary *)m;
/** TikTok свернули или вернули. */
- (void)hide:(BOOL)on;
/** Текст отчёта. Поиск мог умереть, поэтому ждём не вечно, и тогда текст пуст. */
- (void)report:(NSDictionary *)about done:(void (^)(NSString *text))done;
@end

NS_ASSUME_NONNULL_END
