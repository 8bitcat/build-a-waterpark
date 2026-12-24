// Parkens motor: rutnätet, gästerna, köerna, pengarna och uppdragen. Känner inte till grafiken (körs även i Node).
import { flyttaV1, gastTal, DAGLIGA, DAGPARLOR, ALBUMPARLOR, DAGMYNT, ONSKEMYNT, ankTak, PARBYTEN, PARBYTEN_V1, MARKEN, MARKPARLOR, BEHOV, SNO, KARTA, ENTRE, GOLV, MARK, KANOR, SAKER, PERSONAL, UPPG, nivaData, ANKOR, TRIVS, BORTA, FLERPRIS, HOJD, dagensKana, dagensOk } from './data.js';
import { rakna, kanpris, bitPris, POOL } from './kana.js';

const W = KARTA.w, D = KARTA.d, I = (x, z) => z * W + x, slump = Math.random, mellan = (a, b) => a + slump() * (b - a);
export const dagNu = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const nyttSpel = () => ({ v: 2, mynt: 500, parlor: 10, niva: 0, tjanat: 0, gaster: 0, egnaturer: 0, dagenskanor: 0, mark: 0, saker: [], kanor: [], ankor: {}, nyAnka: { dag: '', n: 0 }, personal: {},
  gava: { dag: '', serie: 0 }, svit: 0, sviten: '', frys: 1, kop: {}, tx: [], dagens: '', takt: 0, t: Date.now(), start: Date.now(), pass: 0, dagar: 0, guide: 0, tips: {}, nid: 1, golv: '', sett: {}, namn: '', betyg: 0 });

const SORT = { barn: { smak: 2, skala: 0.74 }, familj: { smak: 4.2, skala: 0.98 }, ton: { smak: 7.4, skala: 0.92 } };
export const renSak = ({ id, typ, x, z, r, n, tj }) => ({ id, typ, x, z, r, n, tj }), renKana = ({ id, typ, x, z, h, streck, farg, n, pris, namn, tj, bitar, rek, st, sk }) => ({ id, typ, x, z, h, streck, farg, n, pris, namn, tj, bitar, rek, st, sk });
export class Sim {
  constructor(S, h = () => {}) {
    this.S = S; this.h = h; flyttaV1(S); S.agda ||= {}; S.stam ||= 0; S.ankrad ||= {}; this.gaster = []; this.skrap = []; this.ankor = []; this.folk = []; this.tid = 0; this.nid = 1;
    this.spawnT = 1; this.ankT = 25; this.skrT = 20; this.humor = []; this.taktT = 0; this.taktSum = 0; this.saknas = {}; this.fart = 1; this.lediga = [];
    this.andra = S.oar?.[S.o ? 0 : 1] || null; this.andraKanor = (this.andra?.kanor || []).map((k) => ({ ...k, b: rakna(k.typ, k.h, k.streck, k.bitar) }));
    this.bygglage();
  }
  // ---------- öarna ----------
  get annanTakt() { return (this.andra?.takt || 0) * SNO.andel; } get taktAlla() { return (this.S.takt || 0) + this.annanTakt; }
  kopSno() { if (this.S.oar || this.S.mark < MARK.length - 1 || !this.dra({ mynt: SNO.pris })) return false; this.S.oar = { 1: { saker: [], kanor: [], golv: '', mark: 0, takt: 0 } }; return true; }
  // byt ö: den man lämnar läggs undan. Spelet startas om efteråt, så att allt ritas i den nya öns färger.
  resa() { const S = this.S, h = S.o ? 1 : 0, dit = 1 - h, n = S.oar?.[dit]; if (!n) return false; S.oar = { [h]: { saker: S.saker.map(renSak), kanor: S.kanor.map(renKana), golv: S.golv, mark: S.mark, takt: S.takt || 0 } }; Object.assign(S, { o: dit, saker: n.saker, kanor: n.kanor, golv: n.golv, mark: n.mark, takt: n.takt || 0, onske: null, delad: '' }); return true; }
  // ---------- rutnätet ----------
  bygglage() {
    if (!this.golv) { this.golv = new Uint8Array(W * D); if (this.S.golv) for (let i = 0; i < W * D; i++) this.golv[i] = +this.S.golv[i] || 0; else for (let z = D - 5; z < D; z++) for (const x of [ENTRE.x, ENTRE.x + 1]) this.golv[I(x, z)] = 1; }
    this.upp = new Int32Array(W * D); this.tak = new Float32Array(W * D).fill(99); this.falt = new Map(); this.avst = new Map(); this.obj = new Map();
    for (const s of this.S.saker) this.lagg(s);
    for (const k of this.S.kanor) { k.b = rakna(k.typ, k.h, k.streck, k.bitar); this.laggKana(k); }
    for (const o of this.obj.values()) o.in = this.ingang(o);
    this.vagar(); this.mata();
  }
  // gästerna går bara på det spelaren har ritat. Det som inte nås av någon väg hamnar i this.utanVag
  vagar() {
    this.falt.clear(); const f = this.faltTill(ENTRE.x, ENTRE.z); this.utanVag = [];
    for (const o of this.obj.values()) { o.nas = this.nar(o.in, f); if (!o.nas && (o.streck || SAKER[o.typ].slag !== 'dekor')) this.utanVag.push(o); }
    for (const k of this.S.kanor) { k.ut = (k.nas && this.narmasteFria(k.b.pool.x + 1.5, k.b.pool.z + 1.5, 7)) || k.in; k.kovag = this.kovag(k); }
    this.S.golv = Array.from(this.golv).join('');
  }
  nar(p, f) { return p.x >= 0 && p.z >= 0 && p.x < W && p.z < D && f[I(p.x, p.z)] >= 0; }
  gangbar(i) { return this.golv[i] > 0; }
  // kortaste vägen att rita från det man redan har till en ruta (förslaget som prickas ut)
  forslag(o) {
    const f = this.faltTill(ENTRE.x, ENTRE.z), fran = new Int32Array(W * D).fill(-2), p = o.in, ko = [I(p.x, p.z)]; if (!this.mark(p.x, p.z)) return []; fran[ko[0]] = -1;
    for (let n = 0; n < ko.length; n++) { const c = ko[n]; if (f[c] >= 0) { const v = []; for (let i = c; i >= 0; i = fran[i]) v.push([i % W, (i / W) | 0]); return v; } const cx = c % W, cz = (c / W) | 0; for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const nx = cx + dx, nz = cz + dz, i = I(nx, nz); if (nx < 0 || nz < 0 || nx >= W || nz >= D || fran[i] !== -2 || this.upp[i] || !this.mark(nx, nz)) continue; fran[i] = c; ko.push(i); } }
    return [];
  }
  // lägg golv (nr 0 = sudda) på rutor. Betalar mellanskillnaden, suddat ger pengarna tillbaka. → antal lagda, eller -1 om pengarna tog slut
  laggGolv(rutor, typ) {
    const nr = typ ? GOLV[typ].nr : 0, P = [0, ...Object.values(GOLV).map((g) => g.pris)]; let n = 0, slut = false;
    for (const [x, z] of rutor) { if (!this.mark(x, z)) continue; const i = I(x, z), g = this.golv[i]; if (g === nr || (!nr && Math.abs(x - ENTRE.x - .5) < 1 && z > D - 3)) continue; const o = this.upp[i] && this.obj.get(this.upp[i]); if (o && (nr < 2 || o.streck)) { if (nr || o.streck || SAKER[o.typ].yta) continue; } const pr = P[nr] - P[g]; if (pr > this.S.mynt) { slut = true; break; } this.S.mynt -= pr; this.golv[i] = nr; n++; }
    if (n) { this.vagar(); this.h('golv', { n, typ }); } return slut ? -1 : n;
  }
  golvpris(rutor, typ) { const P = [0, ...Object.values(GOLV).map((g) => g.pris)], nr = GOLV[typ].nr; return rutor.reduce((s, [x, z]) => { const i = I(x, z); return this.mark(x, z) && this.golv[i] !== nr && !this.obj.get(this.upp[i])?.streck ? s + P[nr] - P[this.golv[i]] : s; }, 0); }
  mata() {
    let a = 0, f = 0;
    for (const s of this.S.saker) { const d = SAKER[s.typ]; a += (d.drag || 0) * (1 + 0.15 * ((s.n || 1) - 1)); f += d.fint || 0; }
    for (const k of this.S.kanor) a += (4 + k.b.kul * 1.35) * (1 + 0.12 * ((k.n || 1) - 1));
    this.fint = Math.round(f); this.drag = a + 1.2 * Math.pow(f, 0.6);
    const dragning = gastTal(this.drag, this.S.redan) * (1 + 0.08 * (this.S.personal.maskot || 0)) * (1 + Math.min(.3, (this.S.stam || 0) * .01)); this.tackning = Math.min(92, dragning);
    // parken rymmer 92 gäster. Drar den fler än så blir en del av dem VIP-gäster, som betalar tre gånger så mycket
    this.vip = Math.max(0, Math.min(.4, (1 - 92 / Math.max(92, dragning)) * .8));
  }
  mark(x, z, steg = this.S.mark) { const m = MARK[steg]; return x >= m[0] && z >= m[1] && x < m[2] && z < m[3]; }
  matt(s) { const d = SAKER[s.typ], u = (s.r || 0) % 2; return { w: u ? d.d : d.w, d: u ? d.w : d.d }; }
  rutor(s) { const m = this.matt(s), ut = []; for (let i = 0; i < m.w; i++) for (let j = 0; j < m.d; j++) ut.push([s.x + i, s.z + j]); return ut; }
  ingang(o) {
    if (o.streck) return { x: o.x, z: o.z + 2 };
    const m = this.matt(o), a = m.w >> 1, b = m.d >> 1;
    return [{ x: o.x + a, z: o.z + m.d }, { x: o.x - 1, z: o.z + b }, { x: o.x + a, z: o.z - 1 }, { x: o.x + m.w, z: o.z + b }][o.r || 0];
  }
  lagg(s) { for (const [x, z] of this.rutor(s)) this.upp[I(x, z)] = s.id; this.obj.set(s.id, s); }
  laggKana(k) {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) this.upp[I(k.x + i, k.z + j)] = k.id;
    for (let i = 0; i < POOL.w; i++) for (let j = 0; j < POOL.d; j++) this.upp[I(k.b.pool.x + i, k.b.pool.z + j)] = k.id;
    const r = KANOR[k.typ].r;
    for (const p of k.b.p) for (const [x, z] of runt(p, r)) { const i = I(x, z), y = p.y - 0.35; if (y < 1.75) { if (!this.upp[i]) this.upp[i] = k.id; } else this.tak[i] = Math.min(this.tak[i], y); }
    this.obj.set(k.id, k);
  }
  // avstånd från en ruta till alla gångbara rutor
  bredd(x, z, spar = this.upp) {
    const a = new Int16Array(W * D).fill(-1), ko = [I(x, z)]; if (!this.mark(x, z)) return a; a[ko[0]] = 0;
    for (let n = 0; n < ko.length; n++) {
      const c = ko[n], cx = c % W, cz = (c / W) | 0;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, nz = cz + dz; if (nx < 0 || nz < 0 || nx >= W || nz >= D || !this.mark(nx, nz)) continue; const i = I(nx, nz); if (a[i] < 0 && !spar[i] && this.golv[i]) { a[i] = a[c] + 1; ko.push(i); } }
    }
    return a;
  }
  faltTill(x, z) { const k = I(x, z); let f = this.falt.get(k); if (!f) { if (this.falt.size > 90) this.falt.clear(); f = this.bredd(x, z); this.falt.set(k, f); } return f; }
  narmasteFria(x, z, r = 4) {
    const f = this.faltTill(ENTRE.x, ENTRE.z); let b = null, bd = 1e9;
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const nx = Math.floor(x) + i, nz = Math.floor(z) + j; if (nx < 0 || nz < 0 || nx >= W || nz >= D || f[I(nx, nz)] < 0) continue; const d = Math.hypot(i, j); if (d < bd) { bd = d; b = { x: nx, z: nz }; } }
    return b;
  }
  kovag(k) {
    const f = this.faltTill(ENTRE.x, ENTRE.z), ut = [{ x: k.in.x + .5, z: k.in.z + .5 }]; let { x, z } = k.in;
    for (let n = 0; n < 14; n++) { const c = f[I(x, z)]; if (c <= 3) break; let b = null; for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const nx = x + dx, nz = z + dz; if (nx < 0 || nz < 0 || nx >= W || nz >= D) continue; const v = f[I(nx, nz)]; if (v >= 0 && v < c) { b = [nx, nz]; break; } } if (!b) break; [x, z] = b; ut.push({ x: x + .5, z: z + .5 }); }
    return ut;
  }
  // ---------- får det stå här? → null eller orsaken ----------
  provaSak(s, utan = 0) {
    const d = SAKER[s.typ], ru = this.rutor(s), spar = this.upp.slice();
    if (utan) for (let i = 0; i < spar.length; i++) if (spar[i] === utan) spar[i] = 0;
    for (const [x, z] of ru) { if (x < 0 || z < 0 || x >= W || z >= D || !this.mark(x, z)) return 'mark'; if (spar[I(x, z)]) return 'upptaget'; if (this.tak[I(x, z)] < d.hog + .2) return 'lagt'; if (Math.abs(x - ENTRE.x) < 2 && z > D - 4) return 'entre'; }
    for (const [x, z] of ru) if (this.golv[I(x, z)] === 1) return 'stig';
    if (d.yta && ru.some(([x, z]) => this.golv[I(x, z)] !== d.yta)) return 'yta' + d.yta;
    if (d.slag !== 'dekor') { const p = this.ingang(s); if (!this.mark(p.x, p.z) || spar[I(p.x, p.z)]) return 'ingang'; }
    return this.spart(ru, utan) ? 'ingang' : null;
  }
  // står något på rutan framför en annan saks ingång?
  spart(ru, utan) { for (const o of this.obj.values()) if (o.id !== utan && (o.streck || SAKER[o.typ].slag !== 'dekor') && ru.some(([x, z]) => x === o.in.x && z === o.in.z)) return true; return false; }
  provaTorn(x, z) {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { if (!this.mark(x + i, z + j)) return 'mark'; if (this.upp[I(x + i, z + j)]) return 'upptaget'; if (this.golv[I(x + i, z + j)] === 1) return 'stig'; if (this.tak[I(x + i, z + j)] < 90) return 'lagt'; if (Math.abs(x + i - ENTRE.x) < 2 && z + j > D - 4) return 'entre'; }
    if (!this.mark(x, z + 2) || this.upp[I(x, z + 2)]) return 'ingang';
    return null;
  }
  provaKana(k, b) {
    if (b.fel) return b.fel;
    const spar = this.upp.slice(), r = KANOR[k.typ].r, torn = new Set();
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { torn.add(I(k.x + i, k.z + j)); spar[I(k.x + i, k.z + j)] = 999999; }
    for (const p of b.p) for (const [x, z] of runt(p, r)) {
      if (!this.mark(x, z)) return 'mark';
      const i = I(x, z), o = this.upp[i] && this.obj.get(this.upp[i]);
      if (o) { const hog = o.streck ? (inom(x, z, o.x, o.z, 2, 2) ? o.h + 3 : 1) : SAKER[o.typ].hog; if (p.y - .4 < hog) return 'upptaget'; }
      if (this.tak[i] < 90) for (const a of this.S.kanor) if (a.b) for (const q of a.b.p) if (Math.abs(q.x - p.x) < 1.6 && Math.abs(q.z - p.z) < 1.6 && Math.abs(q.y - p.y) < 1.4) return 'annan';
      if (p.y - .35 < 1.75 && !torn.has(i)) { if (this.golv[i] === 1) return 'stig'; spar[i] = 999999; }
      if (x === k.x && z === k.z + 2 && p.y < 2.2) return 'ingang';
    }
    for (let i = 0; i < POOL.w; i++) for (let j = 0; j < POOL.d; j++) {
      const x = b.pool.x + i, z = b.pool.z + j; if (!this.mark(x, z)) return 'poolmark'; const c = I(x, z);
      if (this.upp[c] || torn.has(c)) return 'pool'; if (this.golv[c] === 1) return 'stig'; if (this.tak[c] < 2.2) return 'pool'; if (Math.abs(x - ENTRE.x) < 2 && z > D - 4) return 'entre'; spar[c] = 999999;
    }
    const ru = []; for (let i = 0; i < W * D; i++) if (spar[i] === 999999) ru.push([i % W, (i / W) | 0]); return this.spart(ru, 0) ? 'ingang' : null;
  }
  // ---------- bygga ----------
  kostnad(typ, n = this.S.saker.filter((s) => s.typ === typ).length) { const d = SAKER[typ]; return d.parlor ? { parlor: d.parlor } : { mynt: jamnt(d.pris * (d.slag === 'dekor' ? 1 : Math.pow(d.slag === 'bad' ? FLERPRIS.bad : FLERPRIS.ovrigt, n))) }; }
  kanpris(typ, h, langd, bitar = []) { return jamnt((kanpris(typ, h, langd) + bitar.reduce((s, q) => s + bitPris(typ, q.t), 0)) * this.kanfaktor); }
  get kanfaktor() { return 1 + FLERPRIS.kana * this.S.kanor.length; }
  bitpris(typ, t) { return jamnt(bitPris(typ, t) * this.kanfaktor); } kanbas(typ) { return jamnt(KANOR[typ].bas * this.kanfaktor); }
  rad(k) { if (k.mynt && this.S.mynt < k.mynt) return false; if (k.parlor && this.S.parlor < k.parlor) return false; return true; }
  dra(k) { if (!this.rad(k)) return false; this.S.mynt -= k.mynt || 0; this.S.parlor -= k.parlor || 0; return true; }
  bygg(s, gratis) {
    if (this.provaSak(s) || !(gratis || this.dra(this.kostnad(s.typ)))) return null;
    const o = { id: this.S.nid++, typ: s.typ, x: s.x, z: s.z, r: s.r || 0, n: 1 };
    this.S.saker.push(o); this.andrat(); this.h('byggt', { o }); return o;
  }
  flytta(o, x, z, r) { const s = { ...o, x, z, r }; if (this.provaSak(s, o.id)) return false; o.x = x; o.z = z; o.r = r; this.andrat(o.id); this.h('byggt', { o, flytt: 1 }); return true; }
  byggKana(k, gratis) {
    const b = rakna(k.typ, k.h, k.streck, k.bitar); if (this.provaKana(k, b)) return null;
    const pris = this.kanpris(k.typ, k.h, b.langd, k.bitar); if (!gratis && !this.dra({ mynt: pris })) return null;
    const o = { id: this.S.nid++, typ: k.typ, x: k.x, z: k.z, h: k.h, streck: k.streck.map((p) => [+p[0].toFixed(2), +p[1].toFixed(2)]), farg: k.farg, n: 1, pris, namn: k.namn || '', bitar: k.bitar?.length ? k.bitar.map((q) => ({ t: q.t, f: +q.f.toFixed(3) })) : undefined };
    this.S.kanor.push(o); this.andrat(); this.h('byggt', { o, kana: 1 });
    const dag = dagNu(), m = dagensKana(dag);
    if (this.S.dagens !== dag && dagensOk(m, { ...b, h: k.h })) { this.S.dagens = dag; this.S.dagenskanor++; this.h('dagens', { o }); }
    return o;
  }
  // ---------- flytta en hel kana: den lyfts ur parken, provas på nya platsen och ställs ner igen ----------
  lyftKana(o) { this.lyft = o; this.S.kanor.splice(this.S.kanor.indexOf(o), 1); this.andrat(o.id); }
  flyttad(o, dx, dz) { const k = { ...o, x: o.x + dx, z: o.z + dz, streck: o.streck.map(([a, b]) => [a + dx, b + dz]) }; return { k, b: rakna(k.typ, k.h, k.streck, k.bitar) }; }
  stallKana(dx, dz) { const o = this.lyft; if (!o) return false; if (dx || dz) { const { k, b } = this.flyttad(o, dx, dz); if (this.provaKana(k, b)) return false; o.x = k.x; o.z = k.z; o.streck = k.streck.map(([a, c]) => [+a.toFixed(2), +c.toFixed(2)]); } o.kon = []; this.lyft = null; this.S.kanor.push(o); this.andrat(); this.h('byggt', { o, flytt: 1 }); return true; }
  // ångra det senaste bygget: allt tillbaka
  angra(o) { const l = o.streck ? this.S.kanor : this.S.saker, i = l.indexOf(o); if (i < 0) return false; l.splice(i, 1); const p = o.streck ? { mynt: o.pris } : this.kostnad(o.typ); this.S.mynt += p.mynt || 0; this.S.parlor += p.parlor || 0; this.andrat(o.id); this.h('rivet', { o }); return true; }
  // ---------- vad gästerna behöver: platser mot hur många som är här ----------
  behov() { return Object.keys(BEHOV).map((b) => { const p = this.S.saker.filter((s) => s.nas && SAKER[s.typ].slag === b).reduce((s, o) => s + this.plats(o), 0), v = Math.max(1, Math.ceil(this.gaster.length / BEHOV[b])); return { b, p, v, ok: p >= v }; }); }
  // ---------- märkena ----------
  marken() { const h = this.S.mark2 ||= {}; return MARKEN.map(([typ, ...s]) => { const n = h[typ] || 0, a = s[Math.min(2, n)], v = this.varde2(typ, a); return { typ, n, a, v: Math.min(a, v), full: n > 2, klar: n < 3 && v >= a, parlor: MARKPARLOR[Math.min(2, n)] }; }); }
  taMarke(typ) { const m = this.marken().find((q) => q.typ === typ); if (!m?.klar) return 0; this.S.mark2[typ] = m.n + 1; this.S.parlor += m.parlor; return m.parlor; }
  varde(o) { return Math.round((o.streck ? o.pris : this.kostnad(o.typ, this.S.saker.filter((s) => s.typ === o.typ).length - 1).mynt || 0) * 0.6); }
  riv(o) {
    this.S.mynt += this.varde(o); if (SAKER[o.typ]?.parlor) this.S.parlor += SAKER[o.typ].parlor;
    const l = o.streck ? this.S.kanor : this.S.saker; l.splice(l.indexOf(o), 1); this.andrat(o.id); this.h('rivet', { o });
  }
  uppgPris(o) { return UPPG.pris(o.streck ? o.pris : SAKER[o.typ].pris, o.n || 1); }
  uppgradera(o) { if ((o.n || 1) >= UPPG.max || !this.dra({ mynt: this.uppgPris(o) })) return false; o.n = (o.n || 1) + 1; this.mata(); this.h('uppgraderat', { o }); return true; }
  kopMark() { const m = MARK[this.S.mark + 1]; if (!m || !this.dra({ mynt: m[4] })) return false; this.S.mark++; this.andrat(); this.h('mark', {}); return true; }
  persPris(t) { const p = PERSONAL[t]; return Math.round(p.pris * Math.pow(p.okning, this.S.personal[t] || 0) / 10) * 10; }
  anstall(t) { if ((this.S.personal[t] || 0) >= PERSONAL[t].max || !this.dra({ mynt: this.persPris(t) })) return false; this.S.personal[t] = (this.S.personal[t] || 0) + 1; this.mata(); this.h('anstalld', { t }); return true; }
  // kartan har ändrats: gäster på väg till något som flyttats väljer om, och ingen blir stående i en vägg
  andrat(borta) {
    const id = borta || 0; this.bygglage();
    for (const g of this.gaster) {
      if (g.mal && (g.mal === id || !this.obj.has(g.mal))) { this.lamna(g); }
      if (g.fas === 'ga' || g.fas === 'ko' || g.fas === 'hem' || g.fas === 'fri') { const cx = Math.floor(g.x), cz = Math.floor(g.z); if (!this.mark(cx, cz) || this.upp[I(cx, cz)] || !this.golv[I(cx, cz)]) { const n = this.narmasteFria(g.x, g.z); if (n) { g.x = n.x + .5; g.z = n.z + .5; } } }
    }
    this.skrap = this.skrap.filter((s) => !this.upp[I(Math.floor(s.x), Math.floor(s.z))]);
    for (const f of this.folk) { const n = this.narmasteFria(f.x, f.z); if (n && (this.upp[I(Math.floor(f.x), Math.floor(f.z))] || !this.golv[I(Math.floor(f.x), Math.floor(f.z))])) { f.x = n.x + .5; f.z = n.z + .5; } f.till = null; f.dyk = null; }
    this.ankor = this.ankor.filter((a) => this.obj.has(a.i));
  }
  andratGolv() { for (const g of this.gaster) if (['ga', 'ko', 'hem', 'fri', 'vanta'].includes(g.fas)) { const cx = Math.floor(g.x), cz = Math.floor(g.z); if (cz < D && !this.golv[I(cx, cz)]) { const n = this.narmasteFria(g.x, g.z, 9) || ENTRE; g.x = n.x + .5; g.z = n.z + .5; } const o = this.obj.get(g.mal); if (o && !o.nas) this.lamna(g); } this.skrap = this.skrap.filter((s) => this.golv[I(Math.floor(s.x), Math.floor(s.z))]); }
  lamna(g) { const o = this.obj.get(g.mal); if (o) { if (o.kon) o.kon = o.kon.filter((x) => x !== g); if (g.fas === 'inne' && o.inne > 0) o.inne--; } if (g.fas !== 'ga' && g.fas !== 'ko' && g.fas !== 'fri') { const n = this.narmasteFria(g.x, g.z); if (n) { g.x = n.x + .5; g.z = n.z + .5; } } g.y = 0; g.mal = 0; g.fas = g.kvar > 0 ? 'fri' : 'hem'; g.tid = 0.2; }
  // ---------- pengar ----------
  get solprov() { return !this.S.kop.solpass && (this.S.solprov || 0) > Date.now(); }
  // nöjda gäster lämnar dricks: från betyg 3 upp till +20 % vid 5,0
  get dricks() { return Math.max(0, Math.min(.2, ((this.S.betyg || 0) - 3) * .1)); }
  get mult() { return (this.S.kop.solpass || this.solprov ? 2 : 1) * (1 + 0.06 * (this.S.personal.badvakt || 0)) * (1 + this.dricks); }
  tjana(b, x, y, z, o, g) { b = Math.max(1, Math.round(b * this.mult * (g?.vip ? 3 : 1))); if (this.solprov) this.S.provmynt = (this.S.provmynt || 0) + b / 2; this.S.mynt += b; this.S.tjanat += b; this.taktSum += b; if (o) o.tj = (o.tj || 0) + b; this.h('mynt', { b, x, y, z, vip: g?.vip }); }
  akpris(k) { return (2 + k.b.kul * 0.85) * Math.pow(KANOR[k.typ].ak / 5, 0.62) * (1 + UPPG.intakt * ((k.n || 1) - 1)); }
  borta(ms) { const max = BORTA.timmar * (this.S.kop.solpass ? 2 : 1) * 3600; const s = Math.min(max, ms / 1000); return { s, max, mynt: s < 120 ? 0 : Math.round(s * this.taktAlla * BORTA.andel) }; }
  // ---------- det dagliga: gåvan, dagens kana och pärlbytet ----------
  // varje gåva höjer nästa myntgåva med 10 %, upp till det dubbla. En missad dag kostar ingenting.
  gavVarde(typ, n) { const S = this.S, b = 1 + Math.min(1, Math.max(0, S.svit - 1) * .1); return typ === 'mynt' ? Math.round(n * b * Math.max(1, S.takt || 0) / 10) * 10 : n; }
  // → { typ, n } eller null. Ankan delas ut av den som ropar
  taGava() { const S = this.S, d = dagNu(); if (S.gava.dag === d) return null; const [typ, n] = DAGLIGA[S.gava.serie % 7]; S.svit++; S.sviten = d; const v = this.gavVarde(typ, n); S.gava = { dag: d, serie: S.gava.serie + 1 }; if (typ !== 'anka') S[typ] += v; return { typ, n: v }; }
  dagensPris() { return Math.max(400, Math.round(this.taktAlla * DAGMYNT / 50) * 50); }
  taDagens(m) { this.S.mynt += m; this.S.parlor += DAGPARLOR; }
  get ankPlats() { const n = this.S.nyAnka; return n.dag !== dagNu() || n.n < this.ankTak; }
  get ankTak() { return ankTak(Object.keys(this.S.ankor).length); }
  parbyten() { return (this.S.kursV1 >= 20 ? PARBYTEN_V1 : PARBYTEN).map(([k, p, sek, min]) => [k, p, Math.round(Math.max(min, this.taktAlla * sek) / 50) * 50]); }
  vaxla(k) { const q = this.parbyten().find((x) => x[0] === k); if (!q || !this.dra({ parlor: q[1] })) return 0; if (this.S.kursV1) this.S.kursV1 = Math.max(0, this.S.kursV1 - q[1]); this.S.mynt += q[2]; return q[2]; }
  taAlbum() { this.S.tips.ankfull = 1; this.S.parlor += ALBUMPARLOR; return ALBUMPARLOR; }
  // ---------- uppdragen ----------
  varde2(typ, a) {
    const S = this.S, k = this.andraKanor.length ? [...S.kanor, ...this.andraKanor] : S.kanor, sak = this.andra ? [...S.saker, ...this.andra.saker] : S.saker;
    switch (typ) {
      case 'kanor': return k.length; case 'gaster': return S.gaster; case 'tjanat': return S.tjanat; case 'egnaturer': return S.egnaturer; case 'ankor': return Object.keys(S.ankor).length;
      case 'fart': return Math.floor(Math.max(0, ...k.map((x) => x.b.fart))); case 'kittel': return Math.floor(Math.max(0, ...k.map((x) => x.b.kittel)) * 10) / 10; case 'langd': return Math.floor(Math.max(0, ...k.map((x) => x.b.langd)));
      case 'personal': return Object.values(S.personal).reduce((s, v) => s + v, 0); case 'mark': return Math.max(S.mark, this.andra?.mark || 0); case 'inne': return this.gaster.length; case 'fint': return this.fint + (this.andra?.saker || []).reduce((s, o) => s + (SAKER[o.typ].fint || 0), 0); case 'dagenskanor': return S.dagenskanor;
      case 'uppgraderat': return [...sak, ...k].reduce((s, o) => s + (o.n || 1) - 1, 0);
    }
    const [f, v] = typ.split(':'); if (f === 'typ') return sak.filter((s) => s.typ === v).length; if (f === 'kantyp') return k.filter((s) => s.typ === v).length; return 0;
  }
  get nivan() { const N = nivaData(this.S.niva), g = this.S.malV1; return g?.niva === this.S.niva ? { ...N, mal: g.mal } : N; }
  mal() { const N = this.nivan; return N.mal.map(([typ, a], i) => { const kl = !!this.S.sett['m' + this.S.niva + '_' + i], v = kl ? a : Math.min(a, this.varde2(typ, a)); return { typ, a, v, klar: v >= a, i }; }); }
  kollaMal() {
    let alla = true;
    for (const m of this.mal()) { if (!m.klar) { alla = false; continue; } const k = 'm' + this.S.niva + '_' + m.i; if (!this.S.sett[k]) { this.S.sett[k] = 1; this.h('mal', m); } }
    if (alla && !this.nivaVantar) { this.nivaVantar = true; this.h('nivaklar', { niva: this.S.niva + 1, ...this.nivan }); }
  }
  taNiva() { if (!this.nivaVantar) return null; const N = this.nivan; for (const k in this.S.sett) if (k.startsWith('m' + this.S.niva + '_')) delete this.S.sett[k]; this.S.niva++; this.S.mynt += N.mynt; this.S.parlor += N.parlor; this.nivaVantar = false; return N; }
  last(typ) { const d = KANOR[typ] || SAKER[typ] || GOLV[typ] || PERSONAL[typ]; if (typ === 'ragnbage' && this.S.kop.allt) return 0; return d.niva > this.S.niva + 1 && !this.S.redan?.[typ] ? d.niva : 0; }
  // ---------- gästernas önskemål: ett i taget, bara sådant som går att bygga nu ----------
  nyttOnske() {
    const S = this.S, max = (f, g) => Math.max(0, ...S.kanor.map(f)), L = [], n = (k) => S.saker.filter((s) => s.typ === k).length, f = Math.floor(max((k) => k.b.fart)), ki = max((k) => k.b.kittel);
    for (const k of ['glass', 'solstol', 'toalett', 'bord', 'burgare', 'juice', 'bubbel', 'palm', 'flamingo', 'fontan', 'fackla', 'surfbrador']) if (!this.last(k) && n(k) < 6) L.push(['typ:' + k, n(k) + 1]);
    if (f && f < 36) L.push(['fart', f + 3]); if (ki && ki < 7) L.push(['kittel', Math.floor((ki + .6) * 10) / 10]); if (S.niva > 2) L.push(['fint', this.fint + 8]); if (S.kanor.length < 6) L.push(['kanor', S.kanor.length + 1]);
    const q = L.filter(([k]) => k !== S.sistOnske && !this.mal().some((m) => !m.klar && m.typ === k)), v = (q.length ? q : L)[slump() * (q.length || L.length) | 0]; if (!v) return; S.onske = { typ: v[0], a: v[1], fran: this.varde2(v[0], v[1]) }; S.sistOnske = v[0]; this.h('onske', S.onske);
  }
  onskeLage() { const o = this.S.onske; if (!o) return null; const v = this.varde2(o.typ, o.a); return { typ: o.typ, a: o.a, v: Math.min(o.a, v), klar: v >= o.a }; }
  onskePris() { return Math.max(150, Math.round(this.taktAlla * ONSKEMYNT / 50) * 50); }
  taOnske() { const m = this.onskePris(); this.S.onske = null; this.S.mynt += m; this.S.tjanat += m; this.S.parlor += 1; this.S.stam++; this.onT = mellan(150, 260); this.mata(); return m; }
  // ---------- gästerna ----------
  nyGast() {
    const r = slump(), kan = this.S.kanor, snitt = kan.length ? kan.reduce((s, k) => s + k.b.kittel, 0) / kan.length : 2;
    const pTon = Math.min(.45, .1 + snitt * .05), sort = r < pTon ? 'ton' : r < pTon + .33 ? 'barn' : 'familj';
    const g = { id: this.nid++, sort, x: ENTRE.x + mellan(-.3, 1.3), z: D + 1.6, y: 0, vx: 0, vz: -1, rikt: Math.PI, fas: 'in', tid: 0, mal: 0, humor: 62, hunger: mellan(0, 45), kiss: mellan(0, 45), trott: 0, kvar: 4 + (slump() * 4 | 0), gjort: {}, smak: SORT[sort].smak + mellan(-.8, .8), skala: SORT[sort].skala * mellan(.95, 1.05), fart: mellan(1.5, 2.1) * (sort === 'barn' ? 1.1 : 1), fro: slump(), ox: mellan(-.28, .28), oz: mellan(-.28, .28) };
    if (this.vip && slump() < this.vip) { g.vip = 1; this.h('vip', { g }); } this.gaster.push(g); return g;
  }
  valj(g) {
    const L = []; let behov = null;
    if (g.kiss > 72) behov = 'wc'; else if (g.hunger > 68) behov = 'mat'; else if (g.trott > 78) behov = 'vila';
    if (behov && !this.S.saker.some((s) => s.nas && SAKER[s.typ].slag === behov)) { this.saknas[behov] = (this.saknas[behov] || 0) + 1; g.humor -= behov === 'wc' ? 14 : 7; if (behov === 'wc') g.kiss = 35; else if (behov === 'mat') g.hunger = 30; else g.trott = 30; this.h('saknas', { behov, g }); behov = null; }
    for (const o of this.obj.values()) {
      if (!o.nas) continue;
      if (o.streck) { if (behov || (o.kon?.length || 0) >= 11) continue; const passar = Math.max(.12, 1 - Math.abs(o.b.kittel - g.smak) / 5.5); L.push([o, (2 + o.b.kul) * passar * Math.pow(.45, g.gjort[o.id] || 0) / (1 + (o.kon?.length || 0) * .12)]); continue; }
      const d = SAKER[o.typ]; if (d.slag === 'dekor') continue; if (behov ? d.slag !== behov : d.slag === 'wc' || (d.slag === 'mat' && !this.vader) || (d.slag === 'omkl' && g.bytt)) continue;
      if ((o.inne || 0) + (o.pavag || 0) >= this.plats(o)) { if (behov) L.push([o, .2]); continue; }
      L.push([o, (d.slag === 'bad' ? 2 + d.drag * .22 * Math.max(.3, 1 - Math.abs((d.smak || 3) - g.smak) / 8) : d.slag === 'omkl' ? 5 : d.slag === 'shop' ? 1.6 : d.slag === 'vila' ? .5 + g.trott / 40 : 3) * (this.vader ? (d.slag === 'mat' ? 2.6 : d.slag === 'shop' && this.vader.typ === 'regn' ? 5 : o.typ === 'solstol' && this.vader.typ === 'regn' ? .05 : 1) : 1) * Math.pow(.4, g.gjort[o.id] || 0)]);
    }
    if (!L.length) return null;
    let s = L.reduce((a, b) => a + b[1], 0) * slump(); for (const [o, v] of L) if ((s -= v) <= 0) return o; return L[L.length - 1][0];
  }
  plats(o) { return Math.round(SAKER[o.typ].plats * (1 + UPPG.plats * ((o.n || 1) - 1))); }
  gaMot(g, tx, tz, dt) {
    const f = this.faltTill(tx, tz), cx = Math.floor(g.x), cz = Math.floor(g.z);
    if (cx === tx && cz === tz) return true;
    const har = cx >= 0 && cz >= 0 && cx < W && cz < D ? f[I(cx, cz)] : -1; let mx, mz;
    if (har < 0) { const n = this.narmasteFria(g.x, g.z); if (!n) return true; mx = n.x + .5; mz = n.z + .5; if (n.x === cx && n.z === cz) return true; }
    else {
      let b = har, bx = cx, bz = cz;
      for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const nx = cx + dx, nz = cz + dz; if (nx < 0 || nz < 0 || nx >= W || nz >= D) continue; const v = f[I(nx, nz)]; if (v < 0) continue; if (dx && dz && (f[I(nx, cz)] < 0 || f[I(cx, nz)] < 0)) continue; if (v < b) { b = v; bx = nx; bz = nz; } }
      mx = bx + .5 + g.ox; mz = bz + .5 + g.oz;
    }
    this.stega(g, mx, mz, dt); return false;
  }
  stega(g, mx, mz, dt) { const dx = mx - g.x, dz = mz - g.z, l = Math.hypot(dx, dz); if (l < 1e-3) return true; const s = Math.min(l, g.fart * dt); g.x += dx / l * s; g.z += dz / l * s; g.rikt = Math.atan2(dx, dz); g.gar = 1; return l - s < .03; }
  steg(dt) {
    this.tid += dt; const S = this.S; if (this.andra) { const b = this.annanTakt * dt; S.mynt += b; S.tjanat += b; }
    // nya gäster
    this.spawnT -= dt;
    if (this.spawnT <= 0 && this.obj.size && (S.kanor.some((k) => k.nas) || S.saker.some((s) => s.nas && SAKER[s.typ].slag === 'bad'))) { const T = Math.min(110, this.tackning * (S.fest > Date.now() ? 1.6 : 1)); this.spawnT = Math.max(.4, 85 / T) * mellan(.6, 1.3); if (this.gaster.length < T) this.nyGast(); }
    // vädret: regn (tak lockar, en regnanka kommer) och värmebölja (dubbelt i matstånden)
    if (this.vader) { if ((this.vader.t -= dt) <= 0) { this.vader = null; this.vT = mellan(260, 420); } } else if (S.niva > 1 && !S.o && S.guide && (this.vT = (this.vT ?? mellan(150, 240)) - dt) <= 0) this.nyttVader();
    for (const k of S.kanor) this.stegKana(k, dt);
    for (let i = this.gaster.length - 1; i >= 0; i--) { const g = this.gaster[i]; g.gar = 0; this.stegGast(g, dt); if (g.borta) this.gaster.splice(i, 1); }
    this.stegFolk(dt);
    // ankor och skräp
    // ingen fastnar: utan bad, kanor och pengar skickar staden en slant
    if (S.mynt < 220 && !S.kanor.length && !S.saker.some((s) => SAKER[s.typ].slag === 'bad')) { if ((this.nodT = (this.nodT || 0) + dt) > 6) { this.nodT = 0; S.mynt += 400; this.h('hjalp', { b: 400 }); } } else this.nodT = 0;
    this.ankT -= dt; if (this.ankT <= 0) { this.ankT = mellan(70, 140); this.nyttAnkbesok(); }
    this.skrT -= dt; if (this.skrT <= 0) { this.skrT = mellan(12, 26) * 14 / Math.max(6, this.gaster.length); if (this.skrap.length < 12 && this.gaster.length > 4) { const g = this.gaster[slump() * this.gaster.length | 0]; if (g.fas === 'ga' && this.mark(Math.floor(g.x), Math.floor(g.z))) this.skrap.push({ id: this.nid++, x: g.x, z: g.z, typ: slump() < .5 ? 'pol' : 'skrap' }); } }
    this.taktT += dt; if (this.taktT >= 20) { const t = this.taktSum / this.taktT; S.takt = S.takt ? S.takt * .7 + t * .3 : t; this.taktT = 0; this.taktSum = 0; }
    if (S.niva > 0 && S.guide && !S.onske && (this.onT = (this.onT ?? 70) - dt) <= 0) this.nyttOnske();
    if ((this._m = (this._m || 0) + dt) > .5) { this._m = 0; this.kollaMal(); if (S.onske && !this.onKlar && this.onskeLage().klar) { this.onKlar = true; this.h('onskeklart', S.onske); } if (!S.onske) this.onKlar = false; }
  }
  stegKana(k, dt) {
    k.kon = k.kon || []; k.akT = (k.akT || 0) - dt;
    if (k.akT <= 0 && k.kon.length && k.kon[0].framme) { const g = k.kon.shift(); g.fas = 'klattra'; g.tid = 0; g.langd = 1.2 + k.h * .28; k.akT = KANOR[k.typ].takt / (1 + .16 * ((k.n || 1) - 1)); }
  }
  stegGast(g, dt) {
    const S = this.S; g.hunger += dt * .55; g.kiss += dt * .5; g.trott += dt * .42;
    if (this.skrap.length > 5) g.humor -= dt * .02 * (this.skrap.length - 5);
    const o = g.mal ? this.obj.get(g.mal) : null; g.tid += g.fas === 'fri' ? -dt : dt;
    switch (g.fas) {
      case 'in': if (this.stega(g, ENTRE.x + .5 + g.ox, ENTRE.z + .5, dt)) { S.gaster++; this.tjana(4 + Math.min(40, this.drag * .22), g.x, 1.6, g.z); g.fas = 'fri'; g.tid = 0; this.h('gast', { g }); } break;
      case 'fri': if (g.tid > 0) break; if (g.kvar <= 0) { g.fas = 'hem'; break; } { const n = this.valj(g); if (!n) { g.kvar--; g.tid = 2; g.humor -= 4; break; } g.mal = n.id; g.fas = 'ga'; g.tid = 0; if (!n.streck) n.pavag = (n.pavag || 0) + 1; } break;
      case 'ga':
        if (!o) { g.fas = 'fri'; g.tid = 0; break; }
        if (o.streck) { o.kon = o.kon || []; const v = o.kovag, plats = v[Math.min(v.length - 1, Math.floor(o.kon.length * .55))]; if (this.gaMot(g, Math.floor(plats.x), Math.floor(plats.z), dt) || g.tid > 60) { if (o.kon.length >= 12) { g.mal = 0; g.fas = 'fri'; g.tid = .1; g.humor -= 3; } else { o.kon.push(g); g.fas = 'ko'; g.framme = false; g.tid = 0; } } }
        else if (this.gaMot(g, o.in.x, o.in.z, dt) || g.tid > 60) { o.pavag = Math.max(0, (o.pavag || 0) - 1); if ((o.inne || 0) < this.plats(o)) this.gaIn(g, o); else { g.fas = 'vanta'; g.tid = 0; } }
        break;
      case 'vanta': if (!o) { g.fas = 'fri'; g.tid = 0; } else if ((o.inne || 0) < this.plats(o)) this.gaIn(g, o); else if (g.tid > 9) { g.humor -= 6; g.mal = 0; g.fas = 'fri'; g.tid = .1; } break;
      case 'ko': {
        if (!o) { g.fas = 'fri'; break; }
        const n = o.kon.indexOf(g), v = o.kovag, s = n * .55, i = Math.min(v.length - 1, Math.floor(s)), a = v[i], b = v[Math.min(v.length - 1, i + 1)], u = Math.min(1, s - i), d = i >= v.length - 1 ? (n % 3 - 1) * .3 : 0;
        const fram = this.stega(g, a.x + (b.x - a.x) * u + d, a.z + (b.z - a.z) * u, dt); g.framme = fram && n === 0; if (fram) g.rikt = n ? g.rikt : Math.PI; g.humor -= dt * .05; break;
      }
      case 'klattra': { if (!o) { this.lamna(g); break; } const t = Math.min(1, g.tid / g.langd), v = t * Math.PI * 2 * (o.h / 3.2) + Math.PI * .75, r = .98; g.y = t * o.h; g.x = o.x + 1 + Math.cos(v) * r; g.z = o.z + 1 + Math.sin(v) * r; g.rikt = -v; g.gar = 1; if (t >= 1) { g.fas = 'aker'; g.tid = 0; this.h('start', { g, o }); } break; }
      case 'aker': if (!o) { this.lamna(g); break; } if (g.tid >= o.b.tid) { const e = o.b.p[o.b.p.length - 1]; g.x = e.x; g.z = e.z; g.y = -.1; g.fas = 'simmar'; g.tid = 0; g.fx = e.x; g.fz = e.z; const passar = 1 - Math.abs(o.b.kittel - g.smak) / 5; g.humor += 4 + 12 * Math.max(-.6, passar) + o.b.kul * .5; g.gjort[o.id] = (g.gjort[o.id] || 0) + 1; g.kvar--; this.tjana(this.akpris(o), e.x, 1.5, e.z, o, g); this.h('plask', { x: e.x + (o.b.pool.x + 2 - e.x) * .5, z: e.z + (o.b.pool.z + 2 - e.z) * .5, g, o, passar }); } break;
      case 'simmar': { if (!o) { this.lamna(g); break; } const p = o.b.pool, mx = p.x + 2, mz = p.z + 2, u = o.ut, t = g.tid / 2.2, a = Math.min(1, t * 2), b = Math.max(0, t * 2 - 1); g.x = g.fx + (mx - g.fx) * a + (u.x + .5 - mx) * b; g.z = g.fz + (mz - g.fz) * a + (u.z + .5 - mz) * b; g.rikt = Math.atan2(u.x + .5 - mx, u.z + .5 - mz); g.y = b > .75 ? 0 : -.35; if (t >= 1) { g.y = 0; g.x = u.x + .5; g.z = u.z + .5; g.mal = 0; g.fas = 'fri'; g.tid = .3; g.blot = 5; } break; }
      case 'inne': {
        if (!o) { this.lamna(g); break; } const d = SAKER[o.typ];
        if (g.tid >= d.tid * g.lt) { o.inne = Math.max(0, (o.inne || 0) - 1); this.betala(g, o); g.x = o.in.x + .5; g.z = o.in.z + .5; g.y = 0; g.mal = 0; g.fas = 'fri'; g.tid = .2; }
        break;
      }
      case 'hem': if (g.z >= D - 1 || this.gaMot(g, ENTRE.x, ENTRE.z, dt)) { g.fas = 'ut'; } break;
      case 'ut': if (this.stega(g, ENTRE.x + 1.2, D + 2.4, dt)) { g.borta = true; g.humor = Math.max(5, Math.min(100, g.humor)); this.humor.push(g.humor); if (this.humor.length > 25) this.humor.shift(); S.betyg = Math.round(this.humor.reduce((a, b) => a + b, 0) / this.humor.length / 2) / 10; } break;
    }
  }
  gaIn(g, o) { o.inne = (o.inne || 0) + 1; g.fas = 'inne'; g.tid = 0; g.lt = mellan(.8, 1.25); g.px = slump(); g.pz = slump(); o.nr = ((o.nr || 0) + 1) % 64; g.nr = o.nr; }
  betala(g, o) { const d = SAKER[o.typ]; this.tjana(d.intakt * (d.slag === 'mat' && this.vader?.typ === 'hetta' ? 2 : 1) * (1 + UPPG.intakt * ((o.n || 1) - 1)), o.in.x + .5, 1.8, o.in.z + .5, o, g); g.gjort[o.id] = (g.gjort[o.id] || 0) + 1; if (d.slag === 'wc') g.kiss = 0; else if (d.slag === 'omkl') { g.bytt = 1; g.humor += 9; } else if (d.slag === 'mat') { g.hunger = 0; g.humor += 7; } else if (d.slag === 'vila') { g.trott = 0; g.humor += 7; g.kvar--; } else { g.humor += 7; g.kvar--; } if (d.slag === 'bad') { g.trott += 6; g.blot = 4; } }
  // ---------- personalen ----------
  stegFolk(dt) {
    const vill = []; for (const t in PERSONAL) for (let i = 0; i < (this.S.personal[t] || 0); i++) vill.push(t);
    while (this.folk.length > vill.length) this.folk.pop();
    vill.forEach((t, i) => { if (this.folk[i]?.typ !== t) this.folk[i] = { typ: t, nr: i, x: ENTRE.x + .5 + mellan(-1, 1), z: ENTRE.z - 1, y: 0, rikt: 0, fart: t === 'stadare' ? 2.4 : 1.4, ox: 0, oz: 0, vila: 0, id: 'p' + i }; });
    for (const f of this.folk) {
      if (f.dyk) { const a = f.dyk.t; f.dyk.t += dt; if (a < 2.15 && f.dyk.t >= 2.15) this.h('dyk', { x: f.x + f.dyk.dx * 1.95, z: f.z + f.dyk.dz * 1.95 }); if (f.dyk.t > 7) { f.dyk = null; f.vila = 3; } continue; }
      f.gar = 0; f.jobb = 0; if (f.vila > 0) { f.vila -= dt; f.jobb = f.stadar ? 1 : 0; if (f.vila <= 0 && f.stadar) { const s = f.stadar; f.stadar = null; const i = this.skrap.indexOf(s); if (i >= 0) { this.skrap.splice(i, 1); this.h('stadat', s); } } continue; }
      if (f.typ === 'stadare') { const tag = new Set(this.folk.filter((q) => q !== f).map((q) => q.till2)); const s = f.till2 && this.skrap.includes(f.till2) ? f.till2 : this.skrap.find((q) => !tag.has(q)); f.till2 = s || null; if (s) { if (this.gaMot(f, Math.floor(s.x), Math.floor(s.z), dt)) { f.stadar = s; f.vila = 1.6; } continue; } }
      if (!f.till) { const m = MARK[this.S.mark]; let p = null; if (f.typ === 'badvakt') { const b = [...this.S.saker.filter((s) => SAKER[s.typ].slag === 'bad').map((s) => { const m = this.matt(s); return { ...s.in, c: ['barnpool', 'vagpool', 'flod'].includes(s.typ) ? [s.x + m.w / 2, s.z + m.d / 2] : null }; }), ...this.S.kanor.map((k) => ({ ...k.ut, c: [k.b.pool.x + 2, k.b.pool.z + 2] }))]; if (b.length) p = b[(f.nr * 3 + (slump() * 2 | 0)) % b.length]; } f.till = p || this.narmasteFria(mellan(m[0], m[2]), mellan(m[1], m[3])); }
      if (!f.till || this.gaMot(f, f.till.x, f.till.z, dt)) { const c = f.till?.c; f.till = null; if (c && this.tid > (this.dykT ?? 25)) { const dx = c[0] - f.x, dz = c[1] - f.z, l = Math.hypot(dx, dz); if (l > 1.2) { this.dykT = this.tid + mellan(50, 95); f.dyk = { t: 0, dx: dx / l, dz: dz / l }; this.h('vissla', { x: f.x, z: f.z }); continue; } } f.vila = f.typ === 'badvakt' ? mellan(8, 16) : mellan(1, 4); }
    }
  }
  nyttVader(typ) { this.vader = { typ: typ || (this.sistV === 'regn' ? 'hetta' : 'regn'), t: 45 }; this.sistV = this.vader.typ; if (this.sistV === 'regn') { const n = this.ankor.length; this.nyttAnkbesok(); if (this.ankor.length > n) this.ankor[n].regn = 1; } this.h('vader', this.vader); }
  // ---------- badankorna ----------
  nyttAnkbesok() {
    if (this.ankor.length >= 2) return; const vatten = [...this.S.kanor, ...this.S.saker.filter((s) => ['barnpool', 'vagpool', 'flod', 'bubbel'].includes(s.typ))]; if (!vatten.length) return;
    const o = vatten[slump() * vatten.length | 0], r = o.streck ? { x: o.b.pool.x + 1, z: o.b.pool.z + 1, w: 2, d: 2 } : { x: o.x + 1, z: o.z + 1, w: this.matt(o).w - 2, d: this.matt(o).d - 2 };
    this.ankor.push({ id: this.nid++, i: o.id, typ: o.typ, x: r.x + slump() * r.w, z: r.z + slump() * r.d });
  }
  // → { nyckel, ny, mynt }
  taAnka(a, garanterad, dagens) {
    const i = this.ankor.indexOf(a); if (i >= 0) this.ankor.splice(i, 1);
    const S = this.S, dag = dagNu(); if (S.nyAnka.dag !== dag) S.nyAnka = { dag, n: 0 };
    const kvar = ANKOR.filter((x) => !S.ankor[x[0]]);
    if (kvar.length && (garanterad || S.nyAnka.n < this.ankTak)) { let s = 0; const v = kvar.map((x) => { const p = [0, 10, 4, 1][x[3]] * (a && TRIVS[x[0]] === a.typ ? 5 : 1) * (a?.regn && x[3] > 1 ? 5 : 1); s += p; return p; }); let r = slump() * s, j = 0; while ((r -= v[j]) > 0 && j < kvar.length - 1) j++; const k = kvar[j][0]; S.ankor[k] = 1; if (!garanterad || dagens) S.nyAnka.n++; return { nyckel: k, ny: true, sallsynt: kvar[j][3], rad: this.ankrader() }; }
    const b = Math.max(20, Math.round((S.takt || 1) * 12)); S.mynt += b; const har = Object.keys(S.ankor); return { nyckel: har[slump() * har.length | 0] || 'klassisk', ny: false, mynt: b };
  }
  // en hel rad i albumet (fyra ankor) ger 10 pärlor, en gång per rad → antalet nya hela rader
  ankrader() { let n = 0; for (let i = 0; i < ANKOR.length; i += 4) if (!this.S.ankrad[i] && ANKOR.slice(i, i + 4).every((a) => this.S.ankor[a[0]])) { this.S.ankrad[i] = 1; this.S.parlor += 10; n++; } return n; }
  torka(s) { const i = this.skrap.indexOf(s); if (i < 0) return 0; this.skrap.splice(i, 1); const b = Math.max(2, Math.round((this.S.takt || 1) * 1.5)); this.S.mynt += b; this.h('stadat', s); return b; }
}
const jamnt = (p) => { const s = p < 200 ? 1 : p < 2000 ? 5 : p < 20000 ? 50 : 500; return Math.round(p / s) * s; };
const inom = (x, z, ax, az, w, d) => x >= ax && z >= az && x < ax + w && z < az + d;
function runt(p, r) { const ut = [], q = r * .8; for (const [a, b] of [[0, 0], [q, 0], [-q, 0], [0, q], [0, -q]]) { const x = Math.floor(p.x + a), z = Math.floor(p.z + b); if (x >= 0 && z >= 0 && x < W && z < D && !ut.some((u) => u[0] === x && u[1] === z)) ut.push([x, z]); } return ut; }
