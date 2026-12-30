#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

/** Складывает файлы в один zip. Текст сжимаем, видео уже сжато. */
@interface AdSkipZip : NSObject
- (void)add:(NSString *)name data:(NSData *)data squeeze:(BOOL)squeeze;
@property (readonly) NSData *data;
@end

NS_ASSUME_NONNULL_END
