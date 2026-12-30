#import "Item.h"
#import "Load.h"
#import "Reach.h"

/** Короткие ролики не разбираем: вставке в них нет места. Длинные заняли бы слишком много памяти. Секунды. */
static double const SHORTEST = 4, LONGEST = 600;
/** Сторона, на которой мелкий текст ещё читается. */
static NSInteger const WIDE = 480;
static NSInteger const LIVE = 101;
/** Сколько версий файла держать про запас. */
static NSUInteger const WAYS = 3;

@implementation AdSkipFile

- (instancetype)initWithUrls:(NSArray<NSString *> *)urls width:(NSInteger)width height:(NSInteger)height size:(long long)size hevc:(BOOL)hevc {
    if ((self = [super init])) {
        _urls = urls;
        _width = width;
        _height = height;
        _size = size;
        _hevc = hevc;
    }
    return self;
}

/** По короткой стороне судят о чёткости: 540, 720 или 1080. */
- (NSInteger)side {
    return MIN(_width, _height);
}

- (long long)points {
    return (long long)_width * _height;
}

@end

/** Адреса из AWEURLModel или простого списка. */
static NSArray<NSString *> *addresses(id from) {
    NSArray *all = [from isKindOfClass:NSArray.class] ? from : askList(from, @[@"originURLList", @"urlList", @"URLList"]);
    NSMutableArray<NSString *> *out = [NSMutableArray array];
    for (id one in all) {
        NSString *url = [one isKindOfClass:NSURL.class] ? [one absoluteString] : one;
        if ([url isKindOfClass:NSString.class] && [url hasPrefix:@"http"] && ![out containsObject:url]) [out addObject:url];
    }
    return out;
}

/** Все версии файла ролика. */
static NSArray<AdSkipFile *> *versions(id video, double length) {
    NSMutableArray<AdSkipFile *> *out = [NSMutableArray array];
    for (id b in askList(video, @[@"bitrateModels", @"SDRBitrateModels", @"bitRateModels", @"bitRate"])) {
        id place = ask(b, @[@"playAddr", @"playURL", @"playURLList"]);
        NSArray<NSString *> *urls = addresses(place);
        // H.266 iPhone не откроет, а HDR разбирать незачем: рядом всегда есть обычная версия.
        NSInteger codec = (NSInteger)askNumber(b, @[@"isBytevc1", @"isH265"], 0);
        if (!urls.count || codec > 1 || askNumber(b, @[@"HDRBit", @"hdrBit"], 0) > 0) continue;
        double rate = askNumber(b, @[@"bitrate", @"bitRate"], 0), size = askNumber(place, @[@"dataSize", @"size", @"fileSize"], 0);
        NSInteger w = (NSInteger)askNumber(b, @[@"width"], askNumber(place, @[@"width", @"imageWidth"], 0)), h = (NSInteger)askNumber(b, @[@"height"], askNumber(place, @[@"height", @"imageHeight"], 0));
        [out addObject:[[AdSkipFile alloc] initWithUrls:urls width:w height:h size:(long long)(size > 0 ? size : rate * length / 8) hevc:codec == 1]];
    }
    // Общий адрес плеера: обычный H.264.
    for (NSString *name in @[@"h264URL", @"playURL"]) {
        id place = ask(video, @[name]);
        NSArray<NSString *> *urls = addresses(place);
        if (!urls.count) continue;
        NSInteger w = (NSInteger)askNumber(place, @[@"width", @"imageWidth"], askNumber(video, @[@"width"], 0)), h = (NSInteger)askNumber(place, @[@"height", @"imageHeight"], askNumber(video, @[@"height"], 0));
        [out addObject:[[AdSkipFile alloc] initWithUrls:urls width:w height:h size:(long long)askNumber(place, @[@"dataSize", @"size", @"fileSize"], 0) hevc:NO]];
    }
    return out;
}

/** Файлы для разбора. Запасная версия пусть будет в H.264: его умеет любой телефон. */
static NSArray<AdSkipFile *> *light(NSArray<AdSkipFile *> *all) {
    NSMutableArray<AdSkipFile *> *fit = [NSMutableArray array], *take = [NSMutableArray array];
    for (AdSkipFile *f in all) if (f.size <= AdSkipLimit) [fit addObject:f];
    [fit sortWithOptions:NSSortStable usingComparator:^NSComparisonResult(AdSkipFile *a, AdSkipFile *b) {
        BOOL small = a.side < WIDE, other = b.side < WIDE;
        if (small != other) return small ? NSOrderedDescending : NSOrderedAscending;
        if (a.points != b.points) return a.points < b.points ? NSOrderedAscending : NSOrderedDescending;
        return a.size == b.size ? NSOrderedSame : a.size < b.size ? NSOrderedAscending : NSOrderedDescending;
    }];
    if (fit.count) [take addObject:fit[0]];
    for (AdSkipFile *f in fit) if (take.count < 2 && !f.hevc && ![take containsObject:f]) [take addObject:f];
    for (AdSkipFile *f in fit) if (take.count < WAYS && ![take containsObject:f]) [take addObject:f];
    return take;
}

/** От лучшей к худшей: чётче кадр, потом H.264, потому что его откроет что угодно, потом больше байт. */
static NSArray<AdSkipFile *> *clear(NSArray<AdSkipFile *> *all) {
    return [all sortedArrayWithOptions:NSSortStable usingComparator:^NSComparisonResult(AdSkipFile *a, AdSkipFile *b) {
        if (a.side != b.side) return a.side > b.side ? NSOrderedAscending : NSOrderedDescending;
        if (a.hevc != b.hevc) return a.hevc ? NSOrderedDescending : NSOrderedAscending;
        return a.size == b.size ? NSOrderedSame : a.size > b.size ? NSOrderedAscending : NSOrderedDescending;
    }];
}

/** Насколько субтитры похожи на речь самого ролика, 0 значит перевод. Прямой отметки может не быть: тогда язык ролика, а потом запись на слух. */
static NSInteger native(id caption, NSString *language) {
    if (askNumber(caption, @[@"isOriginalCaption"], 0)) return 3;
    if (language && [askText(caption, @[@"languageCode"]) isEqualToString:language]) return 2;
    return askNumber(caption, @[@"isAutoGenerated"], 0) && !askNumber(caption, @[@"translationType"], 0) ? 1 : 0;
}

/** Адреса субтитров на языке ролика. count: сколько всего дорожек предложил TikTok. */
static NSArray<NSString *> *captions(id video, NSUInteger *count) {
    id box = ask(video, @[@"cla", @"captionModel"]);
    NSString *language = askText(ask(box, @[@"originalCaptionLanguage"]), @[@"languageCode"]);
    NSArray *all = askList(box, @[@"captionList"]), *best = @[];
    NSInteger most = 0;
    for (id c in all) {
        NSString *format = askText(c, @[@"format"]).lowercaseString;
        NSInteger like = native(c, language);
        if (like <= most || format && ![format hasSuffix:@"vtt"]) continue;
        NSMutableArray<NSString *> *urls = [addresses(ask(c, @[@"urlList"])) mutableCopy];
        NSString *own = askText(c, @[@"url"]);
        if ([own hasPrefix:@"http"] && ![urls containsObject:own]) [urls addObject:own];
        if (!urls.count) continue;
        best = urls;
        most = like;
    }
    *count = all.count;
    return best;
}

static NSArray<NSArray<NSString *> *> *pictures(id album) {
    NSMutableArray<NSArray<NSString *> *> *out = [NSMutableArray array];
    for (id p in askList(album, @[@"photos", @"images"])) {
        NSArray<NSString *> *urls = addresses(ask(p, @[@"originPhotoURL", @"displayImageURL", @"originImageURL"]));
        // JPEG первым: его не придётся переделывать.
        urls = [urls sortedArrayWithOptions:NSSortStable usingComparator:^NSComparisonResult(NSString *a, NSString *b) {
            return [@([b containsString:@".jpeg"]) compare:@([a containsString:@".jpeg"])];
        }];
        if (urls.count) [out addObject:urls];
    }
    return out;
}

@implementation AdSkipItem {
    NSUInteger _tongues;
}

+ (BOOL)isModel:(id)object {
    Class type = NSClassFromString(@"AWEAwemeModel");
    return type && [object isKindOfClass:type];
}

+ (NSString *)idOf:(id)model {
    NSString *number = [self isModel:model] ? askText(model, @[@"itemID", @"awemeID"]) : nil;
    // Карточки с советами того же класса, но номер у них не из одних цифр.
    return number && [number rangeOfCharacterFromSet:NSCharacterSet.decimalDigitCharacterSet.invertedSet].location == NSNotFound ? number : nil;
}

+ (BOOL)isAd:(id)model {
    if (![self isModel:model]) return NO;
    if (askNumber(model, @[@"isAds"], 0) || askNumber(model, @[@"isSoftAds"], 0) || askNumber(model, @[@"isAdsOrPseudoAds"], 0)) return YES;
    // Часть рекламы притворяется обычным роликом, и выдаёт её только эта пометка.
    if (askNumber(ask(model, @[@"commerceModel"]), @[@"isPseudoAd"], 0)) return YES;
    id own = ask(model, @[@"originAdInfo"]);
    return own && askNumber(own, @[@"isEmpty"], 1) == 0;
}

+ (BOOL)isLive:(id)model {
    return [self isModel:model] && (askNumber(model, @[@"awemeType"], 0) == LIVE || ask(model, @[@"cellRoom"]));
}

+ (BOOL)isAlbum:(id)model {
    return [self isModel:model] && ask(model, @[@"photoAlbum"]) != nil;
}

+ (instancetype)of:(id)model {
    NSString *number = [self idOf:model];
    return number ? [[self alloc] initWithModel:model number:number] : nil;
}

- (instancetype)initWithModel:(id)model number:(NSString *)number {
    if (!(self = [super init])) return nil;
    _id = number;
    // Время TikTok хранит в миллисекундах. Ролик в тысячу секунд нам всё равно не подходит.
    id video = ask(model, @[@"video"]);
    double length = askNumber(video, @[@"duration"], 0);
    _length = length > 1000 ? length / 1000 : length;
    _photos = pictures(ask(model, @[@"photoAlbum"]));
    NSArray<AdSkipFile *> *all = _photos.count ? @[] : versions(video, _length);
    _files = light(all);
    _best = clear(all);
    _voice = _photos.count ? @[] : captions(video, &_tongues);
    _paid = askNumber(ask(model, @[@"commerceModel"]), @[@"brandedContentType"], 0) > 0;
    NSString *author = askText(ask(model, @[@"author"]), @[@"customID", @"uniqueIDForShow", @"uniqueID"]) ?: @"";
    _link = [NSString stringWithFormat:@"https://www.tiktok.com/@%@/%@/%@", author, _photos.count ? @"photo" : @"video", number];
    _refused = _photos.count ? @"это фотографии" : _length > 0 && _length < SHORTEST ? @"короче 4 с" : _length > LONGEST ? @"длиннее 10 минут" : !_files.count ? @"нет подходящего файла" : @"";
    return self;
}

- (NSDictionary *)order {
    NSMutableArray<NSDictionary *> *files = [NSMutableArray array];
    for (AdSkipFile *f in _files) [files addObject:@{@"urls": f.urls, @"size": @(f.size)}];
    return @{@"id": _id, @"length": @(_length), @"files": files, @"paid": @(_paid), @"voice": _voice, @"link": _link};
}

- (NSString *)about {
    if (_photos.count) return [NSString stringWithFormat:@"фото %lu", (unsigned long)_photos.count];
    NSMutableString *out = [NSMutableString stringWithFormat:@"%.0f с, субтитры %@, версии:", _length, _voice.count ? @"есть" : _tongues ? [NSString stringWithFormat:@"не те, дорожек %lu", (unsigned long)_tongues] : @"нет"];
    for (AdSkipFile *f in _best) [out appendFormat:@" %ldx%ld %@ %lld КБ;", (long)f.width, (long)f.height, f.hevc ? @"HEVC" : @"H.264", f.size >> 10];
    return out;
}

@end
