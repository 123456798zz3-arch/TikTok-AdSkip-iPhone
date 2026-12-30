#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

/** Список, из которого TikTok показывает ролики: что в нём дальше, и чего в нём быть не должно. */
@interface AdSkipFeed : NSObject
/** Убирает из ленты рекламу самого TikTok и прямые эфиры. */
+ (void)install;
/** Следующие ролики после этого. before: предыдущий. Пусто, если список не нашёлся. */
+ (NSArray *)after:(id)model on:(nullable UIViewController *)page before:(id _Nullable __autoreleasing *_Nullable)before;
/** Листает ленту на следующий ролик. NO: этот экран так не умеет. */
+ (BOOL)next:(nullable UIViewController *)page;
/** Карточка на экране «Рекомендаций», если это не ролик, а реклама TikTok или эфир. Плеера у неё может и не быть. */
@property (class, readonly, nullable) UIViewController *intruder;
/** Данные поста с фотографиями, если на экране сейчас он. */
@property (class, readonly, nullable) id album;
/** Для отчёта: сколько убрано и откуда берётся список. */
@property (class, readonly) NSString *about;
@end

NS_ASSUME_NONNULL_END
