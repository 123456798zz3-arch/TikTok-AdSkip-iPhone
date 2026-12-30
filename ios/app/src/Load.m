#import "Load.h"

long long const AdSkipLimit = 40 << 20;
static long long const TEXT = 256 << 10;

/** Одна сессия на все загрузки: так переживают соединения. Каждая загрузка ищет себя по номеру задания. */
@interface AdSkipLine : NSObject <NSURLSessionDataDelegate>
@property (readonly) NSURLSession *session;
@property (readonly) NSMutableDictionary<NSNumber *, AdSkipLoad *> *busy;
@end

@interface AdSkipLoad ()
- (BOOL)began:(NSURLResponse *)answer;
- (BOOL)more:(NSData *)part;
- (void)ended:(nullable NSError *)error;
@end

NSURL *secure(NSString *address) {
    NSURLComponents *url = [NSURLComponents componentsWithString:address];
    if ([url.scheme isEqualToString:@"http"]) url.scheme = @"https";
    return [url.scheme isEqualToString:@"https"] ? url.URL : nil;
}

@implementation AdSkipLine

+ (AdSkipLine *)line {
    static AdSkipLine *line;
    static dispatch_once_t once;
    dispatch_once(&once, ^{ line = [AdSkipLine new]; });
    return line;
}

- (instancetype)init {
    if ((self = [super init])) {
        _busy = [NSMutableDictionary dictionary];
        NSURLSessionConfiguration *c = NSURLSessionConfiguration.ephemeralSessionConfiguration;
        // Куки серверам с роликами не нужны, а в памяти телефона файлам делать нечего.
        c.HTTPShouldSetCookies = NO;
        c.HTTPCookieAcceptPolicy = NSHTTPCookieAcceptPolicyNever;
        c.URLCache = nil;
        c.requestCachePolicy = NSURLRequestReloadIgnoringLocalCacheData;
        c.HTTPMaximumConnectionsPerHost = 4;
        _session = [NSURLSession sessionWithConfiguration:c delegate:self delegateQueue:NSOperationQueue.mainQueue];
    }
    return self;
}

- (void)URLSession:(NSURLSession *)s dataTask:(NSURLSessionDataTask *)task didReceiveResponse:(NSURLResponse *)answer completionHandler:(void (^)(NSURLSessionResponseDisposition))go {
    AdSkipLoad *own = _busy[@(task.taskIdentifier)];
    go(own && [own began:answer] ? NSURLSessionResponseAllow : NSURLSessionResponseCancel);
}

- (void)URLSession:(NSURLSession *)s dataTask:(NSURLSessionDataTask *)task didReceiveData:(NSData *)part {
    if (![_busy[@(task.taskIdentifier)] more:part]) [task cancel];
}

- (void)URLSession:(NSURLSession *)s task:(NSURLSessionTask *)task didCompleteWithError:(NSError *)error {
    NSNumber *number = @(task.taskIdentifier);
    AdSkipLoad *own = _busy[number];
    [_busy removeObjectForKey:number];
    [own ended:error];
}

/** Адрес из ответа сервера должен остаться защищённым. */
- (void)URLSession:(NSURLSession *)s task:(NSURLSessionTask *)task willPerformHTTPRedirection:(NSHTTPURLResponse *)r newRequest:(NSURLRequest *)next completionHandler:(void (^)(NSURLRequest *))go {
    go([next.URL.scheme isEqualToString:@"https"] ? next : nil);
}

@end

@implementation AdSkipLoad {
    NSArray<NSString *> *_urls;
    NSUInteger _next;
    AdSkipKind _kind;
    BOOL _patient, _over;
    void (^_end)(AdSkipEnd, NSData *, NSString *);
    NSURLSessionDataTask *_task;
    NSMutableData *_data;
    NSTimer *_timer;
    /** Чем кончилась последняя попытка. */
    AdSkipEnd _last;
    NSString *_why;
}

+ (instancetype)load:(NSArray<NSString *> *)urls kind:(AdSkipKind)kind patient:(BOOL)patient end:(void (^)(AdSkipEnd, NSData *, NSString *))end {
    AdSkipLoad *l = [self new];
    l->_urls = [urls copy];
    l->_kind = kind;
    l->_patient = patient;
    l->_end = end;
    l->_last = AdSkipRefused;
    l->_why = @"нет адреса";
    // Ответ не должен прийти раньше, чем тот, кто просил, запомнит нас.
    dispatch_async(dispatch_get_main_queue(), ^{ [l attempt]; });
    return l;
}

- (void)stop {
    _over = YES;
    _end = nil;
    [_timer invalidate];
    [_task cancel];
}

- (long long)limit {
    return _kind == AdSkipText ? TEXT : AdSkipLimit;
}

/** Один молчащий сервер не должен держать очередь: адресов несколько. */
- (void)wait:(NSTimeInterval)seconds {
    [_timer invalidate];
    __weak AdSkipLoad *me = self;
    _timer = [NSTimer timerWithTimeInterval:seconds repeats:NO block:^(NSTimer *t) { [me late]; }];
    [NSRunLoop.mainRunLoop addTimer:_timer forMode:NSRunLoopCommonModes];
}

- (void)late {
    [self fail:AdSkipLost why:@"сервер молчит"];
    [_task cancel];
}

- (void)fail:(AdSkipEnd)end why:(NSString *)why {
    _last = end;
    _why = why;
}

- (void)attempt {
    if (_over) return;
    if (_next >= _urls.count) {
        [self finish:_last data:nil why:_why];
        return;
    }
    NSURL *url = secure(_urls[_next++]);
    if (!url) {
        [self fail:AdSkipRefused why:@"адрес не https"];
        [self attempt];
        return;
    }
    _data = nil;
    _why = @"";
    AdSkipLine *line = AdSkipLine.line;
    _task = [line.session dataTaskWithURL:url];
    line.busy[@(_task.taskIdentifier)] = self;
    [self wait:_patient ? 8 : _kind == AdSkipFilm ? 3 : 5];
    [_task resume];
}

- (BOOL)began:(NSURLResponse *)answer {
    if (_over || _why.length) return NO;
    NSInteger code = [answer isKindOfClass:NSHTTPURLResponse.class] ? [(NSHTTPURLResponse *)answer statusCode] : 0;
    long long all = answer.expectedContentLength;
    if (code != 200) [self fail:code >= 500 || code == 408 || code == 429 ? AdSkipLost : AdSkipRefused why:[NSString stringWithFormat:@"ответ %ld", (long)code]];
    else if (all > self.limit) {
        // Файл велик по любому адресу.
        _next = _urls.count;
        [self fail:AdSkipRefused why:@"файл велик"];
    } else _data = [NSMutableData dataWithCapacity:all > 0 ? (NSUInteger)all : 1 << 16];
    return _data != nil;
}

- (BOOL)more:(NSData *)part {
    if (_over || !_data) return NO;
    [_data appendData:part];
    if ((long long)_data.length > self.limit) {
        _next = _urls.count;
        _data = nil;
        [self fail:AdSkipRefused why:@"файл велик"];
        return NO;
    }
    [self wait:_patient ? 10 : 4];
    return YES;
}

/** Файл тот, что просили: вместо ролика сервер может прислать страницу с отказом. */
- (BOOL)right:(NSData *)data {
    if (_kind == AdSkipFilm) return data.length > 12 && !memcmp((const char *)data.bytes + 4, "ftyp", 4);
    NSString *text = [[NSString alloc] initWithData:data encoding:NSUTF8StringEncoding];
    return [text hasPrefix:@"WEBVTT"] || [text hasPrefix:@"\uFEFFWEBVTT"];
}

- (void)ended:(NSError *)error {
    [_timer invalidate];
    if (_over) return;
    if (!_why.length) {
        if (error) [self fail:AdSkipLost why:[NSString stringWithFormat:@"связь подвела, %ld", (long)error.code]];
        else if ([self right:_data]) {
            [self finish:AdSkipGot data:_data why:@""];
            return;
        } else [self fail:AdSkipRefused why:_kind == AdSkipText ? @"это не субтитры" : @"это не mp4"];
    }
    [self attempt];
}

- (void)finish:(AdSkipEnd)end data:(NSData *)data why:(NSString *)why {
    void (^run)(AdSkipEnd, NSData *, NSString *) = _end;
    [self stop];
    if (run) run(end, data, why);
}

@end
