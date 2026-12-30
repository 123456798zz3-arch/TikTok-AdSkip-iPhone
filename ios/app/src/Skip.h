#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

/** Главный цикл: смотрит, какой ролик на экране и какие дальше, просит найти в них рекламу и перематывает её. */
@interface AdSkipSkip : NSObject
/** Зовётся один раз, когда у TikTok уже есть окно. */
+ (void)start;
/** Скачать ролик, который на экране. */
+ (void)save;
/** Пожаловаться на пропуск в ролике, который на экране. */
+ (void)complain;
/** Отчёт без ролика: мод не узнал эту версию TikTok или упал. */
+ (void)diagnose:(NSString *)what;
/** Телефон и условия, для отчёта. Ничего, по чему можно узнать человека. */
@property (class, readonly) NSString *facts;
@end

NS_ASSUME_NONNULL_END
