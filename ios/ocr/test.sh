#!/bin/bash
# Проверяет out/: каждое ядро отдельно, ответы против onnxruntime, строки на кадрах роликов, Chrome и движок Safari.
# Меньше минуты. Ответ не ноль: что-то сломано. Скорость против onnxruntime-web меряет отдельно test/speed.cjs.
cd "$(dirname "$0")/../.." && . ios/env.sh || exit 1
trap 'rm -rf ios/ocr/out/check' EXIT        # внутри кадры роликов, хранить их незачем
fail=0
all() { for job in "$@"; do wait "$job" || fail=1; done; [ $fail = 0 ] || { echo "НЕ ПРОШЛО"; exit 1; }; }

"$NODE" ios/ocr/test/kernels.mjs & a=$!
"$PY" -X utf8 ios/ocr/test/make.py ios/ocr/out/check 40 & b=$!
"$PY" -X utf8 ios/ocr/pack.py ios/ocr/out/check/float --float > /dev/null & c=$!
all $a $b $c
"$NODE" ios/ocr/test/engine.mjs ios/ocr/out/check ios/ocr/out/check/float exact & a=$!
"$NODE" ios/ocr/test/engine.mjs ios/ocr/out/check ios/ocr/out packed & b=$!
all $a $b
"$NODE" ios/ocr/test/browsers.cjs & a=$!
all $a
echo "всё прошло"
