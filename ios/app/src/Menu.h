#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

/** Меню мода и два входа в него: строка в настройках TikTok и долгое касание тремя пальцами. Второй от TikTok не зависит. */
@interface AdSkipMenu : NSObject
+ (void)open;
/** Строка в настройках. */
+ (void)install;
/** Касание. Окно к этому времени уже есть. */
+ (void)listen;
@end

NS_ASSUME_NONNULL_END
