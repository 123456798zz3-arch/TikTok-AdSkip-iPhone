"""Кто куда ходил в сеть, пока шла проверка. net.py ЗАПИСЬ СЛУЧАЙ...

Читает запись tcpdump с именами программ. Мод качает только то, на что ссылается ролик, а ролики поддельного TikTok лежат на этом же компьютере.
Поэтому любой другой адрес у программы с модом или у его страницы здесь ошибка."""
import collections
import re
import sys

# Имена длиннее 16 знаков система обрезает, поэтому у страницы мода и её помощников оно общее
OURS = 'FakeTok', 'com.apple.WebKit'
HOME = '127.0.0.1', '::1'

seen, lines, strange = collections.Counter(), 0, []
for line in open(sys.argv[1], encoding='utf8', errors='replace'):
    lines += 1
    who = re.search(r'\(([^()]*\bproc [^()]*)\)', line)
    names = [n for n in OURS if who and re.search(rf'proc {re.escape(n)}\b', who[1])]
    if not names: continue
    ends = re.search(r' IP6? (\S+)\.(\d+) > (\S+)\.(\d+): ', line)
    if not ends:
        strange.append(line.strip())
        continue
    # У того, кто спрашивает, номер порта случайный и большой
    port, address = min((int(ends[2]), ends[1]), (int(ends[4]), ends[3]))
    seen[names[0], address, port] += 1

print('Кто куда ходил в сеть, пока шла проверка:')
for (name, address, port), n in sorted(seen.items()): print(f'  {name} -> {address}, порт {port}, пакетов {n}')
if not seen: print('  мод и его страница никуда')
print(f'Всего записано пакетов: {lines}')
for line in strange[:5]: print('  не разобрано:', line)
away = [k for k in seen if k[1] not in HOME]
if away: sys.exit('НЕТ  мод вышел за пределы этого компьютера')
if not lines: sys.exit('НЕТ  запись сети пуста')
if {'whole', 'renamed'} & set(sys.argv[2:]) and not any(k[2] == 8443 for k in seen): sys.exit('НЕТ  в записи не видно, как мод качал ролик: проверка сети не работает')
