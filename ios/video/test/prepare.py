# Собирает всё для проверки: ролики из архивов под короткими номерами, особые файлы и образцы к ним. Готовое второй раз не делает.
# python prepare.py папка_с_архивами куда [-all]
import shutil, subprocess, sys, zipfile
from pathlib import Path
import av, numpy as np
import ref

HERE = Path(__file__).parent
# Обычная проверка берёт понемногу каждого вида, полная все 113.
SOME = ['v00', 'v01', 'v13', 'h03'] + [f'h{i:02d}' for i in range(0, 96, 16)]

def clips(home, to, everything):
    names = []
    for letter, archive in (('v', 'AdSkip-Videos.zip'), ('h', 'AdSkip-Holdout.zip')):
        with zipfile.ZipFile(home / archive) as z:
            for i, member in enumerate(sorted((n for n in z.namelist() if n.endswith('.mp4')), key=lambda n: n.rsplit('/', 1)[1])):
                name = f'{letter}{i:02d}'
                if not everything and name not in SOME: continue
                names.append(name)
                if not (to / 'c' / f'{name}.mp4').exists(): (to / 'c' / f'{name}.mp4').write_bytes(z.read(member))
    return names

def compared(folder, names):
    lack = [str(folder / 'c' / f'{n}.mp4') for n in names if not (folder / 'ref' / f'{n}.json').exists()]
    if lack: subprocess.run([sys.executable, '-X', 'utf8', HERE / 'ref.py', folder / 'ref', *lack], check=True, stdout=subprocess.DEVNULL)

def planes(path):
    with av.open(str(path)) as c: yield from c.decode(c.streams.video[0])

def main(home, to, everything):
    extra = to / 'extra'
    for part in ('c', 'ref'): (to / part).mkdir(parents=True, exist_ok=True)
    names = clips(home, to, everything)
    compared(to, names)
    (to / 'list.txt').write_text(' '.join(names))
    # Уборка временных папок могла унести часть файлов, а made.py мог измениться. Тогда собираем всё заново вместе с образцами.
    made, script = extra / 'made.txt', (HERE / 'made.py').read_text('utf-8')
    files, _, before = (made.read_text('utf-8') if made.exists() else '').partition('\n')
    if before != script or any(not (extra / 'c' / n).exists() for n in files.split()):
        if extra.exists(): shutil.rmtree(extra)
        for part in ('c', 'ref'): (extra / part).mkdir(parents=True)
        subprocess.run([sys.executable, '-X', 'utf8', HERE / 'made.py', to / 'c', extra / 'c'], check=True)
        made.write_text(' '.join(p.name for p in (extra / 'c').glob('*.mp4')) + '\n' + script, 'utf-8')
    for name in ('v01', 'h03'):
        for part, end in (('c', '.mp4'), ('ref', '.json')):
            if not (extra / part / (name + end)).exists(): (extra / part / (name + end)).write_bytes((to / part / (name + end)).read_bytes())
    # У этих образцов быть не может: одни не показываются, у других время или цвет другие, их сверяет odd.js.
    special = {'sound', 'turned', 'foreign', 'before', 'hevcten', 'fast', 'v01', 'h03'}
    compared(extra, [p.stem for p in (extra / 'c').glob('*.mp4') if p.stem not in special])
    # Кадры без сжатия для WebKit: своего декодера в нём нет.
    for name in ('plain', 'level', 'other'):
        raw = extra / 'c' / f'{name}.yuv'
        if not raw.exists(): raw.write_bytes(b''.join(p.tobytes() for f in planes(extra / 'c' / f'{name}.mp4') for p in ref.planes(f)))
    ten = extra / 'c' / 'hevcten.rgb'
    if not ten.exists():
        out = []
        for f in planes(extra / 'c' / 'hevcten.mp4'):
            sizes = [(f.width, f.height)] + [(f.width // 2, f.height // 2)] * 2
            out.append(ref.tiny(*[np.clip(np.frombuffer(p, np.uint16).reshape(-1, p.line_size // 2)[:h, :w].astype(int) + 2 >> 2, 0, 255).astype(np.uint8)
                                  for p, (w, h) in zip(f.planes, sizes)]))
        np.stack(out).astype('<i4').tofile(ten)
    print(f'роликов {len(names)}, особых файлов {len(list((extra / "c").glob("*.mp4")))}')

if __name__ == '__main__':
    main(Path(sys.argv[1]), Path(sys.argv[2]), '-all' in sys.argv)
