#import "Report.h"
#import "Load.h"
#import "Log.h"
#import "Main.h"
#import "Note.h"
#import "Reach.h"
#import "Screen.h"
#import "Skip.h"
#import "Zip.h"

/** Чем кончился пропуск. Слова те же, что у мода для Android: отчёты разбирает одна программа. */
static NSString *const MISSED = @"реклама не пропустилась", *const PART = @"реклама пропустилась не вся";
NSString *const AdSkipExtra = @"пропустилось лишнее";
/** Классы TikTok, на которых всё держится. Если мод не узнал новую версию, по их описанию видно, что в ней переименовали. */
static NSString *const PARTS[] = {@"TTKMediaVideoPlayerController", @"AWEPlayVideoPlayerController", @"AWENewFeedTableViewController", @"AWEAwemeModel", @"AWEVideoModel", @"AWEVideoBSModel", @"AWEHotListDataController", @"AWEAwemeBaseViewController", @"TTVideoEngine"};

/** Отчёт, который собирается сейчас. Его держит только эта переменная. */
static AdSkipReport *busy;

@implementation AdSkipReport {
    AdSkipItem *_item;
    AdSkipTrack *_track;
    double _at;
    AdSkipBrain *_brain;
    NSString *_what;
    AdSkipLoad *_load;
    BOOL _over;
}

- (instancetype)initWithItem:(AdSkipItem *)item track:(AdSkipTrack *)track at:(double)at brain:(AdSkipBrain *)brain {
    if ((self = [super init])) {
        _item = item;
        _track = track;
        _at = at;
        _brain = brain;
    }
    return self;
}

- (void)ask {
    UIAlertController *sheet = [UIAlertController alertControllerWithTitle:@"Что не так с пропуском?" message:@"Ролик и журнал мода соберутся в один файл. Отправь его тому, кто дал тебе этот мод." preferredStyle:UIAlertControllerStyleActionSheet];
    NSArray<NSArray<NSString *> *> *rows = @[@[@"Реклама не пропустилась", MISSED], @[@"Реклама пропустилась не вся", PART], @[@"Пропустилось лишнее", AdSkipExtra]];
    for (NSArray<NSString *> *row in rows) {
        [sheet addAction:[UIAlertAction actionWithTitle:row[0] style:UIAlertActionStyleDefault handler:^(UIAlertAction *a) { [self tell:row[1]]; }]];
    }
    [sheet addAction:[UIAlertAction actionWithTitle:@"Отмена" style:UIAlertActionStyleCancel handler:nil]];
    [AdSkipScreen open:sheet];
}

- (void)tell:(NSString *)what {
    if (busy) return;
    busy = self;
    _what = what;
    [AdSkipNote going:_item ? @"Собираю ролик и журнал…" : @"Собираю журнал…" cancel:^{ [self stop]; }];
    if (_item) [self film:0];
    else [self write:nil about:@"отчёт без ролика"];
}

- (void)stop {
    _over = YES;
    [_load stop];
    if (busy == self) busy = nil;
}

/** Та же версия файла, которую разбирал поиск, а если она уже недоступна, любая другая. */
- (void)film:(NSUInteger)turn {
    NSArray<AdSkipFile *> *all = _item.files;
    if (turn >= all.count) {
        [self write:nil about:all.count ? @"не скачалось, есть только ссылка" : @"подходящего файла нет, есть только ссылка"];
        return;
    }
    AdSkipFile *file = all[((NSUInteger)MAX(0, _track.source) + turn) % all.count];
    _load = [AdSkipLoad load:file.urls kind:AdSkipFilm patient:YES end:^(AdSkipEnd end, NSData *data, NSString *why) {
        if (self->_over) return;
        if (end == AdSkipGot) [self write:data about:@"в отчёте"];
        else {
            say(@"видео для отчёта: %@", why);
            [self film:turn + 1];
        }
    }];
}

- (void)write:(NSData *)video about:(NSString *)about {
    if (!_item || !_brain) {
        [self pack:nil text:[self plain]];
        return;
    }
    NSDictionary *order = @{
        @"clip": @{@"id": _item.id, @"length": @(_item.length), @"paid": @(_item.paid), @"voice": _item.voice, @"link": _item.link},
        @"refused": _item.refused, @"at": @(_at), @"what": _what, @"facts": AdSkipSkip.facts, @"video": about, @"log": lastLines(),
        @"skips": _track.skips ?: @[], @"undone": _track.undone ?: @[],
    };
    [_brain report:order done:^(NSString *text) {
        if (!self->_over) [self pack:video text:text.length ? text : [self plain]];
    }];
}

/** Свой текст: когда ролика нет или поиск не отвечает. */
- (NSString *)plain {
    NSMutableString *out = [NSMutableString stringWithFormat:@"Отчёт мода TikTok AdSkip для TikTok на iPhone, версия %@\n\nЖалоба: %@", AdSkipVersion, _what];
    if (_item) [out appendFormat:@", ролик стоял на %.2f с\nСсылка: %@\nПоиск не ответил, разбора нет. Найдено вставок: %lu", _at, _item.link, (unsigned long)_track.found.count];
    [out appendFormat:@"\n\n%@\n\n--- Журнал ---\n%@\n", AdSkipSkip.facts, [lastLines() componentsJoinedByString:@"\n"]];
    return out;
}

/** Куда мод встал в этой версии TikTok, а куда не смог. Описание классов добавляем, только если что-то не так: оно длинное. */
- (NSString *)seams {
    NSArray<NSString *> *notes = hookNotes();
    NSMutableString *out = [NSMutableString stringWithFormat:@"\n--- Места в TikTok ---\n%@\n", [notes componentsJoinedByString:@"\n"]];
    BOOL fine = _item != nil;
    for (NSString *n in notes) if ([n containsString:@"другие типы"]) fine = NO;
    if (fine) return out;
    for (NSUInteger i = 0; i < sizeof PARTS / sizeof *PARTS; i++) {
        Class type = NSClassFromString(PARTS[i]);
        [out appendFormat:@"\n%@%@\n", PARTS[i], type ? @"" : @": нет такого класса"];
        if (type) [out appendFormat:@"%@\n", describe(type)];
    }
    return out;
}

- (void)pack:(NSData *)video text:(NSString *)text {
    NSString *all = [text stringByAppendingString:[self seams]];
    dispatch_async(dispatch_get_global_queue(QOS_CLASS_USER_INITIATED, 0), ^{
        AdSkipZip *zip = [AdSkipZip new];
        // С меткой кодировки русский текст верно откроет любая программа.
        [zip add:@"report.txt" data:[[@"\uFEFF" stringByAppendingString:all] dataUsingEncoding:NSUTF8StringEncoding] squeeze:YES];
        if (video) [zip add:@"video.mp4" data:video squeeze:NO];
        NSError *error = nil;
        NSURL *file = [self place:&error];
        BOOL done = file && [zip.data writeToURL:file options:NSDataWritingAtomic error:&error];
        dispatch_async(dispatch_get_main_queue(), ^{ [self ready:done ? file : nil error:error]; });
    });
}

/** Папка для отчёта. Прошлые отчёты уже отправлены и больше не нужны. */
- (NSURL *)place:(NSError **)error {
    NSFileManager *files = NSFileManager.defaultManager;
    NSURL *folder = [NSURL fileURLWithPath:[NSTemporaryDirectory() stringByAppendingPathComponent:@"AdSkip"] isDirectory:YES];
    if (![files createDirectoryAtURL:folder withIntermediateDirectories:YES attributes:nil error:error]) return nil;
    for (NSURL *old in [files contentsOfDirectoryAtURL:folder includingPropertiesForKeys:nil options:0 error:nil]) {
        NSError *bad = nil;
        if ([old.lastPathComponent hasPrefix:@"AdSkip-"] && ![files removeItemAtURL:old error:&bad]) fault(@"старый отчёт", bad);
    }
    NSDateFormatter *time = [NSDateFormatter new];
    time.locale = [NSLocale localeWithLocaleIdentifier:@"en_US_POSIX"];
    time.dateFormat = @"yyyy-MM-dd-HHmmss";
    return [folder URLByAppendingPathComponent:[NSString stringWithFormat:@"AdSkip-%@.zip", [time stringFromDate:NSDate.date]]];
}

- (void)ready:(NSURL *)file error:(NSError *)error {
    if (_over) return;
    [self stop];
    if (!file) {
        fault(@"отчёт", error);
        [AdSkipNote done:@"Отчёт не собрался, проверь свободное место" action:nil];
        return;
    }
    say(@"отчёт собран");
    [AdSkipNote stopped];
    // Только файл, без слов: с ними часть приложений берёт слова, а файл теряет.
    [AdSkipScreen open:[[UIActivityViewController alloc] initWithActivityItems:@[file] applicationActivities:nil]];
}

@end
