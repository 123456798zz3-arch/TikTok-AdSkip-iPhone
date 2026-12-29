# Образец для проверки: те же ролики разобраны FFmpeg (PyAV), картинка посчитана отдельно от tiny.js. H.264 раскодируется
# одинаково везде, поэтому числа обязаны совпасть точно. python ref.py папка ролик.mp4 …
import hashlib, json, os, sys
from concurrent.futures import ProcessPoolExecutor
import av, numpy as np

F = np.float32
WIDE = 40

def high(w, h):
    return max(12, min(90, int(np.floor(float(F(F(WIDE * h) / F(w))) + .5))))

def cells(p, tall):
    h, w = p.shape
    ys, xs = [j * h // tall for j in range(tall)], [i * w // WIDE for i in range(WIDE)]
    n = np.outer([max(ys[j] + 1, (j + 1) * h // tall) - ys[j] for j in range(tall)], [max(xs[i] + 1, (i + 1) * w // WIDE) - xs[i] for i in range(WIDE)])
    s = np.add.reduceat(np.add.reduceat(p, ys, axis=0, dtype=np.int64), xs, axis=1)
    return (s * 256 + n // 2) // n

def tiny(y, u, v):
    tall = high(y.shape[1], y.shape[0])
    c = F(1.164) * (cells(y, tall).astype(F) / F(256) - F(16))
    b, r = (cells(p, tall).astype(F) / F(256) - F(128) for p in (u, v))
    out = [c + F(1.793) * r, c - F(.213) * b - F(.533) * r, c + F(2.112) * b]
    out = [np.clip(np.floor(x.astype(np.float64) + .5), 0, 255).astype(np.int32) for x in out]
    return (out[0] << 20 | out[1] << 10 | out[2]).ravel()

def paint(y, u, v):
    h, w = y.shape
    l = 298 * (y.astype(np.int32) - 16) + 128
    b, r = (np.repeat(np.repeat(p.astype(np.int32) - 128, 2, axis=0), 2, axis=1)[:h, :w] for p in (u, v))
    rgb = [l + 459 * r >> 8, l - 55 * b - 136 * r >> 8, l + 541 * b >> 8]
    return np.dstack([np.clip(x, 0, 255).astype(np.uint8) for x in rgb] + [np.full((h, w), 255, np.uint8)])

POWERS = np.empty(1 << 23, np.uint32)
POWERS[0] = 1
np.multiply.accumulate(np.full(len(POWERS) - 1, 31, np.uint32), out=POWERS[1:])

def mix(a):
    """h = h * 31 + v по порядку, 32 бита."""
    a = np.ascontiguousarray(a).ravel().astype(np.uint32)
    return int(np.multiply(a, POWERS[:len(a)][::-1], dtype=np.uint32).sum(dtype=np.uint64) & 0xffffffff)

def planes(f):
    f = f if f.format.name in ('yuv420p', 'yuvj420p') else f.reformat(format='yuv420p')
    out = []
    for i, p in enumerate(f.planes):
        w, h = (f.width, f.height) if i == 0 else (f.width + 1 >> 1, f.height + 1 >> 1)
        out.append(np.frombuffer(p, np.uint8).reshape(-1, p.line_size)[:h, :w])
    return out

def thin(y, u, v):
    """Слишком большой кадр хранится через точку, как в Frames.copy."""
    h, w = y.shape
    if w <= 1280 and h <= 2048: return y, u, v
    w, h = w // 2, h // 2
    return y[::2, ::2][:h, :w], u[::2, ::2][:h + 1 >> 1, :w + 1 >> 1], v[::2, ::2][:h + 1 >> 1, :w + 1 >> 1]

def clip(job):
    path, to, keep = job
    with av.open(path) as c:
        s = c.streams.video[0]
        micro = lambda t: int(t * 10**6 * s.time_base.numerator / s.time_base.denominator) if t < 0 else t * 10**6 * s.time_base.numerator // s.time_base.denominator
        packets = [(p.pos, p.size, micro(p.pts), int(p.is_keyframe)) for p in c.demux(s) if p.size]
    times, hashes, small, shots = [], [], [], {}
    with av.open(path) as c:
        s = c.streams.video[0]
        s.thread_type = 'AUTO'
        for i, f in enumerate(c.decode(s)):
            y, u, v = planes(f)
            t = tiny(y, u, v)
            times.append(micro(f.pts))
            hashes.append(mix(t))
            if keep: small.append(t)
            if i % 97 == 5: shots[i] = mix(paint(*thin(y, u, v)))
        info = dict(width=y.shape[1], height=y.shape[0], shown=thin(y, u, v)[0].shape[::-1], tall=high(y.shape[1], y.shape[0]), codec=s.codec_context.name, bits=s.codec_context.pix_fmt)
    order = sorted(range(len(times)), key=lambda i: times[i])
    info.update(packets=packets, times=times, hashes=hashes, shots=shots, sorted=order == list(range(len(times))), small=keep)
    name = os.path.splitext(os.path.basename(path))[0]
    if keep: np.stack(small).astype('<i4').tofile(os.path.join(to, name + '.i32'))
    with open(os.path.join(to, name + '.json'), 'w') as f: json.dump(info, f)
    return name, len(times), info['width'], info['height'], info['codec'], info['bits']

if __name__ == '__main__':
    to, files = sys.argv[1], sys.argv[2:]
    keep = '-keep' in files
    files = [f for f in files if f != '-keep']
    with ProcessPoolExecutor(4) as pool:
        for r in pool.map(clip, [(f, to, keep) for f in files]): print(*r)
