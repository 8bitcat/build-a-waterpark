// Bygger en fin park för bilder och prov: node tools/park.mjs [niva] [mark] [frö] → tools/out/park.json (sparfilen)
import fs from 'fs'; import { Sim, nyttSpel } from '../spel/js/sim.js'; import { SAKER, MARK, ANKOR } from '../spel/js/data.js'; import { rakna } from '../spel/js/kana.js';
let fro = +process.argv[4] || 7; const R = () => ((fro = (fro * 16807) % 2147483647) / 2147483647);
const S = nyttSpel(), sim = new Sim(S, () => {}); S.mynt = 9e8; S.niva = 14; S.mark = +(process.argv[3] || 2); sim.andrat(); const m = MARK[S.mark], b = m[1];
const rad = (x0, z0, x1, z1) => { const l = []; for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) l.push([x, z]); return l; };
const sak = (typ, x, z, r = 0) => { const f = sim.provaSak({ typ, x, z, r }); if (f) console.log('nej', typ, x, z, f); else return sim.bygg({ typ, x, z, r }); };
// huvudgatan och två tvärgator
sim.laggGolv(rad(17, b + 3, 18, 43), 'stig'); sim.laggGolv(rad(3, 33, 32, 33), 'stig'); sim.laggGolv(rad(6, b + 9, 30, b + 9), 'stig');
sim.laggGolv(rad(10, 35, 16, 39), 'cafe'); sim.laggGolv(rad(19, 35, 25, 39), 'trall');
sak('glass', 14, 40, 3); sak('toalett', 20, 40, 1);
for (const [x, z] of [[11, 36], [14, 36], [11, 38], [14, 38]]) sak('bord', x, z, x > 12 ? 3 : 0);
for (const [x, z] of [[20, 36], [23, 36], [20, 38], [23, 38]]) sak('solstol', x, z, 0);
sim.laggGolv(rad(16, 36, 16, 38), 'cafe');
sak('barnpool', 19, 28, 0); sak('burgare', 13, 31, 0); sak('juice', 11, 31, 0);
const slut = (k, r) => { const e = k.streck[k.streck.length - 1]; return e; };
function kana(typ, h, x0, z0, x1, z1, farg, namn) {
  let bast = null; const tak = Date.now() + 2500;
  while (Date.now() < tak) { const x = x0 + (R() * (x1 - x0) | 0), z = z0 + (R() * (z1 - z0) | 0); if (sim.provaTorn(x, z)) continue; const p = [[x + 1, z + 1]]; let v = R() * 6.28, a = x + 1, c = z + 1, kr = 0, L = 14 + R() * 60; for (let i = 0; i < L; i++) { if (i % 7 === 0) kr = (R() - .5) * .75; v += kr; a += Math.cos(v); c += Math.sin(v); if (a < m[0] + 1 || c < m[1] + 1 || a > m[2] - 1 || c > 32) break; p.push([a, c]); }
    if (p.length < 12) continue; const k = { typ, x, z, h, streck: p, farg, namn }, r = rakna(typ, h, p); if (r.fel || sim.provaKana(k, r)) continue; const po = r.kul * 2 + r.langd * .25 + (r.svangar || 0); if (!bast || po > bast[1]) bast = [k, po]; }
  if (!bast) return console.log('ingen', typ); const o = sim.byggKana(bast[0]); if (!o) return console.log('byggdes inte', typ); if (!o.nas) sim.laggGolv(sim.forslag(o), 'stig'); console.log(typ, h, o.b.langd.toFixed(0) + ' m', o.b.fart.toFixed(0) + ' km/h', o.nas);
}
if (S.mark > 2) sak('vagpool', 20, b + 11, 0);
kana('ragnbage', 13, 20, b + 1, 33, 26, 7); kana('ror', 11, 1, b + 1, 14, 28, 5); kana('stup', 12, 1, 20, 14, 30, 4); kana('flotte', 9, 20, b + 1, 33, 30, 1); kana('oppen', 7, 1, b, 34, 30, 0); kana('ror', 9, 1, b, 34, 30, 2);
sak('guldflamingo', 16, 41); sak('flamingo', 19, 42);
let n = 0; const bra = (x, z) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => sim.golv[(z + c) * 36 + x + a] === 1);
for (let i = 0; i < 3000 && n < 46; i++) { const x = R() * 36 | 0, z = m[1] + (R() * (44 - m[1]) | 0), typ = ['palm', 'palm', 'blommor', 'blommor', 'fackla', 'surfbrador', 'flamingo'][R() * 7 | 0]; if (sim.golv[z * 36 + x] || (!bra(x, z) && R() < .7) || sim.provaSak({ typ, x, z, r: 0 })) continue; if (sim.bygg({ typ, x, z, r: 0 })) n++; }
S.personal = { badvakt: 3, stadare: 2, maskot: 1 }; S.niva = +(process.argv[2] || 8); S.mynt = 48250; S.parlor = 164; S.tjanat = 92000; S.gaster = 1240; S.egnaturer = 9; S.betyg = 4.8; for (const a of ANKOR.slice(0, 13)) S.ankor[a[0]] = 1;
for (let i = 0; i < 900; i++) sim.steg(.1); S.mynt = 48250; const gaster = sim.gaster.length;
fs.writeFileSync(new URL('./out/park.json', import.meta.url), JSON.stringify(S, (k, v) => (['b', 'kon', 'kovag', 'in', 'ut'].includes(k) ? undefined : v))); console.log('gäster', gaster, 'takt', S.takt, 'saknas', sim.saknas, 'utan väg', sim.utanVag.length);
