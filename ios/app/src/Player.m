#import "Player.h"

long long const AdSkipStay = -1;
static long long const NEAR = 350, LANDING = 1500;
/**
 * На время перемотки картинка замирает, и пусть это будет последний кадр сюжета, а не первый рекламный. Команда доходит до экрана не
 * сразу, а плашка вырастает из точки: первые её кадры на уменьшенной картинке не видны.
 */
static long long const EARLY = 120;

@implementation AdSkipSeg

- (instancetype)initWithStart:(double)start end:(double)end {
    if ((self = [super init])) {
        _start = start;
        _end = end;
    }
    return self;
}

@end

static BOOL meets(AdSkipSeg *a, AdSkipSeg *b) {
    return a.start < b.end && b.start < a.end;
}

static BOOL meetsAny(id<NSFastEnumeration> list, AdSkipSeg *b) {
    for (AdSkipSeg *a in list) if (meets(a, b)) return YES;
    return NO;
}

static BOOL inside(AdSkipSeg *s, long long pos) {
    return pos >= s.start * 1000 - 60 && pos < s.end * 1000;
}

/** Реклама почти весь ролик: после вырезания смотреть нечего, а перемотка шла бы по кругу. Сюжета нужна хотя бы секунда. */
static BOOL tooMuch(NSArray<AdSkipSeg *> *found, AdSkipSeg *draft, long long length) {
    double sum = !draft || meetsAny(found, draft) ? 0 : draft.end - draft.start, all = length / 1000.0;
    for (AdSkipSeg *s in found) sum += s.end - s.start;
    return all - sum < MAX(1, all / 10);
}

@implementation AdSkipPlayer {
    long long _last, _when, _period, _target, _since;
    double _speed;
    AdSkipSeg *_back;
    /**
     * kept: возвращено человеком, не трогаем совсем. watched: человек сам перемотал внутрь, не трогаем до следующей перемотки. Оба
     * сравниваются по времени, потому что повторный просмотр создаёт новые объекты. seen: уже перематывали в этот показ. Здесь важен сам
     * объект: точный ответ должен домотать хвост после черновика.
     */
    NSMutableSet<AdSkipSeg *> *_kept, *_seen, *_watched;
}

- (instancetype)init {
    if ((self = [super init])) {
        _last = _target = -1;
        _period = 100;
        _speed = 1;
        _kept = [NSMutableSet set];
        _seen = [NSMutableSet set];
        _watched = [NSMutableSet set];
    }
    return self;
}

- (double)position {
    return MAX(0, _last) / 1000.0;
}

- (void)giveBack:(AdSkipSeg *)s {
    _back = s;
}

- (void)again {
    _target = -1;
    [_seen removeAllObjects];
    [_watched removeAllObjects];
}

- (long long)tick:(long long)now playing:(BOOL)playing at:(long long)pos of:(long long)length found:(NSArray<AdSkipSeg *> *)found draft:(AdSkipSeg *)draft {
    _skipped = _soon = nil;
    if (pos < 0 || length < 2000) return AdSkipStay;
    if (_back) {
        long long to = MAX(0, llround(_back.start * 1000));
        [_kept addObject:_back];
        _back = nil;
        return [self go:now to:to];
    }
    long long before = _last, passed = now - _when;
    _last = pos;
    _when = now;
    if (_target >= length - 300 && pos < 1500) {
        // Перемотали в самый конец, и ролик уже начался заново.
        [self again];
        before = pos;
    } else if (_target >= 0) {
        BOOL there = llabs(pos - _target) < NEAR || (pos > _target && pos - _target < passed * 3 + LANDING);
        if (!there && now - _since < LANDING) return AdSkipStay;
        _target = -1;
        before = pos;
    }
    if (before >= 0) {
        // Спрашивать нас могут и раз в несколько секунд. Если ролик прошёл ровно столько, сколько прошло времени, это не перемотка.
        BOOL smooth = playing && passed < 10000 && fabs(pos - before - passed * _speed) < passed * .35 + 300;
        BOOL rewound = pos < before - 400, ahead = !smooth && pos > before + MIN(passed, 1000) * 3 + LANDING;
        if (rewound && pos < 1500) {
            [_seen removeAllObjects];
            [_watched removeAllObjects];
        } else if (rewound || ahead) {
            [_watched removeAllObjects];
            for (AdSkipSeg *s in found) if (inside(s, pos)) [_watched addObject:s];
            if (draft && inside(draft, pos)) [_watched addObject:draft];
            // Сразу после нашей перемотки такой скачок может быть её же отголоском.
            if (now - _since > LANDING * 2) for (AdSkipSeg *s in _seen.allObjects) if (!inside(s, pos)) [_seen removeObject:s];
        } else if (playing && passed > 0 && (smooth || passed < 1000)) {
            _period = passed > _period * 2 ? passed : (_period * 7 + passed) / 8;
            // Человек мог включить ускорение.
            _speed = _speed * .5 + MAX(.5, MIN(3, (double)(pos - before) / passed)) * .5;
        }
    }
    if (!playing || tooMuch(found, draft, length)) return AdSkipStay;
    for (AdSkipSeg *s in found) if ([self near:s at:pos]) return [self skip:s now:now of:length];
    return draft && [self near:draft at:pos] ? [self skip:draft now:now of:length] : AdSkipStay;
}

- (BOOL)spared:(AdSkipSeg *)s {
    return [_seen containsObject:s] || meetsAny(_kept, s) || meetsAny(_watched, s);
}

/** Пора перематывать. Если вставка вот-вот начнётся, запоминает её в soon. */
- (BOOL)near:(AdSkipSeg *)s at:(long long)pos {
    if ([self spared:s]) return NO;
    double left = s.start * 1000 - EARLY - pos;
    if (left <= 0) return pos < s.end * 1000 - NEAR;
    if (left < _period * _speed * 1.5) {
        _soon = s;
        _wait = llround(left / _speed);
    }
    return NO;
}

- (long long)due:(long long)now at:(long long)pos of:(long long)length seg:(AdSkipSeg *)s {
    _skipped = nil;
    if (pos < s.start * 1000 - 200 || pos >= s.end * 1000 - NEAR || length < 2000 || _target >= 0) return AdSkipStay;
    if (_back || [self spared:s]) return AdSkipStay;
    _last = pos;
    _when = now;
    return [self skip:s now:now of:length];
}

- (long long)skip:(AdSkipSeg *)s now:(long long)now of:(long long)length {
    _skipped = s;
    // Одна попытка за показ: если плеер не послушался, второй раз не дёргаем.
    [_seen addObject:s];
    long long to = llround(s.end * 1000) + 15;
    // Реклама закрывает ролик. Мотаем в конец: он доигран и начинается заново.
    return [self go:now to:to > length - 200 ? length : to];
}

- (long long)go:(long long)now to:(long long)to {
    _target = to;
    _since = now;
    return to;
}

@end
