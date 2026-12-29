#!/bin/bash
# Проверка кадров для Safari: bash ios/video/test.sh [-all]. Меньше минуты, код 1 при любой ошибке. С -all все 113 роликов, минуты три.
# Ролики и образцы собираются один раз из архивов рядом с проектом во временную папку: VIDEO_TMP, без неё adskip-video в папке TEMP.
cd "$(dirname "$0")/../.." || exit 1
. ios/env.sh
set -o pipefail
export PYTHONDONTWRITEBYTECODE=1
V=ios/video/test N=mod/neo/app/adskip D="${VIDEO_TMP:-$(cygpath -m "${TEMP:-/tmp}")/adskip-video}" since=$SECONDS seeks=8 RUNS=2
[ "$1" = -all ] && seeks=20 RUNS=5
[ -f ../../AdSkip-Videos.zip ] && [ -f ../../AdSkip-Holdout.zip ] || { echo "нет архивов AdSkip-Videos.zip и AdSkip-Holdout.zip: проверка идёт на чужих роликах, в репозиторий они не входят"; exit 1; }
mkdir -p "$D/java" "$D/log"
# Две проверки в одной папке портят друг другу образцы и журналы.
if [ -e "$D/busy" ] && kill -0 "$(cat "$D/busy")" 2>/dev/null; then echo "уже идёт другая проверка в $D"; exit 1; fi
echo $$ > "$D/busy"; trap 'rm -f "$D/busy"' EXIT
rm -f "$D/log"/*

# part имя команда…: весь вывод в журнал, на экран итоговая строка. Неудача оставляет отметку: проверки идут рядом друг с другом.
part() {
  local name=$1; shift
  if "$@" > "$D/log/$name.txt" 2>&1; then tail -1 "$D/log/$name.txt"
  else echo "НЕ ПРОШЛО: $name"; grep -v "^верно" "$D/log/$name.txt" | tail -25; touch "$D/log/bad"; fi
}
py() { timeout 280 "$PY" -X utf8 "$@"; }
js() { timeout 280 "$NODE" "$@"; }

# Настоящие Tiny.make и Frames.paint из мода против tiny.js и против расчёта, которым сделаны образцы.
java_same() {
  "$J/javac" -encoding UTF-8 -nowarn -cp "$AJ" -d "$D/java" $N/{Tiny,Frames}.java $V/TinyRun.java 2>&1 | quiet
  js $V/tiny.mjs make "$D/tiny.bin" && timeout 100 "$J/java" -cp "$D/java" app.adskip.TinyRun "$D/tiny.bin" "$D/tiny.out" &&
    js $V/tiny.mjs check "$D/tiny.bin" "$D/tiny.out" || return 1
  local some=("$D"/c/{v00,v01,h03}.mp4)
  py $V/prove.py make "$D/prove.bin" "${some[@]}" && timeout 100 "$J/java" -cp "$D/java;$AJ" app.adskip.TinyRun "$D/prove.bin" "$D/prove.out" paint &&
    py $V/prove.py check "$D/prove.bin" "$D/prove.out" "${some[@]}" || return 1
  rm -f "$D"/{tiny,prove}.{bin,out}
}

part сборка py $V/prepare.py ../.. "$D" $1
[ -e "$D/log/bad" ] && exit 1
names=$(cat "$D/list.txt") clips=$(printf "$D/c/%s.mp4 " $(cat "$D/list.txt"))
extra=$(cd "$D/extra/ref" && printf "$D/extra/c/%s.mp4 " $(ls | sed 's/\.json//'))
{ part java java_same; part разбор js $V/mp4.mjs "$D/ref" $clips; part разбор-особых js $V/mp4.mjs "$D/extra/ref" $extra; } &
{ part особые js $V/clips.cjs "$D/extra" -jobs=1 -seeks=$seeks; part необычное js $V/odd.cjs "$D/extra"; } &
{ part ролики js $V/clips.cjs "$D" -jobs=2 -seeks=$seeks $names; part webkit js $V/odd.cjs "$D/extra" -kind=webkit; } &
wait
part движки js $V/engine.cjs "$D/extra"
part скорость js $V/speed.cjs "$D/extra" fast.mp4 -software -runs=$RUNS
[ ! -e "$D/log/bad" ]; bad=$?
echo "$([ $bad = 0 ] && echo "всё верно" || echo "ЕСТЬ ОШИБКИ"), $((SECONDS - since)) с, журналы в $D/log"
exit $bad
