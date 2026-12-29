#!/bin/bash
# feed.sh [потоков]: все ролики ленты поиском из мода и тем же поиском в JavaScript, потом сверка до знака. Запуск из корня исходников после mod/test.sh, минуты три.
. ios/env.sh; . ./env.sh; O=ios/out; n=${1:-5}
"$J/java" -Dstdout.encoding=UTF-8 -Dplaces=1 -XX:ActiveProcessorCount=$n -Xmx5g -cp mod/cls/t-Run app.adskip.Run mod/neo/feed/*.case 2>&1 | quiet > $O/feed-java.txt &
"$NODE" ios/port/test/run.mjs -places=1 -jobs=$n mod/neo/feed/*.case > $O/feed-js.txt 2> $O/feed-err.txt &
wait; wc -l $O/feed-java.txt $O/feed-js.txt $O/feed-err.txt | cat; "$PY" ios/port/test/same.py $O/feed-java.txt $O/feed-js.txt
