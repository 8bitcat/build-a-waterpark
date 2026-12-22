// Åk din egen kana: kameran sitter på badringen, fingret styr i sidled, mynten ligger i spår längs banan.
import { T, Form, MAT } from './form.js';
import { ram } from './modell.js';
import { KANOR, SAKER } from './data.js';
const TAKT = .6, klamp = (v, a, b) => Math.max(a, Math.min(b, v));
export class Aktur {
  constructor(varld, sim, sag) { this.v = varld; this.sim = sim; this.sag = sag; this.pa = false; this.M = new T.Matrix4(); }
  start(k, myntvarde, anka) {
    const v = this.v; this.k = k; this.b = k.b; this.r = ram(k.b); this.t = this.framfor(k); this.u = 0; this.uv = 0; this.vill = 0; this.tagna = 0; this.varde = myntvarde; this.pa = true; this.fas = 'aker'; this.last = null; this.ankTagen = false; this.skak = 0;
    this.R = KANOR[k.typ].r; this.vid = KANOR[k.typ].form === 'ror' ? 1.5 : this.R > .9 ? .95 : 1.15;
    v.fri = false; v.P.clear(); v.pa.styr = (p, h) => this.styr(p, h); this.kamF = v.kam.fov; v.kam.fov = 76; v.kam.updateProjectionMatrix();
    this.laggMynt(anka); this.kropp(); k.akT = 3.5;
    this.sag('start', { antal: this.mynt.length });
  }
  // åkturen börjar framför tornets golv och stolpar, annars fyller de bilden
  framfor(k) { const q = k.b.p.find((p) => Math.max(Math.abs(p.x - k.x - 1), Math.abs(p.z - k.z - 1)) > 1.25); return q && q.s < k.b.langd * .3 ? q.tid : 0; }
  // som punkt, men fortsätter rakt fram förbi banans slut så att kameran aldrig siktar på sig själv
  sikte(s, u, h) { const L = this.b.langd, q = this.punkt(Math.min(L, s), u, h); if (s > L) q.p.addScaledVector(q.fram, s - L); return q; }
  // punkt på banan: s = meter från toppen, u = sidled −1…1, h = höjd över botten
  punkt(s, u, h) { const i = klamp(s / .5, 0, this.r.length - 1.001), n = Math.floor(i), f = i - n, a = this.r[n], b = this.r[n + 1], L = (x, y) => x.clone().lerp(y, f), v = u * this.vid; const p = L(a.p, b.p), sid = L(a.s, b.s).normalize(), upp = L(a.u, b.u).normalize(), fram = L(a.t, b.t).normalize(); const ner = sid.clone().multiplyScalar(-Math.sin(v)).addScaledVector(upp, Math.cos(v)); p.addScaledVector(sid, Math.sin(v) * this.R).addScaledVector(upp, (1 - Math.cos(v)) * this.R - .1).addScaledVector(ner, h); return { p, upp: ner, fram, sid }; }
  laggMynt(anka) {
    this.mynt = []; const L = this.b.langd; let u = 0, fas = Math.random() * 6;
    for (let s = 5; s < L - 3; s += 5.2) { fas += 1.15; const u2 = Math.sin(fas) * .72; for (let j = 0; j < 5 && s + j * .62 < L - 2; j++) this.mynt.push({ s: s + j * .62, u: u + (u2 - u) * j / 4 }); u = u2; }
    if (anka) { const m = this.mynt[Math.floor(this.mynt.length * .7)]; if (m) m.anka = 1; }
    const f = new Form(); f.cyl(0xffc93c, 0, -.03, 0, .15, .06, .15, 12, Math.PI / 2); f.cyl(0xfff0a8, 0, -.035, 0, .09, .07, .09, 10, Math.PI / 2); const g = f.geo(); g.translate(0, 0, 0);
    this.im = new T.InstancedMesh(g, new T.MeshLambertMaterial({ vertexColors: true, emissive: 0x6a4a00 }), this.mynt.length); this.im.frustumCulled = false; this.v.scen.add(this.im);
    this.ank = null; if (anka) { this.v.ankMall ||= this.sag('ankmodell'); this.ank = this.v.ankMall; if (this.ank) { this.ank.scale.setScalar(.42); this.v.scen.add(this.ank); } }
  }
  kropp() {   // badringen och fötterna längst ner i bild
    const f = new Form(); f.lagg(new T.TorusGeometry(.34, .105, 8, 18), (x, y) => (Math.floor(Math.atan2(y, x) / .7854 + 8) % 2 ? 0xfffaf0 : 0xff7a59), 0, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) { f.strut(0xe8b088, new T.Vector3(s * .09, .1, -.12), new T.Vector3(s * .11, .05, -.62), .055, 7); f.klot(0xe8b088, s * .115, .12, -.68, .065, 1, .9, 1.6, .9); }
    this.gubbe = f.nat(MAT.fast); this.gubbe.castShadow = false; this.v.scen.add(this.gubbe);
  }
  styr(p, h) { if (h === 'ner') this.last = p.x; else if (h === 'dra' && this.last !== null) { this.vill = klamp(this.vill + (p.x - this.last) / (innerWidth * .3), -1, 1); this.last = p.x; } else if (h === 'upp') this.last = null; }
  steg(dt, tid) {
    if (!this.pa) return; const v = this.v, kam = v.kam;
    if (this.fas === 'dyker') { this.t += dt; const u = Math.min(1, this.t / .55); kam.position.lerpVectors(this.fran, this.till, u); kam.position.y = this.fran.y + (this.till.y - this.fran.y) * u * u + Math.sin(u * Math.PI) * .25; this.gubbe.position.copy(kam.position).add(this.ner); if (u >= 1) this.slut(false); return; }
    this.t += dt * TAKT; const P = this.b.p; let i = this.i || 1; if (P[i - 1]?.tid > this.t) i = 1; while (i < P.length - 1 && P[i].tid < this.t) i++; this.i = i;
    const a = P[i - 1], c = P[i], f = klamp((this.t - a.tid) / Math.max(1e-4, c.tid - a.tid), 0, 1), s = a.s + (c.s - a.s) * f, fart = a.v + (c.v - a.v) * f, kr = a.k + (c.k - a.k) * f;
    // fingret drar, kurvan trycker utåt
    const tryck = klamp(-kr * fart * fart / 9.8 * .55, -.55, .55); this.uv += ((this.vill * .92 + tryck * .35 - this.u) * 46 - this.uv * 10) * dt; this.u = klamp(this.u + this.uv * dt, -1, 1);
    const q = this.punkt(s, this.u, .66), fr = this.sikte(s + 2.6, this.u * .75, .5); this.skak = this.skak * .9 + (Math.random() - .5) * fart * .0009;
    kam.position.copy(q.p); kam.position.y += this.skak; kam.up.copy(q.upp).lerp(new T.Vector3(0, 1, 0), .35).normalize(); kam.lookAt(fr.p); kam.fov = 72 + Math.min(16, fart * 1.2); kam.updateProjectionMatrix();
    const g = this.sikte(s + .32, this.u, .12); this.gubbe.position.copy(g.p); this.gubbe.quaternion.setFromRotationMatrix(this.M.lookAt(g.p, this.sikte(s + 1.32, this.u, .12).p, g.upp)); this.gubbe.rotateZ(-this.uv * .05);
    // mynten
    const N = this.M; this.mynt.forEach((m, j) => {
      if (!m.tag) { const nar = Math.abs(m.s - s - .35) < .55 && Math.abs(m.u - this.u) < (m.anka ? .42 : .36); if (nar) { m.tag = tid; if (m.anka) { this.ankTagen = true; this.sag('anka'); } else { this.tagna++; this.sag('mynt', { n: this.tagna }); } } }
      const d = m.tag ? (tid - m.tag) * 4 : 0, o = this.punkt(m.s, m.u, .3 + d * .6); const sk = m.anka ? 0 : Math.max(0, 1 - d); N.makeRotationY(tid * 4 + j * .5).scale(new T.Vector3(sk, sk, sk)).setPosition(o.p); this.im.setMatrixAt(j, N);
      if (m.anka && this.ank) { this.ank.visible = !m.tag; this.ank.position.copy(o.p); this.ank.rotation.y = tid * 2; }
    }); this.im.instanceMatrix.needsUpdate = true;
    if (Math.random() < fart * dt * 5) { const w = this.punkt(s + .7 + Math.random() * .5, this.u + (Math.random() < .5 ? -.35 : .35), .1); v.part(w.p.x, w.p.y, w.p.z, (Math.random() - .5) * 1.4 + q.fram.x * fart * .5, 1.2 + Math.random(), (Math.random() - .5) * 1.4 + q.fram.z * fart * .5, .4, Math.random() < .5 ? 0xffffff : 0xa8ecff, .4 + Math.random() * .35, 6); }
    this.sag('hud', { fart: fart * 3.6, del: s / this.b.langd, n: this.tagna, v: fart / 14 });
    if (this.t >= P[P.length - 1].tid) { this.fas = 'dyker'; this.t = 0; this.fran = kam.position.clone(); this.ner = this.gubbe.position.clone().sub(kam.position); const p = this.b.pool; this.till = new T.Vector3(p.x + 2 - (p.x + 2 - this.fran.x) * .25, .32, p.z + 2 - (p.z + 2 - this.fran.z) * .25); v.plask(p.x + 2, .3, p.z + 2, 60); this.sag('plask'); }
  }
  slut(avbruten) {
    if (!this.pa) return; this.pa = false; const v = this.v; v.scen.remove(this.im, this.gubbe); this.im.geometry.dispose(); this.im.dispose(); this.gubbe.geometry.dispose(); if (this.ank) v.scen.remove(this.ank); this.i = 1;
    v.fri = true; v.pa.styr = null; v.kam.up.set(0, 1, 0); v.kam.fov = this.kamF; v.kam.updateProjectionMatrix(); v.mal.set(this.b.pool.x + 2, 0, this.b.pool.z + 2); v.avst = 26; v.inom();
    this.sag('slut', { avbruten, k: this.k, tagna: this.tagna, antal: this.mynt.filter((m) => !m.anka).length, anka: this.ankTagen });
  }
}
