#import "Stats.h"

static NSString *const COUNT = @"AdSkipCount", *const TIME = @"AdSkipTime";

@implementation AdSkipStats

+ (NSInteger)count {
    return [NSUserDefaults.standardUserDefaults integerForKey:COUNT];
}

+ (long long)time {
    return [[NSUserDefaults.standardUserDefaults objectForKey:TIME] longLongValue];
}

+ (void)add:(AdSkipSum)more {
    if (!more.count && !more.ms) return;
    NSInteger count = MAX(0, self.count + more.count);
    long long time = MAX(0, self.time + more.ms);
    [NSUserDefaults.standardUserDefaults setInteger:count forKey:COUNT];
    [NSUserDefaults.standardUserDefaults setObject:@(time) forKey:TIME];
}

+ (void)take:(AdSkipSum)less {
    [self add:(AdSkipSum){-less.count, -less.ms}];
}

+ (NSString *)words:(long long)ms {
    long long s = ms / 1000, m = s / 60, h = m / 60, d = h / 24;
    if (d) return [NSString stringWithFormat:@"%lld дн %lld ч", d, h % 24];
    if (h) return [NSString stringWithFormat:@"%lld ч %lld мин", h, m % 60];
    if (m) return [NSString stringWithFormat:@"%lld мин %lld с", m, s % 60];
    return [NSString stringWithFormat:@"%lld с", s];
}

/** Подпись под числом: реклама, рекламы, реклам. */
static NSString *label(NSInteger n) {
    NSInteger ten = n % 10, all = n % 100;
    return ten == 1 && all != 11 ? @"реклама пропущена" : ten > 1 && ten < 5 && (all < 12 || all > 14) ? @"рекламы пропущено" : @"реклам пропущено";
}

+ (NSString *)line {
    NSInteger n = self.count;
    return n ? [NSString stringWithFormat:@"%ld %@, сбережено %@", (long)n, label(n), [self words:self.time]] : @"Пока не пропущено ни одной рекламы";
}

@end
