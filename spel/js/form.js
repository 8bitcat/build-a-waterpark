// Ritverktyget: enkla former samlas till ETT nät med färg per hörn och platta ytor. Low poly, inga bildfiler.
import * as T from '../vendor/three.module.js';
export { T };
// ---------- STILEN: low (appens), mid eller high ----------
export const STIL = (() => { try { return new URLSearchParams(location.search).get('stil') || localStorage.getItem('waterpark.stil') || 'mid'; } catch { return 'mid'; } })();
// val = spelaren valde själv, annars orkade telefonen inte. Ett eget val ändras aldrig av spelet. Gäller från nästa start.
export function bytStil(s, val) { try { if (!val && localStorage.getItem('waterpark.stilval')) return false; localStorage.setItem('waterpark.stil', s); if (val) localStorage.setItem('waterpark.stilval', '1'); return true; } catch { return false; } }
export const LOW = STIL === 'low', HIGH = STIL === 'high'; export const FIN = HIGH || STIL === 'ikon'; const K = FIN ? 3 : 1.45, VECK = Math.cos((FIN ? 52 : 46) * Math.PI / 180);
const cache = new Map();
function finare(g) {
  if (LOW) return g; const p = g.parameters; if (!p) return g; const k = g.type + JSON.stringify(p, (a, b) => (a === 'shapes' ? undefined : b)); if (g.type === 'ExtrudeGeometry') return g; if (cache.has(k)) return cache.get(k); let n = g; const kap = (x) => Math.min(FIN ? 40 : 24, Math.round(x * K));
  if (g.type === 'CylinderGeometry' && p.radialSegments > 4) n = new T.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, FIN ? Math.max(12, kap(p.radialSegments)) : Math.max(p.radiusTop, p.radiusBottom) < .07 ? 6 : Math.max(8, kap(p.radialSegments)), 1, p.openEnded);
  else if (g.type === 'ConeGeometry' && p.radialSegments > 4) n = new T.ConeGeometry(p.radius, p.height, kap(p.radialSegments), 1, p.openEnded);
  else if (g.type === 'SphereGeometry') n = new T.SphereGeometry(p.radius, kap(p.widthSegments), kap(p.heightSegments), p.phiStart, p.phiLength, p.thetaStart, p.thetaLength);
  else if (g.type === 'TorusGeometry') n = new T.TorusGeometry(p.radius, p.tube, FIN ? kap(p.radialSegments) : Math.max(5, Math.min(9, p.radialSegments)), Math.min(48, Math.round(p.tubularSegments * K)), p.arc);
  else if (g.type === 'IcosahedronGeometry') n = new T.IcosahedronGeometry(p.radius, p.radius > 3 ? 4 : FIN ? (p.radius < .07 ? 1 : 4) : p.radius < .05 ? 0 : p.detail === 0 || p.radius < .13 ? 1 : p.detail >= 3 ? 3 : 2);
  n = n.index ? n.toNonIndexed() : n; cache.set(k, n); return n;
}
// låda med rundade kanter i verkliga mått
function mjuklada(w, h, d) {
  const m = Math.min(w, h, d); if (LOW || m < .045) return null; const k = `L${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}`; if (cache.has(k)) return cache.get(k);
  if (!FIN) { const g = fasad(w, h, d, Math.min(.05, m * .24)); cache.set(k, g); return g; } const n = 5, r = Math.min(FIN ? .055 : .07, m * .3), g = new T.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed(), a = g.attributes.position.array, H = [w / 2, h / 2, d / 2], b = (n - 1) / 2;
  for (let i = 0; i < a.length; i += 3) { const u = [0, 1, 2].map((j) => { const q = Math.round((a[i + j] + .5) * n), t = q <= b ? -1 : 1, f = q <= b ? 1 - q / b : (q - b - 1) / b; return [t * (H[j] - r), t * f]; }); const o = u.map((x) => x[1]), l = Math.hypot(...o) || 1, mx = Math.max(...o.map(Math.abs)); for (let j = 0; j < 3; j++) a[i + j] = u[j][0] + o[j] / l * r * (mx > 0 ? 1 : 0); }
  cache.set(k, g); return g;
}
// låda med avfasade kanter: 44 trianglar, runda normaler över kanterna och platta ytor
function fasad(w, h, d, r) {
  const p = [], N = [], H = [w / 2, h / 2, d / 2], P = (s, a) => s.map((q, i) => q * (H[i] - (i === a ? 0 : r))), E = (a, s) => { const n = [0, 0, 0]; n[a] = s; return n; }, tri = (A, B, C) => { const [a, b, c] = [A[0], B[0], C[0]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = x[0] * (a[0] + b[0] + c[0]) + x[1] * (a[1] + b[1] + c[1]) + x[2] * (a[2] + b[2] + c[2]) < 0 ? [A, C, B] : [A, B, C]; for (const [q, n] of L) { p.push(...q); N.push(...n); } }, fyr = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) { const b = (a + 1) % 3, c = (a + 2) % 3, v = (x, y) => { const q = [0, 0, 0]; q[a] = s; q[b] = x; q[c] = y; return [P(q, a), E(a, s)]; }; fyr(v(-1, -1), v(1, -1), v(1, 1), v(-1, 1)); }
  for (let c = 0; c < 3; c++) { const a = (c + 1) % 3, b = (c + 2) % 3; for (const s of [-1, 1]) for (const t of [-1, 1]) { const v = (x, k) => { const q = [0, 0, 0]; q[a] = s; q[b] = t; q[c] = x; return [P(q, k), E(k, k === a ? s : t)]; }; fyr(v(-1, a), v(1, a), v(1, b), v(-1, b)); } }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const S = [x, y, z]; tri([P(S, 0), E(0, x)], [P(S, 1), E(1, y)], [P(S, 2), E(2, z)]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g._m = 1; return g;
}
// mjuka normaler med veck: ytor som möts i flack vinkel blir runda, skarpa hörn stannar skarpa
function mjuka(g) {
  const p = g.attributes.position.array, n = p.length / 3, N = new Float32Array(p.length), F = new Float32Array(p.length / 3), map = new Map(); const a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3();
  for (let i = 0; i < n; i += 3) { const j = i * 3; a.set(p[j + 3] - p[j], p[j + 4] - p[j + 1], p[j + 5] - p[j + 2]); b.set(p[j + 6] - p[j], p[j + 7] - p[j + 1], p[j + 8] - p[j + 2]); d.crossVectors(a, b); const l = d.length(); if (l > 0) d.divideScalar(l); F[i] = d.x; F[i + 1] = d.y; F[i + 2] = d.z;
    for (let q = 0; q < 3; q++) { const v = i + q, key = (Math.round(p[v * 3] * 500) * 73856093) ^ (Math.round(p[v * 3 + 1] * 500) * 19349663) ^ (Math.round(p[v * 3 + 2] * 500) * 83492791); let L = map.get(key); if (!L) map.set(key, L = []); L.push(i, l); } }
  for (let v = 0; v < n; v++) { const i = v - v % 3, fx = F[i], fy = F[i + 1], fz = F[i + 2], key = (Math.round(p[v * 3] * 500) * 73856093) ^ (Math.round(p[v * 3 + 1] * 500) * 19349663) ^ (Math.round(p[v * 3 + 2] * 500) * 83492791), L = map.get(key); let x = 0, y = 0, z = 0; for (let q = 0; q < L.length; q += 2) { const j = L[q]; if (F[j] * fx + F[j + 1] * fy + F[j + 2] * fz >= VECK) { const w = L[q + 1] + 1e-6; x += F[j] * w; y += F[j + 1] * w; z += F[j + 2] * w; } } const l = Math.hypot(x, y, z) || 1; N[v * 3] = x / l; N[v * 3 + 1] = y / l; N[v * 3 + 2] = z / l; }
  g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g;
}
const KURVA = LOW ? 4 : FIN ? 12 : 7, skiva = (s, h) => { if (LOW || h < .05) return new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: KURVA }); const b = Math.min(.05, h * .35); const g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: FIN ? 3 : 2, curveSegments: KURVA }); g.translate(0, 0, b); return g; };
const c = new T.Color(), m4 = new T.Matrix4(), nm = new T.Matrix3(), e = new T.Euler(), q = new T.Quaternion(), v = new T.Vector3(), s1 = new T.Vector3();
// Skuggning i hörn och vinklar: modellen läggs i ett grovt rutnät och varje hörn mörknar efter hur mycket som står i vägen.
const RIKT = (() => { const l = []; for (let i = 0; i < 18; i++) { const y = 1 - (i + .5) / 9, r = Math.sqrt(1 - y * y), a = i * 2.39996; l.push([Math.cos(a) * r, y, Math.sin(a) * r]); } return l; })();
function hornskugga(P, N, C, styrka = .62) {
  const n = P.length / 3; if (!n) return; let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i++) { const k = i % 3; if (P[i] < a[k]) a[k] = P[i]; if (P[i] > b[k]) b[k] = P[i]; }
  const h = Math.max(.055, Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 60), W = Math.ceil((b[0] - a[0]) / h) + 3, H = Math.ceil((b[1] - a[1]) / h) + 3, D = Math.ceil((b[2] - a[2]) / h) + 3, G = new Uint8Array(W * H * D), ix = (x, y, z) => { const i = ((x - a[0]) / h + 1) | 0, j = ((y - a[1]) / h + 1) | 0, k = ((z - a[2]) / h + 1) | 0; return i < 0 || j < 0 || k < 0 || i >= W || j >= H || k >= D ? -1 : (k * H + j) * W + i; };
  for (let t = 0; t < P.length; t += 9) { const e1 = Math.hypot(P[t + 3] - P[t], P[t + 4] - P[t + 1], P[t + 5] - P[t + 2]), e2 = Math.hypot(P[t + 6] - P[t], P[t + 7] - P[t + 1], P[t + 8] - P[t + 2]), m = Math.max(1, Math.ceil(e1 / h)), q = Math.max(1, Math.ceil(e2 / h)); for (let i = 0; i <= m; i++) for (let j = 0; j <= q; j++) { const u = i / m, w = j / q; if (u + w > 1.001) break; const k = ix(P[t] + (P[t + 3] - P[t]) * u + (P[t + 6] - P[t]) * w, P[t + 1] + (P[t + 4] - P[t + 1]) * u + (P[t + 7] - P[t + 1]) * w, P[t + 2] + (P[t + 5] - P[t + 2]) * u + (P[t + 8] - P[t + 2]) * w); if (k >= 0) G[k] = 1; } }
  const minne = new Map(), ST = [1.9, 3, 4.4, 6.4, 9]; for (let i = 0; i < n; i++) { const o = i * 3, x = P[o], y = P[o + 1], z = P[o + 2], nx = N[o], ny = N[o + 1], nz = N[o + 2], key = `${(x * 60) | 0},${(y * 60) | 0},${(z * 60) | 0},${Math.round(nx * 3)},${Math.round(ny * 3)},${Math.round(nz * 3)}`; let f = minne.get(key); if (f === undefined) { let s = 0, v = 0; for (const [dx, dy, dz] of RIKT) { const w = dx * nx + dy * ny + dz * nz; if (w < .18) continue; v += w; for (let k = 0; k < 5; k++) { const L = ST[k] * h, Y = y + ny * h * .7 + dy * L; if (Y < -.02) { s += w * .5 * (1 - k * .16); break; } const g = ix(x + nx * h * .7 + dx * L, Y, z + nz * h * .7 + dz * L); if (g >= 0 && G[g]) { s += w * (1 - k * .16); break; } } } f = v ? 1 - styrka * Math.pow(s / v, 1.15) : 1; minne.set(key, f); } C[o] *= f; C[o + 1] *= Math.pow(f, 1.1); C[o + 2] *= Math.pow(f, .94); }
}
export class Form {
  constructor() { this.p = []; this.f = []; this.nn = []; this.tr = []; this.bas = new T.Matrix4(); }
  lagg(g, farg, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    g = finare(g); const i = g.index ? g.toNonIndexed() : g, a = i.attributes.position.array; if (!LOW && !i._m) { mjuka(i); i._m = 1; } const no = LOW ? null : i.attributes.normal.array;
    m4.compose(s1.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new T.Vector3(sx, sy, sz)).premultiply(this.bas); if (no) nm.getNormalMatrix(m4); if (no && typeof farg !== 'function') { for (let k = 0; k < no.length; k += 3) { v.set(no[k], no[k + 1], no[k + 2]).applyMatrix3(nm).normalize(); this.nn.push(v.x, v.y, v.z); } }
    const F = typeof farg === 'function' ? farg : null; if (!F) c.set(farg);
    if (F && no) { this.skarp(a, i.attributes.normal.array, F); return this; }
    for (let k = 0; k < a.length; k += 9) { if (F) { c.set(F((a[k] + a[k + 3] + a[k + 6]) / 3, (a[k + 1] + a[k + 4] + a[k + 7]) / 3, (a[k + 2] + a[k + 5] + a[k + 8]) / 3)); } for (let j = 0; j < 9; j += 3) { v.set(a[k + j], a[k + j + 1], a[k + j + 2]).applyMatrix4(m4); this.p.push(v.x, v.y, v.z); this.f.push(c.r, c.g, c.b); } }
    return this;
  }
  // färg som funktion: trianglar på en färggräns delas, så att ränder och mönster får rena kanter
  skarp(a, n, F) {
    const D = STIL === 'ikon' ? 4 : 1, hx = (x, y, z) => c.set(F(x, y, z)).getHex(), ut = (p, m) => { v.set(p[0], p[1], p[2]).applyMatrix4(m4); this.p.push(v.x, v.y, v.z); v.set(m[0], m[1], m[2]).applyMatrix3(nm).normalize(); this.nn.push(v.x, v.y, v.z); this.f.push(c.r, c.g, c.b); }, mitt = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
    const del = (A, B, C, a1, b1, c1, d) => { const h = hx((A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3), t = .94, r = (1 - t) / 2; if (d && (hx(A[0] * t + (B[0] + C[0]) * r, A[1] * t + (B[1] + C[1]) * r, A[2] * t + (B[2] + C[2]) * r) !== h || hx(B[0] * t + (A[0] + C[0]) * r, B[1] * t + (A[1] + C[1]) * r, B[2] * t + (A[2] + C[2]) * r) !== h || hx(C[0] * t + (B[0] + A[0]) * r, C[1] * t + (B[1] + A[1]) * r, C[2] * t + (B[2] + A[2]) * r) !== h)) { const x = mitt(A, B), y = mitt(B, C), z = mitt(C, A), nx = mitt(a1, b1), ny = mitt(b1, c1), nz = mitt(c1, a1); del(A, x, z, a1, nx, nz, d - 1); del(x, B, y, nx, b1, ny, d - 1); del(z, y, C, nz, ny, c1, d - 1); del(x, y, z, nx, ny, nz, d - 1); return; } c.setHex(h); ut(A, a1); ut(B, b1); ut(C, c1); };
    for (let k = 0; k < a.length; k += 9) { const q = (r, o) => [r[k + o], r[k + o + 1], r[k + o + 2]]; del(q(a, 0), q(a, 3), q(a, 6), q(n, 0), q(n, 3), q(n, 6), D); }
  }
  // y = undersidan för lådor och cylindrar
  lada(f, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) { const m = mjuklada(w, h, d); return m ? this.lagg(m, f, x, y + h / 2, z, rx, ry, rz) : this.lagg(LADA, f, x, y + h / 2, z, rx, ry, rz, w, h, d); }
  rundlada(f, x, y, z, w, h, d, r = 0.2, ry = 0) { const s = new T.Shape(), a = w / 2 - r, b = d / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2); const kk = `S${w},${h},${d},${r}`, g = LOW ? skiva(s, h) : cache.get(kk) || skiva(s, h); if (!LOW) cache.set(kk, g); return this.lagg(g, f, x, y + h, z, Math.PI / 2, 0, ry); }
  // rund kant runt en rektangel (bassängkant)
  kant(f, x, y, z, w, h, d, t = 0.4, r = 0.6) {
    const form = (s, W, D, R) => { const a = W / 2 - R, b = D / 2 - R; s.absarc(a, b, R, 0, Math.PI / 2); s.absarc(-a, b, R, Math.PI / 2, Math.PI); s.absarc(-a, -b, R, Math.PI, Math.PI * 1.5); s.absarc(a, -b, R, Math.PI * 1.5, Math.PI * 2); return s; };
    const s = form(new T.Shape(), w, d, r); s.holes.push(form(new T.Path(), w - 2 * t, d - 2 * t, Math.max(.05, r - t)));
    return this.lagg(LOW ? skiva(s, h) : (cache.get(`K${w},${h},${d},${t},${r}`) || cache.set(`K${w},${h},${d},${t},${r}`, skiva(s, h)).get(`K${w},${h},${d},${t},${r}`)), f, x, y + h, z, Math.PI / 2);
  }
  cyl(f, x, y, z, r1, h, r2 = r1, n = 8, rx = 0, rz = 0, ry = 0) { return this.lagg(new T.CylinderGeometry(r2, r1, h, n), f, x, y + h / 2, z, rx, ry, rz); }
  klot(f, x, y, z, r, d = 1, sx = 1, sy = 1, sz = 1) { return this.lagg(new T.IcosahedronGeometry(r, d), f, x, y, z, 0, 0, 0, sx, sy, sz); }
  ring(f, x, y, z, R, r, rx = Math.PI / 2, n = 12, m = 6, ry = 0) { return this.lagg(new T.TorusGeometry(R, r, m, n), f, x, y, z, rx, ry); }
  strut(f, a, b, r = .05, n = 5) { if (!LOW) n = Math.max(5, n); const d = new T.Vector3().subVectors(b, a), l = d.length(); q.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); const r0 = new T.Euler().setFromQuaternion(q); return this.lagg(new T.CylinderGeometry(r, r, l, n), f, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, r0.x, r0.y, r0.z); }
  tri(f, a, b, d) { c.set(f); if (!LOW) { this.tr.push(this.p.length); this.nn.push(0, 1, 0, 0, 1, 0, 0, 1, 0); } for (const k of [a, b, d]) { v.set(...k).applyMatrix4(this.bas); this.p.push(v.x, v.y, v.z); this.f.push(c.r, c.g, c.b); } return this; }
  yta(f, a, b, d, g) { return this.tri(f, a, b, d).tri(f, a, d, g); }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.f, 3)); if (LOW) g.computeVertexNormals(); else { const N = new Float32Array(this.nn); if (this.tr.length) { const P = new Float32Array(this.tr.length * 9); this.tr.forEach((o, i) => { for (let k = 0; k < 9; k++) P[i * 9 + k] = this.p[o + k]; }); const h = new T.BufferGeometry(); h.setAttribute('position', new T.BufferAttribute(P, 3)); mjuka(h); const M = h.attributes.normal.array; this.tr.forEach((o, i) => { for (let k = 0; k < 9; k++) N[o + k] = M[i * 9 + k]; }); } g.setAttribute('normal', new T.BufferAttribute(N, 3)); if (this.ao) hornskugga(this.p, N, g.attributes.color.array, this.ao); } return g; }
  // svarvad form: profil [[radie, höjd] …] nerifrån och upp
  svarv(f, x, y, z, prof, n = 12, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) { const k = 'V' + n + prof.join(); let g = cache.get(k); if (!g) cache.set(k, g = new T.LatheGeometry(prof.map(([r, h]) => new T.Vector2(Math.max(.0005, r), h)), LOW ? n : Math.round(n * (FIN ? 2 : 1.1)))); return this.lagg(g, f, x, y, z, rx, ry, rz, sx, sy, sz); }
  // slang genom en rad punkter
  slang(f, p, r, n = 7) { const c = new T.CatmullRomCurve3(p.map((q) => new T.Vector3(...q))), R = typeof r === 'function' ? r : () => r, m = Math.max(2, (p.length - 1) * (LOW ? 2 : 4)), F = c.computeFrenetFrames(m, false), ri = []; for (let i = 0; i <= m; i++) { const o = c.getPoint(i / m), q = []; for (let j = 0; j < n; j++) { const a = j / n * 6.28319, C = Math.cos(a) * R(i / m), S = Math.sin(a) * R(i / m); q.push([o.x + F.normals[i].x * C + F.binormals[i].x * S, o.y + F.normals[i].y * C + F.binormals[i].y * S, o.z + F.normals[i].z * C + F.binormals[i].z * S]); } ri.push(q); } const g = (u) => (typeof f === 'function' ? f(u) : f); for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) this.yta(g((i + .5) / m), ri[i][j], ri[i][(j + 1) % n], ri[i + 1][(j + 1) % n], ri[i + 1][j]); return this; }
  nat(mat = MAT.fast) { const m = new T.Mesh(this.geo(), mat); m.castShadow = mat !== MAT.glas; m.receiveShadow = true; return m; }
}
const LADA = new T.BoxGeometry(1, 1, 1);
// Mid och high: fysiska material. Högsta stilen får ytor ritade i skuggaren: gräs, ådrat trä, sten, blank plast.
const BRUS = `float hs(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float br(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z); }
`;
export function yta(o = {}, hud = 0) {
  if (LOW) return new T.MeshLambertMaterial({ vertexColors: true, ...o }); const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: HIGH ? .5 : .7, metalness: 0, envMapIntensity: HIGH ? .85 : .6, ...o });
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'varying vec3 vW; varying vec3 vNW;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wp = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        wp = instanceMatrix * wp;
      #endif
      vW = (modelMatrix * wp).xyz; vNW = mat3(modelMatrix) * objectNormal;`);
    s.fragmentShader = 'varying vec3 vW; varying vec3 vNW; float gT, gK, gG, gP;\n' + BRUS + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 q = diffuseColor.rgb; float mx = max(q.r,max(q.g,q.b)), mn = min(q.r,min(q.g,q.b)), sa = (mx-mn)/max(mx,.001);
        gG = step(q.r*1.12, q.g) * step(q.b*1.5, q.g) * step(.3, sa); gT = step(q.g*1.18, q.r) * step(q.b*1.7, q.g) * step(q.r, .78) * step(.12, q.r); gK = (1.-gG) * (1.-gT) * step(sa, .42) * smoothstep(.3,.6,mx); ${hud ? 'gG = 0.; gT = 0.; gK = 0.;' : ''} gP = (1.-gG)*(1.-gT)*(1.-gK);
        float stor = br(vW*.55), mellan = br(vW*3.1); q *= .93 + .14*stor;
        ${HIGH ? `if (gG > .5) { float f = br(vec3(vW.x*22., vW.y*9., vW.z*22.)), f2 = br(vec3(vW.x*61.,vW.y*20.,vW.z*61.)); q *= .62 + .42*f + .34*f2; q = mix(q, q*vec3(1.18,1.05,.62), smoothstep(.55,.9,mellan)*.45); }
        if (gT > .5) { vec3 a = abs(vNW); float l = br(vec3(vW.x*2.2+vW.z*26.*step(.5,a.y), vW.y*2.2, vW.z*4.+vW.x*22.*step(.5,a.z))), r = sin((l*7.+br(vW*vec3(3.,1.,14.))*3.)*3.1); q *= .78 + .2*l + .1*r; }
        if (gK > .5) { float k = br(vW*34.), k2 = br(vW*9.); q *= .9 + .1*k + .06*k2; }` : `if (gG > .5) q *= .9 + .2*br(vec3(vW.x*7.,vW.y*4.,vW.z*7.));`}
        float mark = smoothstep(-.05,.55,vW.y); q *= mix(mix(.72,1.,mark), 1., step(.75, abs(vNW.y))); float gra = dot(q, vec3(.3,.59,.11)); diffuseColor.rgb = max(mix(vec3(gra), q, 1.16), 0.); }`)
      .replace('#include <opaque_fragment>', `{ vec3 vd = normalize(vViewPosition); float fr = pow(1. - clamp(dot(normal, vd), 0., 1.), 3.2); outgoingLight += fr * vec3(.62,.86,1.) * ${hud ? '.1' : '.16*(1.-gG*.6)'}; outgoingLight += diffuseColor.rgb * vec3(1.,.8,.55) * .1 * clamp(-vNW.y*.6+.25, 0., 1.); }\n#include <opaque_fragment>`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = ${HIGH ? 'gG*.92 + gT*.62 + gK*.55 + gP*' + (hud ? '.62' : '.24') : 'gG*.8 + gT*.62 + gK*.5 + gP*' + (hud ? '.72' : '.34')};`)
      .replace('#include <normal_fragment_maps>', !HIGH ? '#include <normal_fragment_maps>' : `#include <normal_fragment_maps>
        { float h = gG*(br(vec3(vW.x*30.,vW.y*12.,vW.z*30.)))*.05 + gK*br(vW*26.)*.0015 + gT*br(vec3(vW.x*4.,vW.y*4.,vW.z*30.))*.012; vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1); vec3 gr = sign(det)*(dFdx(h)*r1 + dFdy(h)*r2); normal = normalize(abs(det)*normal - gr); }`);
  }; m.customProgramCacheKey = () => STIL + hud + (o.side || '') + (o.transparent ? 't' : ''); return m;
}
export const MAT = {
  fast: yta(), hud: LOW ? null : yta({}, 1), tva: yta({ side: T.DoubleSide }),
  glas: LOW ? new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, transparent: true, opacity: 0.42, depthWrite: false }) : new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, transparent: true, opacity: HIGH ? .34 : .4, depthWrite: false, roughness: HIGH ? .06 : .25, envMapIntensity: 1.4 }),
};
// ---------- vattnet: ljusa solstrimmor (celler) som rör sig ----------
export const TID = { value: 0 };
const CELL = `
uniform float uTid; varying vec2 vV; varying float vK;
vec2 slump2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
float cell(vec2 x){ vec2 n=floor(x),f=fract(x); float a=8.,b=8.; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j)),o=slump2(n+g); o=.5+.42*sin(uTid*1.1+6.2831*o); float d=length(g+o-f); if(d<a){b=a;a=d;}else if(d<b)b=d; } return b-a; }`;
export function vattenMat({ djup = 0x18a4d8, ljus = 0x5fdcf0, skala = 1, strom = 0, linje = .85, strand = 0 } = {}) {
  if (!LOW) return finVatten({ djup, ljus, skala, strom, linje, strand }); const m = new T.MeshLambertMaterial({ color: djup });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTid = TID; s.uniforms.uLjus = { value: new T.Color(ljus) };
    s.vertexShader = 'varying vec2 vV; varying float vK;\n' + (strom ? 'attribute vec2 flode;\n' : '') + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${strom ? 'vV = flode; vK = 1.0;' : 'vec4 wq = modelMatrix * vec4(position,1.0); vV = wq.xz; vK = 1.0;'}`);
    s.fragmentShader = CELL + '\nuniform vec3 uLjus;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec2 w = vV * ${skala.toFixed(2)}; ${strom ? `w.y -= uTid * ${strom.toFixed(2)};` : 'w += .12*sin(w.yx*1.7+uTid*.6);'}
      float c0 = cell(w); float l = 1.0 - smoothstep(.03,.13,c0);
      diffuseColor.rgb = mix(diffuseColor.rgb, uLjus, .35*smoothstep(.0,.7,c0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), l*${linje.toFixed(2)}*.55);`);
  };
  m.customProgramCacheKey = () => `v${skala}_${strom}_${linje}`;
  return m;
}
// Mid och high: vatten med riktig spegling av himlen, krusningar som vrider ljuset och solnät på botten.
// skummet: i bassängerna längs kanten (avståndet till en rundad ruta), i havet som vågor som drar upp på stranden
export const STRAND = { grund: { value: new T.Color(0x8af0e2) }, skum: { value: new T.Color(0xffffff) } };
const KANTKOD = `
      if (vL.z > .01) { vec2 q = abs(vL.xy) - (vL.zw - vLr); float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - vLr; float g = vag(vV*1.7)*.16; diffuseColor.rgb = mix(diffuseColor.rgb, uLjus, .5*smoothstep(-.75, 0., d)); float sk2 = smoothstep(-.1-g, -.05-g, d); float bub = smoothstep(.3,.55, br(vec3(vV*11., uTid*.5))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), sk2*(.5+.4*bub)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), .32*(smoothstep(-.3-g,-.27-g,d)-smoothstep(-.25-g,-.22-g,d))); }`;
const STRANDKOD = `
      { vec2 p = vV - vec2(18., 23.), AB = vec2(27.2, 31.2), u = abs(p)/AB; float k = pow(pow(u.x,3.636)+pow(u.y,3.636), .275); vec2 c = sign(p)*pow(u/max(k,1e-3), vec2(1.818)); float a = atan(c.y, c.x), b = 1.+.05*sin(a*3.+1.)+.035*sin(a*7.), s = (k/b-1.)*29.; float n = br(vec3(vV*.45, uTid*.18)), n2 = br(vec3(vV*1.9, uTid*.5));
        diffuseColor.rgb = mix(uGrund + nat*.12, diffuseColor.rgb, smoothstep(-.5, 9.+n*5., s)); float puls = sin(uTid*.75+a*5.)*.32; float f1 = 1.-smoothstep(.0,.34,abs(s-.15-n*.7-puls)-.16-n2*.22); float s2 = fract(uTid*.055+n*.12), r2 = 6.2*(1.-s2); float f2 = (1.-smoothstep(.0,.16,abs(s-r2-n*1.5)-.05))*smoothstep(0.,.25,s2)*smoothstep(.42,.6,n2+.22); float s3 = fract(uTid*.055+.5+n*.12), r3 = 6.2*(1.-s3); f2 = max(f2, (1.-smoothstep(.0,.16,abs(s-r3-n*1.5)-.05))*smoothstep(0.,.25,s3)*smoothstep(.42,.6,n2+.22)); diffuseColor.rgb = mix(diffuseColor.rgb, uSkum, clamp(f1*.92+f2*.6,0.,.95)); }`;
function finVatten({ djup, ljus, skala, strom, linje, strand }) {
  const m = new T.MeshStandardMaterial({ color: djup, roughness: HIGH ? .05 : .16, metalness: 0, envMapIntensity: HIGH ? 1.5 : 1 });
  m.onBeforeCompile = (s) => { s.uniforms.uTid = TID; s.uniforms.uLjus = { value: new T.Color(ljus) }; s.uniforms.uSiffror = { value: new T.Vector3(skala, strom, linje * (HIGH ? .34 : .3)) };
    s.vertexShader = 'varying vec2 vV; varying float vK; attribute vec4 lok; attribute float lokr; varying vec4 vL; varying float vLr;\n' + (strom ? 'attribute vec2 flode;\n' : '') + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${strom ? 'vV = flode; vK = 1.0;' : 'vec4 wq = modelMatrix * vec4(position,1.0); vV = wq.xz; vK = 1.0;'} vL = lok; vLr = lokr;`);
    s.uniforms.uGrund = STRAND.grund; s.uniforms.uSkum = STRAND.skum; s.fragmentShader = CELL + BRUS + `\nvarying vec4 vL; varying float vLr; uniform vec3 uLjus, uGrund, uSkum, uSiffror; float vag(vec2 p){ return br(vec3(p*2.3, uTid*.9))*.6 + br(vec3(p*5.7+3., uTid*1.5))*.28${HIGH ? ' + br(vec3(p*13., uTid*2.2))*.12' : ''}; }\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec2 w = vV * uSiffror.x; ${strom ? `w.y -= uTid * uSiffror.y;` : ''} vec2 wv = w + .22*vec2(vag(w*.8), vag(w.yx*.8+7.)); float c0 = cell(wv*${HIGH ? '1.25' : '1.'}); float nat = pow(1.-smoothstep(.0,.${HIGH ? '34' : '26'},c0), ${HIGH ? '2.6' : '1.8'});
      float vh = vag(w); diffuseColor.rgb = mix(diffuseColor.rgb*${HIGH ? '.82' : '.95'}, uLjus, .3*vh + .2); diffuseColor.rgb += nat*uSiffror.z; ${strom ? 'float sk = smoothstep(.62,.9,br(vec3(w.x*3.,w.y*1.1,uTid*.4))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), sk*.55);' : ''}${strand ? STRANDKOD : KANTKOD}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float e = .04; float a = vag(w), bx = vag(w+vec2(e,0.)), by = vag(w+vec2(0.,e)); vec3 u = normalize(dFdx(-vViewPosition)), v = normalize(cross(normal,u)); normal = normalize(normal - (u*(bx-a) + v*(by-a))/e*${HIGH ? '.16' : '.09'}); }`); };
  m.customProgramCacheKey = () => `g${STIL}${strom ? 1 : 0}_${strand}`   /* samma program för alla bassänger, siffrorna är inställningar */; return m;
}
export const VATTEN = { pool: vattenMat({}), kana: vattenMat({ djup: 0x3cc0ea, ljus: 0xa9f0ff, skala: 1.5, strom: 5 }), flod: vattenMat({ djup: 0x18a4d8, skala: 1.0 }), hav: vattenMat({ djup: 0x1b9fd0, ljus: 0x3cc9e0, skala: .33, linje: .5, strand: 1 }), varm: vattenMat({ djup: 0x2bc2c9, ljus: 0x9ff5e6, skala: 1.8 }) };
