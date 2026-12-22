// Balansprov utan grafik: en spelare som bygger det uppdragen ber om. node tools/simprov.mjs [minuter]
import { Sim, nyttSpel } from '../spel/js/sim.js';
import { KANOR, SAKER, MARK, PERSONAL, nivaData, UPPG } from '../spel/js/data.js';
import { rakna, kanpris } from '../spel/js/kana.js';
const MIN = +process.argv[2] || 60, S = nyttSpel(), sim = new Sim(S, () => {}); S.mynt = 600;
let logg = [], fast = {};
const R = Math.random;
function yta(typ) { const nr = SAKER[typ].yta, namn = [, , 'trall', 'cafe', 'omkl'][nr], m = MARK[S.mark]; for (let i = 0; i < 900; i++) { const q = 5 - (i / 300 | 0), x = m[0] + (R() * (m[2] - m[0] - q) | 0), z = m[1] + (R() * (m[3] - m[1] - q) | 0), l = []; for (let a = 0; a < q; a++) for (let b = 0; b < q; b++) l.push([x + a, z + b]); if (l.some(([a, b]) => sim.upp[b * 36 + a] || sim.golv[b * 36 + a])) continue; if (sim.golvpris(l, namn) > S.mynt) return; sim.laggGolv(l, namn); return; } }
function plats(typ) { const p = plats0(typ); if (p || !SAKER[typ].yta) return p; yta(typ); return plats0(typ); }
function plats0(typ) { const m = MARK[S.mark]; for (let i = 0; i < 260; i++) { const s = { typ, x: m[0] + (R() * (m[2] - m[0]) | 0), z: m[1] + (R() * (m[3] - m[1]) | 0), r: R() * 4 | 0 }; if (!sim.provaSak(s)) return s; } return null; }
function kana(typ, vill = {}) {
  const m = MARK[S.mark]; let bast = null;
  for (let i = 0; i < 500; i++) { const x = m[0] + (R() * (m[2] - m[0] - 1) | 0), z = m[1] + (R() * (m[3] - m[1] - 3) | 0); if (sim.provaTorn(x, z)) continue;
    let h = 4 + (R() * (typ === 'oppen' && S.niva < 3 ? 4 : 10) | 0), v = R() * 6.28, kr = (R() - .5) * .5, L = 9 + R() * (vill.langd ? 90 : 34), p = [[x + 1, z + 1]], a = x + 1, b = z + 1; for (let s = 0; s < L; s++) { if (R() < .1) kr = (R() - .5) * .6; v += kr; a += Math.cos(v); b += Math.sin(v); p.push([a, b]); }
    const k = { typ, x, z, h, streck: p, farg: 0 }, r = rakna(typ, h, p); if (r.fel || kanpris(typ, h, r.langd) > S.mynt || sim.provaKana(k, r)) continue;
    const po = (vill.fart ? r.fart * 3 : 0) + (vill.kittel ? r.kittel * 9 : 0) + (vill.langd ? r.langd : 0) + r.kul; if (!bast || po > bast[1]) bast = [k, po]; }
  return bast && sim.byggKana(bast[0]);
}
// Egna vägar: lägg den föreslagna vägen till allt som saknar väg, och ytor där saker behöver dem
function vagar() { for (const o of [...S.saker, ...S.kanor]) { if (o.nas) continue; const f = sim.forslag(o); if (f && f.length) sim.laggGolv(f, 'stig'); } }
let t = 0; const slut = MIN * 60;
while (t < slut) {
  for (let i = 0; i < 50; i++) sim.steg(.1); t += 5;
  if (sim.nivaVantar) { sim.taNiva(); logg.push(`nivå ${S.niva + 1} efter ${(t / 60).toFixed(1)} min`); }
  vagar(); if (t % 300 < 5) logg.push(`  ${(t / 60) | 0} min: nivå ${S.niva + 1} mynt ${S.mynt | 0} takt ${(S.takt * 60).toFixed(0)}/min inne ${sim.gaster.length} betyg ${(+S.betyg).toFixed(1)} utan väg ${[...S.saker, ...S.kanor].filter((o) => !o.nas).length}`);
  if (t > 40) S.egnaturer = 1; if (t % 90 < 5) sim.nyttAnkbesok(), sim.ankor[0] && sim.taAnka(sim.ankor[0]); if (S.nyAnka.n >= 4) S.nyAnka.n = 0;
  if (MARK[S.mark + 1] && S.mynt > MARK[S.mark + 1][4] * 1.4) sim.kopMark();
  for (const m of sim.mal()) { if (m.klar) continue; const [f, v] = m.typ.split(':');
    if (f === 'typ' && S.mynt >= SAKER[v].pris) { const p = plats(v); p && sim.bygg(p); } else if (f === 'kantyp' || f === 'kanor' || ['fart', 'kittel', 'langd'].includes(f)) kana(v || (S.niva >= 6 ? 'stup' : S.niva >= 2 && f !== 'kanor' ? 'ror' : 'oppen'), { [f]: 1 });
    else if (f === 'mark') sim.kopMark(); else if (f === 'personal') { for (const p in PERSONAL) if (!sim.last(p) && sim.anstall(p)) break; } else if (f === 'fint') { const p = plats(['palm', 'blommor', 'fackla', 'flamingo'][R() * 4 | 0]); p && sim.bygg(p); }
    else if (f === 'uppgraderat' || f === 'tjanat' || f === 'inne' || f === 'gaster') { const o = [...S.saker, ...S.kanor].filter((o) => (o.n || 1) < UPPG.max && SAKER[o.typ]?.slag !== 'dekor').sort((a, b) => sim.uppgPris(a) - sim.uppgPris(b))[0]; if (o && S.mynt > sim.uppgPris(o) * 1.3) sim.uppgradera(o); else if (S.mynt > 2500 && R() < .1) kana(['oppen', 'ror', 'flotte', 'stup'].filter((k) => !sim.last(k)).pop()); } }
}
console.log(logg.join('\n')); console.log(`efter ${MIN} min: nivå ${S.niva + 1}, ${S.mynt} mynt, tjänat ${S.tjanat}, takt ${S.takt.toFixed(1)}/s, inne ${sim.gaster.length}/${sim.tackning.toFixed(0)}, gäster ${S.gaster}, betyg ${S.betyg}, kanor ${S.kanor.map((k) => k.typ + ' ' + k.b.fart.toFixed(0) + 'km/h k' + k.b.kittel.toFixed(1)).join(', ')}`);
console.log('kvar:', JSON.stringify(sim.mal().filter((m) => !m.klar))); const fas = {}; for (const g of sim.gaster) fas[g.fas] = (fas[g.fas] || 0) + 1; console.log('faser', fas, 'saknas', sim.saknas);
