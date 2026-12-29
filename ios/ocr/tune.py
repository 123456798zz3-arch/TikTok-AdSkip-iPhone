"""Округляет веса обеих сетей с оглядкой на настоящие кадры и пишет рядом tuned.npz. Запускать, только если сменились сети:

  python ios/ocr/tune.py        минуты четыре; нужны torch, av, onnxruntime, scipy и архивы с роликами рядом с проектом

Простое округление в тот же размер меняет каждую десятую прочитанную строку, это одну из полутораста. Откуда разница:
1. Для каждого выхода каждого слоя меряется, насколько от его ошибки меняется ответ сети. Чем сильнее, тем мельче шаг.
2. У каждого входа свой шаг: вход, который почти повторяет соседей, можно хранить грубее.
3. Ошибка округления веса сразу возмещается ещё не округлёнными весами похожих входов (способ GPTQ).
4. Слои идут по порядку. Каждый следующий подправляется так, чтобы после уже округлённых давать прежний ответ.
Чётные ролики второго архива в подборе не участвуют: по ним проверяется, что получилось.
"""
import io
import sys
import time
import zipfile
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import graph
import textreader as tr

HERE = Path(__file__).resolve().parent
ZIPS = [HERE.parents[3] / name for name in ('AdSkip-Videos.zip', 'AdSkip-Holdout.zip')]
SPOTS = (.05, .22, .46, .69, .92)
STEP = {'find': .001, 'read': .00001}      # общий множитель шага: вдвое меньше значит на бит больше у каждого веса
LEVELS = 16                                 # не грубее стольких ступеней: редкий вход на других кадрах может ожить
QUIET = 1e-3                                # какую долю среднего разброса считать у молчащего входа
WIDEST = 28000                              # целое должно уместиться в 16 бит, с запасом на возмещение
real = lambda a: torch.from_numpy(np.ascontiguousarray(a, np.float32))
quarter = lambda x: 2 ** (np.clip(np.round(np.log2(x) * 4), -127, 127) / 4)       # степень хранится одним байтом


# --- Кадры ---------------------------------------------------------------------------

def clips():
    """Ролики для подбора: весь первый архив и нечётные из второго."""
    for z in ZIPS:
        with zipfile.ZipFile(z) as box:
            names = [i for i in box.namelist() if i.lower().endswith('.mp4')]
            for name in names[::2] if z is ZIPS[1] else names:
                yield box.read(name)


def frames(data):
    import av
    import av.video.reformatter
    with av.open(io.BytesIO(data)) as film:
        s = film.streams.video[0]
        s.thread_type = 'NONE'
        length = film.duration / 1e6
        for spot in SPOTS:
            film.seek(int(length * spot / s.time_base), stream=s)
            frame = next((f for f in film.decode(s) if f.time is not None and f.time >= length * spot), None)
            if frame is None:
                continue
            a = av.video.reformatter.VideoReformatter().reformat(frame, format='rgba', threads=1).to_ndarray()
            step = max(1, -(-a.shape[1] // 1280), -(-a.shape[0] // 2048))
            yield np.ascontiguousarray(a[::step, ::step])


def samples():
    """Входы обеих сетей на кадрах для подбора."""
    find, out = tr.session('find'), {'find': [], 'read': []}
    for data in clips():
        for img in frames(data):
            x = tr.find_input(img)
            out['find'].append(x)
            out['read'] += [tr.read_input(img, box) for box in tr.boxes(find(x)[0, 0])]
    return out


# --- Те же действия на torch: нужны производные ------------------------------------------

class Net:
    def __init__(self, ops):
        self.ops, self.w = ops, [None] * len(ops)
        for k in range(len(ops)):
            self.load(k)

    def load(self, k):
        self.w[k] = {a: real(v) for a, v in self.ops[k].items() if isinstance(v, np.ndarray)}

    @staticmethod
    def act(x, act):
        if not act:
            return x
        kind, k, b = act
        if kind == 'softmax':
            return torch.softmax(x, 1)
        y = {'hswish': lambda: x * torch.clamp(x * 0.1666666716337204 + .5, 0, 1), 'relu': lambda: F.relu(x), 'swish': lambda: x * torch.sigmoid(x), 'sigmoid': lambda: torch.sigmoid(x)}[kind]()
        return y * k + b

    def one(self, k, xs, keep=None):
        """Ответ действия до функции. keep: куда сложить внутренние ответы весов каналов."""
        op, w, x, t = self.ops[k], self.w[k], xs[0], self.ops[k]['t']
        grow = lambda v, f: v.repeat_interleave(f, 2).repeat_interleave(f, 3) if f > 1 else v
        if t == 'conv':
            return F.conv2d(x, w['W'].permute(0, 3, 1, 2), w['b'], op['s'], op['p'])
        if t == 'dw':
            return F.conv2d(x, w['W'][:, None], w['b'], op['s'], op['p'], 1, x.shape[1])
        if t == 'up':
            return F.conv_transpose2d(x, w['W'].permute(3, 2, 0, 1), w['b'], 2)
        if t == 'se':
            a = x.mean((2, 3)) @ w['W1'].T + w['b1']
            b = F.relu(a) @ w['W2'].T + w['b2']
            if keep is not None:
                keep += [((k, '1'), a), ((k, '2'), b)]
            return x * (torch.clamp(b * op['alpha'] + op['beta'], 0, 1) + op['plus'])[:, :, None, None]
        if t == 'add':
            return x + grow(xs[1], op['f'])
        if t == 'cat':
            return torch.cat([grow(v, f) for v, f in zip(xs, op['f'])], 1)
        if t == 'norm':
            d = x - x.mean(1, keepdim=True)
            return d / torch.sqrt((d * d).mean(1, keepdim=True) + op['eps']) * w['g'][None, :, None, None] + w['b'][None, :, None, None]
        if t == 'attn':
            n, _, h, wide = x.shape
            q, key, v = x.reshape(n, 3, op['heads'], op['dim'], wide).unbind(1)
            part = torch.softmax(torch.einsum('nhdi,nhdj->nhij', q * op['k'], key), -1)
            return torch.einsum('nhij,nhdj->nhdi', part, v).reshape(n, op['heads'] * op['dim'], 1, wide)
        raise ValueError('действие %s не описано' % t)


# --- Чувствительность ----------------------------------------------------------------------

def loss(name, z):
    """Случайная проба: её производные в квадрате в среднем показывают, насколько сдвиг z меняет ответ."""
    if name == 'read':
        p = torch.log_softmax(z[0, :, 0].T, 1)
        return p.gather(1, torch.multinomial(p.detach().exp(), 1)).sum()
    # Коробка зависит от края пятна, то есть от мест, где ответ около порога .3 (до сигмоиды это -.847).
    edge = torch.exp(-((z.detach() + .847) / 1.2) ** 2) + .003
    return (edge.sqrt() * z * (torch.randint(0, 2, z.shape) * 2 - 1)).sum()


def sense(name, ops, xs):
    """{слой: чувствительность каждого выхода}. Нескольким странным кадрам не даём решать за всех: они в сотни раз
    чувствительнее, простое среднее подстроилось бы под них. Вес кадра обратен корню из его общей чувствительности."""
    bare = [dict(op) for op in ops]
    bare[-1]['act'] = None
    net, rows = Net(bare), []
    for x in xs:
        vals, keep = {0: x.clone().requires_grad_(True)}, []
        for k, op in enumerate(bare):
            y = net.one(k, [vals[i] for i in op['i']], keep)
            if op['t'] in ('conv', 'dw', 'up'):
                keep.append((k, y))
            vals[op['o']] = net.act(y, op['act'])
        for _, y in keep:
            y.retain_grad()
        loss(name, vals[bare[-1]['o']]).backward()
        rows.append({k: (y.grad.double() ** 2).sum((0, 2, 3) if y.ndim == 4 else 0).numpy() for k, y in keep})
    all_ = {k: np.array([r[k] for r in rows]) for k in rows[0]}
    inputs = {}
    for k in all_:
        op = ops[k[0]] if isinstance(k, tuple) else ops[k]
        W = op['W' + k[1]] if isinstance(k, tuple) else op['W']
        inputs[k] = W[0].size if op['t'] != 'up' else W.size / W.shape[2]
    weigh = np.ones(len(xs))
    for _ in range(13):
        g = {k: (weigh[:, None] * v).sum(0) / weigh.sum() for k, v in all_.items()}
        total = sum(inputs[k] * (v / (g[k] + g[k].max() * 1e-9)).sum(1) for k, v in all_.items())
        weigh = 1 / np.sqrt(total / np.median(total) + .05)
    return g


# --- Округление ------------------------------------------------------------------------------

class Spread:
    """Средние и разброс входа слоя, связь входа с тем, чего не хватает ответу."""
    def __init__(self):
        self.n = 0

    def add(self, X, E, most=6000):
        if X.shape[1] > most:
            j = torch.randint(0, X.shape[1], (most,))
            X, E = X[:, j], E[:, j]
        if not self.n:                      # без первого среднего разброс теряется на фоне больших чисел
            self.x0, self.e0 = X.mean(1), E.mean(1)
            self.x, self.e, self.xx, self.ex = 0, 0, 0, 0
        X, E = X - self.x0[:, None], E - self.e0[:, None]
        self.n += X.shape[1]
        self.x = self.x + X.sum(1).double()
        self.e = self.e + E.sum(1).double()
        self.xx = self.xx + (X @ X.T).double()
        self.ex = self.ex + (E @ X.T).double()

    def done(self):
        x, e = self.x / self.n, self.e / self.n
        H = (self.xx / self.n - x[:, None] * x[None]).numpy()
        return (x + self.x0.double()).numpy(), (e + self.e0.double()).numpy(), H, (self.ex / self.n - e[:, None] * x[None]).numpy()


def firm(H, part=.003):
    """Немного независимого разброса каждому входу. Без part похожие входы решаются неустойчиво. Без QUIET чужая ошибка
    уходит в почти молчащий вход большим весом, и на кадре, где он оживёт, ответ сломается."""
    return H + np.diag(np.diag(H) * part + np.diag(H).mean() * QUIET + 1e-30)


def ladder(H):
    """Верхняя треугольная U: на её диагонали сколько в каждом входе своего, в строках кому передать ошибку."""
    return torch.linalg.cholesky(torch.cholesky_inverse(torch.linalg.cholesky(torch.from_numpy(H))), upper=True).numpy()


def carry(W, U, s, t):
    """Округляет столбец за столбцом, ошибку каждого возмещают следующие."""
    W, Q = W.copy(), np.zeros(W.shape, np.int32)
    for i in range(W.shape[1]):
        Q[:, i] = np.round(W[:, i] / (s * t[i]))
        W[:, i:] -= ((W[:, i] - Q[:, i] * s * t[i]) / U[i, i])[:, None] * U[i, i:][None]
    return Q


def whole(W, H, step, g):
    """Целые, степени выходов и входов. None: слой мал, а целых в 16 бит ему не хватает, пусть остаётся дробным."""
    order = np.argsort(-np.diag(H))
    back, U, A = np.argsort(order), ladder(H[np.ix_(order, order)]), np.abs(W[:, order])
    t, s = quarter(np.diag(U)), quarter(step / np.sqrt(np.maximum(g, g.max() * 1e-9 + 1e-300)))
    for _ in range(2):
        top = (A / s[:, None]).max(0) / t
        few = (top < LEVELS) & (top > 0)
        t[few] = quarter(t[few] * top[few] / LEVELS)
        top = (A / t[None]).max(1) / s
        few = (top < 2 * LEVELS) & (top > 0)
        s[few] = quarter(s[few] * top[few] / (2 * LEVELS))
    top = (A / t[None]).max(1) / s
    if top.max() > WIDEST:
        if W.size < 2000:
            return None
        s[top > WIDEST] *= 2 ** (np.ceil(np.log2(top[top > WIDEST] / WIDEST) * 4) / 4)
    return carry(W[:, order], U, s, t)[:, back], s, t[back]


def taps(op, x):
    """Входы слоя столбцами: [строка ядра, столбец ядра, канал; место на картинке]."""
    kh, kw = op['W'].shape[1:3]
    if kh * kw == 1:
        return x[0].reshape(x.shape[1], -1)
    u = F.unfold(x, (kh, kw), padding=op['p'], stride=op['s'])[0]
    return u.reshape(x.shape[1], kh * kw, -1).permute(1, 0, 2).reshape(x.shape[1] * kh * kw, -1)


def settle(name, ops, xs, g, pooled):
    """Округляет слои по порядку. Ответ: что положить в tuned.npz."""
    new = [dict(op) for op in ops]
    net, short, out, step = Net(ops), Net(new), {}, STEP[name]
    last = {i: op['o'] for op in ops for i in op['i']}
    A, B = [{0: x} for x in xs], [{0: x} for x in xs]          # картинки исходной сети и округлённой

    def keep(k, key, W, got, shape=None):
        """Запоминает веса слоя и возвращает их дробными, какими их увидит телефон."""
        at = '%s.%d.%s' % (name, k, key)
        if got is None:
            out[at] = np.float32(W).reshape(shape or W.shape)
            return W
        q, s, t = got
        powers = [np.round(np.log2(v) * 4) for v in (s, t)]
        if np.abs(q).max() > 32639 or max(np.abs(v).max() for v in powers) > 127:
            raise ValueError('%s: числа не умещаются в отведённые биты' % at)
        out[at + '.q'] = q.astype(np.int16)
        out[at + '.s'], out[at + '.t'] = (v.astype(np.int8) for v in powers)
        return q * s[:, None] * t[None]

    for k, op in enumerate(ops):
        t, to = op['t'], new[k]
        b = None
        if t in ('conv', 'up'):
            copies = 4 if t == 'up' else 1                    # обратная свёртка: свои веса у каждой из четырёх точек
            W = op['W'].reshape(-1, op['W'][0].size) if t == 'conv' else op['W'].reshape(-1, op['W'].shape[-1])
            stat, W32, b32 = Spread(), real(W), real(np.tile(op['b'], copies))[:, None]
            for a, q in zip(A, B):
                y = net.one(k, [a[op['i'][0]]])[0]
                y = y.reshape(len(W), -1) if t == 'conv' else torch.stack([y[:, i::2, j::2] for i in (0, 1) for j in (0, 1)]).reshape(len(W), -1)
                X = taps(op, q[op['i'][0]]) if t == 'conv' else q[op['i'][0]][0].reshape(W.shape[1], -1)
                stat.add(X, y - W32 @ X - b32)
            mean, miss, H, G = stat.done()
            H = firm(H)
            better = W + np.linalg.solve(H, G.T).T
            W_ = keep(k, 'W', better, whole(better, H, step, np.tile(g[k] / copies, copies)), op['W'].shape)
            b = op['b'] + (miss + (W - W_) @ mean).reshape(copies, -1).mean(0)
            to['W'] = W_.reshape(op['W'].shape)
        elif t == 'dw' and list(op['s']) != list(op['W'].shape[1:]):         # усреднение 3 на 2 остаётся как есть
            C, kh, kw = op['W'].shape
            W, stats = op['W'].reshape(C, -1), [Spread() for _ in range(C)]
            for a, q in zip(A, B):
                y = net.one(k, [a[op['i'][0]]])[0].reshape(C, -1)
                X = F.unfold(q[op['i'][0]], (kh, kw), padding=op['p'], stride=op['s'])[0].reshape(C, kh * kw, -1)
                E = y - torch.einsum('ck,ckn->cn', real(W), X) - real(op['b'])[:, None]
                for c in range(C):
                    stats[c].add(X[c], E[c:c + 1], 3000)
            Q, s, better, mean, miss = np.zeros(W.shape, np.int32), np.zeros(C), W.copy(), np.zeros(W.shape), np.zeros(C)
            for c in range(C):
                mean[c], miss[c:c + 1], H, G = stats[c].done()
                H = firm(H)
                better[c] += np.linalg.solve(H, G[0])
                U = ladder(H)
                s[c] = quarter(step / np.sqrt(max(g[k][c], g[k].max() * 1e-9 + 1e-300)) * np.exp(np.log(np.diag(U)).mean()))
                top = np.abs(better[c]).max() / s[c]
                if top > WIDEST:
                    s[c] *= 2 ** (np.ceil(np.log2(top / WIDEST) * 4) / 4)
                Q[c] = carry(better[c][None], U, s[c:c + 1], np.ones(kh * kw))[0]
            W_ = keep(k, 'W', better, None if np.abs(Q).max() > .8 * WIDEST and W.size < 2000 else (Q, s, np.ones(kh * kw)), op['W'].shape)
            b = op['b'] + miss + ((W - W_) * mean).sum(1)
            to['W'] = W_.reshape(op['W'].shape)
        elif t == 'se':
            m = pooled[k]
            for part in '12':
                W = op['W' + part]
                W_ = keep(k, 'W' + part, W, whole(W, firm(np.cov(m.T, bias=True), .02), step, g[k, part]))
                to['b' + part] = op['b' + part] + (W - W_) @ m.mean(0)
                out['%s.%d.b%s' % (name, k, part)] = np.float32(to['b' + part])
                to['W' + part] = W_
                m = np.maximum(m @ W.T + op['b' + part], 0)
        if b is not None:
            to['b'] = b
            out['%s.%d.b' % (name, k)] = np.float32(b)
        short.load(k)
        for images, n in ((A, net), (B, short)):
            for v in images:
                v[op['o']] = n.act(n.one(k, [v[i] for i in op['i']]), op['act'])
                for i in set(op['i']):
                    if last[i] == op['o']:
                        del v[i]
    return out


@torch.no_grad()
def pools(ops, xs):
    """Средние по картинке на входе каждого слоя весов каналов."""
    net, out = Net(ops), {k: [] for k, op in enumerate(ops) if op['t'] == 'se'}
    for x in xs:
        vals = {0: x}
        for k, op in enumerate(ops[:max(out) + 1]):
            if op['t'] == 'se':
                out[k].append(vals[op['i'][0]].mean((2, 3))[0].double().numpy())
            vals[op['o']] = net.act(net.one(k, [vals[i] for i in op['i']]), op['act'])
    return {k: np.array(v) for k, v in out.items()}


def main():
    torch.set_num_threads(4)
    torch.manual_seed(5)
    since, rng, out, all_ = time.time(), np.random.default_rng(1), {}, samples()
    print('кадров %d, строк %d, %.0f с' % (len(all_['find']), len(all_['read']), time.time() - since), flush=True)
    for name, probe, base, mean in (('find', 60, 24, 100), ('read', 400, 300, 1500)):
        ops = graph.read(tr.MODELS / (name + '.onnx'))
        xs = [torch.from_numpy(all_[name][i]) for i in rng.permutation(len(all_[name]))]
        g = sense(name, ops, xs[:probe])
        pooled = pools(ops, xs[:mean])
        with torch.no_grad():
            out.update(settle(name, ops, xs[-base:], g, pooled))
        print('%s готова, %.0f с' % (name, time.time() - since), flush=True)
    np.savez_compressed(HERE / 'tuned.npz', **out)


if __name__ == '__main__':
    main()
