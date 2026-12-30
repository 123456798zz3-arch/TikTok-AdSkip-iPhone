#!/bin/bash
# Мод в симуляторе iPhone с поддельным TikTok: run.sh [случай...]. Случаи: whole, renamed, gone, rest. Нужен Mac с Xcode.
# Снимки экрана, отчёты мода и итоги остаются в build/run, всё вместе на одной странице: build/run/check.html.
set -euo pipefail
cd "$(dirname "$0")/.."
cases=("${@:-}"); [ -n "${cases[0]}" ] || cases=(whole renamed gone rest)
out="$PWD/build/run"; rm -rf "$out"; mkdir -p "$out"
mod="$PWD/build/simulator/AdSkip.dylib"; [ -f "$mod" ] || { echo "Сначала bash build.sh simulator"; exit 1; }
sdk="$(xcrun --sdk iphonesimulator --show-sdk-path)"

# limit СЕКУНД КОМАНДА: некоторые команды симулятора иногда не возвращаются. Запас большой: на Mac с Intel всё идёт в разы дольше.
limit() { perl -e 'alarm shift; exec @ARGV or die' "$@"; }
say() { echo "[$((SECONDS / 60)):$(printf %02d $((SECONDS % 60)))] $*"; }

# Права приложения симулятор читает прямо из программы. Xcode вшивает их в двух видах, делаем так же.
rights=(-sectcreate __TEXT __entitlements test/fake/rights.plist)
if /usr/bin/derq query -f xml -i test/fake/rights.plist -o "$out/rights.der" --raw; then rights+=(-sectcreate __TEXT __ents_der "$out/rights.der"); else echo "права вшиты только в первом виде"; fi

build() { # build ИМЯ ФЛАГИ
  local app="$out/$1/FakeTok.app"; shift
  mkdir -p "$app"
  cp test/fake/Info.plist "$app/"
  xcrun clang -target "$(uname -m)-apple-ios16.4-simulator" -isysroot "$sdk" -fobjc-arc -fmodules -g -Wall "$@" -framework UIKit -framework Security "${rights[@]}" test/fake/*.m -o "$app/FakeTok"
  codesign --force --sign - "$app"
}
build plain
build renamed -DRENAMED
build gone -DRENAMED -DGONE

# Свой центр сертификатов на одни сутки: мод качает только по https.
( cd "$out"
  printf '[req]\ndistinguished_name=name\nx509_extensions=ca\nprompt=no\n[name]\nCN=AdSkip test\n[ca]\nbasicConstraints=critical,CA:TRUE\nkeyUsage=critical,keyCertSign\nsubjectKeyIdentifier=hash\n' > ca.txt
  printf '[req]\ndistinguished_name=name\nprompt=no\n[name]\nCN=localhost\n[site]\nsubjectAltName=DNS:localhost\nextendedKeyUsage=serverAuth\n' > site.txt
  for k in ca site; do openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out $k.key; done
  openssl req -x509 -new -key ca.key -days 1 -config ca.txt -out ca.pem
  openssl req -new -key site.key -config site.txt -out site.csr
  openssl x509 -req -in site.csr -CA ca.pem -CAkey ca.key -CAcreateserial -days 1 -extfile site.txt -extensions site -out site.pem ) > "$out/openssl.txt" 2>&1 || { cat "$out/openssl.txt"; exit 1; }
python3 test/server.py "$PWD/test/clips" "$out/site.pem" "$out/site.key" > "$out/server.txt" 2>&1 & server=$!

phone="$(xcrun simctl list devices available -j | python3 -c '
import json, re, sys
all = [(tuple(map(int, re.findall(r"\d+", r.split("iOS-")[-1]))), d["name"], d["udid"]) for r, ds in json.load(sys.stdin)["devices"].items() if "iOS" in r for d in ds if d["name"].startswith("iPhone")]
print(max(all)[2])')"
net=
finish() { kill "$server" 2>/dev/null || true; [ -z "$net" ] || sudo kill "$net" || true; limit 60 xcrun simctl shutdown "$phone" 2>/dev/null || true; }
trap finish EXIT

# Программа упала или зависла: почему, видно только здесь и сейчас.
trouble() { # trouble СЛУЧАЙ
  echo "--- $1: что программа успела сказать ---"; cat "$out/$1/ход.txt" || true; echo
  local pid; pid="$(pgrep -x FakeTok | head -1 || true)"
  [ -z "$pid" ] || { echo "--- $1: чем занята ---"; limit 60 sample "$pid" 2 -file "$out/$1-стек.txt" > /dev/null 2>&1 || true; head -80 "$out/$1-стек.txt" || true; }
  local crash="$HOME/Library/Logs/DiagnosticReports"
  for ((n = 0; n < 30; n++)); do compgen -G "$crash/FakeTok*.ips" > /dev/null && break; sleep 1; done
  for f in "$crash"/FakeTok*.ips; do [ -f "$f" ] || continue
    echo "--- $(basename "$f") ---"
    python3 -c '
import json, sys
r = json.loads(open(sys.argv[1], encoding="utf8").read().split("\n", 1)[1])
for k in "exception", "termination", "asi": print(k, r.get(k))
for name, frames in ("исключение", r.get("lastExceptionBacktrace")), ("поток", r["threads"][r.get("faultingThread", 0)]["frames"]):
    for s in (frames or [])[:40]: print(name, r["usedImages"][s["imageIndex"]].get("name"), s.get("symbol"), "+", s.get("symbolLocation"), s.get("sourceFile", ""), s.get("sourceLine", ""))' "$f" || head -c 3000 "$f"
    mv "$f" "$out/$1.ips"
  done
  echo "--- $1: журнал системы ---"
  limit 120 xcrun simctl spawn "$phone" log show --last 20m --style compact --predicate 'process == "FakeTok"' > "$out/$1-система.txt" 2>&1 || true
  grep 'AdSkip: ' "$out/$1-система.txt" | cut -c 1-300 | tail -80 || true
  echo "..."; grep -v 'AdSkip: ' "$out/$1-система.txt" | cut -c 1-300 | tail -40 || true
}

say "$(xcrun simctl list devices | grep "$phone")"
limit 900 xcrun simctl bootstatus "$phone" -b > "$out/boot.txt" 2>&1 || { tail -5 "$out/boot.txt"; say "симулятор не сказал, что готов, пробуем так"; }
say "симулятор загрузился"
# Сразу после загрузки он ещё долго занят своим, и всё остальное ждёт. Готов, когда нагрузка упала.
cores="$(sysctl -n hw.ncpu)"
for ((i = 0; i < 30; i++)); do perl -e 'exit !($ARGV[0] < $ARGV[1])' "$(sysctl -n vm.loadavg | tr , . | cut -d' ' -f2)" "$((cores * 2))" && break; sleep 10; done
say "нагрузка $(sysctl -n vm.loadavg), ядер $cores"
limit 300 xcrun simctl keychain "$phone" add-root-cert "$out/ca.pem"
curl -sS --cacert "$out/ca.pem" -o /dev/null -w 'пробные ролики раздаются: ответ %{http_code}, %{size_download} байт\n' https://localhost:8443/middle.mp4

# Кто куда ходит в сеть, пока идут проверки. Записать это можно только с правами администратора, на серверах GitHub они есть.
if sudo -n true 2>/dev/null; then sudo tcpdump -i pktap,all -k NP -nn -q -l > "$out/net.log" 2> "$out/net.err" & net=$!; sleep 2; fi

bad=0
for name in "${cases[@]}"; do
  case "$name" in whole|rest) app=plain;; *) app="$name";; esac
  limit 300 xcrun simctl uninstall "$phone" app.adskip.fake || true
  limit 300 xcrun simctl install "$phone" "$out/$app/FakeTok.app"
  limit 300 xcrun simctl privacy "$phone" grant photos-add app.adskip.fake
  words=(); [ "$name" = whole ] && words=(-AdSkipRegion kz); [ "$name" = rest ] && words=(-AdSkipFalls 2)
  SIMCTL_CHILD_DYLD_INSERT_LIBRARIES="$mod" SIMCTL_CHILD_FAKETOK="$name" limit 300 xcrun simctl launch "$phone" app.adskip.fake ${words[@]+"${words[@]}"}
  data="$(limit 300 xcrun simctl get_app_container "$phone" app.adskip.fake data)/Documents"
  say "$name: запущен"
  for ((i = 0; i < 1500; i++)); do [ -f "$data/итог.txt" ] && break; pgrep -qx FakeTok || { sleep 2; break; }; sleep 1; done
  say "$name: ждали $i с"
  limit 120 xcrun simctl io "$phone" screenshot "$out/$name-экран.png" > /dev/null 2>&1 || echo "снимок симулятора не вышел"
  mkdir -p "$out/$name"; cp -R "$data/." "$out/$name/" 2>/dev/null || true
  if [ -f "$data/итог.txt" ]; then cat "$data/итог.txt"; tail -1 "$data/итог.txt" | grep -qx 'ИТОГ 0' || bad=1
  else echo "$name: не дождались итога"; bad=1; trouble "$name"; fi
  for zip in "$out/$name"/*.zip; do [ -f "$zip" ] || continue
    unzip -tq "$zip"
    unzip -p "$zip" report.txt > "$zip.txt"
    parts=('Жалоба: ' '--- Журнал ---' '--- Места в TikTok ---' 'Страна: ')
    # Разбор пишет страница поиска, а без неё мод обходится своими словами. В жалобе на ролик должно быть и то и другое, и сам ролик.
    if [ "$(basename "$zip")" = жалоба.zip ]; then
      parts+=('--- Разбор ---')
      unzip -p "$zip" video.mp4 | cmp - test/clips/middle.mp4 || { echo "НЕТ  в отчёте нет ролика"; bad=1; }
    fi
    for part in "${parts[@]}"; do grep -qF -- "$part" "$zip.txt" || { echo "НЕТ  в отчёте нет «$part»"; bad=1; }; done
  done
  limit 120 xcrun simctl terminate "$phone" app.adskip.fake || true
  sleep 1
  ( cd "$data/.." && find . -type f ! -path './Documents/*' | sort; plutil -p Library/Preferences/app.adskip.fake.plist ) > "$out/$name/осталось на телефоне.txt" 2>&1 || true
done
echo "--- Что просили у сервера ---"; grep -o '"GET [^"]*" [0-9]*' "$out/server.txt" | sort | uniq -c || true
if [ -n "$net" ]; then
  sudo kill "$net"; wait "$net" || true; net=
  python3 test/net.py "$out/net.log" "${cases[@]}" > "$out/net.txt" 2>&1 || { bad=1; cat "$out/net.err"; grep -m 5 proc "$out/net.log" || true; }
  cat "$out/net.txt"
  # Такие пометки GitHub показывает всем, а журнал только вошедшим.
  [ -z "${GITHUB_ACTIONS:-}" ] || echo "::notice title=Сеть в симуляторе, ${cases[*]}::$(perl -pe 's/%/%25/g; s/\r?\n/%0A/' "$out/net.txt")"
else echo "сеть не записана: для этого нужны права администратора"; fi
python3 test/pages.py "$out" "${cases[@]}"
exit $bad
