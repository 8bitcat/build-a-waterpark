# Kontaktark: python tools/montage.py ut.jpg kolumner bredd a.png b.png … (sökvägar relativt tools/out/omritning)
import sys, os
from PIL import Image
U = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'omritning'); ut, k, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
b = [Image.open(os.path.join(U, f)).convert('RGB') for f in sys.argv[4:]]; b = [i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) for i in b]
r = [b[i:i + k] for i in range(0, len(b), k)]; H = [max(i.height for i in q) for q in r]; u = Image.new('RGB', (k * (w + 6), sum(H) + 6 * len(H)), 'white'); y = 0
for q, h in zip(r, H):
    for j, i in enumerate(q): u.paste(i, (j * (w + 6), y))
    y += h + 6
u.save(os.path.join(U, ut), quality=90)
