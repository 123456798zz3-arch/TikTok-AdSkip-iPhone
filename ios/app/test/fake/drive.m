// Шаги проверки. Идут в своём потоке и ждут, пока на экране что-то появится. Итог, журнал мода и снимки экрана ложатся в Documents.
#import "Fake.h"
#import <Security/Security.h>
#import <dlfcn.h>

static NSMutableArray<NSString *> *told;
static int bad, all;
static AWENewFeedTableViewController *feed;
static NSDate *began;

static NSString *place(NSString *name) {
    return [NSSearchPathForDirectoriesInDomains(NSDocumentDirectory, NSUserDomainMask, YES).firstObject stringByAppendingPathComponent:name];
}

static void check(NSString *name, BOOL ok, id got) {
    all++;
    if (!ok) bad++;
    [told addObject:[NSString stringWithFormat:@"%6.1f с  %@", -began.timeIntervalSinceNow, ok ? [@"да   " stringByAppendingString:name] : [NSString stringWithFormat:@"НЕТ  %@: %@", name, got]]];
    // Если программа упадёт раньше итога, останется хотя бы это.
    [[told componentsJoinedByString:@"\n"] writeToFile:place(@"ход.txt") atomically:YES encoding:NSUTF8StringEncoding error:NULL];
}

static void main_(void (^run)(void)) {
    dispatch_sync(dispatch_get_main_queue(), run);
}

#ifdef __x86_64__
/** На Mac с Intel симулятор в разы медленнее. */
static double const PATIENCE = 3;
#else
static double const PATIENCE = 1;
#endif

/** Ждёт, пока условие не станет верным. */
static BOOL until(double seconds, BOOL (^test)(void)) {
    for (NSDate *end = [NSDate dateWithTimeIntervalSinceNow:seconds * PATIENCE]; end.timeIntervalSinceNow > 0; usleep(50000)) {
        __block BOOL ok = NO;
        main_(^{ ok = test(); });
        if (ok) return YES;
    }
    return NO;
}

static UIWindow *window(void) {
    return feed.view.window;
}

static void shot(NSString *name) {
    usleep(500000);
    main_(^{
        UIWindow *w = window();
        // В полный размер снимок на медленном Mac рисуется так долго, что сообщение мода успевает уйти.
        UIGraphicsImageRendererFormat *format = UIGraphicsImageRendererFormat.preferredFormat;
        format.scale = 1.5;
        NSData *png = [[[UIGraphicsImageRenderer alloc] initWithBounds:w.bounds format:format] PNGDataWithActions:^(UIGraphicsImageRendererContext *c) { [w drawViewHierarchyInRect:w.bounds afterScreenUpdates:YES]; }];
        [png writeToFile:place([name stringByAppendingString:@".png"]) atomically:YES];
    });
}

/** Надпись или кнопка с этими словами. */
static UIView *seen(NSString *text) {
    NSMutableArray<UIView *> *line = [NSMutableArray arrayWithObject:window()];
    while (line.count) {
        UIView *v = line.lastObject;
        [line removeLastObject];
        if (v.hidden) continue;
        if ([v isKindOfClass:UIButton.class] && [((UIButton *)v).currentTitle isEqualToString:text]) return v;
        if ([v isKindOfClass:UILabel.class] && ![v.superview isKindOfClass:UIButton.class] && [((UILabel *)v).text isEqualToString:text]) return v;
        [line addObjectsFromArray:v.subviews];
    }
    return nil;
}

/** Нажимает кнопку, которая на экране уже хотя бы полсекунды. */
static BOOL tap(NSString *text) {
    __block BOOL done = NO;
    main_(^{
        UIView *b = seen(text);
        if (![b isKindOfClass:UIButton.class]) return;
        [(UIButton *)b sendActionsForControlEvents:UIControlEventPrimaryActionTriggered];
        done = YES;
    });
    return done;
}

static BOOL press(NSString *text) {
    // Мод не верит касанию, которое пришло сразу за появлением кнопки.
    usleep(500000);
    return tap(text);
}

static UIViewController *shown(void) {
    UIViewController *top = window().rootViewController;
    while (top.presentedViewController && !top.presentedViewController.isBeingDismissed) top = top.presentedViewController;
    return top;
}

/** Нажимает строку системного меню. */
static BOOL choose(NSString *text) {
    __block void (^run)(UIAlertAction *) = nil;
    __block UIAlertAction *row = nil;
    dispatch_semaphore_t gone = dispatch_semaphore_create(0);
    main_(^{
        UIAlertController *box = (UIAlertController *)shown();
        if ([box isKindOfClass:UIAlertController.class]) for (UIAlertAction *a in box.actions) if ([a.title hasPrefix:text]) {
            row = a;
            run = [a valueForKey:@"handler"];
        }
        [box dismissViewControllerAnimated:NO completion:^{ dispatch_semaphore_signal(gone); }];
    });
    dispatch_semaphore_wait(gone, dispatch_time(DISPATCH_TIME_NOW, 5 * NSEC_PER_SEC));
    if (run) main_(^{ run(row); });
    return run != nil;
}

static void leave(void) {
    dispatch_semaphore_t gone = dispatch_semaphore_create(0);
    main_(^{ [window().rootViewController dismissViewControllerAnimated:NO completion:^{ dispatch_semaphore_signal(gone); }]; });
    dispatch_semaphore_wait(gone, dispatch_time(DISPATCH_TIME_NOW, 5 * NSEC_PER_SEC));
}

static TTKMediaVideoPlayerController *player(void) {
    __block TTKMediaVideoPlayerController *p = nil;
    main_(^{ p = feed.current.player; });
    return p;
}

static double now(TTKMediaVideoPlayerController *p) {
    __block double t = 0;
    main_(^{ t = p.currentPlaybackTime; });
    return t;
}

/** Ждёт перемотки и смотрит, туда ли она. */
static void skips(NSString *name, TTKMediaVideoPlayerController *p, double from, double to) {
    BOOL done = until(240, ^BOOL { return p.engine.jumps.count > 0; });
    double a = done ? p.engine.jumps[0][0].doubleValue : -1, b = done ? p.engine.jumps[0][1].doubleValue : -1;
    // Нашлась уже после начала вставки: перематываем с середины, это тоже верно.
    check([name stringByAppendingString:@": реклама перемотана"], done && a > from - .3 && a < to && fabs(b - to) < .15, [NSString stringWithFormat:@"%.2f -> %.2f", a, b]);
}

static NSString *report(NSString *name) {
    BOOL open = until(40, ^BOOL { return [shown() isKindOfClass:UIActivityViewController.class]; });
    check([name stringByAppendingString:@": отчёт собран, открыто «Поделиться»"], open, NSStringFromClass(shown().class));
    NSString *folder = [NSTemporaryDirectory() stringByAppendingPathComponent:@"AdSkip"], *file = [NSFileManager.defaultManager contentsOfDirectoryAtPath:folder error:NULL].firstObject;
    if (file) [NSFileManager.defaultManager copyItemAtPath:[folder stringByAppendingPathComponent:file] toPath:place([name stringByAppendingString:@".zip"]) error:NULL];
    shot([name stringByAppendingString:@"-отчёт"]);
    leave();
    return file;
}

/** TikTok кладёт записи в группу прежнего владельца подписи. Без починки iOS отвечает отказом -34018. */
static void keys(void) {
    NSMutableDictionary *ask = [@{(__bridge id)kSecClass: (__bridge id)kSecClassGenericPassword, (__bridge id)kSecAttrService: @"AdSkip", (__bridge id)kSecAttrAccount: @"проба", (__bridge id)kSecAttrAccessGroup: @"MJ797D8U6F.app.fake"} mutableCopy];
    SecItemDelete((__bridge CFDictionaryRef)ask);
    NSMutableDictionary *item = [ask mutableCopy];
    item[(__bridge id)kSecValueData] = [@"значение" dataUsingEncoding:NSUTF8StringEncoding];
    OSStatus put = SecItemAdd((__bridge CFDictionaryRef)item, NULL);
    ask[(__bridge id)kSecReturnData] = @YES;
    CFTypeRef found = NULL;
    OSStatus got = SecItemCopyMatching((__bridge CFDictionaryRef)ask, &found);
    NSString *back = [[NSString alloc] initWithData:(__bridge_transfer NSData *)found ?: NSData.data encoding:NSUTF8StringEncoding];
    check(@"запись с чужой группой сохраняется и читается", !put && !got && [back isEqualToString:@"значение"], [NSString stringWithFormat:@"%d, %d", (int)put, (int)got]);
    NSURL *folder = [NSFileManager.defaultManager containerURLForSecurityApplicationGroupIdentifier:@"group.app.fake"];
    check(@"общая папка есть", folder && [NSFileManager.defaultManager fileExistsAtPath:folder.path], folder);
    [told addObject:[NSString stringWithFormat:@"     папка %@", [folder.path containsString:@"/AdSkip/Groups/"] ? @"своя, взамен общей" : @"от самой iOS"]];
}

// --- Случаи ---------------------------------------------------------------

/** Сколько неудачных запусков записал мод. Этот запуск на счету, пока TikTok не проработал 15 секунд. */
static NSInteger falls(void) {
    return [NSUserDefaults.standardUserDefaults integerForKey:@"AdSkipFalls"];
}

static void whole(void) {
    // Через три секунды мод смотрит, не в фоне ли нас запустили. Обычный запуск снимать со счёта нельзя.
    __block NSInteger count = -1;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 4 * NSEC_PER_SEC), dispatch_get_global_queue(QOS_CLASS_USER_INITIATED, 0), ^{ count = falls(); });
    keys();
    TTKCommerceInteractionMidRollLongVideoManager *middle = [TTKCommerceInteractionMidRollLongVideoManager new];
    [middle requestMidRollAd];
    check(@"рекламу внутрь ролика TikTok не просит", !middle.asked, nil);
    check(@"реклама TikTok и эфир убраны из ленты", feed.dataController.awemes.count == 6, @(feed.dataController.awemes.count));
    NSDictionary *common = AWENetworkCommonParamUtilites.commonParameters;
    check(@"страна сменилась", [TIKTOKRegionManager.region isEqualToString:@"KZ"] && [TIKTOKRegionManager.mccmnc isEqualToString:@"40101"], TIKTOKRegionManager.region);
    check(@"в общих сведениях только страна", [common isEqual:@{@"sys_region": @"KZ", @"carrier_region": @"kz", @"account_region": @"RU", @"mcc_mnc": @"40101", @"aid": @"1233"}], common);
    check(@"мод поздоровался", until(20, ^BOOL { return seen(@"Пропуск рекламы включён") != nil; }), nil);
    shot(@"1-начало");
    while (count < 0) usleep(100000);
    check(@"запуск на счету", count == 1, @(count));

    TTKMediaVideoPlayerController *p = player();
    skips(@"посередине", p, 12, 18);
    check(@"сказал об этом", until(2, ^BOOL { return seen(@"Реклама пропущена") && seen(@"Вернуть"); }), nil);
    shot(@"2-пропуск");
    check(@"«Вернуть» нажимается", tap(@"Вернуть"), nil);
    check(@"вернулись к началу вставки", until(2, ^BOOL { return p.currentPlaybackTime > 11.8 && p.currentPlaybackTime < 14; }), @(now(p)));
    check(@"предложил сообщить", until(2, ^BOOL { return seen(@"Возвращено") && seen(@"Сообщить об ошибке"); }), nil);
    shot(@"3-возврат");
    NSUInteger jumps = p.engine.jumps.count;
    check(@"возвращённое больше не трогает", until(8, ^BOOL { return p.currentPlaybackTime > 15.5; }) && p.engine.jumps.count == jumps, p.engine.jumps);

    main_(^{ [p pause]; });
    check(@"кнопки на паузе", until(6, ^BOOL { return seen(@"Скачать") && seen(@"Пропуск сработал не так?"); }), nil);
    shot(@"4-пауза");
    check(@"жалоба открывается", tap(@"Пропуск сработал не так?") && until(3, ^BOOL { return [shown() isKindOfClass:UIAlertController.class]; }), nil);
    shot(@"5-жалоба");
    check(@"причина выбирается", choose(@"Пропустилось лишнее"), nil);
    report(@"жалоба");
    check(@"после отчёта кнопки вернулись", until(4, ^BOOL { return seen(@"Скачать") != nil; }), nil);
    main_(^{ [p play]; });
    check(@"ролик пошёл, кнопок нет", until(3, ^BOOL { return !seen(@"Скачать"); }), nil);

    __block NSArray *rows = nil;
    main_(^{
        AWESettingsNormalSectionViewModel *s = [AWESettingsNormalSectionViewModel new];
        s.sectionIdentifier = @"account";
        s.context = @"context";
        s.modelsArray = @[[[TTKSettingsBaseCellPlugin alloc] initWithPluginContext:nil]];
        rows = s.modelsArray;
    });
    TTKSettingsBaseCellPlugin *row = rows.firstObject;
    check(@"строка в настройках", rows.count == 2 && [row.itemModel.title isEqualToString:@"AdSkip"] && row.itemModel.iconImage && row.itemModel.type == 99 && [row.context isEqual:@"context"], rows);
    main_(^{ [row didSelectItemAtIndex:0]; });
    check(@"меню открывается", until(3, ^BOOL { return [shown() isKindOfClass:UIAlertController.class] && [shown().title hasPrefix:@"TikTok AdSkip"]; }), nil);
    shot(@"6-меню");
    check(@"страны открываются", choose(@"Страна: Казахстан") && until(3, ^BOOL { return [shown().title isEqualToString:@"Страна для TikTok"]; }), nil);
    shot(@"7-страна");
    choose(@"Отмена");

    main_(^{ [feed scrollToNextVideo]; });
    until(3, ^BOOL { return [feed.currentAweme.author.customID isEqualToString:@"clean"]; });
    p = player();
    sleep(9);
    check(@"ролик без рекламы не трогает", until(15, ^BOOL { return p.currentPlaybackTime > 7; }) && !p.engine.jumps.count, p.engine.jumps);

    main_(^{ [feed scrollToNextVideo]; });
    until(3, ^BOOL { return [feed.currentAweme.author.customID isEqualToString:@"end"]; });
    p = player();
    skips(@"в конце, HEVC", p, 12, 18);
    check(@"ролик начался заново", until(3, ^BOOL { return p.currentPlaybackTime < 3; }), @(now(p)));
    check(@"запуск признан удачным", falls() == 0, @(falls()));

    // В самом начале ролика кнопок нет: TikTok сам ставит его на паузу, пока готовит.
    until(3, ^BOOL { return p.currentPlaybackTime > .6; });
    main_(^{ [p pause]; });
    until(6, ^BOOL { return seen(@"Скачать") != nil; });
    check(@"скачивание начинается", press(@"Скачать"), nil);
    check(@"ролик в «Фото»", until(60, ^BOOL { return seen(@"Сохранено в «Фото»") != nil; }), nil);
    shot(@"8-скачано");
    main_(^{ [p play]; });
    Class stats = NSClassFromString(@"AdSkipStats");
    check(@"счётчик: одна вставка, возвращённая не в счёт", [[stats valueForKey:@"count"] integerValue] == 1, [stats valueForKey:@"count"]);

    main_(^{ [feed scrollToNextVideo]; });
    check(@"реклама не из списка пролистана", until(10, ^BOOL { return [feed.currentAweme.author.customID isEqualToString:@"last"]; }), feed.currentAweme.author.customID);

    // Плеера у поста с фото нет, кнопок на паузе тоже, поэтому его скачивают из меню.
    main_(^{ [feed scrollToNextVideo]; });
    check(@"пост с фото на экране", until(3, ^BOOL { return [feed.currentAweme.author.customID isEqualToString:@"album"]; }), feed.currentAweme.author.customID);
    main_(^{ [row didSelectItemAtIndex:0]; });
    until(3, ^BOOL { return [shown() isKindOfClass:UIAlertController.class]; });
    check(@"скачивание фото выбирается", choose(@"Скачать без водяного знака"), nil);
    check(@"обе фотографии в «Фото»", until(60, ^BOOL { return seen(@"Сохранено фото: 2") != nil; }), nil);
    shot(@"9-фото");
}

/** Плеер переименован: мод должен найти ролик через проигрыватель под ним. */
static void renamed(void) {
    skips(@"через проигрыватель", player(), 12, 18);
}

/** Незнакомый TikTok: мод честно говорит об этом и собирает отчёт. */
static void gone(void) {
    check(@"мод признался, что не узнал TikTok", until(90, ^BOOL { return seen(@"AdSkip не узнал этот TikTok") != nil; }), nil);
    shot(@"не-узнал");
    check(@"отчёт просится", tap(@"Отчёт"), nil);
    report(@"не-узнал");
}

/** Два запуска подряд сорвались: этот идёт без мода. */
static void rest(void) {
    check(@"мод уступил", until(15, ^BOOL { return seen(@"TikTok падал, запустили без AdSkip") != nil; }), nil);
    check(@"лента нетронута", feed.dataController.awemes.count == 9, @(feed.dataController.awemes.count));
    shot(@"уступил");
}

void drive(AWENewFeedTableViewController *own) {
    feed = own;
    began = NSDate.date;
    told = [NSMutableArray array];
    NSDictionary *cases = @{@"whole": [NSValue valueWithPointer:whole], @"renamed": [NSValue valueWithPointer:renamed], @"gone": [NSValue valueWithPointer:gone], @"rest": [NSValue valueWithPointer:rest]};
    NSString *name = NSProcessInfo.processInfo.environment[@"FAKETOK"];
    void (*run)(void) = [cases[name ?: @""] pointerValue];
    if (!run) return;
    dispatch_async(dispatch_queue_create("drive", NULL), ^{
        sleep(1);
        @try {
            run();
        } @catch (NSException *e) {
            check(@"проверка дошла до конца", NO, e);
        }
        NSArray<NSString *> *(*lines)(void) = (NSArray<NSString *> *(*)(void))dlsym(RTLD_DEFAULT, "lastLines");
        NSArray<NSString *> *log = lines ? lines() : @[];
        NSMutableArray<NSString *> *trouble = [NSMutableArray array];
        for (NSString *l in log) if ([l containsString:@"[ошибка]"]) [trouble addObject:l];
        check(@"в журнале мода нет ошибок", lines && !trouble.count, trouble);
        [told addObject:[NSString stringWithFormat:@"%@: %d из %d\n\n--- Журнал мода ---\n%@\nИТОГ %d", name, all - bad, all, [log componentsJoinedByString:@"\n"], bad]];
        [NSFileManager.defaultManager removeItemAtPath:place(@"ход.txt") error:NULL];
        [[told componentsJoinedByString:@"\n"] writeToFile:place(@"итог.txt") atomically:YES encoding:NSUTF8StringEncoding error:NULL];
    });
}
