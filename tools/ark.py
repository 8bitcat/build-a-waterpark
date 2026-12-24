# Butiksbilderna för ett eller flera språk på ett ark: python tools/ark.py ut.jpg en [sv …]
import sys, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
L = sys.argv[2:]
w, h = (330, 717) if len(L) < 3 else (230, 500)
m = Image.new('RGB', (6 * w, h * len(L)))
for r, l in enumerate(L):
    for i in range(6):
        m.paste(Image.open(f'{R}/app/store/skarmbilder/{l}/iphone69-{i + 1}.png').convert('RGB').resize((w, h), Image.LANCZOS), (i * w, r * h))
m.save(f'{R}/tools/out/{sys.argv[1]}', quality=88)
