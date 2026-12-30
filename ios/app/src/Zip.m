#import "Zip.h"
#import <zlib.h>

@implementation AdSkipZip {
    NSMutableData *_body, *_list;
    unsigned _count;
    unsigned _date, _time;
}

- (instancetype)init {
    if ((self = [super init])) {
        _body = [NSMutableData data];
        _list = [NSMutableData data];
        NSDateComponents *d = [[NSCalendar calendarWithIdentifier:NSCalendarIdentifierGregorian] components:NSCalendarUnitYear | NSCalendarUnitMonth | NSCalendarUnitDay | NSCalendarUnitHour | NSCalendarUnitMinute | NSCalendarUnitSecond fromDate:NSDate.date];
        _date = (unsigned)((d.year - 1980) << 9 | d.month << 5 | d.day);
        _time = (unsigned)(d.hour << 11 | d.minute << 5 | d.second / 2);
    }
    return self;
}

static void two(NSMutableData *to, unsigned v) {
    uint8_t b[2] = {(uint8_t)v, (uint8_t)(v >> 8)};
    [to appendBytes:b length:2];
}

static void four(NSMutableData *to, unsigned long v) {
    two(to, (unsigned)(v & 0xffff));
    two(to, (unsigned)(v >> 16 & 0xffff));
}

/** Сжатие без обёртки, как его ждёт zip. nil: не вышло или стало только больше. */
static NSData *squeezed(NSData *data) {
    z_stream z = {0};
    if (deflateInit2(&z, Z_BEST_COMPRESSION, Z_DEFLATED, -MAX_WBITS, 8, Z_DEFAULT_STRATEGY) != Z_OK) return nil;
    NSMutableData *out = [NSMutableData dataWithLength:deflateBound(&z, data.length)];
    z.next_in = (Bytef *)data.bytes;
    z.avail_in = (uInt)data.length;
    z.next_out = out.mutableBytes;
    z.avail_out = (uInt)out.length;
    int end = deflate(&z, Z_FINISH);
    out.length = z.total_out;
    deflateEnd(&z);
    return end == Z_STREAM_END && out.length < data.length ? out : nil;
}

/** Общая часть двух записей об одном файле. */
- (void)describe:(NSMutableData *)to way:(unsigned)way sum:(unsigned long)sum packed:(NSUInteger)packed size:(NSUInteger)size name:(NSUInteger)name {
    two(to, 20);
    // Имена в UTF-8.
    two(to, 0x800);
    two(to, way);
    two(to, _time);
    two(to, _date);
    four(to, sum);
    four(to, packed);
    four(to, size);
    two(to, (unsigned)name);
    two(to, 0);
}

- (void)add:(NSString *)name data:(NSData *)data squeeze:(BOOL)squeeze {
    NSData *small = squeeze ? squeezed(data) : nil, *title = [name dataUsingEncoding:NSUTF8StringEncoding], *body = small ?: data;
    unsigned way = small ? 8 : 0;
    unsigned long sum = crc32(crc32(0, Z_NULL, 0), data.bytes, (uInt)data.length), at = _body.length;
    four(_body, 0x04034b50);
    [self describe:_body way:way sum:sum packed:body.length size:data.length name:title.length];
    [_body appendData:title];
    [_body appendData:body];
    four(_list, 0x02014b50);
    two(_list, 20);
    [self describe:_list way:way sum:sum packed:body.length size:data.length name:title.length];
    // Комментария нет, диск первый, пометок нет.
    two(_list, 0);
    two(_list, 0);
    two(_list, 0);
    four(_list, 0);
    four(_list, at);
    [_list appendData:title];
    _count++;
}

- (NSData *)data {
    NSMutableData *out = [_body mutableCopy];
    [out appendData:_list];
    four(out, 0x06054b50);
    two(out, 0);
    two(out, 0);
    two(out, _count);
    two(out, _count);
    four(out, _list.length);
    four(out, _body.length);
    two(out, 0);
    return out;
}

@end
