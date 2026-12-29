#!/bin/bash
# Тексты отчётов: андроидный код и переведённый должны написать одно и то же до знака. bash ios/port/test/details.sh
. ios/env.sh; N=mod/neo/app/adskip; T=ios/out/details; [ ! -e $T ] || rm -r $T; mkdir -p $T/{cls,java,js}
"$J/javac" -nowarn -encoding UTF-8 --release 11 -cp "$OJ" -d $T/cls $N/{Words,Bounds,Scan,Montage,Traits,Verdict,Weights,Speech,Player,Clip,Report}.java mod/neo/test/{Off,Run}.java $(find mod/test/report/fakes -name '*.java') ios/port/test/Details.java 2>&1 | quiet
"$J/java" -Dstdout.encoding=UTF-8 -Xmx3g -cp $T/cls app.adskip.Details $T/java mod/neo/like/*.case & "$NODE" ios/port/test/details.mjs $T/js mod/neo/like/*.case & wait
n=0; for f in $T/java/*.txt; do sed -i 's/мода TikTok AdSkip для iPhone [0-9.]* /мода TikTok AdSkip /' $T/js/${f##*/}; cmp $f $T/js/${f##*/} && n=$((n+1)); done; all=$(ls mod/neo/like/*.case | wc -l); wc -c $T/java/*.txt | tail -1; echo "$n из $all"; [ $n = $all ]
