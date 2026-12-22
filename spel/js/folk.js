// Gästerna och personalen: varje kroppsdel är ett instansierat nät, så att hundra figurer bara kostar ett tiotal ritanrop.
import { T, Form, MAT, LOW, HIGH } from './form.js';
import { SAKER, KANOR } from './data.js';
import { lage } from './kana.js';
const MAX = 130, HUD = [0xffdcc0, 0xf6cfa6, 0xe0a878, 0xb97a4e, 0x8a5636, 0x6a4028], HAR = [0x3a2620, 0x6b4226, 0xc98a3c, 0xf0cc6a, 0xb8482c, 0x23202a, 0x8a5a3c], KLA = [0xff5a5f, 0x2f9bff, 0xffc93c, 0x3ddc97, 0xb07bff, 0xff7ab0, 0xff8a3c, 0x20b8c8];
const V = new T.Vector3(), Q = new T.Quaternion(), E = new T.Euler(), M = new T.Matrix4(), B = new T.Matrix4(), S = new T.Vector3(1, 1, 1), C = new T.Color(), NOLL = new T.Matrix4().makeScale(0, 0, 0);
const vit = (fn) => { const f = new Form(); fn(f); return f.geo(); };
const DEL = {   // geometrin i figurens mått (vuxen ≈ 1,25 m), vit → färgas per figur
  kropp: vit((f) => { f.cyl(0xffffff, 0, .42, 0, .155, .36, .185, 8); }),
  byxa: vit((f) => { f.cyl(0xffffff, 0, .36, 0, .165, .17, .172, 8); }),
  huvud: vit((f) => { f.klot(0xffffff, 0, 1.02, 0, .235, 2, 1, .97, .96); f.klot(0xffffff, 0, .98, .23, .035, 0); }),
  har: vit((f) => { f.lagg(new T.SphereGeometry(.255, 10, 5, 0, 6.2832, 0, 1.5), 0xffffff, 0, 1.05, -.025, -.28); }),
  langt: vit((f) => { f.klot(0xffffff, 0, .92, -.16, .17, 1, 1.15, 1.35, .6); }),
  oga: vit((f) => { for (const s of [-1, 1]) f.klot(0x2a2030, s * .085, 1.03, .212, .034, 1, 1, 1.25, .6); }),
  arm: vit((f) => { f.cyl(0xffffff, 0, -.33, 0, .045, .33, .055, 6); f.klot(0xffffff, 0, -.35, 0, .055, 1); }),
  ben: vit((f) => { f.cyl(0xffffff, 0, -.38, 0, .055, .38, .07, 6); f.lada(0xffffff, 0, -.4, .03, .11, .05, .17); }),
  ring: vit((f) => { f.lagg(new T.TorusGeometry(.33, .11, 6, 12), (x, y) => (Math.floor(Math.atan2(y, x) / 1.0472 + 6) % 2 ? 0xffffff : 0xff6a5a), 0, .52, 0, Math.PI / 2); }),
  krona: vit((f) => { f.cyl(0xffffff, 0, 1.27, 0, .16, .12, .185, 12); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; f.lagg(new T.ConeGeometry(.055, .15, 5), 0xffffff, Math.cos(a) * .16, 1.44, Math.sin(a) * .16); f.klot(0xffffff, Math.cos(a) * .165, 1.53, Math.sin(a) * .165, .035, 0); } }),
  keps: vit((f) => { f.lagg(new T.SphereGeometry(.262, 9, 4, 0, 6.2832, 0, 1.45), 0xffffff, 0, 1.07, 0); f.lada(0xffffff, 0, 1.07, .27, .3, .03, .2); }),
};
if (!LOW) {   // rundade kroppar: svarvad bål, hals, händer, fötter, ansikte med mun och näsa
  const svarv = (f, p, sz = .8) => f.lagg(new T.LatheGeometry(p.map(([r, y]) => new T.Vector2(r, y)), HIGH ? 24 : 14).toNonIndexed(), 0xffffff, 0, 0, 0, 0, 0, 0, 1, 1, sz);
  DEL.kropp = vit((f) => { svarv(f, [[.001, .42], [.13, .425], [.145, .5], [.14, .58], [.165, .68], [.18, .74], [.165, .79], [.1, .825], [.062, .84], [.06, .9]]); });
  DEL.byxa = vit((f) => { svarv(f, [[.001, .35], [.1, .352], [.158, .39], [.165, .45], [.156, .51], [.148, .525]], .84); for (const s of [-1, 1]) f.cyl(0xffffff, s * .083, .27, 0, .087, .14, .084, 8); });
  DEL.huvud = vit((f) => { f.klot(0xffffff, 0, 1.02, 0, .225, 2, .97, 1, .95); f.klot(0xffffff, 0, .985, .215, .03, 1, 1, .9, .9); for (const s of [-1, 1]) f.klot(0xffffff, s * .217, 1.0, 0, .042, 1, .55, 1, .8); });
  DEL.har = vit((f) => { f.lagg(new T.SphereGeometry(.246, 12, 7, 0, 6.2832, 0, 1.55), 0xffffff, 0, 1.05, -.03, -.32); f.klot(0xffffff, .05, 1.235, .1, .085, 1, 1.5, .6, 1); f.klot(0xffffff, -.1, 1.215, .11, .07, 1, 1.3, .6, 1); });
  DEL.langt = vit((f) => { f.klot(0xffffff, 0, .93, -.15, .16, 1, 1.15, 1.35, .6); f.klot(0xffffff, 0, .79, -.15, .09, 1, 1, 1.5, .6); });
  DEL.oga = vit((f) => { for (const s of [-1, 1]) { f.klot(0xffffff, s * .083, 1.035, .188, .042, 1, 1, 1.2, .5); f.klot(0x2a2030, s * .08, 1.032, .204, .027, 1, 1, 1.25, .5); f.klot(0xffffff, s * .08 + .009, 1.046, .216, .009, 1); } f.lagg(new T.TorusGeometry(.05, .009, 4, 10, 2.4), 0xb8443c, 0, .955, .196, .25, 0, Math.PI + .37); });
  DEL.arm = vit((f) => { f.cyl(0xffffff, 0, -.17, 0, .045, .18, .056, 7); f.klot(0xffffff, 0, 0, 0, .057, 1); f.cyl(0xffffff, 0, -.33, 0, .036, .17, .045, 7); f.klot(0xffffff, 0, -.355, .005, .05, 1, .85, 1.2, .7); f.klot(0xffffff, 0, -.345, .04, .022, 1, .8, 1.5, 1); });
  DEL.ben = vit((f) => { f.cyl(0xffffff, 0, -.19, 0, .057, .2, .075, 7); f.klot(0xffffff, 0, -.19, .004, .06, 1); f.cyl(0xffffff, 0, -.38, 0, .043, .2, .056, 7); f.klot(0xffffff, 0, -.385, .045, .058, 1, .9, .62, 1.75); });
}
export class Folk {
  constructor(scen, sim) {
    this.sim = sim; this.n = {};
    for (const k in DEL) { const antal = k === 'arm' || k === 'ben' ? MAX * 2 : MAX, m = new T.InstancedMesh(DEL[k], MAT.hud || MAT.fast, antal); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.castShadow = !['oga'].includes(k); m.receiveShadow = false; m.frustumCulled = false; m.count = 0; m.setColorAt(0, C.set(0xffffff)); scen.add(m); this.n[k] = m; }
    this.bubblor = [];
  }
  stil(g) { if (g.stil) return g.stil; const r = (n) => Math.floor(((g.fro ?? Math.random()) * 9973 * n) % 1 * 1e4), f = g.fro === undefined ? (g.fro = Math.random()) : g.fro; const a = (i, l) => l[Math.floor((f * 7919 * (i + 3)) % 1 * l.length)];
    return (g.stil = g.typ === 'badvakt' ? { hud: a(1, HUD), har: a(2, HAR), byxa: 0xe8303a, kropp: 0xffd21f, keps: 0xe8303a, lang: 0 } : g.typ === 'stadare' ? { hud: a(1, HUD), har: a(2, HAR), byxa: 0x2b6cb0, kropp: 0x5fd0b0, keps: 0x2b6cb0, lang: 0 } : g.typ === 'maskot' ? { hud: 0xff8fb0, har: 0xff8fb0, byxa: 0xffc93c, kropp: 0xff8fb0, keps: 0, lang: 0, stor: 1.35 } : { hud: a(1, HUD), har: a(2, HAR), byxa: a(4, KLA), kropp: f * 100 % 1 < .5 ? a(4, KLA) : a(1, HUD), lang: f * 1000 % 1 < .5, vip: g.vip, ring: g.sort === 'barn' && f * 31 % 1 < .6 }); }
  // ställ en figur: pos, riktning, pose {ben, arm, luta, ligg, y}
  satt(i, g, x, y, z, rikt, pose, st) {
    const sk = (g.skala || 1) * (st.stor || 1); E.set(pose.luta || 0, rikt, pose.rulla || 0, 'YXZ'); Q.setFromEuler(E); B.compose(V.set(x, y, z), Q, S.set(sk, sk * (pose.tryck || 1), sk));
    const N = this.n, lag = (k, farg) => { const m = N[k]; if (farg === null) return; m.setMatrixAt(m.count, B); m.setColorAt(m.count, C.set(farg)); m.count++; };
    lag('kropp', st.kropp); lag('byxa', st.byxa); lag('huvud', st.hud); lag('oga', 0xffffff); if (st.keps) lag('keps', st.keps); else lag('har', st.har); if (st.lang) lag('langt', st.har); if (st.vip) lag('krona', 0xffd23f); if (pose.ring || (st.ring && !pose.utanring)) lag('ring', 0xffffff);
    for (const s of [-1, 1]) {
      E.set(pose.ben ? pose.ben * s + (pose.benA || 0) : pose.benA || 0, 0, 0); M.compose(V.set(s * .085, .41, 0), Q.setFromEuler(E), S.set(1, 1, 1)).premultiply(B); const b = N.ben; b.setMatrixAt(b.count, M); b.setColorAt(b.count, C.set(st.hud)); b.count++;
      E.set((pose.arm || 0) * -s + (pose.armA || 0), 0, s * (pose.armU || .16)); M.compose(V.set(s * .205, .75, 0), Q.setFromEuler(E), S.set(1, 1, 1)).premultiply(B); const a = N.arm; a.setMatrixAt(a.count, M); a.setColorAt(a.count, C.set(st.hud)); a.count++;
    }
  }
  rita(t, dold, aktur) {
    for (const k in this.n) this.n[k].count = 0; const sim = this.sim; let i = 0;
    for (const g of sim.gaster) { if (i >= MAX - 14) break; const p = this.pose(g, t); if (!p || g === dold || (aktur && g.fas === 'aker' && (p.x - aktur.x) ** 2 + (p.y - aktur.y) ** 2 + (p.z - aktur.z) ** 2 < 30)) continue; this.satt(i++, g, p.x, p.y, p.z, p.r, p, this.stil(g)); }
    for (const f of sim.folk) { if (f.dyk) { this.satt(i++, f, ...this.dykpose(f, t), this.stil(f)); continue; } f.gt = (f.gt || 0) + (f.gar ? .016 : 0); const s = Math.sin(t * 9 + f.nr), dans = f.typ === 'maskot' && !f.gar; this.satt(i++, f, f.x, dans ? Math.abs(Math.sin(t * 6)) * .18 : 0, f.z, f.rikt + (dans ? Math.sin(t * 2) : 0), f.jobb ? { armA: -1.1 + s * .4, luta: .25 } : f.gar ? { ben: s * .6, arm: s * .6 } : dans ? { armU: 1.6 + s * .5 } : { armU: .2 }, this.stil(f)); }
    for (const e of this.extra || []) this.satt(i++, e.g, e.x, e.y, e.z, e.r, e, this.stil(e.g));
    for (const k in this.n) { const m = this.n[k]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
  // badvakten: visslar, springer, dyker, bogserar ankan och lyfter upp den → x, y, z, riktning, pose
  dykpose(f, t) {
    const d = f.dyk, q = d.t, s = Math.sin(t * 13), ut = Math.atan2(d.dx, d.dz), l = (u) => [f.x + d.dx * u, f.z + d.dz * u]; let u = 0, y = 0, r = ut, p = {}, a = 3.0, ay = .16 + Math.sin(t * 3) * .05, visa = true;
    if (q < 1.1) { y = Math.abs(Math.sin(q * 9)) * .12; p = { armA: -2.2, arm: s * .3 }; } else if (q < 1.6) { u = (q - 1.1) * .9; p = { ben: s * .8, arm: s * .8 }; } else if (q < 2.2) { const e = (q - 1.6) / .6; u = .45 + e * 1.5; y = Math.sin(e * 3.14) * .9 - e * .3; p = { luta: .4 + e * 1.1, armU: 2.9 }; }
    else if (q < 3) { u = 1.95 + (q - 2.2) * .95; y = -.42; p = { luta: 1.15, armU: 1.6 + s * .8, ben: s * .4 }; } else if (q < 5.4) { const e = (q - 3) / 2.4; u = 2.7 - e * 1.4; y = -.42; r = ut + Math.PI; a = u + .85; p = { luta: 1.0, armU: 1.6 + s * .8, ben: s * .4 }; }
    else { const e = Math.min(1, (q - 5.4) / .5); u = 1.3 * (1 - e); y = -.42 * (1 - e) + Math.sin(e * 3.14) * .5; r = ut + Math.PI; p = { armA: -2.9, armU: .1 }; a = u; ay = y + 1.55; }
    const [x, z] = l(u), [ax, az] = l(a); f.dykP = { anka: visa, ax, ay, az, r }; return [x, y, z, r, p];
  }
  pose(g, t) {
    const s = Math.sin(t * 10 * (g.fart || 1.7) / 1.7 + g.id), o = g.mal ? this.sim.obj.get(g.mal) : null;
    // mjuk vändning
    g.vr = g.vr === undefined ? g.rikt : g.vr + Math.atan2(Math.sin(g.rikt - g.vr), Math.cos(g.rikt - g.vr)) * .22;
    const P = { x: g.x, y: g.y, z: g.z, r: g.vr };
    if (g.fas === 'aker' && o?.b) { const l = lage(o.b, g.tid), R = KANOR[o.typ].r; g.vr = g.rikt = Math.atan2(l.dx, l.dz); const u = Math.max(-1.1, Math.min(1.1, -l.k * l.v * l.v / 9.8 * .8)); return { ...P, x: l.x + Math.cos(g.rikt) * u * R * .5, y: l.y - .32 + Math.abs(u) * .15 * R, z: l.z - Math.sin(g.rikt) * u * R * .5, r: g.rikt, luta: Math.atan2(-l.dy, Math.hypot(l.dx, l.dz)) - .25, rulla: u * .5, benA: -1.45, armU: 2.3 + s * .35, utanring: 1 }; }
    if (g.fas === 'simmar') return { ...P, y: g.y + (g.y < -.1 ? Math.sin(t * 5 + g.id) * .04 : 0), luta: g.y < -.1 ? .5 : 0, armU: g.y < -.1 ? 1.4 + s * .5 : .2, ben: g.y < -.1 ? s * .3 : s * .5, utanring: 1 };
    if (g.fas === 'klattra') return { ...P, ben: s * .5, arm: s * .5, utanring: 1 };
    if (g.fas === 'inne' && o) return this.inne(g, o, t, P, s);
    if (g.gar) return { ...P, y: g.y + Math.abs(s) * .035, ben: s * .62, arm: s * .55 };
    const k = Math.sin(t * 2.4 + g.id * 2); return { ...P, tryck: 1 + k * .012, armU: g.humor > 82 && Math.sin(t * .7 + g.id) > .8 ? 2.4 + s * .3 : .17 + k * .02, arm: 0 };
  }
  inne(g, o, t, P, s) {
    const v = o.streck ? 0 : [0, -Math.PI / 2, Math.PI, Math.PI / 2][o.r || 0], m = this.sim.matt(o), cx = o.x + m.w / 2, cz = o.z + m.d / 2, d = SAKER[o.typ]; const ut = (lx, y, lz, r, p) => ({ x: cx + lx * Math.cos(v) + lz * Math.sin(v), y, z: cz - lx * Math.sin(v) + lz * Math.cos(v), r: v + r, ...p }); const a = g.px * 6.283, k = Math.sin(t * 1.3 + g.id * 1.7);
    switch (o.typ) {
      case 'plaskdamm': { const q = a + t * .5 * (g.pz > .5 ? 1 : -1), r = .95 + g.pz * .45; return ut(Math.cos(q) * r, .02 + Math.abs(s) * .14, Math.sin(q) * r, -q + (g.pz > .5 ? 0 : Math.PI), { armU: 1.9 + s * .5, ben: s * .5 }); }
      case 'barnpool': return ut((g.px - .5) * 3.2 + k * .25, -.32 + Math.sin(t * 2 + g.id) * .05, (g.pz - .5) * 2.1, a + k, { ring: 1, armU: 1.2 + s * .3 });
      case 'bubbel': { const q = g.nr % 5 / 5 * 6.283; return ut(Math.cos(q) * .78, .12, Math.sin(q) * .78, -q - Math.PI / 2, { armU: 1.15, utanring: 1 }); }
      case 'vagpool': { const z = -1.9 + g.pz * 4.4, x = (g.px - .5) * 6; return ut(x, -.42 + this.vaghojd(z, t), z, Math.PI + k * .5, { ring: g.id % 3 === 0, armU: 1.5 + s * .5, luta: -.1 }); }
      case 'solsang': { const x = g.nr % 2 ? .5 : -.5, r = g.nr % 4 > 1 ? 1 : 0; return ut(x, .42 + r * .05, r ? .15 : -.15, r ? Math.PI : 0, { luta: -1.25, benA: -.25, armU: 1.4 + Math.sin(t + g.id) * .1, utanring: 1 }); }
      case 'piratskepp': { const n = g.nr % 5; if (n === 0) return ut(.2, 2.02, -.9, t * .4 + g.id, { armU: 2.2 + s * .5, utanring: 1 }); const u = (t * .22 + g.id * .37) % 1; if (n === 1) { if (u < .45) return ut(-1.6 + Math.sin(t) * .1, 1.95, -.9, Math.PI / 2, { armU: 1.6 + s * .4, utanring: 1 }); const e = Math.min(1, (u - .45) / .2); return ut(2.0 + e * 1.35, 1.9 - e * 2.05, .1 + e * .9, .9, { luta: -.5, benA: -1.35, armU: 2.6, utanring: 1 }); } const q = a + t * .3 * (g.pz > .5 ? 1 : -1); return ut(Math.cos(q) * (2.8 + g.pz * .6), -.24 + Math.sin(t * 2 + g.id) * .05, Math.sin(q) * (1.9 + g.pz * .5), -q + (g.pz > .5 ? 0 : Math.PI), { ring: g.id % 3 === 0, armU: 1.7 + s * .5 }); }
      case 'solstol': { const x = g.nr % 2 ? .55 : -.55; return ut(x, .28, -.12, 0, { luta: -1.05, benA: -.45, armU: .3, utanring: 1 }); }
      case 'bord': { const h = g.nr % 2 ? 1 : -1; return ut(h * .7, .0, .1, -h * Math.PI / 2, { benA: -1.4, armA: -.5 + Math.max(0, Math.sin(t * 2.4 + g.id)) * -1.1, armU: .2, utanring: 1 }); }
      case 'dusch': return ut(g.nr % 2 ? .48 : -.48, .05, .05, t * .8 + g.id, { armU: 2.5 + s * .3, utanring: 1 });
      case 'skap': return ut(g.nr % 2 ? .5 : -.5, 0, .62, Math.PI, { armA: -1.2 + s * .2, armU: .2 });
      case 'hopptorn': { const u = Math.min(1, g.tid / (d.tid * g.lt)), h = g.nr % 2 ? 4.3 : 2.15; if (u < .3) return ut(0, u / .3 * h, -3.0, 0, { ben: s * .4, arm: s * .5, utanring: 1 }); if (u < .42) return ut(0, h, -2.6 + (u - .3) / .12 * 2.3, 0, { ben: s * .4, utanring: 1 }); if (u < .55) { const f = (u - .42) / .13; return ut(0, h + 1.3 * f - (h + 1.6) * f * f, -.3 + f * 1.3, 0, { luta: f * 6.283, armU: 2.8, utanring: 1 }); } if (!g.dop) { g.dop = 1; this.plask?.(ut(0, .3, 1, 0)); } const f = (u - .55) / .45; if (f > .98) g.dop = 0; return ut((g.px - .5) * f * 3, -.35, 1 + f * 1.3, 0, { luta: .5, armU: 1.5 + s * .6, utanring: 1 }); }
      case 'flod': { const q = a + t * .26, sx = 3.62, sz = 2.6, cs = Math.cos(q), sn = Math.sin(q), pw = .62; return ut(Math.sign(cs) * Math.pow(Math.abs(cs), pw) * sx, -.12 + Math.sin(t * 2 + g.id) * .04, Math.sign(sn) * Math.pow(Math.abs(sn), pw) * sz, -q + Math.sin(t * .5 + g.id), { ring: 1, luta: -.55, benA: -.9, armU: 1.1 }); }
      case 'toalett': return u0(g, d) ? ut(g.nr % 2 ? .65 : -.65, 0, .95, Math.PI, {}) : null;
      default: { const w = SAKER[o.typ].w; return ut((g.nr % 3 - 1) * Math.min(.6, w * .26), 0, SAKER[o.typ].d / 2 + .02, Math.PI, { armA: g.tid > 2 ? -1.2 : 0, armU: .2 }); }
    }
  }
  vaghojd(z, t) { return Math.sin(z * 1.15 - t * 2.3) * .17 * Math.min(1, (z + 3.4) / 2) + .05; }
}
const u0 = (g, d) => g.tid < .4 || g.tid > d.tid * g.lt - .4;
