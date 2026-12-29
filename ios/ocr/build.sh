#!/bin/bash
# Собирает out/: ядра WebAssembly и файлы двух сетей. Веса берутся из tuned.npz, сами сети из mod/lib/models.
set -e
cd "$(dirname "$0")/../.."
. ios/env.sh
mkdir -p ios/ocr/out
"$NODE" ios/ocr/kernels.mjs ios/ocr/out/kernels.wasm
"$PY" -X utf8 ios/ocr/pack.py
