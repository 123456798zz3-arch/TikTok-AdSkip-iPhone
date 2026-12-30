#import "Brain.h"
#import "Load.h"
#import "Log.h"
#import "Screen.h"
#import <WebKit/WebKit.h>
#import <mach-o/getsect.h>
#import <mach-o/ldsyms.h>

static NSString *const HOME = @"adskip";
/** Сколько секунд ждать, пока страница откроется, и сколько раз начинать заново. */
static NSTimeInterval const PATIENCE = 20;
static NSInteger const TRIES = 5;
/** Сколько секунд надо проработать без срывов, чтобы прошлые не считались: за долгий вечер iOS может закрыть страницу не раз. */
static NSTimeInterval const CALM = 300;
/** Сколько мс ждать разбор ролика для отчёта. */
static NSInteger const EXPLAIN = 4000;

/** Файл страницы. Все они лежат внутри самой библиотеки: рядом с ней на телефоне ничего класть не надо. */
static NSData *part(NSString *name) {
    unsigned long size = 0;
    const uint8_t *from = name.length > 16 ? NULL : getsectiondata(&_mh_dylib_header, "__ADSKIP", name.UTF8String, &size);
    return from ? [NSData dataWithBytesNoCopy:(void *)from length:size freeWhenDone:NO] : nil;
}

static NSString *typeOf(NSString *name) {
    return @{@"html": @"text/html; charset=utf-8", @"js": @"text/javascript; charset=utf-8", @"json": @"application/json", @"wasm": @"application/wasm", @"txt": @"text/plain"}[name.pathExtension] ?: @"application/octet-stream";
}

@interface AdSkipBrain () <WKURLSchemeHandler, WKScriptMessageHandler, WKNavigationDelegate>
@end

@implementation AdSkipBrain {
    WKWebView *_web;
    /** Страница открылась и слушает. */
    BOOL _open, _hidden, _dead;
    NSInteger _falls;
    NSTimeInterval _fellAt;
    NSUInteger _turn;
    /** Последняя просьба, если страница ещё открывается. Старые просьбы новая отменяет. */
    NSDictionary *_waiting;
    NSMutableDictionary<NSValue *, AdSkipLoad *> *_loads;
    NSMutableDictionary<NSNumber *, void (^)(NSString *)> *_asked;
    NSInteger _count;
}

- (instancetype)init {
    if ((self = [super init])) {
        _news = ^(NSDictionary *m) {};
        _fell = ^{};
        _place = @"ещё не запущен";
        _loads = [NSMutableDictionary dictionary];
        _asked = [NSMutableDictionary dictionary];
    }
    return self;
}

// --- Страница -----------------------------------------------------------

- (void)start {
    WKWebViewConfiguration *c = [WKWebViewConfiguration new];
    c.websiteDataStore = WKWebsiteDataStore.nonPersistentDataStore;
    [c setURLSchemeHandler:self forURLScheme:HOME];
    [c.userContentController addScriptMessageHandler:self name:HOME];
    _web = [[WKWebView alloc] initWithFrame:CGRectMake(0, 0, 2, 2) configuration:c];
    _web.navigationDelegate = self;
    _web.userInteractionEnabled = NO;
    _web.accessibilityElementsHidden = YES;
    _web.opaque = NO;
    _web.backgroundColor = UIColor.clearColor;
    _place = @"запускается";
    [self seat];
    _turn++;
    [_web loadRequest:[NSURLRequest requestWithURL:[NSURL URLWithString:[HOME stringByAppendingString:@"://app/page.html"]]]];
    [self expect];
}

/** Не открылась за это время, уже не откроется. Пока TikTok свёрнут, страница стоит, поэтому после возвращения ждём заново. */
- (void)expect {
    NSUInteger turn = _turn;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(PATIENCE * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
        if (turn == self->_turn && !self->_open && !self->_hidden && !self->_dead) [self fall:@"страница поиска не открылась"];
    });
}

/** Страница должна висеть в окне: ту, что нигде не видна, iOS почти останавливает. */
- (void)seat {
    if (_web && !_web.window) [AdSkipScreen.window insertSubview:_web atIndex:0];
}

- (void)fall:(NSString *)why {
    say(@"[внимание] %@", why);
    for (AdSkipLoad *l in _loads.allValues) [l stop];
    [_loads removeAllObjects];
    [_web.configuration.userContentController removeScriptMessageHandlerForName:HOME];
    _web.navigationDelegate = nil;
    [_web stopLoading];
    [_web removeFromSuperview];
    _web = nil;
    _open = NO;
    _turn++;
    NSTimeInterval now = NSProcessInfo.processInfo.systemUptime;
    if (now - _fellAt > CALM) _falls = 0;
    _fellAt = now;
    if (++_falls > TRIES) {
        _dead = YES;
        _place = @"остановлен";
        _waiting = nil;
        say(@"[ошибка] поиск остановлен до перезапуска TikTok");
        return;
    }
    NSUInteger turn = _turn;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, _falls * 2 * (int64_t)NSEC_PER_SEC), dispatch_get_main_queue(), ^{
        if (turn != self->_turn || self->_web) return;
        [self start];
        self->_fell();
    });
}

/** iOS закрыла процесс страницы: ей не хватило памяти. */
- (void)webViewWebContentProcessDidTerminate:(WKWebView *)web {
    [self fall:@"процесс поиска закрыт системой"];
}

- (void)webView:(WKWebView *)web didFailProvisionalNavigation:(WKNavigation *)n withError:(NSError *)error {
    fault(@"страница поиска", error);
}

// --- Разговор -----------------------------------------------------------

- (void)tell:(NSDictionary *)m {
    if (_dead) return;
    if (!_web && !_falls) [self start];
    [self seat];
    if (_open) [self send:m];
    else if ([m[@"t"] isEqual:@"want"]) _waiting = m;
}

- (void)send:(NSDictionary *)m {
    [_web callAsyncJavaScript:@"$hear(m)" arguments:@{@"m": m} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:^(id x, NSError *error) {
        if (error) fault([@"сообщение поиску " stringByAppendingString:m[@"t"]], error);
    }];
}

- (void)hide:(BOOL)on {
    _hidden = on;
    if (_open) [self send:@{@"t": @"hide", @"on": @(on)}];
    else if (_web && !on) [self expect];
}

- (void)report:(NSDictionary *)about done:(void (^)(NSString *))done {
    if (!_open) {
        done(@"");
        return;
    }
    NSNumber *n = @(++_count);
    // Без копии блок живёт, только пока не вернётся тот, кто нас позвал.
    _asked[n] = [done copy];
    [self send:@{@"t": @"report", @"n": n, @"ms": @(EXPLAIN), @"ask": about}];
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (EXPLAIN + 5000) * (int64_t)NSEC_PER_MSEC), dispatch_get_main_queue(), ^{ [self reported:n text:@""]; });
}

- (void)reported:(NSNumber *)n text:(NSString *)text {
    void (^done)(NSString *) = _asked[n];
    [_asked removeObjectForKey:n];
    if (done) done(text);
}

- (void)userContentController:(WKUserContentController *)c didReceiveScriptMessage:(WKScriptMessage *)message {
    NSDictionary *m = message.body;
    if (message.webView != _web || ![m isKindOfClass:NSDictionary.class]) return;
    safely(@"новости поиска", ^{ [self hear:m]; });
}

- (void)hear:(NSDictionary *)m {
    NSString *t = m[@"t"];
    if ([t isEqual:@"say"]) say(@"%@", m[@"text"]);
    else if ([t isEqual:@"clip"]) _news(m);
    else if ([t isEqual:@"open"]) {
        _open = YES;
        if (_hidden) [self send:@{@"t": @"hide", @"on": @YES}];
        if (_waiting) [self send:_waiting];
        _waiting = nil;
    } else if ([t isEqual:@"ready"]) {
        _place = m[@"place"];
        say(@"поиск готов, работает %@", _place);
    } else if ([t isEqual:@"fell"]) _fell();
    else if ([t isEqual:@"reported"]) [self reported:m[@"n"] text:m[@"text"]];
    else if ([t isEqual:@"old"]) {
        _dead = YES;
        _place = @"не работает: нужна iOS 16.4 или новее";
        say(@"[внимание] в этой iOS нет разбора видео");
    }
}

// --- Файлы для страницы -------------------------------------------------

- (void)answer:(id<WKURLSchemeTask>)task code:(NSInteger)code type:(NSString *)type data:(NSData *)data {
    NSDictionary *head = @{@"Content-Type": type, @"Content-Length": @(data.length).stringValue, @"Cache-Control": @"no-store"};
    [task didReceiveResponse:[[NSHTTPURLResponse alloc] initWithURL:task.request.URL statusCode:code HTTPVersion:@"HTTP/1.1" headerFields:head]];
    [task didReceiveData:data];
    [task didFinish];
}

- (void)webView:(WKWebView *)web startURLSchemeTask:(id<WKURLSchemeTask>)task {
    NSString *name = task.request.URL.path.lastPathComponent ?: @"";
    if ([name isEqualToString:@"load"]) {
        [self load:task];
        return;
    }
    // Поток для поиска заводят из пустой страницы с этим именем, как на сайте TikTok.
    NSData *data = [name isEqualToString:@"robots.txt"] ? NSData.data : part(name);
    [self answer:task code:data ? 200 : 404 type:typeOf(name) data:data ?: NSData.data];
}

/** Страница просит файл ролика или субтитры: чужой странице серверы TikTok их не отдадут, а приложению отдают. */
- (void)load:(id<WKURLSchemeTask>)task {
    NSData *ask = [task.request.URL.query.stringByRemovingPercentEncoding dataUsingEncoding:NSUTF8StringEncoding];
    NSDictionary *what = ask ? [NSJSONSerialization JSONObjectWithData:ask options:0 error:NULL] : nil;
    NSArray *urls = [what isKindOfClass:NSDictionary.class] ? what[@"urls"] : nil;
    NSValue *key = [NSValue valueWithNonretainedObject:task];
    _loads[key] = [AdSkipLoad load:[urls isKindOfClass:NSArray.class] ? urls : @[] kind:[what[@"kind"] isEqual:@"text"] ? AdSkipText : AdSkipFilm patient:[what[@"patient"] boolValue] end:^(AdSkipEnd end, NSData *data, NSString *why) {
        if (!self->_loads[key]) return;
        [self->_loads removeObjectForKey:key];
        [self answer:task code:end == AdSkipGot ? 200 : end == AdSkipRefused ? 404 : 504 type:@"application/octet-stream" data:data ?: [why dataUsingEncoding:NSUTF8StringEncoding]];
    }];
}

/** Файл стал не нужен. После этого отвечать нельзя. */
- (void)webView:(WKWebView *)web stopURLSchemeTask:(id<WKURLSchemeTask>)task {
    NSValue *key = [NSValue valueWithNonretainedObject:task];
    [_loads[key] stop];
    [_loads removeObjectForKey:key];
}

@end
