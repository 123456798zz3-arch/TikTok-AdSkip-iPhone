#!/bin/bash
# Поиск рекламы из кода мода в JavaScript: bash ios/port/build.sh [-Dcheck=1]. Итог в ios/out/engine.js, рядом jre.js.
# С -Dcheck=1 каждый выход за край массива останавливает работу: медленно, зато видно сразу.
set -e; . ./env.sh; mkdir -p ios/out
E=""; for p in api code tree util; do E="$E --add-exports jdk.compiler/com.sun.tools.javac.$p=ALL-UNNAMED"; done
"$J/java" -Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 -Dstderr.encoding=UTF-8 $E "$@" ios/port/Port.java ios/out/engine.js "$AJ;$OJ" mod/neo/app/adskip/{Words,Speech,Montage,Traits,Weights,Verdict,Bounds,Scan,TextReader,Player,Clip,Report,Film,Frames,Tiny,Reader,Log}.java 2>&1 | quiet
cp ios/port/jre.js ios/out/jre.js
