# Доказывает, что расчёт в ref.py равен настоящим Tiny.make и Frames.paint: те же плоскости получают оба.
# python prove.py make файл ролик… | check файл ответы ролик…
import struct, sys
import av, numpy as np
from ref import planes, tiny, paint

def frames(paths):
    for path in paths:
        with av.open(path) as c:
            for i, f in enumerate(c.decode(c.streams.video[0])):
                if i % 41 == 3: yield planes(f)
    # Нечётные размеры и случайные точки, каких в роликах нет.
    some = np.random.default_rng(5)
    for w, h in ((575, 1023), (577, 64), (41, 200), (33, 17), (1, 1)):
        yield [some.integers(0, 256, s, np.uint8) for s in ((h, w), (h + 1 >> 1, w + 1 >> 1), (h + 1 >> 1, w + 1 >> 1))]

what, file = sys.argv[1:3]
if what == 'make':
    with open(file, 'wb') as out:
        for y, u, v in frames(sys.argv[3:]):
            (h, w), (_, c) = y.shape, u.shape
            data = y.tobytes() + u.tobytes() + v.tobytes()
            out.write(struct.pack('<12i', w, h, 0, 0, w, 1, c, 1, 0, y.size, y.size + u.size, len(data)) + data)
else:
    count = bad = 0
    with open(sys.argv[3], 'rb') as f:
        for y, u, v in frames(sys.argv[4:]):
            want = np.frombuffer(f.read(4 * struct.unpack('>i', f.read(4))[0]), '>i4')
            color = np.frombuffer(f.read(y.size * 4), np.uint8)
            count += 1
            bad += not np.array_equal(want, tiny(y, u, v)) or not np.array_equal(color, paint(y, u, v).ravel())
        bad += len(f.read()) > 0
    print(f'ref.py и Java: кадров {count}, расхождений {bad}')
    sys.exit(bad > 0 or count < 9)
