# Складывает снимки в один ряд: row.py итог.png высота снимок…
import sys
from PIL import Image
out, high, *files = sys.argv[1:]; A = [Image.open(f).convert('RGB') for f in files]; A = [i.resize((round(i.width * int(high) / i.height), int(high))) for i in A]
m = Image.new('RGB', (sum(i.width + 12 for i in A) - 12, int(high)), 'white'); x = 0
for i in A: m.paste(i, (x, 0)); x += i.width + 12
m.save(out)
