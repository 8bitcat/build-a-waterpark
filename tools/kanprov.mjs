// Snabbprov av kanornas fysik: node tools/kanprov.mjs
import { rakna, kanpris } from '../spel/js/kana.js';
const rak = (n) => Array.from({ length: n }, (_, i) => [10, 30 - i]);
const orm = (n) => Array.from({ length: n }, (_, i) => [10 + 4 * Math.sin(i / 4), 30 - i * .8]);
const spiral = (v) => Array.from({ length: v * 16 }, (_, i) => [15 + 4 * Math.cos(i / 16 * 6.283), 15 + 4 * Math.sin(i / 16 * 6.283)]);
for (const [n, t, h, s] of [['rak 12', 'oppen', 5, rak(12)], ['rak 25', 'oppen', 5, rak(25)], ['rak 45 låg', 'oppen', 3, rak(45)], ['rak 8 hög', 'oppen', 12, rak(8)], ['orm', 'oppen', 6, orm(24)], ['spiral 2 varv', 'ror', 10, spiral(2)], ['spiral 3 varv', 'oppen', 14, spiral(3)], ['stup', 'stup', 14, rak(16)], ['puckel', 'puckel', 10, rak(26)]]) {
  const r = rakna(t, h, s); console.log(n.padEnd(14), t.padEnd(7), 'h', h, `L ${r.langd} m  ${r.fart?.toFixed(0)} km/h  kittel ${r.kittel?.toFixed(1)}  kul ${r.kul?.toFixed(1)}  svängar ${r.svangar}  ${r.tid?.toFixed(1)} s  pris ${kanpris(t, h, r.langd)}  fel ${r.fel}`);
}
