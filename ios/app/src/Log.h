#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

/**
 * Журнал: только счётчики и время. Номеров роликов, имён, текста и ссылок здесь нет. Последние строки держим в памяти: они
 * понадобятся, если человек сам соберёт отчёт о плохом пропуске.
 */
void say(NSString *format, ...) NS_FORMAT_FUNCTION(1, 2);

/** error: NSError или NSException. Тексты с адресами не пишем: адрес показал бы, что человек смотрит. */
void fault(NSString *where, id _Nullable error);

/** Последние строки журнала со временем. */
NSArray<NSString *> *lastLines(void);

/** Выполняет run и не выпускает наружу ни одной ошибки: нас зовёт TikTok, и от нашей ошибки он бы закрылся. */
void safely(NSString *where, void (NS_NOESCAPE ^run)(void));

/** Время в миллисекундах, которое идёт и во сне телефона не прыгает назад. */
long long nowMs(void);

NS_ASSUME_NONNULL_END
