"""Пробные ролики для проверок: свои, нарисованные, потому что чужие в открытый репозиторий класть нельзя. clip.py ПАПКА [ШРИФТ.ttf [РОЛИК...]]

middle: реклама посередине. end: реклама закрывает ролик, видео в HEVC. clean: рекламы нет. photo: снимок для поста с фото.
Нужны пакеты av, pillow и numpy."""
import math
import sys
from pathlib import Path

import av
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 480, 854, 30
to, font = Path(sys.argv[1]), sys.argv[2] if len(sys.argv) > 2 else 'C:/Windows/Fonts/arialbd.ttf'
TALK = ['Сегодня идём в горы', 'дорога заняла три часа', 'зато какой вид', 'палатку ставим у реки', 'утром был туман', 'кофе на костре', 'и сразу наверх', 'ветер почти сдул', 'но мы дошли', 'на вершине снег', 'спускались уже ночью', 'всем спасибо за компанию']


def face(size):
    return ImageFont.truetype(font, size)


def scene(n, seed):
    """Живой фон: небо, горы и солнце. Каждые шесть секунд сцена другая, а внутри неё камера плывёт."""
    part, t = n // (FPS * 6), n / FPS
    r = np.random.default_rng(seed * 100 + part)
    top, low = r.integers(30, 200, 3), r.integers(30, 220, 3)
    k = np.linspace(0, 1, H)[:, None, None]
    a = np.broadcast_to(top * (1 - k) + low * k, (H, W, 3)).copy()
    x = np.arange(W)
    for row in range(3):
        f, p, level = r.uniform(.006, .02), r.uniform(0, 6), H * (.45 + row * .14)
        ridge = level + 46 * np.sin(x * f + p + t * .35 * (row + 1)) + 22 * np.sin(x * f * 2.7 + p * 2 + t * .2)
        a[np.arange(H)[:, None] > ridge[None, :]] = r.integers(20, 150, 3)
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    cx, cy = W * r.uniform(.2, .8) + 18 * math.sin(t), H * .22 + 8 * math.cos(t * 1.3)
    d.ellipse((cx - 38, cy - 38, cx + 38, cy + 38), fill=tuple(int(v) for v in r.integers(190, 255, 3)))
    # Человек, который всё время шевелится.
    px, py = W * .5 + 30 * math.sin(t * 1.7), H * .72 + 6 * math.sin(t * 5)
    d.ellipse((px - 34, py - 120, px + 34, py - 52), fill=(222, 184, 150))
    d.rounded_rectangle((px - 60, py - 50, px + 60, py + 170), 26, fill=tuple(int(v) for v in r.integers(40, 200, 3)))
    return im.filter(ImageFilter.GaussianBlur(.6))


def caption(im, t):
    """Подпись к речи, как у обычного ролика. К рекламе она отношения не имеет."""
    text, d, f = TALK[int(t / 2.5) % len(TALK)], ImageDraw.Draw(im), face(26)
    w = d.textlength(text, font=f)
    d.text(((W - w) / 2, H * .60), text, font=f, fill='white', stroke_width=3, stroke_fill='black')


def advert():
    """Рекламная плашка во всю ширину: такие авторы клеят поверх ролика."""
    im = Image.new('RGB', (W - 40, 330), (250, 205, 30))
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, im.width, 84), fill=(200, 30, 45))
    for text, y, size, color in ('РОМАШКА БЕТ', 20, 44, 'white'), ('Бонус 5000 рублей', 104, 36, 'black'), ('по промокоду ROMASHKA', 158, 30, 'black'), ('Ссылка в шапке профиля', 206, 28, 'black'), ('Реклама. ООО «Ромашка» erid: 2VtzqwAbCdE', 288, 16, (70, 60, 20)):
        f = face(size)
        d.text(((im.width - d.textlength(text, font=f)) / 2, y), text, font=f, fill=color)
    return im


def make(name, seconds, ad, codec, seed):
    plate = advert()
    with av.open(str(to / f'{name}.mp4'), 'w', options={'movflags': 'faststart'}) as c:
        v = c.add_stream(codec, rate=FPS)
        v.width, v.height, v.pix_fmt = W, H, 'yuv420p'
        v.options = {'crf': '27', 'preset': 'medium', 'x265-params': 'log-level=error'} if codec == 'libx265' else {'crf': '27', 'preset': 'medium', 'profile': 'high'}
        if codec == 'libx265':
            v.codec_context.codec_tag = 'hvc1'
        s = c.add_stream('aac', rate=44100)
        s.layout = 'mono'
        for n in range(seconds * FPS):
            t = n / FPS
            im = scene(n, seed)
            if ad and ad[0] <= t < ad[1]:
                im.paste(plate, (20, 250))
            else:
                caption(im, t)
            for p in v.encode(av.VideoFrame.from_image(im)):
                c.mux(p)
        for p in v.encode(None):
            c.mux(p)
        # Тихий гул: ролик без звука плеер играет иначе.
        size = s.codec_context.frame_size or 1024
        for i in range(seconds * 44100 // size):
            wave = (.05 * np.sin(2 * np.pi * 220 * (np.arange(size) + i * size) / 44100)).astype(np.float32)
            f = av.AudioFrame.from_ndarray(wave[None], format='fltp', layout='mono')
            f.rate, f.pts = 44100, i * size
            for p in s.encode(f):
                c.mux(p)
        for p in s.encode(None):
            c.mux(p)
    print(name, (to / f'{name}.mp4').stat().st_size >> 10, 'КБ')


to.mkdir(parents=True, exist_ok=True)
ALL = {'middle': (24, (12, 18), 'libx264', 1), 'end': (18, (12, 18), 'libx265', 2), 'clean': (12, None, 'libx264', 3)}
for name in sys.argv[3:] or [*ALL, 'photo']:
    if name == 'photo': scene(0, 4).save(to / 'photo.jpg', quality=85)
    else: make(name, *ALL[name])
