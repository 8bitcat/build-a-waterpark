// Världen: scen, ljus, ö och hav, kamera och fingrar, parkens modeller, plask och myntregn.
import { Stamning } from './stamning.js';
import { T, Form, MAT, TID, VATTEN, LOW, HIGH } from './form.js';
import { gorSak, gorKana, gorAnka, torn, RITA, gran, pingvin } from './modell.js';
import { Folk } from './folk.js';
import { KARTA, MARK, SAKER, ENTRE, FARGER, KANOR } from './data.js';
import { rakna } from './kana.js';
const V = (x, y, z) => new T.Vector3(x, y, z), W = KARTA.w, D = KARTA.d;
// ---------- mid och high: himmel som speglas i allt, varmare sol och (high) riktiga grässtrån ----------
function finHimmel(v) {
  const M = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', uniforms: { kv: { value: 0 }, rg: { value: 0 } }, fragmentShader: `varying vec3 d; uniform float kv, rg; void main(){ vec3 n = normalize(d); float h = n.y; vec3 c = mix(vec3(.36,.75,.93), vec3(.05,.3,.78), pow(clamp(h*1.25,0.,1.),.62)); c = mix(c, vec3(.3,.5,.3), smoothstep(-.02,-.4,h)); float s = max(dot(n, normalize(vec3(-17.,32.,13.))),0.); c += vec3(1.,.86,.6)*(pow(s,900.)*14. + pow(s,18.)*.22); c = mix(c, vec3(.42,.56,.66), rg*.8); vec3 kc = mix(vec3(.95,.42,.22), vec3(.09,.09,.34), pow(clamp(h*1.5+.12,0.,1.),.55)); kc = mix(kc, vec3(.06,.12,.2), smoothstep(-.02,-.4,h)); c = mix(c, kc, kv); gl_FragColor = vec4(c,1.); }` });
  const G = new T.SphereGeometry(180, 32, 20), h = new T.Mesh(G, M), hs = new T.Scene(); hs.add(h); const P = new T.PMREMGenerator(v.r); v.scen.environment = P.fromScene(hs, 0, .1, 400).texture; const h2 = new T.Mesh(G, M.clone()); h2.material.fragmentShader = M.fragmentShader.replace('gl_FragColor = vec4(c,1.);', 'gl_FragColor = vec4(c,1.);\n#include <colorspace_fragment>'); v.himU = h2.material.uniforms; h2.position.set(18, -6, 20); h2.renderOrder = -9; h2.frustumCulled = false; v.scen.add(h2);
  v.himmel.intensity = HIGH ? .5 : .75; v.sol.intensity = HIGH ? 3.3 : 2.9; v.sol.color.set(0xffe9c4); v.sol.shadow.mapSize.set(HIGH ? 4096 : 2048, HIGH ? 4096 : 2048); v.sol.shadow.radius = HIGH ? 3 : 4; v.r.toneMappingExposure = HIGH ? .86 : .88; v.scen.fog.near = 80;
}
function gras(v) {
  const S = v.sim.S, m = MARK[S.mark], tagen = new Set(), t = (x0, z0, w, d) => { for (let x = Math.floor(x0); x < x0 + w; x++) for (let z = Math.floor(z0); z < z0 + d; z++) tagen.add(z * W + x); };
  for (const o of S.saker) { const q = v.sim.matt(o); t(o.x, o.z, q.w, q.d); } for (const k of S.kanor) { t(k.b.pool.x, k.b.pool.z, 4, 4); t(k.x, k.z, 2, 2); }
  if (!v.grasM) { const p = [], c = [], R = (a, b) => a + Math.random() * (b - a); for (let i = 0; i < 9; i++) { const a = R(0, 6.28), r = R(0, .2), x = Math.cos(a) * r, z = Math.sin(a) * r, h = R(.07, .15), l = R(-.05, .05), b = .013, u = Math.cos(a * 3) * b, w = Math.sin(a * 3) * b; p.push(x - u, 0, z - w, x + u, 0, z + w, x + l, h, z + l); c.push(.62, .74, .5, .62, .74, .5, 1.12, 1.18, .9); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); v.grasM = new T.InstancedMesh(g, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .8, envMapIntensity: .5 }), 36 * 44 * 7); v.grasM.receiveShadow = true; v.grasM.castShadow = false; v.grasM.frustumCulled = false; v.scen.add(v.grasM); }
  let n = 0; const M = new T.Matrix4(), Q = new T.Quaternion(), U = new T.Vector3(0, 1, 0), C = new T.Color(); for (let z = m[1]; z < Math.min(D, m[3]); z++) for (let x = m[0]; x < m[2]; x++) { if (S.golv[z * W + x] || tagen.has(z * W + x)) continue; for (let i = 0; i < 7; i++) { const s = .7 + Math.random() * .7; M.compose(V(x + .08 + Math.random() * .84, 0, z + .08 + Math.random() * .84), Q.setFromAxisAngle(U, Math.random() * 6.28), new T.Vector3(s, s, s)); v.grasM.setMatrixAt(n, M); v.grasM.setColorAt(n++, C.setHSL(.255 + Math.random() * .035, .5, .47 + Math.random() * .1)); } }
  v.grasM.count = n; v.grasM.instanceMatrix.needsUpdate = true; if (v.grasM.instanceColor) v.grasM.instanceColor.needsUpdate = true;
}
const lasLag = () => { try { return localStorage.getItem('wp_lag') === '1'; } catch { return false; } };
export class Varld {
  constructor(duk, sim) {
    this.sim = this.egen = sim; this.duk = duk; this.vinter = !!sim.S.o; if (this.vinter) VATTEN.hav.color.set(LOW ? 0x3f9cc4 : 0x3a93bd);
    const r = this.r = new T.WebGLRenderer({ canvas: duk, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = .92; r.outputColorSpace = T.SRGBColorSpace;
    const s = this.scen = new T.Scene(); s.background = new T.Color(this.vinter ? 0xc6e4f4 : 0x9fe0f7); s.fog = new T.Fog(s.background, 70, 170);
    this.kam = new T.PerspectiveCamera(34, 1, .15, 400); this.mal = V(18, 0, 36); this.avst = 30; this.gir = 0; this.lut = .92; this.till = null; this.fri = true;
    this.himmel = new T.HemisphereLight(this.vinter ? 0xf6f4f4 : 0xe4f6ff, this.vinter ? 0xc8d3e0 : 0xd9b98a, this.vinter ? 1.95 : 1.75); s.add(this.himmel);
    const so = this.sol = new T.DirectionalLight(this.vinter ? 0xf2f6ff : 0xfff0d2, this.vinter ? 2.35 : 2.75); so.castShadow = true; so.shadow.mapSize.set(2048, 2048); so.shadow.bias = -.0006; so.shadow.normalBias = .04; Object.assign(so.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 5, far: 90 }); s.add(so, so.target);
    if (!LOW) finHimmel(this);
    this.nat = new Map(); this.o = []; this.gub = new Folk(s, sim); this.gub.plask = (p) => this.plask(p.x, p.y, p.z, 14);
    this.omgivning(); this.partiklar(); this.ankM = new Map(); this.skrM = new Map(); this.byggt = [];
    this.stam = new Stamning(this); this.fingrar(); this.storlek(); addEventListener('resize', () => this.storlek()); this.synka();
  }
  storlek() {
    // Safari slutar visa duken när dess storlek ändras under spel. Ytan sätts därför en gång, och senare byten sträcks med CSS.
    const w = innerWidth, h = innerHeight; if (!w || !h) return; this.kam.aspect = w / h; this.kam.updateProjectionMatrix(); if (this.matt) return; this.matt = true;
    this.r.setPixelRatio(Math.min(lasLag() ? 1.4 : 2, devicePixelRatio || 1)); this.r.setSize(w, h, false);
  }
  // Långsam telefon: enklare skuggor direkt, lägre upplösning från nästa start.
  sank() { this.kval = 0; try { localStorage.setItem('wp_lag', '1'); } catch {} const sk = this.sol.shadow; sk.mapSize.set(LOW ? 1024 : 2048, LOW ? 1024 : 2048); sk.map?.dispose(); sk.map = null; }
  // ---------- ön ----------
  omgivning() {
    const hav = new T.Mesh(new T.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), VATTEN.hav); hav.position.set(18, -.9, 20); hav.receiveShadow = true; this.scen.add(hav);
    const f = new Form(), slump = (() => { let a = 7; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
    // ön: tre rundade skivor
    const oe = (r, y, h, c, n = 40) => { const s = new T.Shape(); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = 1 + .05 * Math.sin(a * 3 + 1) + .035 * Math.sin(a * 7), x = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), .55) * (W / 2 + r) * b, z = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), .55) * (D / 2 + r) * b; i ? s.lineTo(x, z) : s.moveTo(x, z); } f.lagg(new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }), c, W / 2, y + h, D / 2 + 1, Math.PI / 2); };
    const V_ = this.vinter; oe(10, -1.4, .62, V_ ? 0xa9def0 : 0x7fdce8); oe(7.5, -1.2, .75, V_ ? 0xcfe6f2 : 0xf0dca8); oe(5.5, -.9, .8, V_ ? (LOW ? 0xe8f2fd : 0xf3f8fd) : 0x8fd66a);
    // entrén: brygga, port och biljettkur
    const ex = ENTRE.x + .5; for (let i = 0; i < 22; i++) f.lada(i % 2 ? 0xd9a066 : 0xcb9157, ex, -.1, D + .4 + i * .55, 3.6, .14, .5); for (const x of [-1.9, 1.9]) for (let i = 0; i < 5; i++) { f.cyl(0xb97d48, ex + x, -1.6, D + 1 + i * 2.7, .13, 2.4, .13, 6); f.klot(0xfffaf0, ex + x, .86, D + 1 + i * 2.7, .16, 0); if (i < 4) f.strut(0xfffaf0, V(ex + x, .6, D + 1 + i * 2.7), V(ex + x, .6, D + 3.7 + i * 2.7), .035, 4); }
    for (const x of [-2.1, 2.1]) { f.cyl(0xff7a59, ex + x, 0, D - .2, .26, 3.1, .22, 9); for (let i = 0; i < 3; i++) f.cyl(0xfffaf0, ex + x, .45 + i, D - .2, .27, .35, .25, 9); f.klot(0xffc93c, ex + x, 3.3, D - .2, .34, 1); }
    const n = 13; for (let i = 0; i < n; i++) { const a0 = Math.PI * i / n, a1 = Math.PI * (i + 1) / n; f.strut([0xff5d5d, 0xffa53c, 0xffdf4f, 0x4fd17a, 0x3aa8ff, 0xa06bff][i % 6], V(ex + Math.cos(a0) * 2.1, 3 + Math.sin(a0) * 1.5, D - .2), V(ex + Math.cos(a1) * 2.1, 3 + Math.sin(a1) * 1.5, D - .2), .22, 7); }
    f.lagg(new T.SphereGeometry(.5, 9, 6), 0xffd23f, ex, 4.75, D - .2, 0, 0, 0, 1.1, .75, 1); f.klot(0xffd23f, ex, 5.25, D, .33, 1); f.lagg(new T.ConeGeometry(.14, .28, 6), 0xff8a2e, ex, 5.18, D + .4, 1.57); for (const s of [-1, 1]) f.klot(0x2a2030, ex + s * .14, 5.35, D + .27, .05, 0);
    f.lada(0x7fd8e8, ex - 3.6, 0, D - .4, 1.5, 1.7, 1.3); f.lada(0xfffaf0, ex - 3.6, 1.7, D - .4, 1.8, .14, 1.6); f.lagg(new T.ConeGeometry(1.3, .7, 4), 0xff7a59, ex - 3.6, 2.18, D - .4, 0, .785); f.lada(0x4d5a78, ex - 3.6, .8, D + .27, .8, .6, .04);
    // palmer, stenar och buskar utanför parken
    const rita = (typ, x, z, s, fro) => { f.bas.compose(V(x, -.08, z), new T.Quaternion().setFromEuler(new T.Euler(0, fro * 2, 0)), V(s, s, s)); RITA[typ](new T.Group(), f, 1, fro); f.bas.identity(); };
    for (let i = 0; i < 46; i++) { const a = i / 46 * 6.2832 + slump() * .1, x = W / 2 + Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), .55) * (W / 2 + 2.6 + slump() * 1.6), z = D / 2 + 1 + Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), .55) * (D / 2 + 2.4 + slump() * 1.4); if (Math.abs(x - ex) < 5 && z > D - 3) continue; const k = slump(); if (V_) { if (k < .62) gran(f, x, z, 1.1 + slump() * .7, i); else { f.klot(0xffffff, x, .1, z, .7 + slump() * .4, 1, 1.3, .7, 1); f.klot(0xe6f0f8, x + .6, 0, z + .3, .45, 1); } } else if (k < .55) rita('palm', x, z, 1 + slump() * .5, i); else if (k < .8) { f.klot(0xd8c49c, x, .1, z, .5 + slump() * .4, 0, 1.2, .8, 1); f.klot(0xc9b48a, x + .6, 0, z + .3, .35, 0); } else { f.klot(0x57b957, x, .2, z, .6, 1, 1.1, .8, 1); f.klot(0x6fcb62, x + .5, .15, z + .2, .42, 1); } }
    // öar och moln i fjärran
    for (const [x, z, s] of [[-52, -30, 1.5], [70, -46, 2], [10, -75, 2.6], [-34, -72, 1.4], [88, 12, 1.3]]) { f.klot(V_ ? 0xcfe6f2 : 0xf0dca8, x, -1.6, z, 7 * s, 1, 1.4, .22, 1); f.klot(V_ ? 0xffffff : 0x66bf5e, x, -.4, z, 5 * s, 1, 1.2, .6, 1); f.klot(V_ ? 0xe3eef7 : 0x57ad55, x + 3 * s, -.6, z + s, 3.4 * s, 1, 1, .7, 1); }
    const m = f.nat(); m.castShadow = true; this.scen.add(m);
    this.moln = new T.Group(); for (let i = 0; i < 9; i++) { const c = new Form(); for (let j = 0; j < 4; j++) c.klot(0xffffff, j * 2.1 - 3, Math.sin(j * 2) * .5, slump() * 1.4, 1.6 + slump(), 1, 1.2, .75, 1); const n2 = c.nat(new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9 })); n2.castShadow = n2.receiveShadow = false; n2.position.set(-60 + i * 19, 15 + slump() * 7, -28 - slump() * 45); this.moln.add(n2); } this.scen.add(this.moln);
    if (V_) { this.ping = []; for (let i = 0; i < 9; i++) { const n = pingvin().nat(), sida = i % 3, x = sida === 0 ? -2.6 - slump() : sida === 1 ? W + 2.4 + slump() : ex + (i % 2 ? 6 : -7) + slump() * 3, z = sida === 2 ? D + 2.2 + slump() : 14 + slump() * 26; n.position.set(x, -.08, z); n.scale.setScalar(1.05 + slump() * .3); n.userData.r = sida === 0 ? 1.57 : sida === 1 ? -1.57 : 3.14; this.scen.add(n); this.ping.push(n); } }
    this.golv = new T.Group(); this.scen.add(this.golv);
    this.rutnat = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .42 })); this.rutnat.visible = false; this.scen.add(this.rutnat);
  }
  marken() {
    if (this._m === this.sim.S.mark) return; this._m = this.sim.S.mark; this.golv.clear(); const m = MARK[this.sim.S.mark], f = new Form();
    if (this._fm !== undefined && this._fm < this.sim.S.mark) this.rullaUt(MARK[this._fm], m); this._fm = this.sim.S.mark;
    // klippt gräs i två toner, och ett rep med flöten runt parken
    for (let x = m[0]; x < m[2]; x += 2) for (let z = m[1]; z < m[3]; z += 2) { const k = ((x + z) / 2) % 2; f.yta(this.vinter ? (LOW ? (k ? 0xeef5ff : 0xdfebfa) : k ? 0xffffff : 0xf3f3f1) : k ? 0xa9e07a : 0x9cd86e, [x, 0, z], [x, 0, z + 2], [x + 2, 0, z + 2], [x + 2, 0, z]); }
    f.lada(this.vinter ? 0xc4d9e8 : 0xe6cd9c, (m[0] + m[2]) / 2, -.12, (m[1] + m[3]) / 2, m[2] - m[0] + .5, .115, m[3] - m[1] + .5);
    const st = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 2); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; if (z > D - .5 && Math.abs(x - ENTRE.x - .5) < 2.8) continue; f.cyl(0xfffaf0, x, 0, z, .09, .75, .08, 6); f.klot(i % 2 ? 0xff7a59 : 0x2fc4d6, x, .82, z, .15, 1); if (i < n) { const x2 = x0 + (x1 - x0) * (i + 1) / n, z2 = z0 + (z1 - z0) * (i + 1) / n; if (!(z2 > D - .5 && Math.abs(x2 - ENTRE.x - .5) < 2.8)) f.strut(0xfff0d8, V(x, .58, z), V(x2, .58, z2), .035, 4); } } };
    const e = .2; st(m[0] - e, m[1] - e, m[2] + e, m[1] - e); st(m[0] - e, m[1] - e, m[0] - e, m[3] + e); st(m[2] + e, m[1] - e, m[2] + e, m[3] + e); st(m[0] - e, m[3] + e, m[2] + e, m[3] + e); this.golv.add(f.nat());
    const p = []; for (let x = m[0]; x <= m[2]; x++) p.push(x, .02, m[1], x, .02, m[3]); for (let z = m[1]; z <= m[3]; z++) p.push(m[0], .02, z, m[2], .02, z); this.rutnat.geometry.dispose(); this.rutnat.geometry = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3));
  }
  // ny mark: gräset rullas ut rad för rad
  rullaUt(f, m) { const l = this.rullar = []; for (let z = m[3] - 1; z >= m[1]; z--) { const F = new Form(); for (let x = m[0]; x < m[2]; x++) if (x < f[0] || x >= f[2] || z < f[1] || z >= f[3]) F.yta(this.vinter ? ((x + z) % 2 ? 0xc3d5e6 : 0xb9cde0) : (x + z) % 2 ? 0x7cc65b : 0x74bd55, [x, .02, z], [x, .02, z + 1], [x + 1, .02, z + 1], [x + 1, .02, z]); if (!F.p.length) continue; const n = F.nat(); n.castShadow = false; this.scen.add(n); l.push({ n, z, t: -1.1 - (m[3] - 1 - z) * .05 }); } }
  stegRullar(dt) { if (!this.rullar) return; let kvar = 0; for (const r of this.rullar) { if (!r.n) continue; r.t += dt; if (r.t < 0) { kvar++; continue; } const u = Math.min(1, r.t / .25); r.n.scale.z = 1 - u; r.n.position.z = r.z * u; if (!r.p) { r.p = 1; for (let i = 0; i < 4; i++) this.part(this.mal.x + (Math.random() - .5) * 26, .1, r.z, 0, 1.4, 0, .4, this.vinter ? 0xffffff : 0xd9f7b8, 1.2, 5); } if (u >= 1) { this.bort(r.n); r.n = null; } else kvar++; } if (!kvar) this.rullar = null; }
  // ---------- kameraåkning mellan två vyer; ett tryck hoppar till slutet ----------
  resa(a, b, sek, klar) { this.res = { a, b, sek, klar, t: 0 }; this.till = null; }
  stegResa(dt) { const r = this.res; if (!r) return; r.t += dt; const u = Math.min(1, r.t / r.sek), e = u * u * (3 - 2 * u); for (const k of ['x', 'z']) this.mal[k] = r.a[k] + (r.b[k] - r.a[k]) * e; this.avst = r.a.avst + (r.b.avst - r.a.avst) * e; this.gir = (r.a.gir || 0) + ((r.b.gir || 0) - (r.a.gir || 0)) * e; this.fastLut = r.a.lut + ((.74 + Math.min(.3, (r.b.avst - 12) / 130)) - r.a.lut) * e; if (u >= 1) { this.res = null; this.fastLut = 0; r.klar?.(); } }
  // ---------- vägarna och ytorna man ritat ----------
  golven() {
    const g = this.sim.golv, f = new Form(), at = (x, z) => (x < 0 || z < 0 || x >= W || z >= D ? (z >= D ? 1 : 0) : g[z * W + x]); if (this.gm) this.bort(this.gm);
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const n = at(x, z); if (!n) continue; const y = n === 1 ? .045 : .06, q = (c, a, b, d, e, h = y) => f.yta(c, [a, h, b], [a, h, e], [d, h, e], [d, h, b]);
      if (n === 1) { const s = (x * 7 + z * 13) % 3, C = [0xf7e6c2, 0xefdab0, 0xfbeed2]; q(0xdcc393, x, z, x + 1, z + 1, .03); q(C[s], x + .04, z + .04, x + .48 + s * .02, z + .5); q(C[(s + 1) % 3], x + .54 + s * .02, z + .04, x + .96, z + .5); q(C[(s + 2) % 3], x + .04, z + .55, x + .62 - s * .1, z + .96); q(C[s], x + .67 - s * .1, z + .55, x + .96, z + .96); }
      else if (n === 2) for (let i = 0; i < 4; i++) q((i + z) % 2 ? 0xd9a066 : 0xcd935a, x, z + i * .25 + .015, x + 1, z + i * .25 + .235);
      else if (n === 3) for (let i = 0; i < 4; i++) q((i % 2) ^ (i > 1) ? 0xff9f7d : 0xfff3e0, x + (i % 2) * .5, z + (i > 1) * .5, x + (i % 2) * .5 + .5, z + (i > 1) * .5 + .5);
      else for (let i = 0; i < 4; i++) q((i % 2) ^ (i > 1) ? 0x8fdbe8 : 0xf4fdff, x + (i % 2) * .5, z + (i > 1) * .5, x + (i % 2) * .5 + .5, z + (i > 1) * .5 + .5);
      // kanter mot annat: sarg runt ytorna, låga väggar runt omklädningsrummet med öppning mot vägen
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = at(x + dx, z + dz); if (u === n) continue; const cx = x + .5 + dx * .5, cz = z + .5 + dz * .5, w = dx ? .1 : 1.04, d = dx ? 1.04 : .1; if (n === 1) { if (!u) f.lada(0xfff6e0, cx, 0, cz, dx ? .1 : 1.02, .075, dx ? 1.02 : .1); } else if (n === 4) { if (u === 1) continue; f.lada(0x35bcd2, cx, 0, cz, w, .95, d); f.lada(0xfffaf0, cx, .95, cz, dx ? .18 : 1.1, .09, dx ? 1.1 : .18); } else if (u !== 1) f.lada(n === 2 ? 0xa87343 : 0xffc93c, cx, 0, cz, w, n === 2 ? .1 : .09, d); }
    }
    this.gm = f.p.length ? f.nat() : new T.Group(); this.gm.castShadow = false; this.scen.add(this.gm);
  }
  // ---------- parkens saker ----------
  synka(nyId) {
    this.marken(); this.golven(); const kvar = new Set();
    for (const o of [...this.sim.S.saker, ...this.sim.S.kanor]) {
      const nyc = `${o.id}:${o.n || 1}:${o.x}:${o.z}:${o.r || 0}:${o.farg ?? ''}`; kvar.add(o.id); const f = this.nat.get(o.id); if (f?.nyc === nyc) continue; if (f) this.bort(f.g);
      const g = o.streck ? gorKana(o, o.b) : gorSak(o); g.userData.o = o; if (!o.streck) { const m = this.sim.matt(o); g.position.set(o.x + m.w / 2, 0, o.z + m.d / 2); g.rotation.y = [0, -Math.PI / 2, Math.PI, Math.PI / 2][o.r || 0]; }
      this.scen.add(g); this.nat.set(o.id, { g, nyc, o }); if (o.id === nyId) { this.byggt.push({ g, t: 0 }); }
    }
    for (const [id, f] of this.nat) if (!kvar.has(id)) { this.bort(f.g); this.nat.delete(id); }
    this.stam.synka(); this.r.shadowMap.needsUpdate = true; if (HIGH) gras(this);
  }
  nyAnka() { const m = gorAnka('klassisk').nat(); m.scale.setScalar(.8); return m; }
  // byt till en annan park (arenan) utan att bygga om den egna; null = tillbaka
  bytPark(sim) {
    const syn = (u, v) => { for (const f of u.nat.values()) f.g.visible = v; for (const m of [...u.ankM.values(), ...u.skrM.values()]) m.visible = v; if (u.gm) u.gm.visible = v; };
    if (sim) { this.und = { nat: this.nat, gm: this.gm, ankM: this.ankM, skrM: this.skrM, sim: this.sim, mal: this.mal.clone(), avst: this.avst, gir: this.gir }; syn(this.und, false); this.nat = new Map(); this.ankM = new Map(); this.skrM = new Map(); this.gm = null; }
    else { if (!this.und) return; for (const f of this.nat.values()) this.bort(f.g); if (this.gm) this.bort(this.gm); const u = this.und; this.und = null; Object.assign(this, { nat: u.nat, gm: u.gm, ankM: u.ankM, skrM: u.skrM, avst: u.avst, gir: u.gir }); this.mal.copy(u.mal); syn(u, true); }
    this.sim = this.gub.sim = sim || this.egen; for (const q of this.stam.spar) if (q.l > 0) q.l = .001; this._m = this._fm = undefined; this.byggt = []; this.till = null; if (sim) this.synka(); else { this.marken(); this.stam.synka(); }
  }
  bort(g) { this.scen.remove(g); g.traverse((n) => { n.geometry?.dispose(); }); }
  // ---------- skissen när man bygger ----------
  spoke(g, ok) { this.ingenSpoke(); if (!g) return; this.sp = g; this.scen.add(g); this.spFarg(ok); }
  ingenSpoke() { if (this.sp) this.bort(this.sp); this.sp = null; }
  spFarg(ok) { this.sp?.traverse((n) => { if (n.isMesh) { if (!n.userData.eget) { n.material = n.material.clone(); n.userData.eget = n.material.color.clone(); } n.material.transparent = true; n.material.opacity = ok ? .92 : .6; n.material.color.copy(n.userData.eget); if (!ok) n.material.color.multiply(new T.Color(1, .35, .35)); n.castShadow = ok; } }); }
  // fotavtryck: gröna eller röda rutor under det man placerar
  rutor(l, ok) { if (this.fot) this.bort(this.fot); this.fot = null; if (!l) return; const f = new Form(); for (const [x, z, c] of l) f.yta(c ?? (ok ? 0x4fe08a : 0xff5a5a), [x + .05, .035, z + .05], [x + .05, .035, z + .95], [x + .95, .035, z + .95], [x + .95, .035, z + .05]); this.fot = f.nat(this.fotM ||= new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .62, depthWrite: false })); this.fot.castShadow = false; this.scen.add(this.fot); }
  pilar(p) { if (this.pil) this.bort(this.pil); this.pil = null; if (!p) return; const f = new Form(); f.lagg(new T.ConeGeometry(.42, .85, 8), 0xffc93c, 0, 0, 0, Math.PI); f.cyl(0xffc93c, 0, .4, 0, .17, .6, .17, 8); this.pil = f.nat(new T.MeshBasicMaterial({ vertexColors: true })); this.pil.position.copy(p); this.pil.userData.y = p.y; this.scen.add(this.pil); }
  // ---------- fingrar ----------
  fingrar() {
    const P = this.P = new Map(), d = this.duk; let start = null, bas = null; this.pa = {};
    const pos = (e) => ({ x: e.clientX, y: e.clientY });
    d.addEventListener('pointerdown', (e) => { if (this.res) { this.res.t = this.res.sek; return; } if (!this.fri) { this.pa.styr?.(pos(e), 'ner'); return; } try { d.setPointerCapture(e.pointerId); } catch { /* ok */ } P.set(e.pointerId, pos(e)); this.fartX = this.fartZ = 0; this.till = null; if (P.size === 1) { start = { ...pos(e), t: performance.now(), flytt: 0, tar: this.pa.ner?.(pos(e)) }; } else { if (start?.tar) { this.pa.avbryt?.(); start.tar = false; } if (start) start.flytt = 99; const [a, b] = [...P.values()]; bas = { l: Math.hypot(a.x - b.x, a.y - b.y), v: Math.atan2(b.y - a.y, b.x - a.x), avst: this.avst, gir: this.gir }; } });
    d.addEventListener('pointermove', (e) => { if (!this.fri) { this.pa.styr?.(pos(e), 'dra'); return; } const o = P.get(e.pointerId); if (!o) return; const n = pos(e);
      if (P.size === 1 && start) { start.flytt += Math.hypot(n.x - o.x, n.y - o.y); P.set(e.pointerId, n); if (start.tar) { this.pa.dra?.(n); return; } if (start.flytt > 6) { const a = this.golvPkt(o.x, o.y), b = this.golvPkt(n.x, n.y); if (a && b) { const dx = a.x - b.x, dz = a.z - b.z; this.mal.x += dx; this.mal.z += dz; const dt = Math.max(.008, (e.timeStamp - (this._pt || 0)) / 1000); this._pt = e.timeStamp; this.fartX = Math.max(-40, Math.min(40, dx / dt)) * .5 + (this.fartX || 0) * .5; this.fartZ = Math.max(-40, Math.min(40, dz / dt)) * .5 + (this.fartZ || 0) * .5; this.inom(); } } }
      else if (P.size === 2) { const g = [...P.values()], m0 = { x: (g[0].x + g[1].x) / 2, y: (g[0].y + g[1].y) / 2 }; P.set(e.pointerId, n); const [a, b] = [...P.values()], m1 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; const l = Math.hypot(a.x - b.x, a.y - b.y), v = Math.atan2(b.y - a.y, b.x - a.x); this.avst = Math.max(12, Math.min(62, bas.avst * bas.l / Math.max(20, l))); const dv = Math.atan2(Math.sin(v - bas.v), Math.cos(v - bas.v)); if (Math.abs(dv) > .22 || bas.vrid) { bas.vrid = 1; this.gir = bas.gir + dv; } const p = this.golvPkt(m0.x, m0.y), q = this.golvPkt(m1.x, m1.y); if (p && q) { this.mal.x += p.x - q.x; this.mal.z += p.z - q.z; this.inom(); } } });
    const upp = (e) => { if (!this.fri) { this.pa.styr?.(pos(e), 'upp'); P.clear(); return; } if (!P.has(e.pointerId)) return; P.delete(e.pointerId); if (P.size === 0 && start) { if (start.tar) this.pa.slapp?.(pos(e), start.flytt < 8); else if (start.flytt < 8 && performance.now() - start.t < 600) this.pa.tryck?.(pos(e)); if (performance.now() - (this._pt ? this._pt : 0) > 70 && e.timeStamp - (this._pt || 0) > 70) this.fartX = this.fartZ = 0; start = null; } else if (P.size === 1 && start) start.flytt = 99; };
    d.addEventListener('pointerup', upp); d.addEventListener('pointercancel', upp);
    d.addEventListener('wheel', (e) => { if (this.fri) this.avst = Math.max(12, Math.min(62, this.avst * (1 + e.deltaY * .001))); }, { passive: true });
  }
  inom() { const m = MARK[this.sim.S.mark]; this.mal.x = Math.max(m[0], Math.min(m[2], this.mal.x)); this.mal.z = Math.max(m[1], Math.min(m[3] + 2, this.mal.z)); }
  strale(x, y) { this._r ||= new T.Raycaster(); this._r.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1), this.kam); return this._r; }
  golvPkt(x, y, h = 0) { const r = this.strale(x, y).ray; if (Math.abs(r.direction.y) < 1e-4) return null; const t = (h - r.origin.y) / r.direction.y; return t > 0 ? r.at(t, new T.Vector3()) : null; }
  traff(x, y) {   // → {anka}|{skrap}|{o}
    const r = this.strale(x, y); const nar = (p, R) => r.ray.distanceToPoint(p) < R; const R = Math.max(.7, this.avst * .028);
    for (const a of this.sim.ankor) if (nar(V(a.x, .5, a.z), R)) return { anka: a }; for (const s of this.sim.skrap) if (nar(V(s.x, .1, s.z), R * .75)) return { skrap: s };
    const h = r.intersectObjects([...this.nat.values()].map((n) => n.g), true).filter((q) => q.object.isMesh)[0]; let g = h?.object; while (g && !g.userData.o) g = g.parent; return g ? { o: g.userData.o } : null;
  }
  skarm(x, y, z) { const v = V(x, y, z).project(this.kam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, bak: v.z > 1 }; }
  akTill(x, z, avst) { this.till = { x, z, avst: avst || this.avst }; this.fartX = this.fartZ = 0; }
  // ---------- effekter ----------
  partiklar() { const n = this.pN = 420, g = new T.IcosahedronGeometry(.09, LOW ? 0 : 2), m = this.pm = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .92 }), n); m.frustumCulled = false; m.setColorAt(0, new T.Color(1, 1, 1)); m.count = n; this.pl = Array.from({ length: n }, () => ({ l: 0 })); this.pi = 0; const N = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) { m.setMatrixAt(i, N); m.setColorAt(i, new T.Color(1, 1, 1)); } this.scen.add(m); }
  part(x, y, z, vx, vy, vz, l, c = 0xffffff, s = 1, g = 9) { const i = this.pi = (this.pi + 1) % this.pN; this.pl[i] = { x, y, z, vx, vy, vz, l, m: l, s, g }; this.pm.setColorAt(i, (this._c ||= new T.Color()).set(c)); this.pm.instanceColor.needsUpdate = true; }
  plask(x, y, z, n = 22) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 1 + Math.random() * 2.4; this.part(x, y, z, Math.cos(a) * v, 2.5 + Math.random() * 3.4, Math.sin(a) * v, .75, Math.random() < .5 ? 0xffffff : 0x9fe8ff, 1 + Math.random() * .9); } }
  puff(x, y, z, w = 1, n = 18) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283; this.part(x + Math.cos(a) * w, y + .15, z + Math.sin(a) * w, Math.cos(a) * 1.6, .7 + Math.random(), Math.sin(a) * 1.6, .55, Math.random() < .5 ? 0xfffaf0 : 0xf6e7c4, .8 + Math.random() * 1.1, 1.5); } }
  konfetti(x, y, z, n = 60) { const c = [0xff5a5f, 0xffc93c, 0x3ddc97, 0x2f9bff, 0xb07bff]; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = Math.random() * 3.2; this.part(x, y, z, Math.cos(a) * v, 4 + Math.random() * 5, Math.sin(a) * v, 1.7, c[i % 5], 1.2, 6); } }
  // panelen längst ner täcker en bit av parken: flytta upp bilden lika mycket
  skiftaVy(dt) { const h = this.fri ? (document.querySelector('#lage .panel')?.offsetHeight || document.querySelector('#ark.lag .ark')?.offsetHeight || 0) / 2 : 0; this.sk = (this.sk || 0) + (h - (this.sk || 0)) * Math.min(1, dt * 8); const w = innerWidth, H = innerHeight; if (this.sk > 1) this.kam.setViewOffset(w, H, 0, this.sk, w, H); else if (this.kam.view) this.kam.clearViewOffset(); }
  // ---------- varje bild ----------
  rita(dt, t, akt) {
    TID.value = t; const k = this.kam; this.skiftaVy(dt);
    this.stegRullar(dt); this.stegResa(dt); if (this.till && this.fri) { const u = 1 - Math.exp(-dt * 5); this.mal.x += (this.till.x - this.mal.x) * u; this.mal.z += (this.till.z - this.mal.z) * u; this.avst += (this.till.avst - this.avst) * u; if (Math.hypot(this.till.x - this.mal.x, this.till.z - this.mal.z) < .05 && Math.abs(this.till.avst - this.avst) < .1) this.till = null; }
    else if (this.P.size === 0 && (this.fartX || this.fartZ)) { this.mal.x += this.fartX * dt; this.mal.z += this.fartZ * dt; const b = Math.exp(-dt * 5); this.fartX *= b; this.fartZ *= b; if (Math.hypot(this.fartX, this.fartZ) < .1) this.fartX = this.fartZ = 0; this.inom(); }
    if (this.fri) { const lut = this.fastLut || .74 + Math.min(.3, (this.avst - 12) / 130), h = Math.sin(lut) * this.avst, l = Math.cos(lut) * this.avst; k.position.set(this.mal.x + Math.sin(this.gir) * l, h, this.mal.z + Math.cos(this.gir) * l); k.lookAt(this.mal.x, .6, this.mal.z); }
    const R = Math.min(34, Math.max(15, this.avst * .72)), c = this.fri ? this.mal : k.position; if (Math.abs(this.sol.shadow.camera.right - R) > 2) { Object.assign(this.sol.shadow.camera, { left: -R, right: R, top: R, bottom: -R }); this.sol.shadow.camera.updateProjectionMatrix(); } const sx = Math.round(c.x), sz = Math.round(c.z); this.sol.target.position.set(sx, 0, sz); this.sol.position.set(sx - 17, 32, sz + 13);
    this.moln.children.forEach((m, i) => { m.position.x += dt * (.25 + i * .03); if (m.position.x > 110) m.position.x = -70; });
    // vågbassängen, strålarna och bubblorna
    for (const { g, o } of this.nat.values()) { const u = g.userData; if (u.vag) { const p = u.vag.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, this.gub.vaghojd(p.getZ(i), t)); p.needsUpdate = true; if (Math.random() < .5) u.vag.geometry.computeVertexNormals(); } if (u.lava && Math.random() < dt * 9) { const P_ = g.position, e = Math.random() < .45; this.part(P_.x, 2.6, P_.z, (Math.random() - .5) * (e ? 2.2 : .5), e ? 3.6 : 1.1, (Math.random() - .5) * (e ? 2.2 : .5), e ? 1 : 1.5, e ? (Math.random() < .5 ? 0xffc93c : 0xff7a3c) : 0xd8d4dc, e ? .9 : 2.4, e ? 7 : -.2); } if ((u.spruta || u.bubblor) && Math.random() < dt * 26) { const q = u.spruta ? u.spruta[0] : [Math.random() * 1.6 - .8, .72, Math.random() * 1.6 - .8, .1], v = V(q[0], q[1], q[2]).applyMatrix4(g.matrixWorld), a = Math.random() * 6.283; if (u.bubblor) this.part(v.x, v.y, v.z, 0, .5, 0, .5, 0xffffff, .8, .5); else this.part(v.x, v.y, v.z, Math.cos(a) * q[3], 1.6 + q[3], Math.sin(a) * q[3], .9, 0xc9f4ff, .75, 6); } }
    for (const { g } of this.nat.values()) for (const q of g.userData.stralar || []) if (Math.random() < dt * 16) this.part(q[0], q[1], q[2], q[3] * 1.5 + (Math.random() - .5) * .3, 1.9, q[4] * 1.5 + (Math.random() - .5) * .3, .6, 0xc9f4ff, .7, 7);
    this.stam.rita(dt, t); this.ping?.forEach((n, i) => { const g = Math.sin(t * .35 + i * 2) > .3; n.rotation.set(0, n.userData.r + Math.sin(t * .4 + i) * .6, g ? Math.sin(t * 7 + i) * .13 : 0); n.position.y = -.08 + (g ? Math.abs(Math.sin(t * 7 + i)) * .06 : 0); });
    for (let i = this.byggt.length - 1; i >= 0; i--) { const b = this.byggt[i]; b.t += dt / .55; const u = Math.min(1, b.t), s = 1 + Math.pow(2, -9 * u) * Math.sin((u * 9 - .75) * 2.09) * (u < 1 ? 1 : 0); b.g.scale.set(1, Math.max(.02, u >= 1 ? 1 : s), 1); if (u >= 1) this.byggt.splice(i, 1); }
    // ankor och skräp
    this.lista(this.ankM, this.sim.ankor, () => { const m = gorAnka('klassisk').nat(); m.scale.setScalar(1.05); return m; }, (m, a) => { m.position.set(a.x, .22 + Math.sin(t * 2.2 + a.id) * .06, a.z); m.rotation.set(Math.sin(t * 2 + a.id) * .08, t * .5 + a.id, Math.sin(t * 1.7) * .08); });
    this.lista(this.skrM, this.sim.skrap, (s) => { const f = new Form(); if (s.typ === 'pol') { f.cyl(0x6fd3ef, 0, .012, 0, .42, .02, .42, 9); f.cyl(0x9be6f7, .32, .012, .2, .2, .02, .2, 8); f.klot(0xffffff, -.12, .04, -.1, .05, 0); } else { f.cyl(0xff7a59, 0, .02, 0, .1, .26, .13, 7, 0, 1.4); f.lada(0xfffaf0, .22, .02, .1, .2, .05, .16, .6); f.klot(0xffc93c, -.2, .06, .12, .09, 0); } return f.nat(); }, (m, s) => { m.position.set(s.x, 0, s.z); });
    const kp = this.kam.position, N = this._n ||= new T.Matrix4(), Z = this._z ||= new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < this.pN; i++) { const p = this.pl[i]; if (p.l <= 0) continue; p.l -= dt; if (p.l <= 0) { this.pm.setMatrixAt(i, Z); continue; } p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .03) { p.y = .03; p.vy *= -.25; } const s = p.s * Math.min(1, p.l / p.m * 2) * Math.max(0, Math.min(1, (Math.hypot(p.x - kp.x, p.y - kp.y, p.z - kp.z) - .45) / 2.2)); N.makeScale(s, s, s).setPosition(p.x, p.y, p.z); this.pm.setMatrixAt(i, N); } this.pm.instanceMatrix.needsUpdate = true;
    if (this.pil) { this.pil.position.y = this.pil.userData.y + Math.abs(Math.sin(t * 3.4)) * .7; this.pil.rotation.y = t * 2; }
    this.gub.rita(t, akt, this.fri ? null : this.kam.position); this.r.render(this.scen, k);
  }
  lista(karta, l, gor, stall) { const ids = new Set(); for (const a of l) { ids.add(a.id); let m = karta.get(a.id); if (!m) { m = gor(a); karta.set(a.id, m); this.scen.add(m); m.userData.f = 0; const s = m.scale.x; m.userData.s = s; } m.userData.f = Math.min(1, m.userData.f + .08); m.scale.setScalar(m.userData.s * m.userData.f); stall(m, a); } for (const [id, m] of karta) if (!ids.has(id)) { this.bort(m); karta.delete(id); } }
}
export { gorSak, gorKana, gorAnka, torn, Form, MAT, T, rakna };
