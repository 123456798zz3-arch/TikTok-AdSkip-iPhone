#import "Screen.h"

@implementation AdSkipScreen

+ (UIWindow *)window {
    UIWindow *any = nil;
    for (UIScene *scene in UIApplication.sharedApplication.connectedScenes) {
        if (![scene isKindOfClass:UIWindowScene.class] || scene.activationState == UISceneActivationStateUnattached) continue;
        for (UIWindow *w in ((UIWindowScene *)scene).windows) {
            // Клавиатура и системные плашки живут в своих окнах.
            if (w.hidden || !w.rootViewController || w.windowLevel != UIWindowLevelNormal) continue;
            if (w.isKeyWindow) return w;
            if (!any) any = w;
        }
    }
    return any;
}

+ (UIViewController *)top {
    UIViewController *top = self.window.rootViewController;
    while (top.presentedViewController && !top.presentedViewController.isBeingDismissed) top = top.presentedViewController;
    return top;
}

+ (BOOL)clear:(UIViewController *)page {
    UIViewController *top = self.top;
    return page.isViewLoaded && page.view.window && top.isViewLoaded && [page.view isDescendantOfView:top.view];
}

+ (double)shown:(UIView *)view {
    UIWindow *w = view.window;
    if (!w || w.hidden) return 0;
    for (UIView *v = view; v; v = v.superview) if (v.hidden || v.alpha < .05) return 0;
    CGRect all = [view convertRect:view.bounds toView:nil], seen = CGRectIntersection(all, w.bounds);
    double area = all.size.width * all.size.height;
    return area < 1 || CGRectIsNull(seen) ? 0 : seen.size.width * seen.size.height / area;
}

+ (void)open:(UIViewController *)page {
    UIViewController *top = self.top;
    if (!top) return;
    UIPopoverPresentationController *place = page.popoverPresentationController;
    if (place) {
        CGRect all = top.view.bounds;
        place.sourceView = top.view;
        place.sourceRect = CGRectMake(CGRectGetMidX(all), CGRectGetMidY(all), 1, 1);
        place.permittedArrowDirections = 0;
    }
    [top presentViewController:page animated:YES completion:nil];
}

@end
