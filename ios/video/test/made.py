# Файлы, каких среди роликов нет: H.265, запись кусками, сдвиг начала, растянутая яркость, большой кадр, редкие таблицы.
# python made.py папка_роликов куда. Содержимое берётся из настоящих роликов.
import itertools, os, struct, sys
from fractions import Fraction
import av, numpy as np
from av.video.reformatter import ColorRange

src, to = sys.argv[1:3]
os.makedirs(to, exist_ok=True)
# Всегда одни и те же, сколько бы роликов ни было распаковано: иначе образцы не подошли бы.
clips = [os.path.join(src, n + '.mp4') for n in ('v00', 'v01', 'v13')]

def frames(path, n, w, h, form):
    """Кадры ролика, уменьшенные до нужного размера. Если ролик короче, дальше идёт следующий."""
    for path in itertools.islice(itertools.cycle(clips), clips.index(path), None):
        with av.open(path) as c:
            for f in itertools.islice(c.decode(c.streams.video[0]), 40, 340):
                if n == 0: return
                n -= 1
                yield f.reformat(width=w, height=h, format=form).to_ndarray()

def make(name, codec, n=90, size=(288, 512), form='yuv420p', tag=None, first=0, full=False, options=None, box=None, rate=30, bits=900_000):
    path = os.path.join(to, name + '.mp4')
    with av.open(path, 'w', options=box or {}) as o:
        s = o.add_stream(codec, rate=rate)
        s.width, s.height, s.pix_fmt, s.bit_rate, s.options = *size, form, bits, options or {}
        if tag: s.codec_tag = tag
        if full: s.codec_context.color_range = ColorRange.JPEG
        for i, a in enumerate(frames(clips[len(name) % len(clips)], n, *size, form)):
            f = av.VideoFrame.from_ndarray(a, format=form)
            f.pts, f.time_base = first + i, Fraction(1, rate)
            if full: f.color_range = ColorRange.JPEG
            for p in s.encode(f): o.mux(p)
        for p in s.encode(): o.mux(p)
    return path

def rewrite(path, name, change):
    """Меняет части внутри moov. Он стоит последним, поэтому места кадров не сдвигаются."""
    data = open(path, 'rb').read()
    def walk(b):
        out, p = b'', 0
        while p + 8 <= len(b):
            size, kind = struct.unpack('>I4s', b[p:p + 8])
            body = b[p + 8:p + size]
            if kind in (b'moov', b'trak', b'mdia', b'minf', b'stbl', b'edts'): body = walk(body)
            kind, body = change(kind, body) or (kind, body)
            out += struct.pack('>I4s', len(body) + 8, kind) + body
            p += size
        return out
    p = 0
    while data[p + 4:p + 8] != b'moov': p += struct.unpack('>I', data[p:p + 4])[0]
    assert p + struct.unpack('>I', data[p:p + 4])[0] == len(data)
    open(os.path.join(to, name + '.mp4'), 'wb').write(data[:p] + walk(data[p:]))

quiet = 'log-level=error'
make('hevc', 'libx265', tag='hvc1', options={'preset': 'veryfast', 'x265-params': quiet + ':bframes=3:open-gop=1:keyint=30:min-keyint=30'})
make('hevcfull', 'libx265', n=60, tag='hev1', full=True, options={'preset': 'veryfast', 'x265-params': quiet + ':range=full:bframes=2:keyint=20'})
make('hevcten', 'libx265', n=40, form='yuv420p10le', tag='hvc1', options={'preset': 'veryfast', 'x265-params': quiet + ':keyint=20'})
base = {'preset': 'veryfast', 'g': '24', 'bf': '2'}
plain = make('plain', 'libx264', options=base)
make('pieces', 'libx264', options=base, box={'movflags': 'frag_keyframe+empty_moov+default_base_moof'})
make('oldpieces', 'libx264', options={**base, 'bf': '0'}, box={'movflags': 'frag_keyframe+empty_moov'})
late = make('late', 'libx264', first=3, options=base)
make('far', 'libx264', first=15, options=base)
make('minus', 'libx264', options=base, box={'movflags': 'negative_cts_offsets'})
make('full', 'libx264', full=True, options={**base, 'x264-params': 'fullrange=on'})
make('open', 'libx264', options={**base, 'x264-params': 'open-gop=1:bframes=3:keyint=24:min-keyint=24'})
make('big', 'libx264', n=12, size=(1440, 2560), options=base)
make('wide', 'libx264', n=12, size=(1920, 1080), options=base)
make('tiny', 'libx264', n=20, size=(98, 64), options=base)
make('one', 'libx264', n=1, options=base)
make('foreign', 'mpeg4', n=10)
# Для замера скорости: минута 576x1024.
make('fast', 'libx264', n=1800, size=(576, 1024), bits=1_200_000, options={'preset': 'veryfast', 'g': '60', 'bf': '2'})

def wide(kind, b):
    if kind == b'stco': return b'co64', b[:8] + b''.join(struct.pack('>Q', v) for v in struct.unpack(f'>{len(b) // 4 - 2}I', b[8:]))
rewrite(plain, 'places', wide)
def long(kind, b):
    """Те же заголовки, но с числами по 64 бита."""
    u = lambda *at: [struct.unpack('>I', b[p:p + 4])[0] for p in at]
    if kind in (b'mvhd', b'mdhd'): return kind, b'\1' + b[1:4] + struct.pack('>QQIQ', *u(4, 8, 12, 16)) + b[20:]
    if kind == b'tkhd': return kind, b'\1' + b[1:4] + struct.pack('>QQIIQ', *u(4, 8, 12, 16, 20)) + b[24:]
    if kind == b'elst': return kind, b'\1' + b[1:8] + b''.join(struct.pack('>Qq', *struct.unpack('>Ii', b[p:p + 8])) + b[p + 8:p + 12] for p in range(8, len(b), 12))
rewrite(late, 'long', long)
# Начало записи позже начала картинки: первые кадры получают время меньше нуля.
rewrite(plain, 'before', lambda k, b: (k, b[:12] + struct.pack('>i', struct.unpack('>i', b[12:16])[0] + 2048) + b[16:]) if k == b'elst' else None)
rewrite(plain, 'turned', lambda k, b: (k, b[:40] + struct.pack('>9i', 0, 65536, 0, -65536, 0, 0, 0, 0, 1 << 30) + b[76:]) if k == b'tkhd' else None)
def tall(kind, b):
    p = b.find(b'avcC')
    if kind != b'stsd' or p < 0: return None
    b = bytearray(b)
    # Уровень 6.2 и в описании, и в самом SPS: так записаны некоторые ролики TikTok.
    b[p + 7] = b[p + 4 + 8 + 3] = 62
    return kind, bytes(b)
rewrite(plain, 'level', tall)
rewrite(plain, 'other', lambda k, b: (k, b.replace(b'avc1', b'avc3', 1)) if k == b'stsd' else None)

with av.open(os.path.join(to, 'sound.mp4'), 'w') as o:
    s = o.add_stream('aac', rate=44100, layout='mono')
    for i in range(40):
        f = av.AudioFrame.from_ndarray(np.zeros((1, 1024), np.float32), format='fltp', layout='mono')
        f.sample_rate, f.pts, f.time_base = 44100, i * 1024, Fraction(1, 44100)
        for p in s.encode(f): o.mux(p)
    for p in s.encode(): o.mux(p)
