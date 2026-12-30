#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

/** Главное окно TikTok и то, что в нём сверху. */
@interface AdSkipScreen : NSObject
@property (class, readonly, nullable) UIWindow *window;
/** Верхний экран: на нём открываются наши меню. */
@property (class, readonly, nullable) UIViewController *top;
/** Этот экран на виду, и поверх него ничего не открыто: ни меню, ни листа «Поделиться», ни окна входа. */
+ (BOOL)clear:(nullable UIViewController *)page;
/** Какая часть элемента на виду, от 0 до 1. */
+ (double)shown:(nullable UIView *)view;
/** Открывает экран поверх всего. На iPad ему нужно место, откуда вырасти. */
+ (void)open:(UIViewController *)page;
@end

NS_ASSUME_NONNULL_END
