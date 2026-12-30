#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

/** Одна из версий файла, которые TikTok приготовил для ролика. */
@interface AdSkipFile : NSObject
@property (readonly) NSArray<NSString *> *urls;
/** Ноль: неизвестно. */
@property (readonly) NSInteger width, height;
@property (readonly) long long size;
/** HEVC, иначе H.264. */
@property (readonly) BOOL hevc;
@end

/** Всё, что нужно знать о ролике, из данных TikTok. */
@interface AdSkipItem : NSObject
@property (readonly) NSString *id, *link;
/** Длина в секундах. Ноль: неизвестна. */
@property (readonly) double length;
/** Файлы для разбора: текст ещё читается, а байт как можно меньше. */
@property (readonly) NSArray<AdSkipFile *> *files;
/** Файлы для сохранения, лучший первым. */
@property (readonly) NSArray<AdSkipFile *> *best;
/** Адреса фотографий. У каждой может быть несколько адресов. */
@property (readonly) NSArray<NSArray<NSString *> *> *photos;
/** Адреса субтитров, которые TikTok сделал по звуку. Переводы не нужны. */
@property (readonly) NSArray<NSString *> *voice;
/** Автор сам отметил ролик как рекламный. Относится ко всему ролику, не к месту в нём. */
@property (readonly) BOOL paid;
/** Почему ролик не смотрим. Пусто: смотрим. */
@property (readonly) NSString *refused;

/** nil: это не ролик, а карточка с советом или что-то ещё без номера. */
+ (nullable instancetype)of:(nullable id)model;
/** Номер ролика или nil. */
+ (nullable NSString *)idOf:(nullable id)model;
/** Рекламная карточка от самого TikTok. */
+ (BOOL)isAd:(nullable id)model;
/** Прямой эфир. */
+ (BOOL)isLive:(nullable id)model;
/** Пост с фотографиями: видео и плеера у него нет. */
+ (BOOL)isAlbum:(nullable id)model;
/** Это данные ролика TikTok. */
+ (BOOL)isModel:(nullable id)object;
/** То, что нужно поиску, для сообщения want. */
@property (readonly) NSDictionary *order;
/** Из чего выбирали и что у ролика есть, для журнала и отчёта. Без адресов и имён. */
@property (readonly) NSString *about;
@end

NS_ASSUME_NONNULL_END
