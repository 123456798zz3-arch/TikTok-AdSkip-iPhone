#!/bin/bash
# Собирает мод для приложения TikTok: build.sh phone или build.sh simulator. Нужен Mac с Xcode. Итог: build/ЧТО/AdSkip.dylib
set -euo pipefail
cd "$(dirname "$0")"
what="${1:-phone}"; out="build/$what"
case "$what" in
  phone) sdk=iphoneos; target=arm64-apple-ios16.4;;
  simulator) sdk=iphonesimulator; target="$(uname -m)-apple-ios16.4-simulator";;
  *) echo "Что собирать: phone или simulator"; exit 1;;
esac
version="$(python3 -c 'import json; v = json.load(open("version.json", encoding="utf8")); print(v["version"], "от", v["date"])')"

# Страница поиска и сети чтения текста лежат внутри самого файла: рядом с ним на телефоне ничего класть не надо.
inside=()
for f in page/page.html out/page.js out/kernels.wasm out/find.bin out/read.bin out/chars.json; do
  [ -s "$f" ] || { echo "Нет файла $f, сначала node ios/build.mjs -app"; exit 1; }
  inside+=(-sectcreate __ADSKIP "$(basename "$f")" "$f")
done

mkdir -p "$out"
xcrun --sdk "$sdk" clang -target "$target" -isysroot "$(xcrun --sdk "$sdk" --show-sdk-path)" -dynamiclib -fobjc-arc -fmodules -O2 \
  -Wall -Wextra -Wno-unused-parameter -Wno-parentheses -Wno-deprecated-declarations \
  -DADSKIP_VERSION="\"$version\"" -install_name @rpath/AdSkip.dylib -Wl,-dead_strip \
  -framework UIKit -framework WebKit -framework Photos -framework Network -framework CoreTelephony -framework Security -framework QuartzCore -lz \
  "${inside[@]}" src/*.m -o "$out/AdSkip.dylib"
codesign --force --sign - "$out/AdSkip.dylib"
# Мод должен обходиться тем, что есть в самой iOS: ничего другого рядом с TikTok не будет.
if otool -L "$out/AdSkip.dylib" | tail -n +2 | grep -vE '^[[:space:]]+(@rpath/AdSkip\.dylib|/System/Library/Frameworks/|/usr/lib/)'; then echo "Лишняя зависимость"; exit 1; fi
echo "$out/AdSkip.dylib: $(stat -f %z "$out/AdSkip.dylib") байт, $version"
