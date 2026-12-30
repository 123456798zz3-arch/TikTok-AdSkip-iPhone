#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

/** Кнопка в сообщении. */
@interface AdSkipAction : NSObject
@property (readonly) NSString *text;
@property (readonly) void (^run)(void);
+ (instancetype)named:(NSString *)text run:(void (^)(void))run;
@end

/**
 * Короткие сообщения поверх TikTok. Места два: о ролике на экране и обо всём остальном. «Реклама пропущена» не должна стирать ход
 * скачивания. Только для главного потока.
 */
@interface AdSkipNote : NSObject
/** О ролике на экране. Уходит вместе с ним. */
+ (void)clip:(NSString *)text action:(nullable AdSkipAction *)action;
/** Неброские кнопки на паузе. Сообщение с «Вернуть» важнее, тогда ответ NO. */
+ (BOOL)hint:(NSArray<AdSkipAction *> *)actions;
/** Ролик пошёл дальше: кнопки паузы не нужны. */
+ (void)resumed;
/** Лента перелистнута: сообщение о прошлом ролике не нужно. */
+ (void)left;
/** Ход работы. Слова меняются на месте. */
+ (void)going:(NSString *)text cancel:(void (^)(void))cancel;
/** Итог, к ролику на экране не относится. */
+ (void)done:(NSString *)text action:(nullable AdSkipAction *)action;
+ (void)done:(NSString *)text action:(nullable AdSkipAction *)action stays:(NSTimeInterval)seconds;
/** Работу отменили. */
+ (void)stopped;
@end

NS_ASSUME_NONNULL_END
