#import "Save.h"
#import "Load.h"
#import "Log.h"
#import "Note.h"
#import <Photos/Photos.h>
#import <UIKit/UIKit.h>

/** Самый большой файл, сколько версий пробовать и как часто менять цифру на экране, мс. */
static long long const LARGEST = 500 << 20, OFTEN = 200;
static NSUInteger const WAYS = 4;

typedef NS_ENUM(NSInteger, AdSkipShape) {AdSkipUnknown, AdSkipMovie, AdSkipJpeg, AdSkipOther};

@interface AdSkipSave () <NSURLSessionDownloadDelegate>
@end

@implementation AdSkipSave {
    AdSkipItem *_item;
    /** Файлы. У каждого варианты, лучший первым, а у варианта адреса, по которым лежит одно и то же. */
    NSArray<NSArray<NSArray<NSString *> *> *> *_files;
    NSUInteger _file, _way, _url;
    NSURLSession *_session;
    NSURLSessionDownloadTask *_task;
    NSString *_stamp;
    long long _said, _since, _bytes;
    /** Подвела связь, а не ссылка. */
    BOOL _over, _lost;
}

/** Просьбы идут по одной, первая в работе. */
static NSMutableArray<AdSkipSave *> *line;

+ (void)start:(AdSkipItem *)item {
    if (!line) line = [NSMutableArray array];
    for (AdSkipSave *s in line) if ([s->_item.id isEqualToString:item.id]) return;
    if (!item.photos.count && !item.best.count) {
        [AdSkipNote done:@"Этот ролик сохранить нельзя" action:nil];
        return;
    }
    [self allowed:^{
        AdSkipSave *s = [[self alloc] initWithItem:item];
        [line addObject:s];
        if (line.count == 1) [s begin];
        else [AdSkipNote going:@"Скачаю следом за прошлым" cancel:^{ [s cancel]; }];
    }];
}

/** «Фото» пускает только с согласия человека. Без пояснения в Info.plist один только вопрос об этом закрыл бы TikTok. */
+ (void)allowed:(void (^)(void))run {
    if (![NSBundle.mainBundle objectForInfoDictionaryKey:@"NSPhotoLibraryAddUsageDescription"]) {
        [AdSkipNote done:@"Этот TikTok не умеет сохранять в «Фото»" action:nil];
        return;
    }
    [PHPhotoLibrary requestAuthorizationForAccessLevel:PHAccessLevelAddOnly handler:^(PHAuthorizationStatus status) {
        dispatch_async(dispatch_get_main_queue(), ^{
            if (status == PHAuthorizationStatusAuthorized || status == PHAuthorizationStatusLimited) run();
            else [AdSkipNote done:@"Нет доступа к «Фото»" action:[AdSkipAction named:@"Настройки" run:^{
                [UIApplication.sharedApplication openURL:[NSURL URLWithString:UIApplicationOpenSettingsURLString] options:@{} completionHandler:nil];
            }]];
        });
    }];
}

- (instancetype)initWithItem:(AdSkipItem *)item {
    if ((self = [super init])) {
        _item = item;
        NSMutableArray *files = [NSMutableArray array];
        for (NSArray<NSString *> *urls in item.photos) [files addObject:@[urls]];
        if (!files.count) {
            NSMutableArray *ways = [NSMutableArray array];
            for (AdSkipFile *f in item.best) if (ways.count < WAYS) [ways addObject:f.urls];
            [files addObject:ways];
        }
        _files = files;
        NSDateFormatter *time = [NSDateFormatter new];
        time.locale = [NSLocale localeWithLocaleIdentifier:@"en_US_POSIX"];
        time.dateFormat = @"yyyy-MM-dd_HH-mm-ss";
        _stamp = [time stringFromDate:NSDate.date];
    }
    return self;
}

- (void)begin {
    say(@"сохраняю: %@", _item.about);
    _since = nowMs();
    NSURLSessionConfiguration *c = NSURLSessionConfiguration.ephemeralSessionConfiguration;
    c.HTTPShouldSetCookies = NO;
    c.timeoutIntervalForRequest = 15;
    _session = [NSURLSession sessionWithConfiguration:c delegate:self delegateQueue:NSOperationQueue.mainQueue];
    [self show:_item.photos.count ? @"Скачиваю фото…" : @"Скачиваю…"];
    [self next];
}

- (void)cancel {
    say(@"сохранение отменено");
    [self finish];
}

/** Место освобождается, и начинается следующая просьба. */
- (void)finish {
    _over = YES;
    [_session invalidateAndCancel];
    BOOL first = line.firstObject == self;
    [line removeObject:self];
    [AdSkipNote stopped];
    if (first) [line.firstObject begin];
}

- (void)next {
    if (_over) return;
    if (_file >= _files.count) {
        say(@"сохранено файлов %lu, %lld КБ за %lld мс", (unsigned long)_file, _bytes >> 10, nowMs() - _since);
        [self finish];
        [AdSkipNote done:_file > 1 ? [NSString stringWithFormat:@"Сохранено фото: %lu", (unsigned long)_file] : @"Сохранено в «Фото»" action:nil];
        return;
    }
    NSArray<NSArray<NSString *> *> *ways = _files[_file];
    while (_way < ways.count && _url >= ways[_way].count) {
        _way++;
        _url = 0;
    }
    if (_way >= ways.count) {
        [self fail];
        return;
    }
    NSURL *url = secure(ways[_way][_url++]);
    if (!url) {
        [self next];
        return;
    }
    _task = [_session downloadTaskWithURL:url];
    [_task resume];
}

- (void)fail {
    NSString *some = _file ? [NSString stringWithFormat:@"Сохранено %lu из %lu, дальше не вышло", (unsigned long)_file, (unsigned long)_files.count] : _lost ? @"Нет связи, не скачалось" : @"Не сохранилось, обнови ленту";
    AdSkipItem *item = _item;
    say(@"[внимание] сохранение не вышло, готово файлов %lu из %lu", (unsigned long)_file, (unsigned long)_files.count);
    [self finish];
    [AdSkipNote done:some action:[AdSkipAction named:@"Повторить" run:^{ [AdSkipSave start:item]; }]];
}

- (void)show:(NSString *)text {
    if (_over || line.firstObject != self) return;
    if (line.count > 1) text = [text stringByAppendingFormat:@", ждёт ещё %lu", (unsigned long)(line.count - 1)];
    [AdSkipNote going:text cancel:^{ [self cancel]; }];
}

// --- Загрузка -----------------------------------------------------------

- (void)URLSession:(NSURLSession *)s downloadTask:(NSURLSessionDownloadTask *)task didWriteData:(int64_t)part totalBytesWritten:(int64_t)done totalBytesExpectedToWrite:(int64_t)all {
    if (done > LARGEST || all > LARGEST) {
        [task cancel];
        return;
    }
    if (nowMs() - _said < OFTEN) return;
    _said = nowMs();
    [self show:_item.photos.count ? [NSString stringWithFormat:@"Скачиваю фото %lu из %lu", (unsigned long)_file + 1, (unsigned long)_files.count]
        : all > 0 ? [NSString stringWithFormat:@"Скачиваю… %lld %%", done * 100 / all] : [NSString stringWithFormat:@"Скачиваю… %lld МБ", done >> 20]];
}

- (void)URLSession:(NSURLSession *)s task:(NSURLSessionTask *)task willPerformHTTPRedirection:(NSHTTPURLResponse *)r newRequest:(NSURLRequest *)next completionHandler:(void (^)(NSURLRequest *))go {
    go([next.URL.scheme isEqualToString:@"https"] ? next : nil);
}

- (void)URLSession:(NSURLSession *)s task:(NSURLSessionTask *)task didCompleteWithError:(NSError *)error {
    if (!error || _over || task != _task) return;
    // Адресов несколько, один отказ ещё не беда.
    say(@"сохранение: связь подвела, ошибка %ld", (long)error.code);
    _lost = YES;
    [self next];
}

/** Вид файла по первым байтам: адресу и словам сервера верить нельзя. */
static AdSkipShape shapeOf(NSURL *file) {
    NSFileHandle *in = [NSFileHandle fileHandleForReadingFromURL:file error:NULL];
    NSData *head = [in readDataUpToLength:12 error:NULL];
    [in closeAndReturnError:NULL];
    if (head.length < 12) return AdSkipUnknown;
    const uint8_t *b = head.bytes;
    if (b[0] == 0xff && b[1] == 0xd8) return AdSkipJpeg;
    if (!memcmp(b, "RIFF", 4) && !memcmp(b + 8, "WEBP", 4) || !memcmp(b, "\x89PNG", 4)) return AdSkipOther;
    if (memcmp(b + 4, "ftyp", 4)) return AdSkipUnknown;
    for (NSUInteger i = 0; i < 4; i++) if (!memcmp(b + 8, (const char *[]){"heic", "heix", "mif1", "avif"}[i], 4)) return AdSkipOther;
    return AdSkipMovie;
}

- (void)URLSession:(NSURLSession *)s downloadTask:(NSURLSessionDownloadTask *)task didFinishDownloadingToURL:(NSURL *)from {
    if (_over || task != _task) return;
    NSInteger code = [task.response isKindOfClass:NSHTTPURLResponse.class] ? [(NSHTTPURLResponse *)task.response statusCode] : 0;
    AdSkipShape shape = code == 200 ? shapeOf(from) : AdSkipUnknown;
    BOOL photo = _item.photos.count > 0;
    if (shape == AdSkipUnknown || photo == (shape == AdSkipMovie)) {
        say(@"сохранение: %@", code == 200 ? @"пришёл файл другого вида" : [NSString stringWithFormat:@"ответ %ld", (long)code]);
        _lost = code >= 500;
        [self next];
        return;
    }
    // Этот файл система удалит, как только мы ответим.
    NSString *name = [NSString stringWithFormat:@"TikTok_%@%@.%@", _stamp, _files.count > 1 ? [NSString stringWithFormat:@"_%lu", (unsigned long)_file + 1] : @"", photo ? @"jpg" : @"mp4"];
    NSURL *to = [NSURL fileURLWithPath:[NSTemporaryDirectory() stringByAppendingPathComponent:name]];
    NSError *error = nil;
    [NSFileManager.defaultManager removeItemAtURL:to error:NULL];
    BOOL here = shape == AdSkipOther ? [UIImageJPEGRepresentation([UIImage imageWithContentsOfFile:from.path], .95) writeToURL:to options:NSDataWritingAtomic error:&error] : [NSFileManager.defaultManager moveItemAtURL:from toURL:to error:&error];
    if (!here) {
        fault(@"временный файл", error);
        [self next];
        return;
    }
    [self keep:to photo:photo];
}

- (void)keep:(NSURL *)file photo:(BOOL)photo {
    long long size = [[NSFileManager.defaultManager attributesOfItemAtPath:file.path error:NULL] fileSize];
    [PHPhotoLibrary.sharedPhotoLibrary performChanges:^{
        PHAssetResourceCreationOptions *o = [PHAssetResourceCreationOptions new];
        o.originalFilename = file.lastPathComponent;
        [PHAssetCreationRequest.creationRequestForAsset addResourceWithType:photo ? PHAssetResourceTypePhoto : PHAssetResourceTypeVideo fileURL:file options:o];
    } completionHandler:^(BOOL done, NSError *error) {
        dispatch_async(dispatch_get_main_queue(), ^{
            NSError *bad = nil;
            if (![NSFileManager.defaultManager removeItemAtURL:file error:&bad]) fault(@"временный файл", bad);
            if (self->_over) return;
            if (done) {
                self->_bytes += size;
                self->_file++;
                self->_way = self->_url = 0;
            } else {
                // Эту версию «Фото» не приняли. Другие адреса того же файла не помогут, берём следующую версию.
                fault(@"«Фото» не приняли файл", error);
                self->_way++;
                self->_url = 0;
            }
            [self next];
        });
    }];
}

@end
