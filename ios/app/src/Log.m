#import "Log.h"
#import <QuartzCore/QuartzCore.h>
#import <os/log.h>

static NSUInteger const KEEP = 300;
static NSUInteger const WORDS = 160;

static NSMutableArray<NSArray *> *store(void) {
    static NSMutableArray<NSArray *> *all;
    static dispatch_once_t once;
    dispatch_once(&once, ^{ all = [NSMutableArray array]; });
    return all;
}

void say(NSString *format, ...) {
    va_list list;
    va_start(list, format);
    NSString *text = [[NSString alloc] initWithFormat:format arguments:list];
    va_end(list);
    os_log(OS_LOG_DEFAULT, "AdSkip: %{public}@", text);
    NSMutableArray<NSArray *> *all = store();
    @synchronized (all) {
        [all addObject:@[NSDate.date, text]];
        if (all.count > KEEP) [all removeObjectAtIndex:0];
    }
}

void fault(NSString *where, id error) {
    NSString *name = @"неизвестная", *words = @"";
    if ([error isKindOfClass:NSException.class]) {
        NSException *e = error;
        name = e.name;
        words = e.reason ?: @"";
    } else if ([error isKindOfClass:NSError.class]) {
        NSError *e = error;
        name = [NSString stringWithFormat:@"%@ %ld", e.domain, (long)e.code];
    } else if ([error isKindOfClass:NSString.class]) name = error;
    if (words.length > WORDS) words = [words substringToIndex:WORDS];
    BOOL own = words.length && ![words containsString:@"://"];
    say(@"[ошибка] %@: %@%@", where, name, own ? [NSString stringWithFormat:@" (%@)", words] : @"");
}

NSArray<NSString *> *lastLines(void) {
    NSDateFormatter *time = [NSDateFormatter new];
    time.locale = [NSLocale localeWithLocaleIdentifier:@"en_US_POSIX"];
    time.dateFormat = @"HH:mm:ss.SSS";
    NSMutableArray<NSArray *> *all = store();
    NSArray<NSArray *> *copy;
    @synchronized (all) { copy = [all copy]; }
    NSMutableArray<NSString *> *out = [NSMutableArray arrayWithCapacity:copy.count];
    for (NSArray *line in copy) [out addObject:[NSString stringWithFormat:@"%@ %@", [time stringFromDate:line[0]], line[1]]];
    return out;
}

void safely(NSString *where, void (NS_NOESCAPE ^run)(void)) {
    @try {
        run();
    } @catch (NSException *e) {
        fault(where, e);
    }
}

long long nowMs(void) {
    return (long long)(CACurrentMediaTime() * 1000);
}
