"""Складывает итоги проверки в симуляторе на одну страницу: слова, снимки экрана и отчёты мода. pages.py ПАПКА СЛУЧАЙ..."""
import base64
import html
import subprocess
import sys
from pathlib import Path

folder, cases = Path(sys.argv[1]), sys.argv[2:]
out = ['<!doctype html><meta charset="utf-8"><title>Проверка мода в симуляторе</title><style>body{font:15px/1.5 system-ui;margin:24px}'
       'pre{white-space:pre-wrap;background:#f4f4f5;padding:12px;border-radius:8px}figure{display:inline-block;margin:8px}img{height:620px;border-radius:16px}</style>'
       '<h1>Мод AdSkip в симуляторе iPhone</h1><p>TikTok здесь поддельный: ios/app/test/fake.</p>']
net = folder / 'net.txt'
if net.exists(): out.append(f'<h2>Сеть</h2><pre>{html.escape(net.read_text(encoding="utf8"))}</pre>')
for name in cases:
    out.append(f'<h2>{html.escape(name)}</h2>')
    for shot in [*sorted((folder / name).glob('*.png')), *folder.glob(f'{name}-*.png')]:
        small = shot.with_suffix('.jpg')
        subprocess.run(['sips', '-s', 'format', 'jpeg', '-Z', '1100', str(shot), '--out', str(small)], check=True, stdout=subprocess.DEVNULL)
        out.append(f'<figure><img src="data:image/jpeg;base64,{base64.b64encode(small.read_bytes()).decode()}"><figcaption>{html.escape(shot.stem)}</figcaption></figure>')
    for text in sorted((folder / name).glob('*.txt')):
        out.append(f'<h3>{html.escape(text.name)}</h3><pre>{html.escape(text.read_text(encoding="utf8", errors="replace"))}</pre>')
(folder / 'check.html').write_text('\n'.join(out), encoding='utf8')
print(f'check.html: {(folder / "check.html").stat().st_size >> 10} КБ')
