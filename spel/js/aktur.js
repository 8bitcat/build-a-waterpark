// Åk din egen kana: kameran sitter på badringen, fingret styr i sidled, mynten ligger i spår längs banan.
import { T, Form, MAT} from './form.js';
import { LOW } from './form.js';
import { ram, stjarna } from './modell.js';
import { KANOR, RINGAR } from './data.js';
const TAKT = .6, klamp = (v, a, b) => Math.max(a, Math.min(b, v));
export class Aktur {
  constructor(varld, sim, sag) { this.v = varld; this.sim = sim; this.sag = sag; this.pa = false; this.M = new T.Matrix4(); }
  // o: { ring, skugga }. Skuggan är ens eget bästa åk: [s, u] var femte tiondel
  start(k, myntvarde, anka, o = {}) {
    const v = this.v; this.k = k; this.b = k.b; this.r = ram(k.b); this.t = this.framfor(k); this.u = 0; this.uv = 0; this.vill = 0; this.tagna = 0; this.varde = myntvarde; this.pa = true; this.fas = 'aker'; this.last = null; this.ankTagen = false; this.skak = 0; this.o = o; this.turbo = 0; this.ur = 0; this.rader = 0; this.knuffar = 0; this.logg = []; this.grupp = [];
    this.R = KANOR[k.typ].r; this.vid = KANOR[k.typ].form === 'ror' ? 1.5 : this.R > .9 ? .95 : 1.15;
    v.fri = false; v.P.clear(); v.pa.styr = (p, h) => this.styr(p, h); this.kamF = v.kam.fov; v.kam.fov = 76; v.kam.updateProjectionMatrix();
    this.laggMynt(anka); this.kropp(); this.framfore(); k.akT = 3.5;
    this.sag('start', { antal: this.mynt.length });
  }
  // åkturen börjar framför tornets golv och stolpar, annars fyller de bilden
  framfor(k) { const q = k.b.p.find((p) => Math.max(Math.abs(p.x - k.x - 1), Math.abs(p.z - k.z - 1)) > 1.25); return q && q.s < k.b.langd * .3 ? q.tid : 0; }
  // gästen framför: åker långsammare, så att man hinner ikapp och knuffas
  framfore() { const L = this.b.langd; this.fr = L > 24 ? { s: this.vid_s(this.t) + 7, u: .2, v: 1, hit: 0, g: { id: 7, fro: Math.random(), sort: 'ton', skala: .92, typ: 0 } } : null; this.v.gub.extra = []; if (this.o.skugga) { const m = this.gubbe.clone(); m.material = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .34, depthWrite: false }); m.castShadow = false; this.spoke = m; this.v.scen.add(m); } else this.spoke = null; }
  vid_s(t) { const q = this.b.p.find((p) => p.tid >= t); return q ? q.s : 0; }
  vid_(s) { const P = this.b.p, i = klamp(Math.floor(s / .5), 0, P.length - 1); return P[i].v; }
  stegFramfor(dt, s, tid) {
    const f = this.fr; if (!f) return; f.hit = Math.max(0, f.hit - dt); f.s += this.vid_(f.s) * dt * TAKT * (f.hit > 0 ? 1.55 : .6); f.u += (Math.sin(tid * 1.4) * .35 - f.u) * dt * 2;
    if (f.s > this.b.langd - .5) { this.fr = null; this.v.gub.extra = []; const p = this.b.pool; this.v.plask(p.x + 2, .3, p.z + 2, 30); return; }
    if (f.s - s < 1.6 && f.hit <= 0) { f.hit = 1.5; this.uv += (this.u >= f.u ? 1 : -1) * 6; this.knuffar++; this.sag('knuff', { n: this.knuffar }); const q = this.punkt(f.s, f.u, .3); for (let i = 0; i < 16; i++) this.v.part(q.p.x, q.p.y, q.p.z, (Math.random() - .5) * 4, 1.5 + Math.random() * 2, (Math.random() - .5) * 4, .5, i % 2 ? 0xffffff : 0xa8ecff, .7, 7); }
    const q = this.punkt(f.s, f.u, .02), r = Math.atan2(q.fram.x, q.fram.z); this.v.gub.extra = [{ g: f.g, x: q.p.x, y: q.p.y - .22, z: q.p.z, r: r + (f.hit > 0 ? Math.sin(f.hit * 9) * .9 : 0), luta: Math.asin(-q.fram.y) - .25, benA: -1.45, armU: f.hit > 0 ? 2.7 : 1.9, ring: 1 }];
  }
  // som punkt, men fortsätter rakt fram förbi banans slut så att kameran aldrig siktar på sig själv
  sikte(s, u, h) { const L = this.b.langd, q = this.punkt(Math.min(L, s), u, h); if (s > L) q.p.addScaledVector(q.fram, s - L); return q; }
  // punkt på banan: s = meter från toppen, u = sidled −1…1, h = höjd över botten
  punkt(s, u, h) { const i = klamp(s / .5, 0, this.r.length - 1.001), n = Math.floor(i), f = i - n, a = this.r[n], b = this.r[n + 1], L = (x, y) => x.clone().lerp(y, f), v = u * this.vid; const p = L(a.p, b.p), sid = L(a.s, b.s).normalize(), upp = L(a.u, b.u).normalize(), fram = L(a.t, b.t).normalize(); const ner = sid.clone().multiplyScalar(-Math.sin(v)).addScaledVector(upp, Math.cos(v)); p.addScaledVector(sid, Math.sin(v) * this.R).addScaledVector(upp, (1 - Math.cos(v)) * this.R - .1).addScaledVector(ner, h); return { p, upp: ner, fram, sid }; }
  laggMynt(anka) {
    this.mynt = []; const L = this.b.langd; let u = 0, fas = this.o.fro ? this.o.fro * 2.1 : Math.random() * 6;
    for (let s = 5; s < L - 3; s += 5.2) { fas += 1.15; const u2 = Math.sin(fas) * .72; const g = this.grupp.length; let n = 0; for (let j = 0; j < 5 && s + j * .62 < L - 2; j++) { this.mynt.push({ s: s + j * .62, u: u + (u2 - u) * j / 4, g }); n++; } this.grupp.push({ n, t: 0 }); u = u2; }
    if (anka) { const m = this.mynt[Math.floor(this.mynt.length * .7)]; if (m) { m.anka = 1; this.grupp[m.g].n--; } }
    // räfflat guldmynt med upphöjd kant och stjärna på båda sidor
    const f = new Form(); f.bas.makeRotationX(Math.PI / 2); f.svarv(0xf7ae1c, 0, -.032, 0, [[0, .008], [.112, .008], [.118, 0], [.14, 0], [.15, .01], [.15, .054], [.14, .064], [.118, .064], [.112, .056], [0, .056]], LOW ? 12 : 22); if (!LOW) for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832; f.lada(0xffd75a, Math.cos(a) * .149, -.022, Math.sin(a) * .149, .008, .044, .018, -a); }
    for (const s of [1, -1]) { f.bas.makeRotationX(s * Math.PI / 2).multiply(new T.Matrix4().makeTranslation(0, .026, 0)).multiply(new T.Matrix4().makeRotationX(-Math.PI / 2)); stjarna(f, 0, 0, 0, .088, 0xffe88a); } f.bas.identity(); const g = f.geo(); g.translate(0, 0, 0);
    this.im = new T.InstancedMesh(g, (LOW ? new T.MeshLambertMaterial({ vertexColors: true, emissive: 0x6a4a00 }) : new T.MeshStandardMaterial({ vertexColors: true, emissive: 0xa86a00, metalness: .1, roughness: .28 })), this.mynt.length); this.im.frustumCulled = false; this.v.scen.add(this.im);
    this.ank = null; if (anka) { this.v.ankMall ||= this.sag('ankmodell'); this.ank = this.v.ankMall; if (this.ank) { this.ank.scale.setScalar(.42); this.v.scen.add(this.ank); } }
  }
  kropp() {   // badringen och fötterna längst ner i bild
    const f = new Form(); f.lagg(new T.TorusGeometry(.34, .105, LOW ? 8 : 14, LOW ? 18 : 40), (x, y) => (Math.floor(Math.atan2(y, x) / .7854 + 8) % 2 ? RINGAR[this.o.ring || 0][1] : RINGAR[this.o.ring || 0][0]), 0, 0, 0, Math.PI / 2); for (const s of [-1, 1]) f.slang(0xfff3da, [[s * .4, .05, -.17], [s * .47, .12, -.07], [s * .47, .12, .07], [s * .4, .05, .17]], .016, 7);
    // benen: badshorts, lår, knä, smalben och fot med tår
    const H = 0xf0b994, HL = 0xf9cdab; for (const s of [-1, 1]) { f.slang(H, [[s * .1, .1, -.02], [s * .115, .17, -.24], [s * .118, .165, -.36], [s * .112, .1, -.52], [s * .11, .06, -.66]], (u) => .064 - .02 * u + .01 * Math.exp(-((u - .5) ** 2) * 60), LOW ? 7 : 14);
      f.slang((u) => (u > .82 ? 0xffffff : 0x2f9bff), [[s * .1, .1, .06], [s * .108, .145, -.12], [s * .112, .168, -.22]], (u) => .078 + .006 * u, LOW ? 7 : 14); f.klot(H, s * .112, .1, -.7, .05, 2, .95, 1.5, .85); f.klot(HL, s * .112, .075, -.675, .045, 1, .95, .9, .9); for (let i = 0; i < 5; i++) f.klot(HL, s * (.083 + i * .0145), .163 - i * .006 - (i ? .004 : 0), -.712, i ? .0155 - i * .001 : .021, 1, 1, 1, 1.1); }
    this.gubbe = f.nat(MAT.hud || MAT.fast); this.gubbe.castShadow = false; this.v.scen.add(this.gubbe);
  }
  styr(p, h) { if (this.fas === 'repris') { if (h === 'ner' && this.rt > .4) this.slut(false); return; } if (h === 'ner') this.last = p.x; else if (h === 'dra' && this.last !== null) { this.vill = klamp(this.vill + (p.x - this.last) / (innerWidth * .3), -1, 1); this.last = p.x; } else if (h === 'upp') this.last = null; }
  steg(dt, tid) {
    if (!this.pa) return; const v = this.v, kam = v.kam;
    if (this.fas === 'dyker') { this.t += dt; const u = Math.min(1, this.t / .55); kam.position.lerpVectors(this.fran, this.till, u); kam.position.y = this.fran.y + (this.till.y - this.fran.y) * u * u + Math.sin(u * Math.PI) * .25; this.gubbe.position.copy(kam.position).add(this.ner); if (u >= 1) this.repris(); return; }
    if (this.fas === 'repris') { this.stegRepris(dt, tid); return; }
    this.ur += dt; this.turbo = Math.max(0, this.turbo - dt * .8); this.t += dt * TAKT * (1 + .3 * Math.min(1, this.turbo)); const P = this.b.p; let i = this.i || 1; if (P[i - 1]?.tid > this.t) i = 1; while (i < P.length - 1 && P[i].tid < this.t) i++; this.i = i;
    const a = P[i - 1], c = P[i], f = klamp((this.t - a.tid) / Math.max(1e-4, c.tid - a.tid), 0, 1), s = a.s + (c.s - a.s) * f, fart = a.v + (c.v - a.v) * f, kr = a.k + (c.k - a.k) * f;
    // fingret drar, kurvan trycker utåt
    const tryck = klamp(-kr * fart * fart / 9.8 * .55, -.55, .55); this.uv += ((this.vill * .92 + tryck * .35 - this.u) * 46 - this.uv * 10) * dt; this.u = klamp(this.u + this.uv * dt, -1, 1);
    const q = this.punkt(s, this.u, .66), fr = this.sikte(s + 2.6, this.u * .75, .5); this.skak = this.skak * .9 + (Math.random() - .5) * fart * .0009;
    kam.position.copy(q.p); kam.position.y += this.skak; kam.up.copy(q.upp).lerp(new T.Vector3(0, 1, 0), .35).normalize(); kam.lookAt(fr.p); kam.fov = 72 + Math.min(16, fart * 1.2) + Math.min(1, this.turbo) * 7; kam.updateProjectionMatrix();
    // bitarna: virveln gungar runt, hoppet lyfter, tunneln drar
    const bn = this.b.bitar?.find((x) => Math.abs(x.s - s) < x.h); if (bn) { const x = (s - bn.s) / bn.h; if (bn.t === 'virvel') { const fr2 = kam.getWorldDirection(new T.Vector3()); kam.rotateZ(Math.sin((x + 1) * Math.PI) * .62); void fr2; } else if (bn.t === 'hopp' && x > -.1) kam.position.y += Math.sin((x + .1) / 1.1 * Math.PI) * .55; if (this.bitNu !== bn) this.sag('bit', { t: bn.t }); } this.bitNu = bn;
    const g = this.sikte(s + .32, this.u, .12); this.gubbe.position.copy(g.p); this.gubbe.quaternion.setFromRotationMatrix(this.M.lookAt(g.p, this.sikte(s + 1.32, this.u, .12).p, g.upp)); this.gubbe.rotateZ(-this.uv * .05);
    this.stegFramfor(dt, s, tid); if (this.ur * 5 >= this.logg.length) this.logg.push([+s.toFixed(1), +this.u.toFixed(2)]);
    if (this.spoke) { const S = this.o.skugga, x = this.ur * 5, i = Math.min(S.length - 1, x | 0), j = Math.min(S.length - 1, i + 1), d = x - (x | 0), ss = S[i][0] + (S[j][0] - S[i][0]) * d, us = S[i][1] + (S[j][1] - S[i][1]) * d, p = this.sikte(ss, us, .12); this.spoke.visible = ss > s + .7 || ss < s - .5; this.spoke.position.copy(p.p); this.spoke.quaternion.setFromRotationMatrix(this.M.lookAt(p.p, this.sikte(ss + 1, us, .12).p, p.upp)); }
    // mynten
    const N = this.M; this.mynt.forEach((m, j) => {
      if (!m.tag) { const nar = Math.abs(m.s - s - .35) < .55 && Math.abs(m.u - this.u) < (m.anka ? .42 : .36); if (nar) { m.tag = tid; if (m.anka) { this.ankTagen = true; this.sag('anka'); } else { this.tagna++; const q2 = this.punkt(m.s, m.u, .35).p; for (let i = 0; i < 7; i++) v.part(q2.x, q2.y, q2.z, (Math.random() - .5) * 2.4 + q.fram.x * fart * .6, .8 + Math.random() * 1.6, (Math.random() - .5) * 2.4 + q.fram.z * fart * .6, .38, i % 2 ? 0xfff3b0 : 0xffc93c, .45, 4); this.sag('mynt', { n: this.tagna }); const G = this.grupp[m.g]; if (++G.t === G.n && G.n > 3) { this.rader++; this.turbo = 1.3; this.sag('rad', { n: this.rader }); } } } }
      const d = m.tag ? (tid - m.tag) * 4 : 0, o = this.punkt(m.s, m.u, .3 + d * .6); const sk = m.anka ? 0 : Math.max(0, 1 - d); N.makeRotationY(tid * 4 + j * .5).scale(new T.Vector3(sk, sk, sk)).setPosition(o.p); this.im.setMatrixAt(j, N);
      if (m.anka && this.ank) { this.ank.visible = !m.tag; this.ank.position.copy(o.p); this.ank.rotation.y = tid * 2; }
    }); this.im.instanceMatrix.needsUpdate = true;
    if (Math.random() < fart * dt * 5) { const w = this.punkt(s + .7 + Math.random() * .5, this.u + (Math.random() < .5 ? -.35 : .35), .1); v.part(w.p.x, w.p.y, w.p.z, (Math.random() - .5) * 1.4 + q.fram.x * fart * .5, 1.2 + Math.random(), (Math.random() - .5) * 1.4 + q.fram.z * fart * .5, .4, Math.random() < .5 ? 0xffffff : 0xa8ecff, .4 + Math.random() * .35, 6); }
    this.sag('hud', { fart: fart * 3.6, del: s / this.b.langd, n: this.tagna, v: fart / 14 });
    if (this.t >= P[P.length - 1].tid) { this.fas = 'dyker'; this.t = 0; this.fran = kam.position.clone(); this.ner = this.gubbe.position.clone().sub(kam.position); const p = this.b.pool; this.till = new T.Vector3(p.x + 2 - (p.x + 2 - this.fran.x) * .25, .32, p.z + 2 - (p.z + 2 - this.fran.z) * .25); v.plask(p.x + 2, .3, p.z + 2, 60); this.sag('plask'); }
  }
  // reprisen: de sista metrarna från sidan, med åkaren i ringen
  repris() {
    this.fas = 'repris'; this.rt = 0; const P = this.b.p, e = P[P.length - 1], p = this.b.pool, c = new T.Vector3(p.x + 2, .3, p.z + 2), dx = c.x - e.x, dz = c.z - e.z, l = Math.hypot(dx, dz) || 1, v = this.v; this.rT = Math.max(0, e.tid - 1.7); this.rs = e.tid - this.rT; this.gubbe.visible = false; if (this.im) this.im.visible = false; if (this.spoke) this.spoke.visible = false; if (this.ank) this.ank.visible = false;
    // välj den plats där inget står i vägen: parken runt poolen läggs i ett grovt rutnät (.3 m), sedan följs siktlinjerna i det
    const nat = this.rutnat(c), pt = (s) => this.punkt(Math.max(0, this.b.langd - s), 0, .5).p, sx = -dz / l, sz = dx / l, mal = [[c.clone().setY(.7), 4], [c.clone().setY(1.1), 3], [pt(.5), 2], [pt(2.5), 1.5], [pt(4), 1], [pt(6), .7], [pt(8), .5]]; for (const s of [-1, -.5, .5, 1]) mal.push([new T.Vector3(c.x + sx * s, .7, c.z + sz * s), 1.5]);
    let b = null, bp = 1e9; const bas = Math.atan2(dz, dx); for (const [y, R] of [[4.4, 8], [6.2, 8], [8, 7], [9.5, 5]]) for (let i = 0; i < 24; i++) { const v = (i + .5) / 24 * 6.283, k = new T.Vector3(c.x + Math.cos(bas + v) * R, y, c.z + Math.sin(bas + v) * R); let n = y * .12 + Math.abs(Math.cos(v - .6)) * .5; for (const [m, vikt] of mal) if (nat(m, k)) n += vikt; if (n < bp) { bp = n; b = k; } }
    this.rk = b; this.rbp = bp; this.rc = c; v.kam.fov = 56; v.kam.updateProjectionMatrix(); this.rg = { id: 3, fro: .137, sort: 'ton', skala: 1, typ: 0, stil: { hud: 0xe8b088, har: 0xd2502a, byxa: 0x2f9bff, kropp: 0xe8b088, lang: 0 } }; this.rp = 0; this.sag('repris');
  }
  // (a, b) → sant om något skymmer sikten mellan punkterna, den sista delen bakom kameran räknas med
  rutnat(c) {
    const C = .3, N = 72, H = 38, X = c.x - N * C / 2, Z = c.z - N * C / 2, g = new Uint8Array(N * N * H), M = new T.Matrix4(), I = new T.Matrix4(), K = new T.Sphere(), rad = N * C * .5;
    const satt = (x, y, z) => { const i = (x - X) / C | 0, j = y / C | 0, k = (z - Z) / C | 0; if (x > X && z > Z && y > 0 && i < N && k < N && j < H) g[(j * N + k) * N + i] = 1; };
    for (const { g: grupp } of this.v.nat.values()) grupp.traverse((o) => {
      if (!o.isMesh || !o.visible || !o.geometry.attributes.position) return; const G = o.geometry, p = G.attributes.position, ix = G.index; if (!G.boundingSphere) G.computeBoundingSphere(); o.updateWorldMatrix(true, false);
      for (let q = 0; q < (o.isInstancedMesh ? o.count : 1); q++) {
        M.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(q, I); M.multiply(I); } K.copy(G.boundingSphere).applyMatrix4(M); if (Math.hypot(K.center.x - c.x, K.center.z - c.z) > K.radius + rad) continue;
        const e = M.elements, n = ix ? ix.count : p.count, V = new Float32Array(9);
        for (let i = 0; i < n; i += 3) {
          for (let j = 0; j < 3; j++) { const w = ix ? ix.getX(i + j) : i + j, x = p.getX(w), y = p.getY(w), z = p.getZ(w); V[j * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; V[j * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; V[j * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
          if (Math.abs(V[0] - c.x) > rad + 3 || Math.abs(V[2] - c.z) > rad + 3) continue;
          for (let j = 0; j < 3; j++) { const a = j * 3, b = (j + 1) % 3 * 3, x = V[b] - V[a], y = V[b + 1] - V[a + 1], z = V[b + 2] - V[a + 2], m = Math.min(60, Math.ceil(Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) / C)) || 1; for (let r = 0; r < m; r++) satt(V[a] + x * r / m, V[a + 1] + y * r / m, V[a + 2] + z * r / m); }
        }
      }
    });
    return (a, b) => { const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z, l = Math.hypot(x, y, z); for (let d = .8; d < l + .8; d += .22) { const f = d / l, i = (a.x + x * f - X) / C | 0, j = (a.y + y * f) / C | 0, k = (a.z + z * f - Z) / C | 0; if (i >= 0 && k >= 0 && j >= 0 && i < N && k < N && j < H && g[(j * N + k) * N + i]) return true; } return false; };
  }
  stegRepris(dt, tid) {
    this.rt += dt; const v = this.v, t = this.rt * .8, P = this.b.p, e = P[P.length - 1]; let x, y, z, o = {};
    if (t < this.rs) { let i = 1; while (i < P.length - 1 && P[i].tid < this.rT + t) i++; const s = P[i].s, q = this.punkt(s, 0, .02); x = q.p.x; y = q.p.y - .22; z = q.p.z; o = { luta: Math.asin(-q.fram.y) - .25 }; this.rr = Math.atan2(q.fram.x, q.fram.z); if (Math.random() < dt * 30) v.part(x, y + .3, z, (Math.random() - .5) * 2, 1.4, (Math.random() - .5) * 2, .4, 0xffffff, .7, 7); }
    else { const u = Math.min(1, (t - this.rs) / .55); x = e.x + (this.rc.x - e.x) * u; z = e.z + (this.rc.z - e.z) * u; y = e.y - .3 + Math.sin(u * Math.PI) * .7 - u * .35; if (u >= 1) { if (!this.rp) { this.rp = 1; v.plask(x, .3, z, 70); this.sag('plask'); } y = -.25 + Math.sin(tid * 5) * .05; } o = { luta: u < 1 ? -.3 : 0 }; }
    v.gub.extra = [{ g: this.rg, x, y, z, r: this.rr || 0, benA: -1.4, armU: 2.5 + Math.sin(tid * 9) * .3, ring: 1, ...o }]; const m = new T.Vector3(x, y + .6, z).lerp(this.rc, .1); (this.rm ||= m.clone()).lerp(m, 1 - Math.exp(-dt * 16)); v.kam.up.set(0, 1, 0); v.kam.position.copy(this.rk); v.kam.lookAt(this.rm); if (t > this.rs + 1.5) this.slut(false);
  }
  slut(avbruten) {
    if (!this.pa) return; this.pa = false; const v = this.v; v.gub.extra = null; this.rm = null; if (this.spoke) { v.scen.remove(this.spoke); this.spoke.material.dispose(); } v.scen.remove(this.im, this.gubbe); this.im.geometry.dispose(); this.im.dispose(); this.gubbe.geometry.dispose(); if (this.ank) v.scen.remove(this.ank); this.i = 1;
    v.fri = true; v.pa.styr = null; v.kam.up.set(0, 1, 0); v.kam.fov = this.kamF; v.kam.updateProjectionMatrix(); v.mal.set(this.b.pool.x + 2, 0, this.b.pool.z + 2); v.avst = 26; v.inom();
    this.sag('slut', { avbruten, k: this.k, tagna: this.tagna, antal: this.mynt.filter((m) => !m.anka).length, anka: this.ankTagen, rader: this.rader, knuffar: this.knuffar, tid: this.ur, logg: this.logg, langt: this.t });
  }
}
