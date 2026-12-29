# Сверяет прогоны Java и JavaScript: same.py java.txt js.txt. Времени работы не сравнивает, всё остальное должно совпасть до знака.
import sys
def read(p):
    all = {}
    for s in open(p, encoding='utf-8'):
        s = s.rstrip('\n').split('\t')
        if s[0] == 'S': s[5] = ''
        if s[0] in 'RSLP' and len(s) > 1: all.setdefault((s[0], s[1]), []).append(s)
    return all
a, b = read(sys.argv[1]), read(sys.argv[2])
bad = 0
for k in sorted(set(a) | set(b)):
    x, y = a.get(k, []), b.get(k, [])
    if x == y: continue
    bad += 1
    if bad > 12: continue
    print(*k, len(x), len(y))
    for p, q in zip(x, y):
        if p != q:
            for i, (u, v) in enumerate(zip(p, q)):
                if u != v: print('  поле', i, '\n    java', u[:300], '\n    js  ', v[:300])
            break
n = len({k[1] for k in a})
print(f'{n - len({k[1] for k in a if a[k] != b.get(k)})} из {n}')
sys.exit(bad > 0 or n == 0)
