#import "Track.h"

/** Куски ближе этого, мс, считаются одной рекламой. */
static long long const JOIN = 1000;

@implementation AdSkipTrack {
    NSMutableDictionary<NSString *, AdSkipSeg *> *_known;
    NSMutableArray<NSArray<NSNumber *> *> *_done, *_back;
}

- (instancetype)initWithNumber:(NSString *)number {
    if ((self = [super init])) {
        _id = number;
        _player = [AdSkipPlayer new];
        _found = @[];
        _known = [NSMutableDictionary dictionary];
        _done = [NSMutableArray array];
        _back = [NSMutableArray array];
    }
    return self;
}

/** Плеер отличает вставку от уже пропущенной по самому объекту, поэтому на одну и ту же вставку объект один. */
- (AdSkipSeg *)same:(NSDictionary *)s {
    if (![s isKindOfClass:NSDictionary.class]) return nil;
    double start = [s[@"start"] doubleValue], end = [s[@"end"] doubleValue];
    // Номера выдаёт поток поиска, а он мог начать заново, поэтому время тоже часть имени.
    NSString *name = [NSString stringWithFormat:@"%@ %.3f %.3f", s[@"n"], start, end];
    AdSkipSeg *own = _known[name];
    if (!own) _known[name] = own = [[AdSkipSeg alloc] initWithStart:start end:end];
    return own;
}

- (void)take:(NSDictionary *)news {
    NSMutableArray<AdSkipSeg *> *all = [NSMutableArray array];
    for (NSDictionary *s in news[@"found"]) {
        AdSkipSeg *own = [self same:s];
        if (own) [all addObject:own];
    }
    _found = all;
    _draft = [self same:news[@"draft"]];
    _over = [news[@"over"] boolValue];
    _failed = [news[@"failed"] boolValue];
    _number = [news[@"number"] integerValue];
    _source = [news[@"source"] integerValue];
}

- (AdSkipSum)skipFrom:(long long)from to:(long long)to {
    long long more = to - from, before = 0;
    NSInteger count = 1;
    for (NSArray<NSNumber *> *s in [_done copy]) {
        long long a = s[0].longLongValue, b = s[1].longLongValue;
        if (a > to + JOIN || b < from - JOIN) continue;
        count = 0;
        before += s[2].longLongValue;
        more -= MAX(0, MIN(b, to) - MAX(a, from));
        from = MIN(from, a);
        to = MAX(to, b);
        [_done removeObject:s];
    }
    more = MAX(0, more);
    [_done addObject:@[@(from), @(to), @(before + more)]];
    return (AdSkipSum){count, more};
}

- (AdSkipSum)restoreFrom:(long long)from to:(long long)to {
    AdSkipSum less = {0, 0};
    for (NSArray<NSNumber *> *s in [_done copy]) {
        if (s[0].longLongValue >= to || s[1].longLongValue <= from) continue;
        less.count++;
        less.ms += s[2].longLongValue;
        [_back addObject:s];
        [_done removeObject:s];
    }
    return less;
}

- (BOOL)touched {
    return _done.count || _back.count;
}

- (NSArray *)skips {
    return [_done copy];
}

- (NSArray *)undone {
    return [_back copy];
}

@end
