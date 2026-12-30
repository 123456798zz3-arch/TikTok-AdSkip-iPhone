#import "Player.h"

NS_ASSUME_NONNULL_BEGIN

/** Что прибавилось или убавилось в счётчике. */
typedef struct {
    NSInteger count;
    long long ms;
} AdSkipSum;

/** Что известно об одном ролике: найденные вставки и то, что с ними сделано. */
@interface AdSkipTrack : NSObject
@property (readonly) NSString *id;
@property (readonly) AdSkipPlayer *player;
@property (readonly) NSArray<AdSkipSeg *> *found;
@property (readonly, nullable) AdSkipSeg *draft;
/** Поиск закончен, и не сорвался ли он. */
@property (readonly) BOOL over, failed;
/** Номер в журнале и какую версию файла разбирали. */
@property (readonly) NSInteger number, source;
/** Мод здесь что-то пропускал, даже если человек это вернул. */
@property (readonly) BOOL touched;
/** Для отчёта: начало, конец и сколько засчитано, в мс. */
@property (readonly) NSArray<NSArray<NSNumber *> *> *skips, *undone;

- (instancetype)initWithNumber:(NSString *)number;
/** Новости от поиска: сообщение clip. */
- (void)take:(NSDictionary *)news;
/** Пропущен кусок. По кругу одна вставка считается один раз, а черновик и точный хвост за ним вместе. */
- (AdSkipSum)skipFrom:(long long)from to:(long long)to;
/** Человек вернул кусок: пропуском он больше не считается. */
- (AdSkipSum)restoreFrom:(long long)from to:(long long)to;
@end

NS_ASSUME_NONNULL_END
