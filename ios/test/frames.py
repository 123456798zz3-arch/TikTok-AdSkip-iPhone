# Кадры ролика без сжатия, для подставного разбора видео в WebKit. frames.py ролик.mp4 папка: пишет папка/ШИРИНАxВЫСОТА.yuv
import sys, av
from pathlib import Path
with av.open(sys.argv[1]) as c:
    v = c.streams.video[0]; w, h = v.codec_context.width, v.codec_context.height; out = Path(sys.argv[2]) / f'{w}x{h}.yuv'
    with open(out, 'wb') as f:
        for n, frame in enumerate(c.decode(v), 1):
            a = frame.to_ndarray(format='yuv420p'); f.write(a.tobytes())
print(out.name, n, 'кадров', out.stat().st_size >> 20, 'МБ')
