# env.sh: где лежат инструменты и исходные данные. Скрипты зовут его сами из корня исходников.
# Пути для Java только относительные: русские буквы в командной строке она на Windows теряет.
# Свои пути пиши в env.local.sh рядом: он читается первым, и git его не берёт.
[ ! -f env.local.sh ] || . ./env.local.sh
export JAVA_HOME="${JAVA_HOME:-/c/Program Files/Java/jdk-26.0.1}" ANDROID_HOME="$PWD/tools/sdk" PY="${PY:-python}" PYTHONIOENCODING=utf-8
# Части настоящего TikTok, он же целиком одним файлом, папка с ключом подписи и начало отпечатка этого ключа. Отпечаток можно не писать
export ORIG="${ORIG:-../оригинал-48.3.3}" WHOLE="${WHOLE:-../оригинал-48.3.3-целиком/TikTok-48.3.3.apk}" KEYS="${KEYS:-../AdSkip-Android-ключ}" CERT="${CERT:-}"
export BT="tools/sdk/build-tools/36.0.0" ADB="$PWD/tools/sdk/platform-tools/adb.exe"
export AJ="tools/sdk/platforms/android-36/android.jar" OJ="mod/lib/onnxruntime-android-1.27.0.jar" J="$JAVA_HOME/bin"
quiet() { grep -v "JDK_JAVA\|^Note\|^WARNING" || true; }
