#!/bin/bash
# Проверки, которым не нужен ни телефон, ни симулятор. Нужен Mac с Xcode.
set -euo pipefail
cd "$(dirname "$0")/.."
out=build/unit; rm -rf "$out"; mkdir -p "$out"
xcrun clang -fobjc-arc -fmodules -g -fsanitize=address,undefined -Wall -Wextra -Wno-unused-parameter -Wno-parentheses \
  -framework Foundation -framework QuartzCore -lz test/unit/main.m src/{Item,Load,Log,Player,Reach,Stats,Track,Zip}.m -o "$out/unit"
"$out/unit" "$out/a.zip"
unzip -tq "$out/a.zip"
unzip -p "$out/a.zip" report.txt | cmp - "$out/a.zip.txt" && echo "zip читается"
