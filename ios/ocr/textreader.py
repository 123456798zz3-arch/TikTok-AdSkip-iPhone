"""TextReader.java на numpy: те же входы сетей, коробки и разбор ответа. Нужен подбору весов и проверкам.

Исходные сети здесь считает onnxruntime, его ответы и есть образец для своего счёта.
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
import onnxruntime
from scipy import ndimage

sys.dont_write_bytecode = True
MODELS = Path(__file__).resolve().parents[2] / 'mod/lib/models'
CHARS = json.loads((MODELS / 'chars.json').read_text(encoding='utf8'))
MEAN, STD = np.array([.406, .456, .485], np.float32), np.array([.225, .224, .229], np.float32)
f32 = np.float32


def session(model, threads=4):
    """model: имя исходной сети (find, read) или байты onnx. Ответ: функция от входа."""
    options = onnxruntime.SessionOptions()
    options.log_severity_level = 3
    options.intra_op_num_threads, options.inter_op_num_threads = threads, 1
    s = onnxruntime.InferenceSession(str(MODELS / (model + '.onnx')) if isinstance(model, str) else model, options, providers=['CPUExecutionProvider'])
    return lambda x: s.run(None, {'x': x})[0]


def axis(start, size, out, most):
    """Доли точек кадра в каждой точке уменьшенной картинки, строками."""
    step, W = size / out, np.zeros((out, most), f32)
    for i in range(out):
        a = start + i * step
        b = max(a + 1, a + step)
        first = math.floor(a)
        for k in range(math.ceil(b) - first):
            part = min(first + k + 1, b) - max(first + k, a)
            if part > 1e-6:
                W[i, min(most - 1, max(0, first + k))] += f32(part / (b - a))
    return W


def resample(img, x, y, w, h, out_w, out_h):
    X, Y = axis(x, w, out_w, img.shape[1]), axis(y, h, out_h, img.shape[0])
    x0, x1 = np.flatnonzero(X.any(0))[[0, -1]]
    y0, y1 = np.flatnonzero(Y.any(0))[[0, -1]]
    part = np.tensordot(Y[:, y0:y1 + 1], img[y0:y1 + 1, x0:x1 + 1, :3].astype(f32), (1, 0))
    return np.einsum('ox,yxc->yoc', X[:, x0:x1 + 1], part, optimize=True)


def tensor(rgb):
    """Сети ждут синий, зелёный, красный плоскостями."""
    return np.ascontiguousarray(rgb.transpose(2, 0, 1)[None], f32)


def find_input(img):
    fh, fw = img.shape[:2]
    w = 544 if fw > fh else 320
    h = int(max(32, math.floor(fh * w / fw / 32 + .5) * 32))
    return tensor((resample(img, 0, 0, fw, fh, w, h)[:, :, ::-1] / f32(255) - MEAN) / STD)


def boxes(p):
    """Коробки (x0, y0, x1, y1) в долях кадра вокруг пятен на ответе первой сети."""
    (h, w), (spots, n), out = p.shape, ndimage.label(p > f32(.3)), []
    if not n:
        return out
    every = np.arange(1, n + 1)
    mean = ndimage.mean(p.astype(np.float64), spots, every)
    for i, (ys, xs) in enumerate(ndimage.find_objects(spots)):
        bw, bh = xs.stop - xs.start, ys.stop - ys.start
        if bw < 6 or bh < 3 or mean[i] < .55:
            continue
        d = bw * bh * .8 / (bw + bh)
        out.append(tuple(float(f32(v)) for v in (max(0, (xs.start - d) / w), max(0, (ys.start - d) / h), min(1, (xs.stop + d) / w), min(1, (ys.stop + d) / h))))
    return out


def read_input(img, box):
    fh, fw = img.shape[:2]
    # В Java эти произведения одинарной точности, иногда от этого зависит целая точка.
    x0, y0, x1, y1 = (float(f32(v) * f32(n)) for v, n in zip(box, (fw, fh, fw, fh)))
    x, y = math.floor(x0), math.floor(y0)
    w, h = max(2, math.ceil(x1) - x), max(2, math.ceil(y1) - y)
    width = int(max(16, min(720, math.floor(48 * w / h + .5))))
    return tensor(resample(img, x, y, w, h, width, 48)[:, :, ::-1] / f32(127.5) - 1)


def decode(q):
    """Ответ второй сети [места, буквы]: текст и уверенность."""
    text, total, last = '', 0., 0
    for i, best in enumerate(q.argmax(1)):
        if best and best != last:
            text += CHARS[best]
            total += float(q[i, best])
        last = best
    return text.strip(), total / len(text) if text else 0.


def scan(find, read, img):
    """Все строки кадра: [коробка, текст, уверенность]. Программа берёт те, где есть текст и уверенность больше половины."""
    return [[box, *decode(read(read_input(img, box))[0])] for box in boxes(find(find_input(img))[0, 0])]
