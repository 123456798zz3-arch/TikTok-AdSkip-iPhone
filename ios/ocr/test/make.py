"""Готовит образцы для engine.mjs: входы и ответы исходных сетей из onnxruntime.

  python ios/ocr/test/make.py папка [сколько роликов] [кадров с каждого]

test.sh берёт 40 роликов по кадру. Долгая сверка всех: 113 и 4, потом node engine.mjs папка ios/ocr/out packed.

Кадры берутся из архивов с роликами рядом с проектом, а без них только нарисованные. На диск они попадают только в эту папку, test.sh её потом удаляет.
"""
import io
import json
import sys
import zipfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import textreader as tr

out, (clips, spots) = Path(sys.argv[1]), [int(v) for v in sys.argv[2:] + ['40', '1'][len(sys.argv) - 2:]]
ZIPS = [Path(__file__).resolve().parents[5] / name for name in ('AdSkip-Videos.zip', 'AdSkip-Holdout.zip')]
find, read = tr.session('find'), tr.session('read')
rng = np.random.default_rng(7)
WORDS = 'скидка до 50% на всё только сегодня! Промокод LETO25, 1 290 ₽ в месяц. Скачай приложение бесплатно Free delivery 24/7 Знижка їжа ґанок Ўсё @shop_online www.site.by №1'.split()


def drawn():
    """Кадры со своими надписями: они есть всегда, даже когда архивов с роликами нет."""
    fonts = [f for f in ('arial.ttf', 'arialbd.ttf', 'segoeui.ttf', 'georgia.ttf', 'impact.ttf') if (Path('C:/Windows/Fonts') / f).exists()]
    for n in range(12):
        w, h = (360, 640) if n % 4 else (640, 360)
        img = Image.fromarray(np.kron(rng.integers(0, 256, (h // 40, w // 40, 3), np.uint8), np.ones((40, 40, 1), np.uint8)))
        pen, y = ImageDraw.Draw(img), 20
        while y < h - 60:
            size = int(rng.integers(13, 40))
            text = ' '.join(rng.choice(WORDS, int(rng.integers(1, 5))))
            color = tuple(int(v) for v in rng.choice([[255, 255, 255], [255, 230, 60], [20, 20, 20]]))
            pen.text((int(rng.integers(5, 40)), y), text, color, ImageFont.truetype(fonts[n % len(fonts)], size), stroke_width=2, stroke_fill=tuple(255 - v for v in color))
            y += size + int(rng.integers(20, 70))
        yield np.dstack([np.asarray(img), np.full((h, w), 255, np.uint8)])


def filmed():
    """Кадры роликов через равные доли времени."""
    import av
    import av.video.reformatter
    names = [(z, i) for z in ZIPS if z.exists() for i in zipfile.ZipFile(z).namelist() if i.lower().endswith('.mp4')]
    for z, name in names[::max(1, len(names) // clips)][:clips]:
        with av.open(io.BytesIO(zipfile.ZipFile(z).read(name))) as film:
            for spot in range(spots):
                film.seek(int(film.duration * (spot + .5) / spots))
                # Первый кадр после перемотки бывает собран из недостающих соседей, опорный полон сам по себе.
                key = next((f for f in film.decode(video=0) if f.key_frame), None)
                if key is None:
                    continue
                # Перевод в RGBA в один поток: в несколько он портит точки на стыках полос, каждый раз по-своему.
                frame = av.video.reformatter.VideoReformatter().reformat(key, format='rgba', threads=1).to_ndarray()
                step = max(1, -(-frame.shape[1] // 1280), -(-frame.shape[0] // 2048))
                yield np.ascontiguousarray(frame[::step, ::step])


def main():
    out.mkdir(parents=True, exist_ok=True)
    cases, frames = [], []
    for net, run, sizes in (('find', find, ((576, 320), (32, 32), (320, 544), (64, 96), (704, 320))), ('read', read, ((48, 320), (48, 16), (48, 17), (48, 133), (48, 720)))):
        for h, w in sizes:
            x = rng.uniform(-2 if net == 'find' else -1, 2 if net == 'find' else 1, (1, 3, h, w)).astype(np.float32)
            y = run(x)
            name = 'case%d' % len(cases)
            (out / (name + '.x')).write_bytes(x.tobytes())
            (out / (name + '.y')).write_bytes(y.astype(np.float32).tobytes())
            cases.append({'net': net, 'h': h, 'w': w, 'shape': list(y.shape), 'name': name})
    for kind, source in (('drawn', drawn()), ('filmed', filmed())):
        for img in source:
            name = 'frame%d' % len(frames)
            (out / (name + '.rgba')).write_bytes(img.tobytes())
            frames.append({'kind': kind, 'name': name, 'h': img.shape[0], 'w': img.shape[1], 'lines': [dict(zip(('box', 'text', 'sure'), line)) for line in tr.scan(find, read, img)]})
    (out / 'list.json').write_text(json.dumps({'cases': cases, 'frames': frames, 'archives': any(z.exists() for z in ZIPS)}), encoding='utf8')
    print('образцы: %d входов, кадров %d, строк на них %d' % (len(cases), len(frames), sum(bool(x['text']) and x['sure'] > .5 for f in frames for x in f['lines'])))


if __name__ == '__main__':
    main()
