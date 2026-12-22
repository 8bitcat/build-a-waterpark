# Lägger ett språks butiksbilder på rad: python tools/storekoll.py en → tools/out/st-en.png
import sys,os
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__))
for l in sys.argv[1:]:
    b=[Image.open(f'{H}/../app/store/skarmbilder/{l}/iphone69-{i}.png').convert('RGB').resize((400,869)) for i in range(1,7)]
    u=Image.new('RGB',(408*6,869),'white')
    for i,x in enumerate(b): u.paste(x,(408*i,0))
    u.save(f'{H}/out/st-{l}.png')
