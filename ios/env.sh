# env.sh: чем собирается и проверяется версия для Safari. Скрипты зовут его сами из корня исходников.
. ./env.sh
# Нужен Node 22 или новее, а для проверок ещё пакет playwright в node_modules рядом с ним. Папку с node.exe можно задать в env.local.sh: NODE_HOME.
NODE_HOME="${NODE_HOME:-$(dirname "$(command -v node || echo /нет/node)")}"
[ -x "$NODE_HOME/node.exe" ] || { echo "Нет node.exe: нужен Node 22 или новее, папку с ним впиши в env.local.sh строкой NODE_HOME=…"; exit 1; }
export NODE="$NODE_HOME/node.exe" NODE_PATH="$(cygpath -w "$NODE_HOME/node_modules")"
export CHROME="${CHROME:-C:/Program Files/Google/Chrome/Application/chrome.exe}" WEBKIT="$(cygpath -m "$PWD/tools/webkit/2227/Playwright.exe")"
# onnxruntime-web 1.31.1, только для сверки с ним (-ort, speed.cjs)
export ORT_WEB="${ORT_WEB:-$(cygpath -m "$PWD/tools/ort")}"
