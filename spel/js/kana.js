// En rutschkana: från fingrets streck till en mjuk 3D-bana med riktig fart. Ren matematik, ingen grafik.
import { KANOR, HOJD, BITAR } from './data.js';
const G = 9.8, FRIKTION = 0.055, STEG = 0.5, SLUT = 0.42;
let RUND = null; export const provRund = (r) => { RUND = r; };
export const POOL = { w: 4, d: 4 };

// strecket: jämna punkter + två varv Chaikin, så att fingrets darr försvinner men svängarna finns kvar
export function mjuka(p) {
  if (p.length < 2) return p;
  let q = [p[0]];
  for (const c of p) { const b = q[q.length - 1]; if (Math.hypot(c[0] - b[0], c[1] - b[1]) >= 1.1) q.push(c); }
  if (q.length < 2) q.push(p[p.length - 1]);
  for (let v = 0; v < 3; v++) {
    const n = [q[0]];
    for (let i = 0; i < q.length - 1; i++) { const a = q[i], b = q[i + 1]; if (i) n.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25]); if (i < q.length - 2) n.push([a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }
    n.push(q[q.length - 1]); q = n;
  }
  return q;
}
function jamna(q) {
  const ut = [[...q[0]]]; let rest = STEG;
  for (let i = 1; i < q.length; i++) {
    let [ax, az] = q[i - 1]; const [bx, bz] = q[i]; let l = Math.hypot(bx - ax, bz - az);
    while (l >= rest) { const t = rest / l; ax += (bx - ax) * t; az += (bz - az) * t; ut.push([ax, az]); l -= rest; rest = STEG; }
    rest -= l;
  }
  return ut;
}
// minsta kurvradie: i tvärare svängar viker sig innerväggen in i åkbanan och täcker kameran. Början och slutet ligger still
// (tornet och poolen), bara de tvära punkterna mjukas ut
export function runda(q, r) {
  let rort = false;
  for (let v = 0; v < 90; v++) {
    const n = q.length - 1, w = new Uint8Array(n + 1); let nagon = false;
    for (let i = 4; i < n - 4; i++) { const a = q[i - 1], b = q[i], c = q[i + 1]; let d = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); if (d > STEG / r) { nagon = true; for (let j = Math.max(3, i - 3); j <= Math.min(n - 3, i + 3); j++) w[j] = 1; } }
    if (!nagon) break;
    rort = true; q = glesa(q.map((b, i) => (w[i] ? [(q[i - 1][0] + 2 * b[0] + q[i + 1][0]) / 4, (q[i - 1][1] + 2 * b[1] + q[i + 1][1]) / 4] : b)));
  }
  return rort ? jamna(q) : q;
}
// lika långt mellan alla punkter (ungefär STEG), och slutpunkten ligger kvar
function glesa(q) {
  const L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const T = L[L.length - 1], n = Math.max(1, Math.round(T / STEG)), ut = []; for (let i = 0, j = 1; i <= n; i++) { const s = T * i / n; while (j < L.length - 1 && L[j] < s) j++; const f = (s - L[j - 1]) / (L[j] - L[j - 1] || 1), a = q[j - 1], b = q[j]; ut.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); }
  return ut;
}
const profil = {
  jamn: (t) => 0.8 * t + 0.2 * t * t * (3 - 2 * t),
  stup: (t) => 1 - Math.pow(1 - t, 2.1),
  puckel: (t, L) => { const n = Math.max(2, Math.round(L / 9)); return t + Math.sin(t * Math.PI * 2 * n) * 0.030 * Math.sin(Math.PI * t) * (24 / Math.max(24, L)) * 1.6; },
};

// → { p:[{x,y,z,s,v,tid,k}], langd, fart, kittel, kul, svangar, pool:{x,z}, h, fel }
export function rakna(typ, h, streck, bitar) {
  const K = KANOR[typ], q = runda(jamna(mjuka(streck)), RUND ?? K.r * 1.6), n = q.length - 1;
  if (n < 5) return { fel: 'kort', p: [], langd: n * STEG, h };
  const L = n * STEG, f = profil[K.profil || 'jamn'], p = [];
  let v2 = 3, tid = 0, fart = 0, sidG = 0, brant = 0, svang = 0, svangar = 0, riktning = 0, fast = false, luft = 0;
  for (let i = 0; i <= n; i++) { const t = i / n; p.push({ x: q[i][0], z: q[i][1], y: SLUT + (h - SLUT) * (1 - f(t, L)), s: i * STEG }); }
  const B = (bitar || []).filter((b) => BITAR[b.t]).map((b) => ({ t: b.t, s: bitPlats(b.f, L), h: BITAR[b.t].halv })); for (const b of B) for (const q of p) { const d = Math.abs(q.s - b.s) / b.h; if (d <= 1) { q.bit = b.t; if (b.t === 'hopp') { q.y0 = q.y; q.y += .4 * (1 + Math.cos(d * Math.PI)); } } }
  for (let i = 0; i <= n; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[Math.min(n, i + 1)];
    let d = Math.atan2(c.z - b.z, c.x - b.x) - Math.atan2(b.z - a.z, b.x - a.x);
    d = i && i < n ? Math.atan2(Math.sin(d), Math.cos(d)) : 0;
    b.k = d / STEG;
    const lut = i ? (a.y - b.y) / STEG : 0, bl = i ? ((a.y0 ?? a.y) - (b.y0 ?? b.y)) / STEG : 0;
    brant = Math.max(brant, bl); if (bl > K.brant) b.rod = 1;
    v2 += 2 * STEG * (G * lut / Math.hypot(1, lut) - FRIKTION * G * (b.bit === 'tunnel' ? .3 : 1) - K.drag * v2);
    if (v2 < 1.6) { if (i > 4 && i < n - 4) { fast = true; b.rod = 1; } v2 = 1.6; }
    b.v = Math.sqrt(v2); tid += STEG / b.v; b.tid = tid; fart = Math.max(fart, b.v);
    sidG = Math.max(sidG, v2 * Math.abs(b.k) / G);
    if (K.profil === 'puckel' && lut < 0.03) luft += 0.06;
    // en sväng = minst 60 grader åt samma håll
    const r = Math.abs(d) < 0.03 ? 0 : Math.sign(d);
    if (r && r !== riktning) { riktning = r; svang = 0; }
    if (r) { const f0 = Math.abs(svang); svang += d; if (f0 < 1.05 && Math.abs(svang) >= 1.05) svangar++; else if (Math.floor(Math.abs(svang) / 3.6) > Math.floor(f0 / 3.6)) svangar++; }
  }
  // b.k mjukas för lutningen i kurvorna
  for (let v = 0; v < 3; v++) { const k = p.map((x) => x.k); for (let i = 1; i < n; i++) p[i].k = (k[i - 1] + 2 * k[i] + k[i + 1]) / 4; }
  const kmh = fart * 3.6;
  const kittel = Math.min(10, (kmh / 9.5 + Math.min(2.2, sidG * 0.9) + Math.min(1.5, svangar * 0.22) + Math.min(1.5, luft)) * K.kittel * 0.92 + B.reduce((s, b) => s + BITAR[b.t].kittel, 0));
  const kul = Math.min(10, 1.2 + Math.min(3.6, L / 14) + Math.min(2.6, svangar * 0.5) + kittel * 0.32 + B.reduce((s, b) => s + BITAR[b.t].kul, 0));
  const e = p[n], b = p[n - 2], l = Math.hypot(e.x - b.x, e.z - b.z) || 1;
  const pool = { x: Math.round(e.x + (e.x - b.x) / l * 1.1 - POOL.w / 2), z: Math.round(e.z + (e.z - b.z) / l * 1.1 - POOL.d / 2) };
  let fel = null;
  if (brant > K.brant) fel = 'brant'; else if (fast) fel = 'flack';
  if (!fel) for (let i = 0; i < n && !fel; i += 2) for (let j = i + 8; j <= n; j += 2)
    if (Math.abs(p[i].y - p[j].y) < 1.45 && Math.hypot(p[i].x - p[j].x, p[i].z - p[j].z) < K.r * 2 + 0.25) { fel = 'krock'; for (const m of [i, j]) for (let q = Math.max(0, m - 2); q <= Math.min(n, m + 2); q++) p[q].rod = 1; break; }
  return { p, langd: L, fart: kmh, kittel, kul, svangar, tid, pool, h, fel, bitar: B };
}
// bitens mitt i meter från toppen, aldrig för nära tornet eller poolen
export const bitPlats = (f, L) => Math.max(5.5, Math.min(L - 4.5, f * L));
export const bitPris = (typ, t) => Math.round(BITAR[t].pris * (KANOR[typ].meter / 5) ** 0.5 / 10) * 10;
// får biten plats här utan att nudda en annan? L = kanans längd, l = de andra bitarna
export const bitFar = (L, l, t, s) => L >= 14 && s >= 5.5 && s <= L - 4.5 && l.every((b) => b.t === t || Math.abs(bitPlats(b.f, L) - s) >= BITAR[b.t].halv + BITAR[t].halv);
export const kanpris = (typ, h, langd) => Math.round((KANOR[typ].bas + KANOR[typ].meter * langd + HOJD.pris * h * (KANOR[typ].meter / 5) ** 0.6) / 5) * 5;
// stället på banan efter t sekunder (blandar mellan punkterna)
export function lage(b, t) {
  const p = b.p; let i = b._i && p[b._i]?.tid <= t ? b._i : 1;
  while (i < p.length - 1 && p[i].tid < t) i++;
  const a = p[i - 1], c = p[i], u = Math.max(0, Math.min(1, (t - a.tid) / Math.max(1e-4, c.tid - a.tid)));
  return { x: a.x + (c.x - a.x) * u, y: a.y + (c.y - a.y) * u, z: a.z + (c.z - a.z) * u, dx: c.x - a.x, dy: c.y - a.y, dz: c.z - a.z, v: a.v + (c.v - a.v) * u, k: a.k + (c.k - a.k) * u, i, u };
}
