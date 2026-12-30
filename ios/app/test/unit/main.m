// Всё, что можно проверить без телефона: перемотка, счёт пропусков, чтение данных TikTok, подмена методов и zip. Запуск: unit.sh.
#import "../../src/Item.h"
#import "../../src/Load.h"
#import "../../src/Player.h"
#import "../../src/Reach.h"
#import "../../src/Stats.h"
#import "../../src/Track.h"
#import "../../src/Zip.h"
#import <objc/runtime.h>

static int bad, all;
static long long const LENGTH = 40000;

static void check(NSString *name, BOOL ok, id got) {
    all++;
    if (ok) return;
    bad++;
    printf("НЕТ  %s: %s\n", name.UTF8String, [got description].UTF8String);
}

static AdSkipSeg *seg(double a, double b) {
    return [[AdSkipSeg alloc] initWithStart:a end:b];
}

// --- Перемотка: те же случаи, что в PlayerTest.java -----------------------

/** Модель плеера: шаг вызова и задержка перемотки. */
@interface Tv : NSObject {
@public
    AdSkipPlayer *p;
    long long now, pos, step, delay, pending, at, due;
    BOOL playing, exact;
    AdSkipSeg *soon, *draft;
    NSMutableArray<AdSkipSeg *> *found;
    NSMutableArray<NSArray<NSNumber *> *> *jumps;
    double inside;
    int skips;
}
@end

@implementation Tv

- (instancetype)init {
    if ((self = [super init])) {
        p = [AdSkipPlayer new];
        now = 1000;
        step = 100;
        pending = -1;
        playing = exact = YES;
        found = [NSMutableArray array];
        jumps = [NSMutableArray array];
    }
    return self;
}

- (void)go:(long long)to {
    if (p.skipped) skips++;
    if (to < 0) return;
    [jumps addObject:@[@(pos), @(to)]];
    if (!delay) pos = to;
    else {
        pending = to;
        at = now + delay;
    }
}

- (void)seen:(long long)ms {
    for (AdSkipSeg *s in found) if (playing && pos > s.start * 1000 && pos < s.end * 1000) inside += ms;
}

- (void)run:(long long)ms {
    for (long long end = now + ms; now < end;) {
        long long next = now + step;
        if (soon && due > now && due < next) {
            long long d = due - now;
            now += d;
            if (playing) pos += d;
            [self go:[p due:now at:pos of:LENGTH seg:soon]];
            [self seen:d];
        }
        soon = nil;
        long long rest = next - now;
        now = next;
        if (playing) pos += rest;
        if (pending >= 0 && now >= at) {
            pos = pending;
            pending = -1;
        }
        if (pos >= LENGTH) pos -= LENGTH;
        long long to = [p tick:now playing:playing at:pos of:LENGTH found:found draft:draft];
        if (exact && p.soon) {
            soon = p.soon;
            due = now + MAX(1, p.wait);
        }
        [self go:to];
        [self seen:step];
    }
}

- (long long)from {
    return jumps.count ? jumps[0][0].longLongValue : -1;
}

@end

static void player(void) {
    long long steps[] = {16, 50, 100, 200, 300, 500}, delays[] = {0, 150, 700};
    for (int i = 0; i < 6; i++) for (int j = 0; j < 3; j++) for (int exact = 0; exact < 2; exact++) {
        Tv *t = [Tv new];
        t->step = steps[i];
        t->delay = delays[j];
        t->exact = exact;
        [t->found addObject:seg(10, 14)];
        NSString *how = [NSString stringWithFormat:@", шаг %lld задержка %lld", steps[i], delays[j]];
        [t run:9500];
        check([@"рано не прыгает" stringByAppendingString:how], !t->jumps.count, t->jumps);
        [t run:8000];
        check([@"одна перемотка" stringByAppendingString:how], t->skips == 1, t->jumps);
        check([@"рекламы видно не больше шага и задержки" stringByAppendingString:how], t->inside <= (exact ? 20 : steps[i] * 2) + delays[j] + 20, @(t->inside));
        check(@"не раньше начала больше чем на 150 мс", t.from >= 9850, t->jumps);
        if (exact) check([@"первый кадр рекламы не успевает выйти" stringByAppendingString:how], t.from <= 9920, t->jumps);
        [t run:LENGTH];
        check([@"на втором круге снова одна" stringByAppendingString:how], t->skips == 2, t->jumps);
    }
    Tv *t = [Tv new];
    [t->found addObject:seg(10, 14)];
    [t run:2000];
    t->pos = 11500;
    [t run:5000];
    check(@"человек сам перемотал внутрь", t->skips == 0, t->jumps);
    [t run:LENGTH];
    check(@"после круга правило снова действует", t->skips == 1, t->jumps);

    t = [Tv new];
    [t run:12000];
    [t->found addObject:seg(10, 14)];
    [t run:1000];
    check(@"ответ пришёл посреди рекламы", t->skips == 1 && t->pos > 14000, t->jumps);

    t = [Tv new];
    [t run:13900];
    [t->found addObject:seg(10, 14)];
    [t run:1000];
    check(@"за треть секунды до конца уже не дёргаем", t->skips == 0, t->jumps);

    t = [Tv new];
    AdSkipSeg *s = seg(10, 14);
    [t->found addObject:s];
    [t run:11000];
    [t->p giveBack:s];
    [t run:1000];
    check(@"вернуть: назад к началу", t->jumps.count == 2 && t->jumps[1][1].intValue == 10000, t->jumps);
    [t run:LENGTH * 2];
    check(@"возвращённое больше не режем", t->skips == 1, t->jumps);

    t = [Tv new];
    t->playing = NO;
    [t->found addObject:seg(.2, 14)];
    [t run:3000];
    check(@"на паузе не трогаем", !t->jumps.count, t->jumps);

    t = [Tv new];
    t->step = 300;
    t->draft = seg(10.5, 13);
    [t run:11000];
    check(@"черновик перематывается в назначенный миг", t->jumps.count == 1 && t.from <= 10500, t->jumps);
    [t->found addObject:seg(10, 14)];
    [t run:3000];
    check(@"точный ответ после черновика доматывает хвост", t->pos > 14000 && t->skips <= 2, t->jumps);

    t = [Tv new];
    t->draft = s = seg(10.5, 13);
    [t run:11000];
    [t->p giveBack:s];
    [t->found addObject:seg(10, 14)];
    [t run:6000];
    check(@"возвращённый черновик не режем и по точному ответу", t->skips == 1, t->jumps);

    t = [Tv new];
    [t->found addObject:seg(35, 40)];
    [t run:LENGTH + 5000];
    check(@"реклама до самого конца: ролик начинается заново", t->skips == 1 && t->pos < 11000 && t->jumps[0][1].longLongValue == LENGTH, t->jumps);

    t = [Tv new];
    [t->found addObjectsFromArray:@[seg(10, 14), seg(14.1, 18)]];
    [t run:16000];
    check(@"две подряд", t->skips == 2 && t->pos > 18000, t->jumps);

    AdSkipPlayer *p = [AdSkipPlayer new];
    NSArray *f = @[seg(0, 5)];
    check(@"позиция неизвестна", [p tick:1 playing:YES at:-1 of:LENGTH found:f draft:nil] == AdSkipStay, nil);
    check(@"длина неизвестна", [p tick:2 playing:YES at:100 of:0 found:f draft:nil] == AdSkipStay, nil);
    check(@"с самого начала", [p tick:4 playing:YES at:100 of:LENGTH found:f draft:nil] == 5015, nil);

    t = [Tv new];
    t->delay = 100000;
    [t->found addObject:seg(10, 14)];
    [t run:13000];
    check(@"плеер не послушался: второй раз не дёргаем", t->skips == 1 && t->jumps.count == 1, t->jumps);

    double whole[][2] = {{0, 40}, {.5, 40}, {0, 38}};
    for (int i = 0; i < 3; i++) {
        t = [Tv new];
        [t->found addObject:seg(whole[i][0], whole[i][1])];
        [t run:LENGTH * 2];
        check(@"реклама весь ролик: не крутим по кругу", !t->jumps.count, t->jumps);
    }
    t = [Tv new];
    [t->found addObject:seg(10, 14)];
    [t run:25000];
    t->pos = 5000;
    [t run:8000];
    check(@"отмотал назад до рекламы: снова пропускаем", t->skips == 2, t->jumps);
    long long slow[] = {900, 1200, 2400, 6000};
    for (int i = 0; i < 4; i++) {
        t = [Tv new];
        t->step = slow[i];
        [t->found addObject:seg(25.3, 33.3)];
        [t run:39000];
        check(@"редкий опрос: перематываем точно", t->skips == 1 && t->inside < 300, t->jumps);
    }
    // Пролистнули сразу после перемотки и вернулись: показ новый, реклама пропускается снова.
    p = [AdSkipPlayer new];
    f = @[seg(1, 5)];
    [p tick:1000 playing:YES at:950 of:LENGTH found:f draft:nil];
    [p again];
    check(@"новый показ: пропускаем заново", [p tick:9000 playing:YES at:950 of:LENGTH found:f draft:nil] == 5015, nil);
}

// --- Счёт пропусков -------------------------------------------------------

static void track(void) {
    AdSkipTrack *t = [[AdSkipTrack alloc] initWithNumber:@"1"];
    [t take:@{@"found": @[@{@"n": @1, @"start": @10, @"end": @14}], @"draft": NSNull.null, @"over": @YES, @"failed": @NO, @"number": @3, @"source": @1}];
    AdSkipSeg *first = t.found.firstObject;
    check(@"новости поняты", t.found.count == 1 && first.start == 10 && first.end == 14 && !t.draft && t.over && !t.failed && t.number == 3 && t.source == 1, t.found);
    [t take:@{@"found": @[@{@"n": @1, @"start": @10, @"end": @14}]}];
    check(@"та же вставка это тот же объект", t.found.firstObject == first, nil);
    AdSkipSum a = [t skipFrom:10000 to:14000], b = [t skipFrom:10000 to:14000], c = [t skipFrom:13900 to:15000], d = [t skipFrom:20000 to:25000];
    check(@"по кругу считаем один раз", a.count == 1 && a.ms == 4000 && b.count == 0 && b.ms == 0, @(b.ms));
    check(@"хвост добавляет время, а не рекламу", c.count == 0 && c.ms == 1000, @(c.ms));
    check(@"вторая вставка отдельно", d.count == 1 && d.ms == 5000, @(d.ms));
    AdSkipSum less = [t restoreFrom:10000 to:14000];
    check(@"вернули всё, что насчитали", less.count == 1 && less.ms == 5000 && t.touched && t.skips.count == 1 && t.undone.count == 1, @(less.ms));
    check(@"время словами", [[AdSkipStats words:337000] isEqualToString:@"5 мин 37 с"] && [[AdSkipStats words:59000] isEqualToString:@"59 с"] && [[AdSkipStats words:90061000] isEqualToString:@"1 дн 1 ч"], [AdSkipStats words:90061000]);
}

// --- Данные TikTok --------------------------------------------------------

@interface AWEURLModel : NSObject
@property (copy) NSArray *originURLList;
@end
@implementation AWEURLModel
+ (instancetype)at:(NSArray *)urls {
    AWEURLModel *u = [self new];
    u.originURLList = urls;
    return u;
}
@end

@interface AWEVideoBSModel : NSObject
@property (strong) NSNumber *bitrate, *width, *height;
@property (strong) AWEURLModel *playAddr;
@property BOOL isBytevc1;
@end
@implementation AWEVideoBSModel
+ (instancetype)url:(NSString *)url width:(int)w height:(int)h rate:(int)rate hevc:(BOOL)hevc {
    AWEVideoBSModel *b = [self new];
    b.bitrate = @(rate);
    b.width = @(w);
    b.height = @(h);
    b.isBytevc1 = hevc;
    b.playAddr = [AWEURLModel at:@[url]];
    return b;
}
@end

@interface Caption : NSObject
@property (copy) NSString *url, *format;
@property BOOL isOriginalCaption;
@end
@implementation Caption
@end
/** Дорожка без отметки «родная». */
@interface Plain : NSObject
@property (copy) NSString *url, *languageCode;
@property BOOL isAutoGenerated;
@end
@implementation Plain
+ (instancetype)url:(NSString *)url in:(NSString *)language heard:(BOOL)heard {
    Plain *p = [self new];
    p.url = url;
    p.languageCode = language;
    p.isAutoGenerated = heard;
    return p;
}
@end
@interface Captions : NSObject
@property (copy) NSArray *captionList;
@property (strong) Plain *originalCaptionLanguage;
@end
@implementation Captions
@end

@interface AWEVideoModel : NSObject
@property (strong) NSNumber *duration;
@property (copy) NSArray *bitrateModels;
@property (strong) AWEURLModel *playURL;
@property (strong) Captions *cla;
@end
@implementation AWEVideoModel
@end

@interface Commerce : NSObject
@property BOOL isPseudoAd;
@end
@implementation Commerce
@end

@interface Photo : NSObject
@property (strong) AWEURLModel *originPhotoURL;
@end
@implementation Photo
@end
@interface Album : NSObject
@property (copy) NSArray *photos;
@end
@implementation Album
@end

@interface AWEAwemeModel : NSObject
@property (strong) Commerce *commerceModel;
@property (copy) NSString *itemID;
@property NSInteger awemeType;
@property BOOL isAds;
@property (strong) AWEVideoModel *video;
@property (strong) id photoAlbum, cellRoom;
@end
@implementation AWEAwemeModel
@end

static AWEAwemeModel *clip(NSString *number, double ms) {
    AWEAwemeModel *m = [AWEAwemeModel new];
    m.itemID = number;
    m.video = [AWEVideoModel new];
    m.video.duration = @(ms);
    m.video.playURL = [AWEURLModel at:@[@"http://a/play.mp4", @"https://b/play.mp4"]];
    m.video.bitrateModels = @[
        [AWEVideoBSModel url:@"https://a/1080.mp4" width:1080 height:1920 rate:3000000 hevc:YES], [AWEVideoBSModel url:@"https://a/720.mp4" width:720 height:1280 rate:1200000 hevc:NO],
        [AWEVideoBSModel url:@"https://a/540h.mp4" width:576 height:1024 rate:500000 hevc:YES], [AWEVideoBSModel url:@"https://a/540.mp4" width:576 height:1024 rate:900000 hevc:NO],
        [AWEVideoBSModel url:@"https://a/360.mp4" width:360 height:640 rate:200000 hevc:YES],
    ];
    return m;
}

static void item(void) {
    AWEAwemeModel *m = clip(@"7584093721234567890", 30500);
    Caption *own = [Caption new], *other = [Caption new];
    own.url = @"https://c/ru.vtt";
    own.format = other.format = @"webvtt";
    own.isOriginalCaption = YES;
    other.url = @"https://c/en.vtt";
    m.video.cla = [Captions new];
    m.video.cla.captionList = @[other, own];
    AdSkipItem *i = [AdSkipItem of:m];
    NSArray *files = [i.files valueForKey:@"urls"];
    check(@"для разбора самый лёгкий из чётких, запасной H.264", i.files.count == 3 && [files[0][0] isEqualToString:@"https://a/540h.mp4"] && [files[1][0] isEqualToString:@"https://a/540.mp4"], files);
    check(@"для сохранения самый чёткий", [i.best.firstObject.urls[0] isEqualToString:@"https://a/1080.mp4"] && [i.best[1].urls[0] isEqualToString:@"https://a/720.mp4"], [i.best valueForKey:@"urls"]);
    check(@"длина в секундах", i.length == 30.5 && !i.refused.length, i.refused);
    check(@"субтитры только родные", i.voice.count == 1 && [i.voice[0] isEqualToString:@"https://c/ru.vtt"], i.voice);
    m.video.cla.captionList = @[[Plain url:@"https://c/en.vtt" in:@"eng-US" heard:YES], [Plain url:@"https://c/ru.vtt" in:@"rus-RU" heard:NO]];
    m.video.cla.originalCaptionLanguage = [Plain url:nil in:@"rus-RU" heard:NO];
    AdSkipItem *spoken = [AdSkipItem of:m];
    check(@"без отметки субтитры на языке ролика", spoken.voice.count == 1 && [spoken.voice[0] isEqualToString:@"https://c/ru.vtt"], spoken.voice);
    m.video.cla.originalCaptionLanguage = nil;
    spoken = [AdSkipItem of:m];
    check(@"язык неизвестен, берём записанное на слух", spoken.voice.count == 1 && [spoken.voice[0] isEqualToString:@"https://c/en.vtt"], spoken.voice);
    m.video.cla.captionList = @[[Plain url:@"https://c/de.vtt" in:@"deu-DE" heard:NO]];
    spoken = [AdSkipItem of:m];
    check(@"одни переводы не берём, но в отчёте их видно", !spoken.voice.count && [spoken.about containsString:@"не те, дорожек 1"], spoken.about);
    check(@"заказ поиску годится для страницы", [NSJSONSerialization isValidJSONObject:i.order], i.order);
    check(@"короткий не смотрим", [[AdSkipItem of:clip(@"2", 3000)].refused isEqualToString:@"короче 4 с"], nil);
    check(@"длинный не смотрим", [[AdSkipItem of:clip(@"3", 700000)].refused isEqualToString:@"длиннее 10 минут"], nil);
    check(@"карточка с советом не ролик", ![AdSkipItem of:clip(@"card_users", 1000)] && ![AdSkipItem of:@"строка"] && ![AdSkipItem of:nil], nil);
    m = clip(@"4", 20000);
    m.isAds = YES;
    check(@"реклама TikTok узнана", [AdSkipItem isAd:m] && ![AdSkipItem isAd:clip(@"5", 1)] && ![AdSkipItem isLive:m], nil);
    m = clip(@"9", 20000);
    m.commerceModel = [Commerce new];
    BOOL plain = ![AdSkipItem isAd:m];
    m.commerceModel.isPseudoAd = YES;
    check(@"реклама под видом ролика узнана", plain && [AdSkipItem isAd:m], nil);
    m = clip(@"6", 0);
    m.awemeType = 101;
    check(@"эфир узнан", [AdSkipItem isLive:m] && ![AdSkipItem isLive:clip(@"7", 1)], nil);
    m = clip(@"8", 20000);
    m.video.bitrateModels = nil;
    i = [AdSkipItem of:m];
    check(@"без списка версий берём адрес плеера", i.files.count == 1 && i.files[0].urls.count == 2, i.about);
    Photo *photo = [Photo new];
    photo.originPhotoURL = [AWEURLModel at:@[@"https://a/1.heic", @"https://a/1.jpeg"]];
    m = clip(@"10", 0);
    BOOL video = ![AdSkipItem isAlbum:m];
    m.photoAlbum = [Album new];
    ((Album *)m.photoAlbum).photos = @[photo, photo];
    i = [AdSkipItem of:m];
    check(@"пост с фото узнан", video && [AdSkipItem isAlbum:m] && ![AdSkipItem isAlbum:nil], nil);
    check(@"фотографии не смотрим, а сохраняем, JPEG первым", i.refused.length && !i.files.count && i.photos.count == 2 && [i.photos[0] isEqual:@[@"https://a/1.jpeg", @"https://a/1.heic"]], i.photos);
    check(@"ссылка ведёт на пост с фото", [i.link hasSuffix:@"/photo/10"], i.link);
    check(@"адрес только защищённый", [secure(@"http://a/b").absoluteString isEqualToString:@"https://a/b"] && !secure(@"ftp://a/b") && !secure(@"file:///a"), nil);
}

// --- Подмена методов ------------------------------------------------------

@interface Base : NSObject
@end
@implementation Base
- (double)speed { return 1; }
- (BOOL)fast { return NO; }
- (void)go:(long long)n {}
+ (NSString *)land { return @"ru"; }
@end
@interface Child : Base
@property (copy) NSArray *list;
@end
@implementation Child
@end

static void seams(void) {
    SEL speed = @selector(speed), land = @selector(land), go = @selector(go:);
    check(@"подмена у наследника", hook(Child.class, speed, @"d@:", ^id(IMP old) { return ^double(id own) { return ((double (*)(id, SEL))old)(own, speed) + 1; }; }) && [Child new].speed == 2 && [Base new].speed == 1, nil);
    check(@"подмена у класса", hook(object_getClass(Base.class), land, @"@@:", ^id(IMP old) { return ^id(id own) { return @"kz"; }; }) && [Base.land isEqualToString:@"kz"], nil);
    check(@"чужие типы не трогаем", !hook(Base.class, go, @"v@:d", ^id(IMP old) { return ^(id own, double n) {}; }) && !hook(Base.class, @selector(count), @"q@:", ^id(IMP old) { return nil; }) && !hook(Nil, go, @"v@:q", ^id(IMP old) { return nil; }), nil);
    check(@"в отчёте видно, что встало", hookNotes().count == 5 && [hookNotes()[2] containsString:@"другие типы"], hookNotes());
    check(@"вопросы без ответа безопасны", !ask([Base new], @[@"nothing", @"go:"]) && askNumber([Base new], @[@"speed"], 7) == 1 && askNumber([Base new], @[@"absent"], 7) == 7 && !askText(@5, @[@"description2"]), nil);
    Child *c = [Child new];
    c.list = @[@1];
    id value = nil;
    for (AdSkipProperty *p in propertiesOf(Child.class)) if ([p.name isEqualToString:@"list"]) value = [p valueIn:c];
    check(@"свойство читается без вызова метода", [value isEqual:@[@1]], value);
    check(@"описание класса собирается", [describe(Child.class) containsString:@"list"], describe(Child.class));
}

int main(int n, const char *words[]) {
    @autoreleasepool {
        player();
        track();
        item();
        seams();
        AdSkipZip *zip = [AdSkipZip new];
        NSMutableString *text = [NSMutableString string];
        for (int i = 0; i < 3000; i++) [text appendFormat:@"строка %d\n", i];
        [zip add:@"report.txt" data:[text dataUsingEncoding:NSUTF8StringEncoding] squeeze:YES];
        [zip add:@"video.mp4" data:[NSMutableData dataWithLength:100000] squeeze:NO];
        [zip.data writeToFile:@(words[1]) atomically:YES];
        [text writeToFile:[@(words[1]) stringByAppendingString:@".txt"] atomically:YES encoding:NSUTF8StringEncoding error:NULL];
    }
    printf("без телефона: %d из %d\n", all - bad, all);
    return bad ? 1 : 0;
}
