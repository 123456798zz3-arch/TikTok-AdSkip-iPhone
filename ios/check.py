"""Сверяет файлы со страницы Releases с исходниками из этого репозитория.

    python3 ios/check.py                                       скачает файлы выпуска сам
    python3 ios/check.py AdSkip.dylib TikTok-AdSkip.user.js    возьмёт готовые файлы

Берёт исходники того выпуска, который сейчас на странице Releases, собирает из них мод и скрипт для Safari заново и сравнивает с выложенными.
Первое же расхождение останавливает проверку с ошибкой. Инструкция в PDF не сверяется: программа печати вписывает в неё время.

Запускать из корня репозитория. Нужны git, Node 22 или новее, Python 3.12 или новее с numpy 2, а для самого мода Mac с Xcode 26.6: другой
соберёт другие байты. На Windows и Linux сверится всё, кроме него. Всё лежит в ios/check, потом её можно удалить.
На серверах GitHub то же самое запускает .github/workflows/check.yml.
"""
import base64, gzip, hashlib, http.client, os, re, shutil, subprocess, sys, time, urllib.request, zlib
from pathlib import Path

REPO = 'https://github.com/123456798zz3-arch/TikTok-AdSkip-iPhone'
WORK = Path('ios/check').resolve()
SOURCE = WORK / 'source'
MOD, SCRIPT, XCODE = 'AdSkip.dylib', 'TikTok-AdSkip.user.js', 'Xcode 26.6'
# Нейросети: где лежит оригинал и его отпечаток. Версия указана точно, иначе сверка сломалась бы от любой правки на той странице
NETS = {
    'find': ('PaddlePaddle/PP-OCRv5_mobile_det_onnx', 'e6f4fa85f00e168c862bc462aebca69eef9b3d3d', 'a431985659dc921974177a95adcfbb90fd9e51989a5e04d70d0b75f597b6e61d'),
    'read': ('PaddlePaddle/eslav_PP-OCRv5_mobile_rec_onnx', '9a32171fc5718746875e1a261818884517975013', 'b3018ef2b09a0250b6e0c8e871c927098363e5fd4df890cc68e8358eb0aaf1bd'),
}
# Файлы, которые глазами не прочитать. Ядра и сети собираем заново, tuned.npz сравниваем с оригиналом сетей, ролики, фото и PDF в мод не попадают
DATA = re.compile(r'ios/(?:app|ocr)/out/(?:kernels\.wasm|find\.bin|read\.bin)|ios/ocr/tuned\.npz|ios/app/test/clips/\w+\.(?:mp4|jpg)|ios/out/[^/]+\.pdf')
# Что понадобилось бы вору и как это называется в iOS и в браузере. Такие имена лежат в готовом файле открытым текстом
THIEF = {
    'буфер обмена': 'UIPasteboard',
    'контакты': 'CNContact',
    'место на карте': 'CLLocationManager',
    'камеру, микрофон и запись экрана': 'AVCapture AVAudio RPScreenRecorder',
    'чужие фото': 'fetchAssets PHImageManager',
    'поля ввода': 'UITextField UITextView secureTextEntry',
    'куки': 'HTTPCookieStorage httpCookieStore defaultDataStore document.cookie',
    'отправку данных': 'uploadTask HTTPBody HTTPMethod NSMutableURLRequest NSURLConnection sendBeacon XMLHttpRequest',
    'соединения в обход обычных запросов': 'webSocket WebSocket EventSource RTCPeerConnection NSStream CFStreamCreate nw_connection getaddrinfo \0_socket\0 \0_connect\0 \0_sendto\0',
    'новый код из сети': 'dlopen posix_spawn evaluateJavaScript',
}
done = []


def stop(text):
    sys.exit('НЕ СОВПАЛО: ' + text)


def good(what, how):
    done.append((what, how))
    print(f'совпало: {what}. {how}', flush=True)


def note(kind, title, text):
    """Пометка на странице запуска в GitHub. Журнал и таблицу с итогом он показывает только вошедшим, а пометки всем."""
    if 'GITHUB_ACTIONS' in os.environ: print(f'::{kind} title={title}::' + text.replace('%', '%25').replace('\r', '%0D').replace('\n', '%0A'), flush=True)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def same(what, ours, theirs):
    if ours == theirs: return
    first = next((i for i, (a, b) in enumerate(zip(ours, theirs)) if a != b), min(len(ours), len(theirs)))
    stop(f'{what}: из исходников {len(ours)} байт, SHA-256 {sha(ours)}, выложено {len(theirs)} байт, SHA-256 {sha(theirs)}, первое отличие в байте {first}')


def run(*words, cwd=None):
    """Запускает программу и отвечает тем, что она напечатала."""
    p = subprocess.run([str(w) for w in words], capture_output=True, cwd=cwd)
    if p.returncode: sys.exit(f'не сработало: {" ".join(map(str, words))}\n' + (p.stdout + p.stderr).decode('utf-8', 'replace')[-4000:])
    return p.stdout.decode('utf-8', 'replace').replace('\r\n', '\n')


def ask(link):
    """Открывает адрес, при сбое сети пробует ещё. Отвечает содержимым и адресом, на котором всё закончилось."""
    for n in range(6):
        print('открываю', link, flush=True)
        try:
            with urllib.request.urlopen(urllib.request.Request(link, headers={'User-Agent': 'check.py'}), timeout=60) as r:
                data, size = r.read(), r.headers['Content-Length']
                if size and int(size) != len(data): raise OSError(f'пришло {len(data)} байт из {size}')
                return data, r.url
        except (OSError, http.client.HTTPException) as e:
            if n == 5 or getattr(e, 'code', 0) == 404: sys.exit(f'не открылось: {link}\n{e}')
            print('не вышло, пробую ещё раз:', e, flush=True)
            time.sleep(5)


def sources():
    """Исходники того выпуска, который сейчас на странице Releases: в самом репозитории код мог уже уйти вперёд."""
    tag = ask(REPO + '/releases/latest')[1].rsplit('/', 1)[1]
    run('git', 'fetch', REPO, 'refs/tags/' + tag)
    run('git', 'worktree', 'prune')
    run('git', 'worktree', 'add', '--detach', SOURCE, 'FETCH_HEAD')
    return tag, run('git', 'rev-parse', 'HEAD', cwd=SOURCE).strip()


def visible():
    """В исходниках не должно быть ни знаков, которых не видно на экране, ни непонятных файлов: и то и другое мешает прочитать, что соберётся."""
    hidden = re.compile(r'[\x00-\x08\x0b-\x1f\x7f-\x9f\xad\u034f\u061c\u115f\u1160\u180b-\u180f\u200b-\u200f\u2028-\u202e\u2060-\u206f\u3164\ufe00-\ufe0f\ufeff\uffa0\ufff0-\ufffb\U000e0000-\U000e0fff]')
    names = run('git', 'ls-files', '-z', cwd=SOURCE).split('\0')[:-1]
    texts = [n for n in names if not DATA.fullmatch(n)]
    for name in texts:
        try: text = (SOURCE / name).read_bytes().decode('utf-8')
        except UnicodeDecodeError: stop(f'непонятный файл {name}')
        for n, line in enumerate(text.split('\n'), 1):
            if hidden.search(line): stop(f'знак, который прячет код, в {name}, строка {n}')
    good('Исходники', f'Невидимых знаков, которые прячут код от читателя, нет. Просмотрено файлов: {len(texts)}')


def nets():
    """Нейросети и счётное ядро. Оригиналы берём у PaddlePaddle, ужимаем той же программой и смотрим, насколько числа отошли от настоящих."""
    import numpy as np
    out, models = SOURCE / 'ios/ocr/out', SOURCE / 'mod/lib/models'
    run('node', 'ios/ocr/kernels.mjs', WORK / 'kernels.wasm', cwd=SOURCE)
    same('kernels.wasm', (WORK / 'kernels.wasm').read_bytes(), (out / 'kernels.wasm').read_bytes())
    sys.path.insert(0, str(SOURCE / 'ios/ocr'))
    import graph, pack
    far = []
    for name, (page, version, want) in NETS.items():
        data = ask(f'https://huggingface.co/{page}/resolve/{version}/inference.onnx')[0]
        if sha(data) != want: stop(f'оригинал нейросети {name}')
        (models / (name + '.onnx')).write_bytes(data)
        ops = graph.read(models / (name + '.onnx'))
        was = [{k: np.array(op[k], float) for k in ('W', 'W1', 'W2', 'b', 'b1', 'b2') if op.get(k) is not None} for op in ops]
        nums = pack.tuned(name, ops)
        # Сжатие на разных компьютерах даёт разные байты, поэтому сравниваем распакованным
        same(name + '.bin', gzip.decompress(pack.pack(ops, nums)), gzip.decompress((out / (name + '.bin')).read_bytes()))
        away = whole = 0.
        for n, op in enumerate(ops):
            for key, old in was[n].items():
                new = op[key]
                if (n, key) in nums:
                    q, s, t = (np.asarray(x, float) for x in nums[n, key])
                    old, new = dict(pack.matrices({**op, key: old}))[key], q * 2 ** (s[:, None] / 4) * 2 ** (t / 4)
                away, whole = away + ((new - old) ** 2).sum(), whole + (old ** 2).sum()
        far.append((away / whole) ** .5)
    if max(far) > .01: stop(f'нейросети далеко от оригинала: {far}')
    good('Нейросети', 'Это PP-OCRv5 от PaddlePaddle: ' + ' и '.join(f'https://huggingface.co/{page}' for page, *_ in NETS.values()) + '. Числа в них округлены, от оригинала они отличаются на '
         + ' и '.join(f'{x:.2%}'.replace('.', ',') for x in far) + '. Счётное ядро собрано из ios/ocr/kernels.mjs')


def plain(script):
    """Скрипт, где вместо каждого сжатого куска стоит отпечаток того, что в нём лежит."""
    def opened(m):
        z = zlib.decompressobj(-15)
        data = z.decompress(base64.b64decode(m[1]))
        if not z.eof or z.unused_data: stop('в скрипте лишнее после сжатых данных')
        return sha(data).encode()
    return re.sub(rb'`([A-Za-z0-9+/=\n]{1000,})`', opened, script)


def safari(theirs):
    """Скрипт для Safari."""
    to = WORK / 'safari'
    to.mkdir()
    run('node', 'ios/build.mjs', to, cwd=SOURCE)
    ours = next(to.glob('*.user.js')).read_bytes()
    if ours != theirs: same(SCRIPT, plain(ours), plain(theirs))
    good('Скрипт для Safari', f'{SCRIPT} собран из ios/src и равен выложенному' + (' байт в байт' if ours == theirs else ': код байт в байт, нейросети после распаковки'))


def page():
    """Невидимая страница, в которой мод ищет рекламу. Лежит в исходниках уже собранной, поэтому собираем заново."""
    out = SOURCE / 'ios/app/out'
    was = {p.name: p.read_bytes() for p in out.iterdir()}
    shutil.rmtree(out)
    run('node', 'ios/build.mjs', '-app', cwd=SOURCE)
    for p in out.iterdir(): same(p.name, p.read_bytes(), was.pop(p.name, b''))
    if was: stop('лишнее в ios/app/out: ' + ', '.join(was))
    good('Страница поиска внутри мода', 'Собрана из ios/app/page и ios/src и равна той, что лежит в исходниках, байт в байт')


def mod(theirs):
    """Сам мод. Подпись в файле пустая, без имени: настоящую поставит программа, которая кладёт мод в TikTok."""
    version = run('xcodebuild', '-version').splitlines()[0]
    if version != XCODE: sys.exit(f'нужен {XCODE}, а здесь {version}: другой соберёт другие байты')
    run('bash', 'ios/app/build.sh', 'phone', cwd=SOURCE)
    same(MOD, (SOURCE / 'ios/app/build/phone' / MOD).read_bytes(), theirs)
    good('Мод', f'{MOD} собран из ios/app/src и равен выложенному байт в байт')


def inside(data):
    """Что мод умеет, видно и по готовому файлу: имена всего, что он берёт у iOS, лежат в нём открытым текстом."""
    links = {m.decode() for m in re.findall(rb'https?://[\x21-\x7e]+', data)}
    # Строки с русскими буквами лежат в файле по два байта на знак, адрес мог бы спрятаться и там
    links |= {m.decode('utf-16-le') for m in re.findall(rb'(?:[\x21-\x7e]\0)*:\0/\0/\0(?:[\x21-\x7e]\0)*', data)}
    if links != {'https://www.tiktok.com/@%@/%@/%@'}: stop('адреса внутри мода: ' + ', '.join(sorted(links)))
    found = [name for names in THIEF.values() for name in names.split(' ') if name.encode() in data]
    if found: stop('мод берёт у iOS лишнее: ' + ', '.join(found))
    good('Что внутри мода', 'Адрес один, https://www.tiktok.com: из него складывается ссылка на ролик для отчёта. Имён, через которые в iOS берут '
         + ', '.join(THIEF) + ', в файле нет')


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    given = {Path(p).name: Path(p).read_bytes() for p in sys.argv[1:]}
    if set(given) - {MOD, SCRIPT}: sys.exit(f'не знаю, с чем сверять. Файлы должны называться {MOD} и {SCRIPT}')
    if WORK.exists(): shutil.rmtree(WORK)
    WORK.mkdir()
    tag, commit = sources()
    print(f'Выпуск {tag}, его исходники: {REPO}/tree/{commit}', flush=True)
    # В первом выпуске был только скрипт
    names = [n for n in (MOD, SCRIPT) if n == SCRIPT or (SOURCE / 'ios/app').is_dir()]
    files = {n: given.get(n) or ask(f'{REPO}/releases/download/{tag}/{n}')[0] for n in names}
    marks = '\n'.join(f'{n}, {len(data)} байт, SHA-256 {sha(data)}' for n, data in files.items())
    print(marks, flush=True)
    visible()
    nets()
    safari(files[SCRIPT])
    if MOD in files:
        page()
        inside(files[MOD])
        if sys.platform == 'darwin': mod(files[MOD])
        else: print(f'ВНИМАНИЕ: сам {MOD} не сверен, для этого нужен Mac', flush=True)
    print('\nВСЁ СОВПАЛО', flush=True)
    note('notice', 'Всё совпало', f'Файлы выпуска {tag} собраны из исходников, коммит {commit}.\n{marks}\n' + '\n'.join(f'{a}. {b}' for a, b in done))
    if 'GITHUB_STEP_SUMMARY' in os.environ:
        table = ''.join(f'| {a} | {b} |\n' for a, b in done)
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as f:
            f.write(f'## Файлы выпуска {tag} собраны из этих исходников\n\n```\n{marks}\n```\n\nИсходники: {REPO}/tree/{commit}\n\n| Что сверено | Итог |\n| --- | --- |\n{table}')


if __name__ == '__main__':
    try: main()
    except SystemExit as e:
        note('error', 'Сверка не прошла', str(e.code))
        raise
