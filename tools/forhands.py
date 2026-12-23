# App Store-förhandsvisningen (886x1920, 30 b/s) ur film-butik-<scen>/ (film.cjs med SPRAK=en DPR=2.2725 MARKE=-butik). python tools/forhands.py
import json,subprocess,os,shutil,sys
R=os.path.join(os.path.dirname(__file__),'out/');m={x:dict(json.load(open(f'{R}film-butik-{x}/logg.json'))['mark']) for x in('ny','ak','park')};n,a,p=m['ny'],m['ak'],m['park']
D=[('ny',n['ritar'],n['ritad']+12),('ny',n['byggd'],n['byggd']+50),('ny',n['ak']+8,n['ak']+150),('ak',a['ak']+130,a['ak']+270),('park',p['pool']+5,p['pool']+70),('park',p['markkopt'],p['slut']),('ak',a['resultat']-75,a['resultat']-8)]
T=R+'forhands/';shutil.rmtree(T,ignore_errors=True);os.makedirs(T);k=0
for s,x,y in D:
    for i in range(x,y): k+=1;os.link(f'{R}film-butik-{s}/f{i:05d}.jpg',f'{T}f{k:05d}.jpg')
print('bilder',k,'sekunder',k/30);ut=os.path.join(os.path.dirname(__file__),'../app/store/film/forhands-en.mp4');os.makedirs(os.path.dirname(ut),exist_ok=True)
L=sys.argv[1:] and ['-stream_loop','-1','-i',sys.argv[1]] or ['-f','lavfi','-i','anullsrc=channel_layout=stereo:sample_rate=44100']
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',T+'f%05d.jpg',*L,'-t',str(k/30),'-vf','scale=886:1920:flags=lanczos,format=yuv420p','-af',f'volume=.8,afade=t=out:st={k/30-1}:d=1','-c:v','libx264','-profile:v','high','-level','4.0','-r','30','-b:v','10M','-c:a','aac','-ac','2','-ar','44100','-b:a','256k','-movflags','+faststart',ut],check=True)
