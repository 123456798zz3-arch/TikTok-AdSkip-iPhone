#!/bin/bash
# Проверка готового файла для iPhone: bash ios/test.sh [файл.user.js] [-all]. Минута с небольшим, код 1 при любой ошибке.
# С -all поиск проверяется на всех 17 роликах, это ещё минуты две. Ролики один раз достаются из AdSkip-Videos.zip рядом с проектом
# во временную папку: IOS_TMP, без неё adskip-ios в папке TEMP. Разбор видео, чтение и перевод поиска проверяются отдельно: ios/video/test.sh, ios/ocr/test.sh, ios/port/test.
cd "$(dirname "$0")/.." || exit 1
. ios/env.sh
set -o pipefail
D="${IOS_TMP:-$(cygpath -m "${TEMP:-/tmp}")/adskip-ios}" T=ios/test F="ios/out/TikTok skip рекламы (для ебланов).user.js" only=-only=dc4qdt,dclcjk,dce2ch,dbrks1,d8rqag,dbvsbe since=$SECONDS
for a in "$@"; do if [ "$a" = -all ]; then only=; else F=$a; fi; done
[ -f "$F" ] || { echo "нет файла $F, сначала node ios/build.mjs"; exit 1; }
[ -f ../../AdSkip-Videos.zip ] || { echo "нет ../../AdSkip-Videos.zip: проверка идёт на чужих роликах, в репозиторий они не входят"; exit 1; }
mkdir -p "$D"/{clips,frames,log,a,b,v,k,p,w}
rm -f "$D/log"/*
"$PY" -X utf8 -c "
import sys, zipfile; from pathlib import Path
to = Path(sys.argv[2])
with zipfile.ZipFile(sys.argv[1]) as z:
    for i in z.infolist():
        name = to / Path(i.filename).name
        if i.filename.endswith('.mp4') and not (name.exists() and name.stat().st_size == i.file_size): name.write_bytes(z.read(i))" ../../AdSkip-Videos.zip "$D/clips" || exit 1
[ -s "$D/frames/464x848.yuv" ] || "$PY" -X utf8 $T/frames.py "$D"/clips/*dc4qdt*.mp4 "$D/frames" || exit 1

# part имя команда…: весь вывод в журнал, на экран итог. Неудача оставляет отметку: проверки идут рядом друг с другом.
part() {
  local name=$1; shift
  if timeout -k 2 290 "$NODE" "$@" > "$D/log/$name.txt" 2>&1; then grep -E " из [0-9]+$|^да  webkit" "$D/log/$name.txt" | tail -1
  else echo "НЕ ПРОШЛО: $name"; grep -v "^да" "$D/log/$name.txt" | tail -25; touch "$D/log/bad"; fi
}
"$NODE" $T/tidy.mjs | tee "$D/log/tidy.txt"; [ -s "$D/log/tidy.txt" ] && touch "$D/log/bad"
{ part лента-а $T/feed.cjs "$F" "$D/clips" "$D/a" chrome a; part звук $T/voice.cjs "$F" "$D/clips" "$D/v"; } &
{ part лента-б $T/feed.cjs "$F" "$D/clips" "$D/b" chrome b; part пути $T/paths.cjs "$F" "$D/p"; } &
part фон $T/back.cjs "$F" "$D/clips" "$D/k" &
for how in "" phone alone; do part "webkit${how:+-$how}" $T/hello.cjs "$F" "$D/clips" "$D/w" "$D/frames" webkit - $how; done &
part поиск $T/whole.cjs $only -limit=60 -want=$T/want.txt "$D/clips" &
wait
[ ! -e "$D/log/bad" ]; bad=$?
echo "$([ $bad = 0 ] && echo "всё верно" || echo "ЕСТЬ ОШИБКИ"), $((SECONDS - since)) с, журналы в $D/log"
exit $bad
