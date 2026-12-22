# Lägger provbilder sida vid sida: python bilder.py ut.png a.png b.png …
import sys, os
from PIL import Image
U = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
b = [Image.open(os.path.join(U, f)).convert('RGB') for f in sys.argv[2:]]
h = 1050; b = [i.resize((round(i.width * h / i.height), h), Image.LANCZOS) for i in b]
u = Image.new('RGB', (sum(i.width + 8 for i in b), h), 'white'); x = 0
for i in b: u.paste(i, (x, 0)); x += i.width + 8
u.save(os.path.join(U, sys.argv[1]))
