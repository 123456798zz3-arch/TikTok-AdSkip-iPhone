#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

/** Самый большой файл, который можно держать в памяти. */
extern long long const AdSkipLimit;

/** Чем кончилась загрузка. */
typedef NS_ENUM(NSInteger, AdSkipEnd) {
    AdSkipGot,
    /** Сервер отказал или файл не тот: повторять незачем. */
    AdSkipRefused,
    /** Подвела связь. */
    AdSkipLost,
};

typedef NS_ENUM(NSInteger, AdSkipKind) {AdSkipFilm, AdSkipText};

/** Качает в память ролик для разбора или субтитры, пробуя адреса по очереди. Работает и отвечает в главном потоке. */
@interface AdSkipLoad : NSObject
/** patient: сеть уже подводила, ждём ответа дольше. why: причина словами. */
+ (instancetype)load:(NSArray<NSString *> *)urls kind:(AdSkipKind)kind patient:(BOOL)patient end:(void (^)(AdSkipEnd end, NSData *_Nullable data, NSString *why))end;
/** Больше не нужно. Ответа не будет. */
- (void)stop;
@end

/** Адрес, по которому можно качать: только https. nil: адрес не годится. */
NSURL *_Nullable secure(NSString *address);

NS_ASSUME_NONNULL_END
