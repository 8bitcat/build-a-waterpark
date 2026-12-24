// App Store-bilder ur det riktiga spelet: node tools/storebilder.cjs <språk…|alla|iap> → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868)
// Egna scener (24 dec): piratskepp, snöö, plask, ankor, kväll, forma. Rubriken står i en våg längst ner. BILD=1,3 tar bara de bilderna.
// Parkerna görs av tools/butikspark.cjs, rubrikerna står i app/store/rubriker.json.
const { starta } = require('./pw.cjs'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2), IAP = A[0] === 'iap', ALLA = 'en sv de fr es it pt nl da nb fi pl tr id ms'.split(' ');
const R = path.join(__dirname, '../app/store'), las = (f) => JSON.parse(fs.readFileSync(path.join(R, f)));
const SP = IAP ? ['en'] : A[0] === 'alla' ? ALLA : A, RUB = las('rubriker.json');
const CSS = `#hud,#lappar,.lapp,.vagtips,#besked,#angra{visibility:hidden!important}
#sv{position:fixed;left:0;right:0;bottom:0;height:196px;z-index:99999;pointer-events:none} #sv svg{position:absolute;inset:0;width:100%;height:100%}
#sv b{position:absolute;left:22px;right:22px;top:66px;height:104px;display:flex;align-items:center;justify-content:center;text-align:center;font:800 42px/1.02 Baloo;color:#fff;text-wrap:balance}
body.ritar #lage{bottom:172px!important}`;
const VAG = '<svg viewBox="0 0 440 196" preserveAspectRatio="none"><path d="M0 40C50 8 92 8 146 34S250 62 304 32S400 10 440 30V196H0Z" fill="#fff"/><path d="M0 54C50 22 92 22 146 48S250 76 304 46S400 24 440 44V196H0Z" fill="#7fe0ee"/><path d="M0 66C50 34 92 34 146 60S250 88 304 58S400 36 440 56V196H0Z" fill="#0b86a8"/></svg><b><span></span></b>';
(async () => {
  const s = await starta({ w: IAP ? 402 : 440, h: IAP ? 874 : 956, dpr: 3 }), v = (p, ms) => p.waitForTimeout(ms);
  const oppna = async (park, L, x = {}) => {
    const p = await s.ny(); await p.addInitScript((d) => localStorage.setItem('waterpark.park', d), JSON.stringify({ ...park, t: Date.now(), guide: 99, pass: 4, dagar: 3, kop: {}, ...x }));
    await p.goto(s.bas + `index.html?prov=1&lang=${L}`); await p.waitForFunction(() => window.spel?.tid > .1 && !spel.nollad, null, { timeout: 60000 }); await v(p, 1200);
    await p.evaluate(() => { document.querySelectorAll('#ruta [data-a=rut],[data-a=rutstang]').forEach((e) => e.click()); }); await v(p, 400); return p;
  };
  if (IAP) { const p = await oppna(las('park.json'), 'en'), M = path.join(R, 'iap'); fs.mkdirSync(M, { recursive: true }); await p.evaluate(() => spel.ui.oppnaArk('butik')); await v(p, 900); await p.screenshot({ path: path.join(M, 'granskning.jpg'), type: 'jpeg', quality: 92 }); process.exit(0); }
  const P = las('pirat.json'), S = las('sno.json'), G = las('park.json'), T = las('rita.json');
  const kam = (p, ...k) => p.evaluate((k) => { const q = spel.varld; q.mal.set(k[0], 0, k[1]); q.avst = k[2]; q.fastLut = k[3]; q.gir = k[4]; }, k);
  // En scen utan text i spelet fotas på alla språk: bara rubriken byts. Bild 6 har spelets panel och görs om för varje språk.
  const ta = async (p, n, sprak) => {
    await p.addStyleTag({ content: CSS });
    // scenen fryses till en bild, annars rör sig spelet vidare mellan språken (plasket hann försvinna)
    if (sprak.length > 1 || n < 6) { const b = (await p.screenshot()).toString('base64'); await p.evaluate(async (b) => { const i = new Image(); i.src = 'data:image/png;base64,' + b; i.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:99998'; await i.decode(); document.body.append(i); }, b); }
    await p.evaluate((h) => { const e = document.createElement('div'); e.id = 'sv'; e.innerHTML = h; document.body.append(e); return document.fonts.load('800 42px Baloo'); }, VAG);
    for (const L of sprak) {
      await p.evaluate((t) => { const b = document.querySelector('#sv b'), q = b.firstChild; q.textContent = t; let z = 42; do b.style.fontSize = z + 'px'; while ((q.offsetHeight > 96 || q.scrollWidth > 396) && --z > 24); }, RUB[L][n - 1]);
      const M = path.join(R, 'skarmbilder', L); fs.mkdirSync(M, { recursive: true }); await p.screenshot({ path: path.join(M, `iphone69-${n}.png`) });
    }
  };
  const fel = [], kor = async (n, f) => { if (process.env.BILD && !process.env.BILD.split(',').includes(String(n))) return; const p = await f(); fel.push(...p.fel); await p.close(); console.log('bild', n); };
  await kor(1, async () => { const p = await oppna(P, 'en'); await kam(p, 20, 27.4, 32, .7, .1); await v(p, 1500); await ta(p, 1, SP); return p; });
  await kor(2, async () => { const p = await oppna(S, 'en'); await p.evaluate(() => { spel.sim.vader = null; }); await kam(p, 15.6, 26.6, 25, .72, .22); await v(p, 1500); await ta(p, 2, SP); return p; });
  await kor(3, async () => {
    const p = await oppna(G, 'en'); await p.addStyleTag({ content: '.akhud{display:none!important}' });
    await p.evaluate(() => { spel.ak(spel.sim.S.kanor.find((k) => k.typ === 'flotte')); }); await p.waitForFunction(() => spel.akt.t > 1); await p.evaluate(() => spel.akt.repris());
    await p.waitForFunction(() => { if (spel.akt.rp !== 1) return false; const t = spel.akt.rt; if (!window.PT) { window.PT = t; return false; } if (t - PT < .42) return false; spel.steg = () => {}; spel.akt.steg = () => {}; return true; }, null, { polling: 'raf', timeout: 20000 });
    await ta(p, 3, SP); return p;
  });
  await kor(4, async () => {
    const p = await oppna({ ...G, saker: G.saker.filter((e) => !(e.typ === 'palm' && e.x > 18 && e.x < 23 && e.z > 30)) }, 'en'); await p.evaluate(() => { const q = spel.sim, b = q.S.saker.find((e) => e.typ === 'barnpool'); q.ankor.length = 0; [[2.7, 1.5], [3.7, 2.6], [1.9, 3.0]].forEach(([x, z], i) => q.ankor.push({ id: 9001 + i, i: b.id, typ: b.typ, x: b.x + x, z: b.z + z })); });
    await kam(p, 21.3, 30.9, 11, .78, .2); await v(p, 1500); await ta(p, 4, SP); return p;
  });
  await kor(5, async () => { const p = await oppna(G, 'en'); await p.evaluate(() => { spel.sim.vader = null; spel.varld.stam.tvinga = 1; }); await kam(p, 21, 32, 25, .78, -.15); await v(p, 4000); await ta(p, 5, SP); return p; });
  for (const L of SP) await kor(6, async () => {
    const p = await oppna(T, L, { niva: 9, mynt: 48250 }); await p.evaluate(() => { document.body.classList.add('ritar'); spel.ui.stang(); spel.bygge.kana('ror'); const b = spel.bygge; b.k.x = 19; b.k.z = 24; b.k.h = 7; b.k.farg = 5; b.v.akTill(21.5, 32, 39); b.ritaTorn(); b.panel(); }); await v(p, 900);
    const linje = Array.from({ length: 34 }, (_, i) => { const f = i / 33; return [Math.sin(f * 6.1) * 3.6 + f * 2.6, f * 10.4]; });
    const w = await p.evaluate((V) => { const b = spel.bygge; return V.map((c) => { const k = spel.varld.skarm(b.k.x + 1 + c[0], 0, b.k.z + 1 + c[1]); return [k.x, k.y]; }); }, linje);
    await p.mouse.move(...w[0]); await p.mouse.down(); for (const c of w) { await p.mouse.move(...c); await v(p, 16); } await p.mouse.up(); await v(p, 500); await ta(p, 6, [L]); return p;
  });
  console.log([...new Set(fel)].slice(0, 5).join('\n') || 'inga fel'); process.exit(0);
})().catch((e) => { console.log(e.message.slice(0, 900)); process.exit(1); });
