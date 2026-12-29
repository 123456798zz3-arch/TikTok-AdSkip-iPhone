"""Собирает out/find.bin и out/read.bin: короткий список действий и веса из onnx.

  python ios/ocr/pack.py [папка]           веса целыми из tuned.npz (его делает tune.py)
  python ios/ocr/pack.py папка --float     веса как есть, дробными: для сверки счёта с onnxruntime

Файл сжат gzip: контрольную сумму и длину проверяет сама распаковка. Внутри метка, длина заголовка, заголовок JSON
и потоки: дробные числа, таблицы частот, степени множителей с размахами, целые веса.
Вес = целое * множитель выхода * множитель входа, множители это степени двойки с шагом в четверть.
Целые сжаты способом rANS. Обычному gzip не известно, что у каждой строки и каждого столбца свой размах чисел, и файлы
у него выходят на 15% больше. Здесь ожидаемый размах числа (строка + столбец, полуоктавами) выбирает таблицу частот.
"""
import json
import struct
import sys
import zlib
from pathlib import Path

import numpy as np

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import graph

MODELS = HERE.parents[1] / 'mod/lib/models'
TABLES, SIGNS, BITS = 29, 64, 12        # таблиц, знаков в каждой, доля частоты: 1/4096. То же записано в net.js


def matrices(op):
    """Матрицы действия: имя и вид [выходы, входы]. Порядок такой же, как читает net.js."""
    kind = op['t']
    if kind in ('conv', 'dw'):
        yield 'W', op['W'].reshape(op['W'].shape[0], -1)
    elif kind == 'up':
        yield 'W', op['W'].reshape(-1, op['W'].shape[-1])
    elif kind == 'se':
        yield 'W1', op['W1']
        yield 'W2', op['W2']


def sizes(q):
    """Обычный размах чисел в строках и столбцах, полуоктавами."""
    a = np.abs(q) + .1
    row, col = a.mean(1), 1.
    for _ in range(4):
        col = (a / row[:, None]).mean(0)
        row = (a / col).mean(1)
    # Добавка: самый мелкий размах получает таблицу 0.
    return [np.clip(np.round(np.log2(v) * 2) + more, -127, 127).astype(np.int8) for v, more in ((row, 8), (col, 0))]


def signs(q):
    """Знак алфавита: длина числа и два бита после старшего. Ещё сколько бит осталось и сами они: хвост и плюс-минус."""
    a = np.abs(q)
    length = np.frexp(a)[1]
    kept = np.clip(length - 1, 0, 2)
    tail = np.maximum(length - 1 - kept, 0)
    top = (a >> tail) - (a > 0) * (1 << kept)
    return length * 4 + top, tail + (a > 0), (a & (1 << tail) - 1) << 1 | (q < 0)


def squeeze(parts):
    """parts: [(целые, размахи строк, размахи столбцов)]. Возвращает таблицы частот и байты rANS."""
    table = np.concatenate([np.clip(r[:, None].astype(int) + c[None], 0, TABLES - 1).reshape(-1) for _, r, c in parts])
    sign, count, bits = (np.concatenate(v) for v in zip(*(signs(q.reshape(-1)) for q, _, _ in parts)))
    freq = np.zeros((TABLES, SIGNS), np.int64)
    np.add.at(freq, (table, sign), 1)
    for f in freq:
        if f.any():
            n = np.where(f, np.maximum(1, np.round(f / f.sum() * (1 << BITS))), 0).astype(np.int64)
            n[n.argmax()] += (1 << BITS) - n.sum()
            f[:] = n
    first = np.cumsum(freq, 1) - freq
    x, out = 1 << 23, bytearray()
    # Кодируется с конца, чтобы читать с начала. Состояние всегда меньше 2^31: в JavaScript такие целые быстрые.
    for f, b, n, v in zip(*(a[::-1].tolist() for a in (freq[table, sign], first[table, sign], count, bits))):
        if n:
            while x >> (31 - n):
                out.append(x & 255)
                x >>= 8
            x = x << n | v
        while x >= f << 31 - BITS:
            out.append(x & 255)
            x >>= 8
        x = (x // f << BITS) + x % f + b
    out += x.to_bytes(4, 'little')
    return freq.astype(np.uint16), bytes(out[::-1])


def pack(ops, nums):
    """nums: {(номер действия, имя матрицы): (целые, степени выходов, степени входов)}. Возвращает готовый файл."""
    real, small, whole, head = [], [], [], []

    def matrix(n, name, W):
        if (n, name) not in nums:
            real.append(W)
            return 'f'
        q, s, t = nums[n, name]
        q = np.asarray(q, np.int64)
        if q.shape != W.shape or np.abs(q).max() > 32639:
            raise ValueError('целые веса не подходят к сети')
        whole.append((q, *sizes(q)))
        small.extend([s, t, *whole[-1][1:]])
        return 'i'

    for n, op in enumerate(ops):
        kind, line = op['t'], {'t': op['t'], 'i': op['i']}
        if op['act']:
            line['act'] = [op['act'][0], *(float(np.float32(x)) for x in op['act'][1:])]
        if kind in ('conv', 'dw'):
            line.update(c=op['W'].shape[0], k=list(op['W'].shape[1:]), s=list(op['s']), p=list(op['p']))
        elif kind == 'up':
            line.update(c=op['W'].shape[2], k=op['W'].shape[3])
        elif kind == 'se':
            line.update(c=op['W2'].shape[0], m=op['W1'].shape[0], alpha=op['alpha'], beta=op['beta'], plus=op['plus'])
        elif kind == 'norm':
            line.update(c=len(op['g']), eps=op['eps'])
            real += [op['g'], op['b']]
        elif kind == 'attn':
            line.update(heads=op['heads'], dim=op['dim'], scale=op['k'])
        elif kind in ('add', 'cat'):
            line['f'] = op['f']
        else:
            raise ValueError('действие %s не описано' % kind)
        kinds = []
        for name, W in matrices(op):
            real.append(op['b' + name[1:]])
            kinds.append(matrix(n, name, W))
        if kinds:
            line['f'] = ''.join(kinds)
        head.append(line)
    freq, code = squeeze(whole) if whole else (np.zeros(0, np.uint16), b'')
    streams = [np.concatenate([np.asarray(a, np.float32).reshape(-1) for a in real]), freq, np.concatenate([np.zeros(0, np.int8), *small]).astype(np.int8), np.frombuffer(code, np.uint8)]
    head = json.dumps({'ops': head, 'sizes': [a.size for a in streams]}, separators=(',', ':')).encode()
    head += b' ' * (-len(head) % 4)     # дробные числа читаются прямо из файла, им нужен адрес, кратный четырём
    z = zlib.compressobj(9, zlib.DEFLATED, 31, 9)
    return z.compress(b'ADSN' + struct.pack('<I', len(head)) + head + b''.join(a.tobytes() for a in streams)) + z.flush()


def tuned(name, ops):
    """Подобранные числа. Целые веса возвращает, дробные кладёт прямо в действия: сдвиги и слои, которым 16 бит мало."""
    nums = {}
    with np.load(HERE / 'tuned.npz') as file:
        for n, op in enumerate(ops):
            for key in ('W', 'W1', 'W2', 'b', 'b1', 'b2'):
                at = '%s.%d.%s' % (name, n, key)
                if at in file:
                    op[key] = file[at]
                elif at + '.q' in file:
                    nums[n, key] = tuple(file[at + part] for part in ('.q', '.s', '.t'))
    return nums


def main():
    args = [a for a in sys.argv[1:] if a[:2] != '--']
    out = Path(args[0]) if args else HERE / 'out'
    out.mkdir(parents=True, exist_ok=True)
    total = 0
    for name in ('find', 'read'):
        ops = graph.read(MODELS / (name + '.onnx'))
        nums = {} if '--float' in sys.argv else tuned(name, ops)
        data = pack(ops, nums)
        (out / (name + '.bin')).write_bytes(data)
        total += len(data)
        print('%s.bin: %d байт, действий %d' % (name, len(data), len(ops)))
    print('всего %d байт' % total)


if __name__ == '__main__':
    main()
