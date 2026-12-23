# Före/efter-sidan i tornet: python tools/tornsida.py  (bilder ur tools/out/omritning och tools/out/ikon-fore)
import os, io, glob, subprocess
from PIL import Image, ImageDraw
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); U=H+'/tools/out/omritning/'; D='D:/GamesProjects/kontrolltorn/app/rapporter/build-a-waterpark-omritning/'; os.makedirs(D+'b',exist_ok=True)
def spara(i,n,w=780): i=i.convert('RGB'); i=i if i.width<=w else i.resize((w,round(i.height*w/i.width)),Image.LANCZOS); i.save(D+'b/'+n+'.jpg',quality=84,optimize=True)
def git(p): return Image.open(io.BytesIO(subprocess.run(['git','-C',H,'show','346873a:'+p],capture_output=True,check=True).stdout))
def ark(f,namn):
    N=[os.path.basename(p)[:-4] for p in sorted(glob.glob(H+'/spel/assets/ikon/*.png')) if namn(os.path.basename(p))]; k=6; c=190; m=Image.new('RGB',(k*c,-(-len(N)//k)*c),'#cfe9ef')
    for j,n in enumerate(N):
        try: i=f('spel/assets/ikon/'+n+'.png').convert('RGBA')
        except Exception: continue
        i.thumbnail((176,176)); m.paste(i,(j%k*c+(c-i.width)//2,j//k*c+(c-i.height)//2),i)
    return m
nu=lambda p: Image.open(H+'/'+p)
for g,fn in {'ikoner-ankor':lambda n:n.startswith('anka'),'ikoner-saker':lambda n:n[:2] in('s-','k-','g-'),'ikoner-menyer':lambda n:n[:2] not in('s-','k-','g-') and not n.startswith('anka')}.items(): spara(ark(git,fn),g+'-fore',1140); spara(ark(nu,fn),g+'-efter',1140)
for t,f in (('fore',git),('efter',nu)): spara(f('spel/assets/ui/appicon.png'),'appikon-'+t,700); spara(f('spel/assets/ui/splash.png'),'startbild-'+t,900)
T=[('park','Parken',[('park-oversikt','Översikt'),('park-mitt','Mitt i parken'),('park-kiosker','Kiosker'),('park-cafe','Kafét'),('park-barnpool','Barnpoolen'),('park-gaster','Gästerna'),('park-entre','Entrén'),('park-strand','Stranden'),('park-kana','Kanorna'),('park-kvall','Kväll'),('park-regn','Regn')]),
('sno','Snöön',[('sno-oversikt','Översikt'),('sno-kant','Gran, pingviner och strand')]),('aktur','Åkturen',[('aktur-1','Från badringen'),('aktur-2','I kurvan'),('aktur-repris','Reprisen')]),
('modeller','Alla modeller',[(f'modeller-{i}',f'Modellark {i}') for i in range(1,7)]),('ikoner','Ikoner',[('ikoner-ankor','Ankorna'),('ikoner-saker','Saker, golv och kanor'),('ikoner-menyer','Menyer, figurer och butik'),('appikon','Appikonen'),('startbild','Startbilden')]),
('ui','Gränssnittet',[('hud','Spelet'),('start','Välkommen tillbaka'),('bygg-kana','Bygg: kanor'),('bygg-golv','Bygg: vägar'),('bygg-bad','Bygg: bad'),('bygg-service','Bygg: service'),('bygg-dekor','Bygg: dekor'),('butik','Butiken'),('mal','Uppdrag'),('personal','Personal'),('ankor','Ankalbumet'),('dagens','Dagens kana'),('gava','Dagens gåva'),('kana','En kana'),('sak','En pool'),('akval','Välj kana att åka'),('ritning','Rita kanan'),('golv','Lägg golv'),('vanner','Kompisar'),('paus','Menyn'),('sprak','Språk')])]
ut='';nav='';antal=0
for id,r,L in T:
    s=''
    for n,t in L:
        for q in('fore','efter'):
            if os.path.exists(U+f'{n}-{q}.png'): spara(Image.open(U+f'{n}-{q}.png'),f'{n}-{q}',1100 if 'modeller' in n else 780)
        if not all(os.path.exists(D+f'b/{n}-{q}.jpg') for q in('fore','efter')): print('saknas',n); continue
        antal+=1; s+=f'<h3>{t}</h3><div class="par"><figure><img loading="lazy" src="b/{n}-fore.jpg" alt="Före: {t}"><figcaption>Före</figcaption></figure><figure><img loading="lazy" src="b/{n}-efter.jpg" alt="Efter: {t}"><figcaption class="e">Efter</figcaption></figure></div>'
    nav+=f'<a href="#{id}">{r}</a>'; ut+=f'<section id="{id}"><h2>{r} <span>{len(L)} vyer</span></h2>{s}</section>'
STATUS=open(H+'/tools/tornsida-status.txt',encoding='utf8').read().strip()
open(D+'index.html','w',encoding='utf8').write(f'''<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Build a Water Park – omritningen, före och efter</title><style>
@font-face{{font-family:Baloo;src:url(b/Baloo2.ttf);font-weight:400 800}}body{{margin:0;background:#e4f6fc;color:#0a4a66;font:600 16px/1.4 Baloo,system-ui,sans-serif}}header{{background:#1fb8d6;color:#fff;padding:18px 20px}}h1{{margin:0 0 4px;font-size:25px;line-height:1.1}}header p{{margin:0;max-width:70ch}}
nav{{position:sticky;top:0;background:#fffaf0;padding:8px 12px;overflow-x:auto;white-space:nowrap;z-index:2;box-shadow:0 2px 0 #dcc08a}}nav a{{display:inline-block;color:#0a4a66;text-decoration:none;padding:9px 14px;margin-right:6px;border-radius:20px;background:#f6e4bf}}main{{max-width:1300px;margin:0 auto;padding:12px}}h2{{font-size:23px;margin:22px 0 4px;scroll-margin-top:64px}}h2 span{{font-size:14px;color:#4f7a8c}}section{{scroll-margin-top:60px}}h3{{margin:14px 0 6px;font-size:17px}}
.par{{display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#fffaf0;padding:8px;border-radius:18px}}figure{{margin:0}}img{{width:100%;height:auto;border-radius:12px;display:block}}figcaption{{font-size:14px;color:#4f7a8c;padding-top:3px}}figcaption.e{{color:#1c7a40}}</style></head><body><header><h1>Build a Water Park är omritat</h1><p>{antal} vyer, före till vänster och efter till höger. Allt är ritat i kod i spelets egen stil. {STATUS}</p></header><nav>{nav}</nav><main>{ut}</main></body></html>''')
import shutil; shutil.copy(H+'/spel/fonts/Baloo2.ttf',D+'b/Baloo2.ttf'); print(antal,'vyer'); print(sum(os.path.getsize(p) for p in glob.glob(D+'b/*'))//1024,'kB')
