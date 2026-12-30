#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

/**
 * Доступ к чужим объектам. Названия в TikTok меняются от версии к версии, поэтому перед каждым вопросом смотрим, есть ли такой метод и
 * что он отвечает. Чего нет, то просто nil.
 */

/** Ответ первого подходящего метода без параметров. Числа приходят как NSNumber. */
id _Nullable ask(id _Nullable object, NSArray<NSString *> *names);

NSString *_Nullable askText(id _Nullable object, NSArray<NSString *> *names);
NSArray *_Nullable askList(id _Nullable object, NSArray<NSString *> *names);
/** Число или строка с числом. Нет ответа: other. */
double askNumber(id _Nullable object, NSArray<NSString *> *names, double other);

/** Метод есть, и типы у него такие. shape: по букве на ответ, на сам объект, на имя метода и на каждый параметр, например v@:d@. */
BOOL fits(Class _Nullable type, SEL name, NSString *shape);

/** Свойства класса и его предков до NSObject: имя, тип и ownership. Нужны поиску и отчёту. */
@interface AdSkipProperty : NSObject
@property (readonly) NSString *name;
/** Класс значения или пусто. */
@property (readonly) NSString *kind;
/** Как записан тип: @ значит объект, остальное числа. */
@property (readonly) NSString *code;
/** Значение без вызова метода: из самой переменной. nil, если переменной нет или читать её опасно. */
- (nullable id)valueIn:(id)object;
@end
NSArray<AdSkipProperty *> *propertiesOf(Class _Nullable type);

/** Методы и свойства класса, похожие на нужные нам: имя и типы. Для отчёта с телефона, где мод что-то не узнал. */
NSString *describe(Class type);

/**
 * Встаёт на место метода. make получает прежний код и возвращает блок, который будет вместо него: первый параметр блока сам объект,
 * дальше параметры метода. Ответ: получилось ли. Для метода класса передаётся object_getClass(класс).
 */
BOOL hook(Class _Nullable type, SEL name, NSString *shape, id (^make)(IMP old));

/** Что встало на место, а что нет, для отчёта. */
NSArray<NSString *> *hookNotes(void);

NS_ASSUME_NONNULL_END
