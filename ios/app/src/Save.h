#import "Item.h"

NS_ASSUME_NONNULL_BEGIN

/** Сохраняет ролик или фотографии в «Фото» без водяного знака. */
@interface AdSkipSave : NSObject
+ (void)start:(AdSkipItem *)item;
@end

NS_ASSUME_NONNULL_END
