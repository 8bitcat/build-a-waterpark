# App Store-förhandsvisningen (886x1920, 30 b/s) ur film-butik-<scen>/ (film.cjs med SPRAK=en DPR=2.2725 MARKE=-butik). python tools/forhands.py
import json,subprocess,os,shutil,sys
R=os.environ.get('FILMRUTOR') or os.path.join(os.path.dirname(__file__),'out/')   # bildrutorna: C:/GamesProjects/build-a-waterpark-rapport2/tools/out/
R=R.rstrip('/')+'/'
m={x:dict(json.load(open(f'{R}film-butik-{x}/logg.json'))['mark']) for x in('ny','ak','park')};n,a,p=m['ny'],m['ak'],m['park']
# plasket först, parken sedan, ritandet sist (24 dec: 1.0:s ordning rita → åk → park var samma som Build a Rollercoaster Park)
D=[('ak',a['resultat']-150,a['resultat']-8),('park',p['panorera'],p['pool']+70),('park',p['markkopt'],p['slut']),('ak',a['ak']+130,a['ak']+245),('ny',n['ritar'],n['ritad']+12),('ny',n['byggd'],n['byggd']+55)]
T=R+'forhands/';shutil.rmtree(T,ignore_errors=True);os.makedirs(T);k=0
for s,x,y in D:
    for i in range(x,y): k+=1;os.link(f'{R}film-butik-{s}/f{i:05d}.jpg',f'{T}f{k:05d}.jpg')
print('bilder',k,'sekunder',k/30);ut=os.path.join(os.path.dirname(__file__),'../app/store/film/forhands-en.mp4');os.makedirs(os.path.dirname(ut),exist_ok=True)
L=sys.argv[1:] and ['-stream_loop','-1','-i',sys.argv[1]] or ['-f','lavfi','-i','anullsrc=channel_layout=stereo:sample_rate=44100']
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',T+'f%05d.jpg',*L,'-t',str(k/30),'-vf','scale=886:1920:flags=lanczos,format=yuv420p','-af',f'volume=.8,afade=t=out:st={k/30-1}:d=1','-c:v','libx264','-profile:v','high','-level','4.0','-r','30','-b:v','10M','-c:a','aac','-ac','2','-ar','44100','-b:a','256k','-movflags','+faststart',ut],check=True)
