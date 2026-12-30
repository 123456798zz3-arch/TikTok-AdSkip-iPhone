#import "Skip.h"
#import "Brain.h"
#import "Feed.h"
#import "Item.h"
#import "Log.h"
#import "Note.h"
#import "Reach.h"
#import "Region.h"
#import "Repair.h"
#import "Report.h"
#import "Save.h"
#import "Screen.h"
#import "Stage.h"
#import "Stats.h"
#import "Track.h"
#import <Network/Network.h>
#import <os/proc.h>
#import <sys/utsname.h>

/** Как часто, мс: проверять место ролика, искать ролик на экране, говорить поиску место в нём. */
static long long const BEAT = 100, LOOK = 250, TELL = 500;
/** Через сколько мс перечитать ленту: если следующих роликов в ней не хватило и если хватило. */
static long long const SOON = 2000, REMIND = 10000;
/** Ролик, который появился на экране раньше этого места, мс, показывают с начала. */
static long long const HEAD = 1500;
/** Через сколько мс на паузе показывать кнопки: двойное нажатие и перемотка тоже ненадолго ставят паузу. */
static long long const STILL = 500;
/** До самого конца не мотаем, мс: не каждый плеер поймёт, что ролик доигран. Застрял там дольше STUCK: начинаем ролик сами. */
static long long const TAIL = 40, STUCK = 1000;
/** Сколько мс чужая карточка должна стоять на экране, чтобы её пролистнуть, и через сколько пробовать снова. */
static long long const SETTLED = 500, AGAIN = 2500;
/** Сколько роликов помнить. */
static NSUInteger const KEEP = 200;
/** Сколько секунд ждать первый ролик, прежде чем признать, что TikTok нам незнаком, и сколько первых запусков здороваться. */
static NSTimeInterval const UNKNOWN = 45;
static NSInteger const HELLO = 3;
static NSString *const STARTS = @"AdSkipStarts";

@implementation AdSkipSkip {
    AdSkipBrain *_brain;
    NSTimer *_timer;
    NSMutableDictionary<NSString *, AdSkipTrack *> *_tracks;
    NSMutableDictionary<NSString *, AdSkipItem *> *_items;
    NSMutableArray<NSString *> *_order;
    NSMutableSet<NSString *> *_refused;
    /** На экране сейчас. */
    AdSkipShow *_show;
    AdSkipItem *_item;
    AdSkipTrack *_track;
    /** Ролик только что появился на экране. */
    BOOL _fresh;
    /** Что в последний раз просили у поиска, когда, и хватило ли в ленте роликов. */
    NSString *_wanted;
    BOOL _full, _asleep, _costly;
    long long _lookedAt, _wantedAt, _sentAt, _toldAt, _stillAt, _tailAt, _last;
    /** Назначенная точная перемотка. Меняется, когда она больше не нужна. */
    NSUInteger _date;
    __weak UIViewController *_stranger;
    long long _strangerAt;
    /** Сколько роликов показано за этот запуск. */
    NSInteger _shown;
    NSTimeInterval _awake;
    BOOL _greeted;
    nw_path_monitor_t _net;
}

static AdSkipSkip *own;

+ (void)start {
    if (own) return;
    own = [self new];
    [own begin];
}

- (void)begin {
    _tracks = [NSMutableDictionary dictionary];
    _items = [NSMutableDictionary dictionary];
    _order = [NSMutableArray array];
    _refused = [NSMutableSet set];
    _wanted = @"";
    _brain = [AdSkipBrain new];
    __weak AdSkipSkip *me = self;
    _brain.news = ^(NSDictionary *m) { [me news:m]; };
    _brain.fell = ^{ [me forget]; };
    NSNotificationCenter *center = NSNotificationCenter.defaultCenter;
    [center addObserverForName:UIApplicationDidEnterBackgroundNotification object:nil queue:NSOperationQueue.mainQueue usingBlock:^(NSNotification *n) { [me sleep:YES]; }];
    [center addObserverForName:UIApplicationWillEnterForegroundNotification object:nil queue:NSOperationQueue.mainQueue usingBlock:^(NSNotification *n) { [me sleep:NO]; }];
    _net = nw_path_monitor_create();
    nw_path_monitor_set_queue(_net, dispatch_get_main_queue());
    nw_path_monitor_set_update_handler(_net, ^(nw_path_t path) {
        AdSkipSkip *it = me;
        if (it) it->_costly = nw_path_is_expensive(path) || nw_path_is_constrained(path);
    });
    nw_path_monitor_start(_net);
    // Список ленты прокручивают пальцем, а таймер должен идти и тогда.
    _timer = [NSTimer timerWithTimeInterval:BEAT / 1000. repeats:YES block:^(NSTimer *t) { safely(@"главный цикл", ^{ [me turn]; }); }];
    [NSRunLoop.mainRunLoop addTimer:_timer forMode:NSRunLoopCommonModes];
    say(@"мод запущен, %@", [AdSkipSkip.facts stringByReplacingOccurrencesOfString:@"\n" withString:@", "]);
}

/** Поиск начал заново: просим всё ещё раз. */
- (void)forget {
    _wanted = @"";
    _wantedAt = _sentAt = 0;
}

- (void)sleep:(BOOL)on {
    _asleep = on;
    [_brain hide:on];
}

- (void)turn {
    if (_asleep) return;
    long long now = nowMs();
    if (now - _lookedAt >= LOOK) {
        _lookedAt = now;
        [self look:now];
        [self meet];
    }
    if (_show) [self beat:now];
}

// --- Что на экране ------------------------------------------------------

/** Ролики по номеру. Давно забытые выбрасываем. */
- (AdSkipTrack *)track:(NSString *)number {
    AdSkipTrack *t = _tracks[number];
    if (!t) _tracks[number] = t = [[AdSkipTrack alloc] initWithNumber:number];
    [_order removeObject:number];
    [_order addObject:number];
    if (_order.count > KEEP) {
        [_tracks removeObjectForKey:_order[0]];
        [_items removeObjectForKey:_order[0]];
        [_order removeObjectAtIndex:0];
    }
    return t;
}

- (AdSkipItem *)item:(id)model {
    NSString *number = [AdSkipItem idOf:model];
    if (!number) return nil;
    AdSkipItem *i = _items[number];
    // Список файлов TikTok иногда дописывает позже, поэтому отказ не навсегда. А ссылки живут не вечно: не скачалось, прочитаем их заново.
    if (!i || _tracks[number].failed || i.refused.length && !i.photos.count) {
        if (!i) [self track:number];
        _items[number] = i = [AdSkipItem of:model];
    }
    return i;
}

- (void)look:(long long)now {
    AdSkipShow *show = AdSkipStage.now;
    if (show ? ![show same:_show] : _show != nil) {
        [AdSkipNote left];
        _date++;
        _stillAt = _tailAt = 0;
        _last = -1;
        _fresh = show != nil;
        _item = show ? [self item:show.model] : nil;
        _track = _item ? [self track:_item.id] : nil;
        _wantedAt = 0;
        if (_track) _shown++;
    } else if (_show && !_item) {
        // TikTok мог дописать данные ролика уже после показа.
        _item = [self item:show.model];
        _track = _item ? [self track:_item.id] : nil;
    }
    _show = show;
    [self pass:now];
    if (show && now - _wantedAt >= (_full ? REMIND : SOON)) [self want:now];
}

/** Рекламу TikTok и эфиры мы убираем ещё из списка. Если такая карточка всё же попала на экран, листаем дальше. */
- (void)pass:(long long)now {
    UIViewController *card = AdSkipFeed.intruder;
    if (!card || card != _stranger) {
        _stranger = card;
        _strangerAt = now;
        return;
    }
    if (now - _strangerAt < SETTLED || ![AdSkipScreen clear:card]) return;
    _strangerAt = now + AGAIN;
    if ([AdSkipFeed next:card.parentViewController]) say(@"на экране реклама TikTok или эфир, листаем");
}

/** Сколько следующих роликов смотреть заранее. Без этого реклама в начале ролика проскочит, поэтому один берём почти всегда. */
- (NSUInteger)ahead {
    NSProcessInfoThermalState heat = NSProcessInfo.processInfo.thermalState;
    return heat == NSProcessInfoThermalStateCritical ? 0 : heat == NSProcessInfoThermalStateSerious || _costly ? 1 : 2;
}

- (void)want:(long long)now {
    NSUInteger ahead = self.ahead;
    NSMutableArray<AdSkipItem *> *list = [NSMutableArray array];
    if (_track.failed) _item = [self item:_show.model];
    if ([self fits:_item]) [list addObject:_item];
    id before = nil;
    for (id model in [AdSkipFeed after:_show.model on:_show.page before:&before]) {
        if (list.count > ahead) break;
        AdSkipItem *next = [self item:model];
        if ([self fits:next] && ![list containsObject:next]) [list addObject:next];
    }
    _full = list.count > ahead;
    // В чате и профиле листают в обе стороны. Уже показанный ролик известен, его второй раз не берём.
    NSString *past = [AdSkipItem idOf:before];
    if (past && ahead > 1 && !_tracks[past]) {
        AdSkipItem *back = [self item:before];
        if ([self fits:back]) [list addObject:back];
    }
    NSProcessInfo *phone = NSProcessInfo.processInfo;
    BOOL light = phone.isLowPowerModeEnabled || phone.thermalState >= NSProcessInfoThermalStateSerious;
    NSMutableArray<NSDictionary *> *orders = [NSMutableArray array];
    NSMutableString *text = [NSMutableString stringWithString:light ? @"!" : @""];
    for (AdSkipItem *i in list) {
        [orders addObject:i.order];
        [text appendFormat:@" %@", i.id];
    }
    // Повторяем и без перемен: у неудавшихся роликов поиск ждёт свежих ссылок.
    _wantedAt = now;
    if ([text isEqualToString:_wanted] && now - _sentAt < REMIND) return;
    _wanted = text;
    _sentAt = now;
    [_brain tell:@{@"t": @"want", @"light": @(light), @"list": orders}];
}

- (BOOL)fits:(AdSkipItem *)i {
    if (!i) return NO;
    if (!i.refused.length) return YES;
    if (![_refused containsObject:i.id]) {
        [_refused addObject:i.id];
        say(@"ролик не смотрим: %@", i.refused);
    }
    return NO;
}

- (void)news:(NSDictionary *)m {
    NSString *number = m[@"id"];
    if (![number isKindOfClass:NSString.class]) return;
    AdSkipTrack *t = [self track:number];
    [t take:m];
    if (t == _track && _show && !_asleep) [self beat:nowMs()];
}

// --- Перемотка ----------------------------------------------------------

- (void)beat:(long long)now {
    AdSkipShow *show = _show;
    double time = show.time, length = show.length;
    if (length <= 0) length = _item.length;
    if (time < 0 || length <= 0 || !_track) return;
    long long pos = llround(time * 1000), all = llround(length * 1000);
    NSNumber *said = show.playing;
    BOOL playing = said ? said.boolValue : pos != _last;
    _last = pos;
    // Новый показ с начала: реклама пропускается заново. Сам плеер этого не заметит, если ролик пролистали сразу после перемотки.
    if (_fresh && pos < HEAD) [_track.player again];
    _fresh = NO;
    AdSkipPlayer *player = _track.player;
    long long to = [player tick:now playing:playing at:pos of:all found:_track.found draft:_track.draft];
    if (to != AdSkipStay) [self go:to from:pos of:all];
    else if (player.soon) [self appoint:player.soon after:player.wait];
    if (_tailAt && now - _tailAt > STUCK) {
        // Плеер не понял, что ролик кончился.
        if (pos > all - STUCK) {
            [show seekTo:0];
            if (!playing) [show play];
        }
        _tailAt = 0;
    }
    if (now - _toldAt >= TELL) {
        _toldAt = now;
        [_brain tell:@{@"t": @"at", @"id": _track.id, @"pos": @(time)}];
    }
    [self rest:playing || pos < 300 now:now];
}

/** Вставка начнётся раньше следующего взгляда: перемотаем точно перед ней. */
- (void)appoint:(AdSkipSeg *)s after:(long long)wait {
    NSUInteger date = ++_date;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, MAX(0, wait) * (int64_t)NSEC_PER_MSEC), dispatch_get_main_queue(), ^{
        safely(@"точная перемотка", ^{ [self due:s date:date]; });
    });
}

- (void)due:(AdSkipSeg *)s date:(NSUInteger)date {
    // За это время ролик могли поставить на паузу или пролистать.
    if (date != _date || !_show || !_track || _show.playing && !_show.playing.boolValue) return;
    double time = _show.time, length = _show.length > 0 ? _show.length : _item.length;
    if (time < 0 || length <= 0) return;
    long long pos = llround(time * 1000), all = llround(length * 1000), to = [_track.player due:nowMs() at:pos of:all seg:s];
    if (to != AdSkipStay) [self go:to from:pos of:all];
}

- (void)go:(long long)to from:(long long)pos of:(long long)all {
    _date++;
    BOOL end = to > all - TAIL;
    _tailAt = end ? nowMs() : 0;
    [_show seekTo:(end ? all - TAIL : to) / 1000.];
    say(@"ролик %ld: %lld -> %lld мс", (long)_track.number, pos, to);
    AdSkipSeg *s = _track.player.skipped;
    if (!s) return;
    AdSkipTrack *t = _track;
    [AdSkipStats add:[t skipFrom:pos to:to]];
    [AdSkipNote clip:@"Реклама пропущена" action:[AdSkipAction named:@"Вернуть" run:^{ [self back:s of:t]; }]];
}

/** Человек вернул кусок. Скорее всего это была не реклама, поэтому сразу предлагаем сообщить. */
- (void)back:(AdSkipSeg *)s of:(AdSkipTrack *)t {
    [t.player giveBack:s];
    [AdSkipStats take:[t restoreFrom:llround(s.start * 1000) to:llround(s.end * 1000)]];
    if (t != _track) return;
    AdSkipItem *i = _item;
    if (_show) [self beat:nowMs()];
    [AdSkipNote clip:@"Возвращено" action:[AdSkipAction named:@"Сообщить об ошибке" run:^{
        [[[AdSkipReport alloc] initWithItem:i track:t at:s.start brain:self->_brain] tell:AdSkipExtra];
    }]];
}

/** Кнопки на паузе. going: ролик играет или ещё не начинался. */
- (void)rest:(BOOL)going now:(long long)now {
    if (going) {
        if (_stillAt) [AdSkipNote resumed];
        _stillAt = 0;
        return;
    }
    BOOL clear = [AdSkipScreen clear:_show.page];
    if (!_stillAt) _stillAt = now;
    else if (_stillAt < 0 && !clear) {
        // Поверх ролика что-то открыли. Закроют, и кнопки вернутся.
        [AdSkipNote resumed];
        _stillAt = now;
    } else if (_stillAt > 0 && now - _stillAt > STILL && clear && _item) {
        AdSkipAction *save = [AdSkipAction named:@"Скачать" run:^{ [AdSkipSkip save]; }];
        AdSkipAction *tell = [AdSkipAction named:_track.touched ? @"Пропуск сработал не так?" : @"Реклама не пропустилась?" run:^{ [AdSkipSkip complain]; }];
        if ([AdSkipNote hint:_item.refused.length ? @[save] : @[save, tell]]) _stillAt = -1;
    }
}

// --- Первые запуски -----------------------------------------------------

/** Первые разы говорим, что мод работает. А если он за всё это время не увидел ни одного ролика, честно признаёмся. */
- (void)meet {
    if (_greeted) return;
    _awake += LOOK / 1000.;
    NSUserDefaults *store = NSUserDefaults.standardUserDefaults;
    NSInteger starts = [store integerForKey:STARTS];
    if (_shown) {
        _greeted = YES;
        if (starts >= HELLO) return;
        [store setInteger:starts + 1 forKey:STARTS];
        [AdSkipNote done:@"Пропуск рекламы включён" action:nil stays:2.5];
    } else if (_awake > UNKNOWN) {
        // Человек может просто сидеть в чате или на экране входа. Тогда спросим ещё раз позже.
        _awake -= 5;
        if (!self.lost) return;
        _greeted = YES;
        [store setInteger:0 forKey:STARTS];
        say(@"[внимание] ни одного ролика не увидели");
        [AdSkipNote done:@"AdSkip не узнал этот TikTok" action:[AdSkipAction named:@"Отчёт" run:^{ [AdSkipSkip diagnose:@"мод не видит роликов"]; }] stays:20];
    }
}

/** Роликов не видно, хотя TikTok их уже показывает: где-то на экране лежат данные ролика, а плеера к ним мы не нашли. У поста с фото его и не бывает. */
- (BOOL)lost {
    NSMutableArray<UIViewController *> *all = [NSMutableArray array];
    UIViewController *top = AdSkipScreen.top;
    if (top) [all addObject:top];
    while (all.count) {
        UIViewController *one = all.lastObject;
        [all removeLastObject];
        id model = ask(one, @[@"model", @"currentAweme"]);
        if (one.isViewLoaded && [AdSkipScreen shown:one.view] > .5 && [AdSkipItem idOf:model] && ![AdSkipItem isAlbum:model]) return YES;
        [all addObjectsFromArray:one.childViewControllers];
    }
    return NO;
}

// --- Меню и отчёты ------------------------------------------------------

/** Молчащая кнопка хуже отказа, поэтому без ролика говорим, что делать. */
- (BOOL)ready {
    [self look:nowMs()];
    if (_item) return YES;
    [AdSkipNote done:@"Сначала открой ролик" action:nil];
    return NO;
}

+ (void)save {
    // У поста с фото плеера нет, поэтому среди роликов его не найти.
    AdSkipItem *photos = AdSkipStage.now ? nil : [AdSkipItem of:AdSkipFeed.album];
    if (photos) [AdSkipSave start:photos];
    else if (own.ready) [AdSkipSave start:own->_item];
}

+ (void)complain {
    if (!own.ready) return;
    [[[AdSkipReport alloc] initWithItem:own->_item track:own->_track at:MAX(0, own->_show.time) brain:own->_brain] ask];
}

+ (void)diagnose:(NSString *)what {
    [[[AdSkipReport alloc] initWithItem:nil track:nil at:0 brain:own ? own->_brain : nil] tell:what];
}

+ (NSString *)facts {
    AdSkipSkip *me = own;
    BOOL costly = me && me->_costly;
    struct utsname phone;
    uname(&phone);
    NSProcessInfo *p = NSProcessInfo.processInfo;
    NSBundle *app = NSBundle.mainBundle;
    CGRect screen = UIScreen.mainScreen.bounds;
    return [@[
        [NSString stringWithFormat:@"TikTok %@, %s, iOS %@, экран %.0fx%.0f", [app objectForInfoDictionaryKey:@"CFBundleShortVersionString"], phone.machine, UIDevice.currentDevice.systemVersion, screen.size.width, screen.size.height],
        [NSString stringWithFormat:@"Память: телефона %llu МБ, приложению осталось %zu МБ", p.physicalMemory >> 20, os_proc_available_memory() >> 20],
        [NSString stringWithFormat:@"Нагрев %ld из 3, экономия заряда %@, интернет %@", (long)p.thermalState, p.isLowPowerModeEnabled ? @"включена" : @"выключена", costly ? @"платный" : @"без ограничений"],
        [NSString stringWithFormat:@"Поиск %@, %@, роликов показано %ld", me ? me->_brain.place : @"не начат", AdSkipStage.about, me ? (long)me->_shown : 0],
        [NSString stringWithFormat:@"Лента: %@", AdSkipFeed.about],
        [NSString stringWithFormat:@"Страна: %@", AdSkipRegion.about],
        [NSString stringWithFormat:@"Подпись: %@", AdSkipRepair.about],
    ] componentsJoinedByString:@"\n"];
}

@end
