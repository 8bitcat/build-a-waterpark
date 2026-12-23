// Snabbprov av kanornas fysik: node tools/kanprov.mjs
import { rakna, kanpris } from '../spel/js/kana.js';
const rak = (n) => Array.from({ length: n }, (_, i) => [10, 30 - i]);
const orm = (n) => Array.from({ length: n }, (_, i) => [10 + 4 * Math.sin(i / 4), 30 - i * .8]);
const spiral = (v) => Array.from({ length: v * 16 }, (_, i) => [15 + 4 * Math.cos(i / 16 * 6.283), 15 + 4 * Math.sin(i / 16 * 6.283)]);
for (const [n, t, h, s] of [['rak 12', 'oppen', 5, rak(12)], ['rak 25', 'oppen', 5, rak(25)], ['rak 45 låg', 'oppen', 3, rak(45)], ['rak 8 hög', 'oppen', 12, rak(8)], ['orm', 'oppen', 6, orm(24)], ['spiral 2 varv', 'ror', 10, spiral(2)], ['spiral 3 varv', 'oppen', 14, spiral(3)], ['stup', 'stup', 14, rak(16)], ['puckel', 'puckel', 10, rak(26)]]) {
  const r = rakna(t, h, s); console.log(n.padEnd(14), t.padEnd(7), 'h', h, `L ${r.langd} m  ${r.fart?.toFixed(0)} km/h  kittel ${r.kittel?.toFixed(1)}  kul ${r.kul?.toFixed(1)}  svängar ${r.svangar}  ${r.tid?.toFixed(1)} s  pris ${kanpris(t, h, r.langd)}  fel ${r.fel}`);
}
// tvära streck: innerväggen får aldrig vika sig in i åkbanan (radien ska vara större än rännan) och banan får inte krympa bort
let fel = 0; const radie = (r) => { let k = 0; const p = r.p; for (let i = 4; i < p.length - 4; i++) { const a = p[i - 1], b = p[i], c = p[i + 1], d = Math.atan2(c.z - b.z, c.x - b.x) - Math.atan2(b.z - a.z, b.x - a.x); k = Math.max(k, Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) / .5); } return 1 / k; };
for (const [n, s] of [['sicksack', Array.from({ length: 49 }, (_, i) => [10 + Math.abs(i % 16 - 8), 10 + i * .25])], ['vass orm', Array.from({ length: 57 }, (_, i) => [10 + Math.sin(i / 56 * 6.3) * 4.8, 10 + i / 56 * 8.6])], ['vinkel', Array.from({ length: 30 }, (_, i) => (i < 15 ? [10, 10 + i] : [10 + i - 14, 24]))]]) for (const [t, r] of [['oppen', .62], ['ragnbage', .95]]) { const b = rakna(t, 7, s), R = radie(b), ok = R > r * 1.25 && b.langd > 9; if (!ok) fel = 1; console.log(ok ? '✓' : '✗', n, t, `radie ${R.toFixed(2)} m, längd ${b.langd} m`); }
process.exit(fel);
