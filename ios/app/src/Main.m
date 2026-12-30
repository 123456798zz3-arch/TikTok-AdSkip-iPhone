#import "Main.h"
#import "Feed.h"
#import "Log.h"
#import "Menu.h"
#import "Note.h"
#import "Region.h"
#import "Repair.h"
#import "Skip.h"
#import "Stage.h"

NSString *const AdSkipVersion = @ADSKIP_VERSION;

/** Столько запусков подряд TikTok закрылся, не проработав и CALM секунд. Тогда один раз запускаем его без мода. */
static NSInteger const ENOUGH = 2;
static NSTimeInterval const CALM = 15;
/** Через сколько секунд после запуска уже видно, открыл TikTok человек или сама iOS в фоне. */
static NSTimeInterval const CLEAR = 3;
static NSString *const FALLS = @"AdSkipFalls";
/** Этот запуск идёт без мода. TikTok уже показался на экране. */
static BOOL resting, awake;

static void count(NSInteger falls) {
    [NSUserDefaults.standardUserDefaults setInteger:falls forKey:FALLS];
    // Если TikTok сейчас упадёт, число должно уже лежать на диске.
    [NSUserDefaults.standardUserDefaults synchronize];
}

static void seams(void) {
    static BOOL done;
    if (done) return;
    done = YES;
    safely(@"плеер", ^{ [AdSkipStage install]; });
    safely(@"лента", ^{ [AdSkipFeed install]; });
    safely(@"настройки", ^{ [AdSkipMenu install]; });
}

static void active(void) {
    if (awake) return;
    awake = YES;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, NSEC_PER_SEC), dispatch_get_main_queue(), ^{
        safely(@"запуск", ^{
            [AdSkipMenu listen];
            if (!resting) [AdSkipSkip start];
            else [AdSkipNote done:@"TikTok падал, запустили без AdSkip" action:[AdSkipAction named:@"Отчёт" run:^{ [AdSkipSkip diagnose:@"TikTok два раза закрылся сразу после запуска"]; }] stays:20];
        });
    });
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(CALM * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{ count(0); });
}

/** Мод загружается вместе с TikTok, раньше его собственного кода. */
__attribute__((constructor)) static void begin(void) {
    @autoreleasepool {
        // Расширения TikTok работают отдельными программами, в них мод не нужен.
        if (![NSBundle.mainBundle.bundlePath.pathExtension isEqualToString:@"app"]) return;
        NSInteger falls = [NSUserDefaults.standardUserDefaults integerForKey:FALLS];
        resting = falls >= ENOUGH;
        count(resting ? 0 : falls + 1);
        if (resting) say(@"[внимание] два запуска подряд сорвались, этот идёт без мода");
        else {
            safely(@"починка после подписи", ^{ [AdSkipRepair install]; });
            safely(@"страна", ^{ [AdSkipRegion install]; });
            // Обычно все части TikTok уже загружены. Если нет, дождёмся их.
            if (NSClassFromString(@"AWEAwemeModel")) seams();
        }
        NSNotificationCenter *center = NSNotificationCenter.defaultCenter;
        [center addObserverForName:UIApplicationDidFinishLaunchingNotification object:nil queue:nil usingBlock:^(NSNotification *n) {
            if (!resting) seams();
            // В фоне iOS запускает и закрывает приложения сама, это не поломка. Первые мгновения в фоне числится и обычный запуск, поэтому смотрим не сразу.
            dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(CLEAR * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
                if (!awake && UIApplication.sharedApplication.applicationState == UIApplicationStateBackground) count(falls);
            });
        }];
        [center addObserverForName:UIApplicationDidBecomeActiveNotification object:nil queue:nil usingBlock:^(NSNotification *n) { active(); }];
        [center addObserverForName:UIApplicationDidEnterBackgroundNotification object:nil queue:nil usingBlock:^(NSNotification *n) { count(0); }];
    }
}
