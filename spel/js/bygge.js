// Byggläget: sätt ut en sak med fingret, eller rita en rutschkana och se farten medan du drar.
import { t, dec } from './i18n.js';
import { KANOR, SAKER, GOLV, HOJD, FARGER, BITAR, dagensKana, dagensOk } from './data.js';
import { rakna, kanpris, bitPris, bitFar, bitPlats, POOL } from './kana.js';
import { gorSak, gorKana, torn, Form, T, MAT } from './varld.js';
import { dagNu } from './sim.js';
import { G, prislapp } from './ui.js';
import { ljud } from './ljud.js';
import { stat } from './telefon.js';
const lage = document.getElementById('lage'), knapp = (a, h, k = '', d = '') => `<button class="kn ${k}" data-a="${a}" data-d="${d}">${h}</button>`;
const SV = (d) => `<svg width="30" height="26" viewBox="0 0 30 26" fill="none" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const BITBILD = { tunnel: SV('<path d="M4 23V13a11 11 0 0 1 22 0v10" stroke="#12808f" stroke-width="5"/><path d="M10 23v-9a5 5 0 0 1 10 0v9z" fill="#0a4a66"/>'), hopp: SV('<path d="M3 22c7 0 7-9 12-9s5 9 12 9" stroke="#ff7a59" stroke-width="5"/><path d="M15 8V3M11.5 5.5L15 2l3.500 3.500" stroke="#ffb01f" stroke-width="3.200"/>'), virvel: SV('<path d="M5 13a10 9 0 1 1 10 9M9 13a6 5.500 0 1 0 6-5.500" stroke="#9b6bff" stroke-width="3.600"/><path d="M15 22a10 9 0 0 0 10-9" stroke="#3aa8ff" stroke-width="3.600"/>') };
export class Bygge {
  constructor(spel) { this.sp = spel; this.pa = null; const p = spel.varld.pa; p.ner = (q) => this.ner(q); p.dra = (q) => this.dra(q); p.slapp = (q) => this.slapp(q); p.avbryt = () => this.brutet(); }
  get sim() { return this.sp.arena?.sim || this.sp.sim; } get v() { return this.sp.varld; }
  borja(typ) { this.pa = typ; document.getElementById('hud').classList.add('undan'); this.v.rutnat.visible = true; }
  avbryt() { if (!this.pa) return; if (this.pa === 'flytt' && this.sim.lyft) { this.sim.stallKana(0, 0); this.flO = null; this.v.synka(); } if (this.fast) { this.fast = null; this.avbryt(); this.sp.arena.stang(); return; } if (this.dold) this.dold.visible = true; this.dold = null; this.pa = null; this.till = this.drag = null; this.v.ingenSpoke(); this.v.rutor(null); this.v.rutnat.visible = false; lage.innerHTML = ''; document.getElementById('hud').classList.remove('undan'); setTimeout(() => this.sp.ui.nasta(), 300); }
  // ---------- saker ----------
  sak(typ, o) { this.borja('sak'); this.s = { typ, x: 0, z: 0, r: o?.r || 0, id: o?.id || 0 }; this.gammal = o; if (o) { this.s.x = o.x; this.s.z = o.z; this.dold = this.v.nat.get(o.id)?.g; if (this.dold) this.dold.visible = false; } else if (!this.nastaLediga() && !SAKER[typ].yta) { this.avbryt(); ljud('oj'); this.sp.ui.besked('mark', t('x.fullt'), 'flik', 'mark'); return; } this.ritaSak(); }
  flytta(o) { this.sak(o.typ, o); }
  // ---------- flytta en färdig kana som den är ----------
  flyttaKana(o) { this.borja('flytt'); this.o = o; this.dx = this.dz = 0; this.sim.lyftKana(o); this.v.synka(); const p = o.b.pool; this.v.akTill((o.x + 1 + p.x + 2) / 2, (o.z + p.z + 2) / 2 + 2, 38); this.ritaFlytt(); }
  ritaFlytt() {
    const { k, b } = this.fl = this.sim.flyttad(this.o, this.dx, this.dz), f = this.fel = this.dx || this.dz ? this.sim.provaKana(k, b) : null; if (!this.v.sp || this.flO !== this.o) { this.flO = this.o; const g = gorKana(this.o, this.o.b, true), tf = new Form(), [c1, c2] = FARGER[this.o.farg]; torn(tf, 0, 0, this.o.h, c1, c2); const tn = tf.nat(); tn.position.set(this.o.x + 1, 0, this.o.z + 1); g.add(tn); this.v.spoke(g, !f); }
    this.v.sp.position.set(this.dx, 0, this.dz); this.v.spFarg(!f); const ru = [[k.x, k.z], [k.x + 1, k.z], [k.x, k.z + 1], [k.x + 1, k.z + 1], [k.x, k.z + 2, 0xffc93c]]; for (let i = 0; i < POOL.w; i++) for (let j = 0; j < POOL.d; j++) ru.push([b.pool.x + i, b.pool.z + j]); this.v.rutor(ru, !f);
    lage.innerHTML = `<div class="panel" style="position:relative"><div class="orsak ${f ? 'fel' : ''}">${f ? t('x.' + f) : t('x.drakana')}</div><div class="knrad" style="margin:0">${knapp('avbryt', G.kryss, 'sand liten')}${knapp('klarbygg', t('x.hit'), f ? 'gra' : 'gron')}</div></div>`;
  }
  // ---------- vägar och ytor: rita med fingret, dra ut en fyrkant, eller sudda ----------
  golv(typ, till) { this.borja('golv'); this.g = typ; this.sudd = false; this.till = till || null; if (till) { const e = till.in; this.v.akTill((e.x + 18) / 2, (e.z + 38) / 2, 36); } else if (this.v.avst < 26) this.v.akTill(this.v.mal.x, this.v.mal.z, 30); this.golvBild(); this.golvPanel(); }
  golvBild() { const l = []; this.vag = null; const o = this.till && !this.till.nas ? this.till : this.g === 'stig' ? this.sim.utanVag[0] : null; if (o) { this.vag = this.sim.forslag(o); for (const [x, z] of this.vag) l.push([x, z, 0xffffff]); l.push([o.in.x, o.in.z, 0xffc93c]); } if (this.drag) for (const q of this.drag) l.push([...q, this.dragOk ? 0x4fe08a : 0xff5a5a]); this.v.rutor(l, true); }
  golvPanel() {
    const g = this.g, o = this.sim.utanVag.length, yta = GOLV[g].yta, txt = this.sp.guide?.igang ? '' : this.sudd ? t('y.sudda') : this.drag && yta ? `${this.drag.w} × ${this.drag.d} m ${prislapp({ mynt: this.dragPris }, this.dragOk)}` : yta ? `${t('y.dra')} ${prislapp({ mynt: GOLV[g].pris }, true)} ${t('y.perruta')}` : o ? t('y.ingen', o) : t('y.rita');
    const h = lage.querySelector('#gtxt'); if (h) { h.innerHTML = txt; h.className = 'orsak' + (txt ? '' : ' gomd') + (o && !yta && !this.sudd ? ' fel' : ''); lage.querySelectorAll('[data-a=golvval]').forEach((b) => b.classList.toggle('vald', this.sudd ? b.dataset.d === 'sudd' : b.dataset.d === g)); return; }
    lage.innerHTML = `<div class="panel" style="position:relative"><div id="gtxt" class="orsak ${txt ? '' : 'gomd'} ${o && !yta ? 'fel' : ''}">${txt}</div><div class="flikar" style="padding:0 0 9px">${Object.keys(GOLV).map((k) => { const l = this.sim.last(k); return `<button data-a="golvval" data-d="${k}" class="${k === g ? 'vald' : ''}" ${l ? 'style="opacity:.5"' : ''}><img src="assets/ikon/g-${k}.png" alt="">${l ? t('b.niva', l) : t('y.' + k)}</button>`; }).join('')}<button data-a="golvval" data-d="sudd"><img src="assets/ikon/sudd.png" alt="">${t('y.sudd')}</button></div><div class="knrad" style="margin:0">${knapp('avbryt', t('y.klar'), 'gron')}</div></div>`;
  }
  golvVal(k) { if (k === 'sudd') this.sudd = true; else { const l = this.sim.last(k); if (l) { this.sp.ui.besked('g-' + k, t('b.last', l, t('y.' + k))); return; } this.sudd = false; this.g = k; } this.drag = null; this.golvBild(); this.golvPanel(); }
  malaGolv(p) {
    const x = Math.floor(p.x), z = Math.floor(p.z); if (!this.sudd && GOLV[this.g].yta) { const a = this.hor, x0 = Math.max(0, Math.min(a[0], x)), x1 = Math.min(35, Math.max(a[0], x)), z0 = Math.max(0, Math.min(a[1], z)), z1 = Math.min(43, Math.max(a[1], z)), l = []; for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) if (this.sim.mark(i, j) && !this.sim.obj.get(this.sim.upp[j * 36 + i])?.streck) l.push([i, j]); l.w = x1 - x0 + 1; l.d = z1 - z0 + 1; const n = l.length; if (this.drag?.length === n && this.drag.w === l.w) return; this.drag = l; this.dragPris = this.sim.golvpris(l, this.g); this.dragOk = n > 0 && this.dragPris <= this.sim.S.mynt; ljud('rita', .4); this.golvBild(); this.golvPanel(); return; }
    // ruta för ruta, även när fingret går fort
    const f = this.sist || [x, z], n = Math.max(Math.abs(x - f[0]), Math.abs(z - f[1]), 1), l = []; let fx = f[0], fz = f[1]; for (let i = 0; i <= n; i++) { const nx = Math.round(f[0] + (x - f[0]) * i / n), nz = Math.round(f[1] + (z - f[1]) * i / n); if (nx !== fx && nz !== fz) l.push([nx, fz]); l.push([nx, nz]); fx = nx; fz = nz; } this.sist = [x, z];
    const r = this.sim.laggGolv(l.filter(([a, b]) => a >= 0 && b >= 0 && a < 36 && b < 44), this.sudd ? null : this.g); if (r > 0) { ljud('rita', .6, .9 + Math.random() * .3); this.v.golven(); this.golvBild(); this.golvPanel(); } if (r < 0 && !this._brist) { this._brist = 1; this.sp.brist({ mynt: this.sim.S.mynt + 3 }); }
  }
  golvSlapp() { this.sist = null; this._brist = 0; if (this.drag) { const l = this.drag; this.drag = null; if (l.length && this.sim.laggGolv(l, this.g) !== 0) { if (this.dragPris > this.sim.S.mynt + this.dragPris) ljud('oj'); this.v.golven(); this.v.puff(l[0][0] + l.w / 2, 0, l[0][1] + l.d / 2, Math.min(3, l.w / 2), 16); ljud('bygg'); } this.golvBild(); this.golvPanel(); } this.sp.guide?.vag(); }
  nastaLediga() { const s = this.s, m = this.sim.matt(s), c = this.v.mal; let b = null, bd = 1e9; for (let r = 0; r < 2 && !b; r++) for (let x = 0; x < 36; x++) for (let z = 0; z < 44; z++) { const d = Math.hypot(x + m.w / 2 - c.x, z + m.d / 2 - c.z); if (d < bd && (r || d < 26) && !this.sim.provaSak({ ...s, x, z })) { bd = d; b = [x, z]; } } if (b) [s.x, s.z] = b; else { s.x = Math.round(c.x); s.z = Math.round(c.z); } this.v.akTill(s.x + m.w / 2, s.z + m.d / 2, Math.min(this.v.avst, 27)); return !!b; }
  ritaSak() {
    const s = this.s, m = this.sim.matt(s), f = this.fel = this.sim.provaSak(s, s.id); if (!this.v.sp || this.sakTyp !== s.typ + s.r) { this.v.spoke(gorSak({ typ: s.typ, id: s.id }), !f); this.v.sp.rotation.y = [0, -Math.PI / 2, Math.PI, Math.PI / 2][s.r]; this.sakTyp = s.typ + s.r; } this.v.sp.position.set(s.x + m.w / 2, .04, s.z + m.d / 2); this.v.spFarg(!f);
    const ru = this.sim.rutor(s).map((q) => [...q]); if (SAKER[s.typ].slag !== 'dekor') { const i = this.sim.ingang(s); ru.push([i.x, i.z, 0xffc93c]); } this.v.rutor(ru, !f);
    const p = this.sim.kostnad(s.typ), rad = this.gammal || this.sim.rad(p); lage.innerHTML = `<div class="panel" style="position:relative"><div class="orsak ${f ? 'fel' : ''}">${f ? t('x.' + f) : t('x.dra')}</div><div class="knrad" style="margin:0">${knapp('avbryt', G.kryss, 'sand liten')}${f?.startsWith('yta') ? knapp('golvyta', t('y.dragknapp'), 'gul', f[3]) : knapp('vrid', `${G.snurra}${t('x.vrid')}`, 'aqua')}${knapp('klarbygg', this.gammal ? t('x.hit') : `${t('x.bygg')} ${prislapp(p, rad)}`, f ? 'gra' : 'gron')}</div></div>`;
  }
  vrid() { this.s.r = (this.s.r + 1) % 4; ljud('rita'); this.ritaSak(); }
  // ---------- rutschkanan ----------
  kana(typ, dagens, fast) {
    this.fast = fast || null; this.dagens = fast ? null : dagens || this.sim.S.dagens !== dagNu() && this.sim.S.niva > 0 ? dagensKana(dagNu()) : null; this.visaKrav = !!dagens; if (!typ) typ = 'oppen';
    this.borja('kana'); this.k = { typ, x: 0, z: 0, h: Math.min(this.sp.guide?.igang ? 7 : HOJD.start, this.dagens?.maxhojd && dagens ? this.dagens.maxhojd : 99), streck: [], farg: KANOR[typ].farg, bitar: [] }; this.steg = 'rita'; this.b = null; this.angra = null; if (fast) { Object.assign(this.k, { x: fast.x, z: fast.z, h: fast.h, farg: fast.farg }); this.v.akTill(fast.x + 1, fast.z + 7, 40); this.v.gir = 0; this.ritaTorn(); this.panel(); return; }
    // tornet hamnar på en ledig plats med gott om luft
    const c = this.v.mal; let b = null, bp = -1e9; for (let x = 0; x < 35; x++) for (let z = 0; z < 42; z++) { if (this.sim.provaTorn(x, z)) continue; let luft = 0; for (let i = -7; i <= 7; i += 2) for (let j = -7; j <= 7; j += 2) if (this.sim.mark(x + i, z + j) && !this.sim.upp[(z + j) * 36 + x + i]) luft++; const p = luft - Math.hypot(x - c.x, z - c.z) * .5 - z * .25; if (p > bp) { bp = p; b = [x, z]; } }
    if (b) [this.k.x, this.k.z] = b; if (this.sp.guide?.igang && !this.sim.provaTorn(18, 26)) [this.k.x, this.k.z] = [18, 26]; this.v.akTill(this.k.x + (this.sp.guide?.igang ? 2.6 : 1), this.k.z + (this.sp.guide?.igang ? 3.4 : 5.5), 37); this.v.gir = 0; this.ritaTorn(); this.panel();
  }
  ritaTorn() { const k = this.k, g = new T.Group(), f = new Form(), [c1, c2] = FARGER[k.farg]; this.tornFel = this.steg === 'torn' || !k.streck.length ? this.sim.provaTorn(k.x, k.z) : null; torn(f, 0, 0, k.h, c1, c2); g.add(f.nat()); g.position.set(k.x + 1, 0, k.z + 1); this.v.spoke(g, !this.tornFel); this.v.rutor([[k.x, k.z], [k.x + 1, k.z], [k.x, k.z + 1], [k.x + 1, k.z + 1], [k.x, k.z + 2, 0xffc93c]], !this.tornFel); }
  ritaKana() {
    const k = this.k; if (k.streck.length < 3) { this.b = null; this.ritaTorn(); return; } const b = this.b = this.medBitar(); this.fel = b.p.length ? this.sim.provaKana(k, b) : 'kort'; if (!b.p.length) { this.ritaTorn(); return; }
    const g = gorKana(k, b, true), f = new Form(), [c1, c2] = FARGER[k.farg]; torn(f, 0, 0, k.h, c1, c2); const tn = f.nat(); tn.position.set(k.x + 1, 0, k.z + 1); g.add(tn); const lokalt = ['brant', 'flack', 'krock'].includes(this.fel) && b.p.some((q) => q.rod); this.v.spoke(g, lokalt || !this.fel); if (lokalt) this.rodBit(g, b); const ru = [[k.x, k.z + 2, 0xffc93c]]; for (let i = 0; i < POOL.w; i++) for (let j = 0; j < POOL.d; j++) ru.push([b.pool.x + i, b.pool.z + j]); this.v.rutor(ru, !this.fel);
  }
  // bara biten som är fel blir röd, så att man ser vad som ska rättas
  rodBit(g, b) { const f = new Form(), R = KANOR[this.k.typ].r + .12; for (let i = 0; i < b.p.length - 1; i++) { if (!b.p[i].rod) continue; const a = b.p[i], c = b.p[i + 1], l = Math.hypot(c.x - a.x, c.z - a.z) || 1, sx = -(c.z - a.z) / l * R, sz = (c.x - a.x) / l * R, h = .42; f.yta(0xff2e3e, [a.x - sx, a.y + h, a.z - sz], [a.x + sx, a.y + h, a.z + sz], [c.x + sx, c.y + h, c.z + sz], [c.x - sx, c.y + h, c.z - sz]); } const m = f.nat(this.rodM ||= new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, transparent: true, opacity: .88 })); m.castShadow = false; g.add(m); }
  // bitar som inte får plats längre (kanan blev kortare) tas bort
  medBitar() { const k = this.k, b = rakna(k.typ, k.h, k.streck); if (!k.bitar.length || !b.p.length) return b; k.bitar = k.bitar.filter((q, i) => bitFar(b.langd, k.bitar.slice(0, i), q.t, bitPlats(q.f, b.langd))); return k.bitar.length ? rakna(k.typ, k.h, k.streck, k.bitar) : b; }
  pris() { return this.fast ? 0 : this.b?.langd ? kanpris(this.k.typ, this.k.h, this.b.langd) + this.k.bitar.reduce((s, q) => s + bitPris(this.k.typ, q.t), 0) : 0; }
  bitRad() { if (this.fast || !this.b?.p.length || this.sp.guide?.igang || this.sim.S.niva + 1 < 3) return ''; const k = this.k; return `<div class="bitar">${Object.keys(BITAR).map((x) => { const l = this.sim.S.niva + 1 < BITAR[x].niva, pa = k.bitar.some((q) => q.t === x); return `<button data-a="bit" data-d="${x}" class="${pa ? 'vald' : ''} ${l ? 'last' : ''}">${BITBILD[x]}<span>${t('x.' + x)}<small>${l ? t('b.niva', BITAR[x].niva) : pa ? '✓' : `<i></i>${bitPris(k.typ, x)}`}</small></span></button>`; }).join('')}</div>`; }
  bit(x) {
    const k = this.k, L = this.b?.langd; if (!L) return; if (this.sim.S.niva + 1 < BITAR[x].niva) { ljud('oj'); this.sp.ui.besked('k-' + k.typ, t('b.last', BITAR[x].niva, t('x.' + x))); return; }
    if (k.bitar.some((q) => q.t === x)) k.bitar = k.bitar.filter((q) => q.t !== x); else { let f = 0; for (const u of [.5, .35, .65, .25, .75, .42, .58, .2, .8]) if (bitFar(L, k.bitar, x, u * L)) { f = u; break; } if (!f) { ljud('oj'); this.sp.ui.besked('k-' + k.typ, t('x.bittrangt')); return; } k.bitar.push({ t: x, f }); if (!this.sim.S.tips.bit) { this.sim.S.tips.bit = 1; this.sp.ui.besked('k-' + k.typ, t('x.bit')); } stat('bit', { t: x }); }
    ljud('bygg', .6, 1.3); this.ritaKana(); this.panel();
  }
  // vilken bit ligger under fingret? och vilken plats på banan är närmast?
  bitVid(q) { if (!this.b?.bitar?.length) return null; let b = null, bd = 46; for (const x of this.b.bitar) { const p = this.b.p[Math.round(x.s / .5)], s = this.v.skarm(p.x, p.y + .5, p.z), d = Math.hypot(s.x - q.x, s.y - q.y); if (d < bd) { bd = d; b = x.t; } } return b; }
  draBit(q) { const k = this.k, L = this.b.langd; let s = 0, bd = 1e9; for (const p of this.b.p) { const c = this.v.skarm(p.x, p.y + .5, p.z), d = Math.hypot(c.x - q.x, c.y - q.y); if (d < bd) { bd = d; s = p.s; } } s = Math.max(5.5, Math.min(L - 4.5, s)); const o = k.bitar.find((x) => x.t === this.bitG); if (!o || Math.abs(bitPlats(o.f, L) - s) < .4 || !bitFar(L, k.bitar, o.t, s)) return; o.f = s / L; ljud('rita', .4); const nu = performance.now(); if (nu - (this._r || 0) > 55) { this._r = nu; this.ritaKana(); this.panel(); } }
  panel() {
    const k = this.k, b = this.b, f = this.steg === 'torn' ? this.tornFel : b ? this.fel : null, pr = this.pris(), rad = this.sim.S.mynt >= pr, m = this.dagens, ok = m && b?.p.length && !this.fel && dagensOk(m, { ...b, h: k.h });
    const txt = this.steg === 'torn' ? (f ? t('x.' + f) : t('x.tornhit')) : !b ? (this.visaKrav ? this.sp.ui.dagKrav(m).join(' · ') : t('x.rita')) : f ? t('x.' + f) : ok ? t('d.traff') : this.visaKrav ? this.sp.ui.dagKrav(m).join(' · ') : this.sp.ui.gillar(b);
    const inne = `<div class="orsak ${f ? 'fel' : ok ? 'ok' : ''}">${txt}</div><div id="kv">${this.sp.ui.kanvarden(b?.p.length ? b : { fart: 0, langd: 0, kittel: 0, svangar: 0 }, this.visaKrav ? m : null)}</div>`;
    const ned = this.bitRad() + (this.steg === 'torn' ? `<div class="knrad">${knapp('avbryt', G.kryss, 'sand liten')}${knapp('rittorn', t('x.ritaknapp'), f ? 'gra' : 'gron')}</div>` : `<div class="knrad">${knapp('avbryt', G.kryss, 'sand liten')}${b ? knapp('om', t('x.om'), 'aqua') : this.fast ? '' : knapp('rittorn', t('x.torn'), 'aqua')}${b ? knapp('klarbygg', this.fast ? t('w.ak') : `${t('x.bygg')} ${prislapp({ mynt: pr }, rad)}`, f ? 'gra' : 'gron') : ''}</div>`);
    const hr = lage.querySelector('#hojd'); if (hr && this._steg === this.steg + !!b) { lage.querySelector('#inne').innerHTML = inne; lage.querySelector('#ned').innerHTML = ned; lage.querySelector('#hv').textContent = k.h + ' m'; return; }
    const ny = !hr; this._steg = this.steg + !!b; lage.innerHTML = `<div class="panel" style="position:relative;${ny ? '' : 'animation:none'}"><div id="inne">${inne}</div><label class="hojd ${this.fast ? 'gomd' : ''}"><span>${t('x.hojd')}</span><input type="range" id="hojd" min="${HOJD.min}" max="${HOJD.max}" step="1" value="${k.h}"><b id="hv">${k.h} m</b></label><div class="farger">${FARGER.map((c, i) => i > 7 && !this.sim.S.agda['farg' + i] ? '' : `<button data-a="farg" data-d="${i}" class="${i === k.farg ? 'vald' : ''}" aria-label="${i + 1}"><i style="background:#${c[0].toString(16).padStart(6, '0')}"></i></button>`).join('')}</div><div id="ned">${ned}</div></div>`;
    lage.querySelector('#hojd').addEventListener('input', (e) => { this.k.h = +e.target.value; ljud('rita', .5, .7 + this.k.h * .05); this.ritaKana(); this.panel(); }); lage.querySelector('#hojd').addEventListener('change', () => { if (this.b) this.sp.guide?.ritat(this.fel); });
  }
  farg(i) { this.k.farg = i; this._steg = ''; this.ritaKana(); this.panel(); }
  tornLage() { if (this.steg === 'torn') { if (this.tornFel) { ljud('oj'); return; } this.steg = 'rita'; } else { this.steg = 'torn'; this.k.streck = []; this.b = null; } this.ritaTorn(); this.panel(); }
  om() { this.k.streck = []; this.k.bitar = []; this.b = null; this.ritaTorn(); this.panel(); }
  // ---------- fingret. true = fingret bygger, false = fingret flyttar kameran ----------
  ner(q) {
    if (!this.pa) return false; const p = this.v.golvPkt(q.x, q.y); if (!p) return false;
    if (this.pa === 'golv') { this.hor = [Math.floor(p.x), Math.floor(p.z)]; this.sist = null; this.malaGolv(p); return true; }
    if (this.pa === 'sak') { const s = this.s, m = this.sim.matt(s), i = Math.abs(p.x - s.x - m.w / 2) < m.w / 2 + 1.3 && Math.abs(p.z - s.z - m.d / 2) < m.d / 2 + 1.3; const hog = this.v.skarm(s.x + m.w / 2, SAKER[s.typ].hog / 2, s.z + m.d / 2); if (!i && Math.hypot(hog.x - q.x, hog.y - q.y) > 50) return false; this.grepp = [p.x - s.x, p.z - s.z]; return true; }
    if (this.pa === 'flytt') { this.grepp = [p.x - this.dx, p.z - this.dz]; return true; }
    const k = this.k; if (this.steg === 'torn') { this.grepp = [p.x - k.x, p.z - k.z]; return Math.hypot(p.x - k.x - 1, p.z - k.z - 1) < 4.5 || this.narTorn(q); }
    this.bitG = this.bitVid(q); if (this.bitG) return true;
    this.angra = [...k.streck]; const e = k.streck[k.streck.length - 1];
    if (e && Math.hypot(p.x - e[0], p.z - e[1]) < 3.2) return true;                               // fortsätt från slutet
    if (Math.hypot(p.x - k.x - 1, p.z - k.z - 1) < 4 || this.narTorn(q)) { k.streck = [[k.x + 1, k.z + 1]]; this.b = null; return true; }
    return false;
  }
  narTorn(q) { for (let h = 0; h <= this.k.h + 2; h += 1.5) { const s = this.v.skarm(this.k.x + 1, h, this.k.z + 1); if (Math.hypot(s.x - q.x, s.y - q.y) < 40) return true; } return false; }
  dra(q) {
    const p = this.v.golvPkt(q.x, q.y); if (!p) return; if (this.pa === 'golv') { this.malaGolv(p); return; }
    if (this.pa === 'sak') { const s = this.s, x = Math.round(p.x - this.grepp[0]), z = Math.round(p.z - this.grepp[1]); if (x !== s.x || z !== s.z) { s.x = x; s.z = z; ljud('rita', .35); this.ritaSak(); } return; }
    if (this.pa === 'flytt') { const x = Math.round(p.x - this.grepp[0]), z = Math.round(p.z - this.grepp[1]); if (x !== this.dx || z !== this.dz) { this.dx = x; this.dz = z; ljud('rita', .35); this.ritaFlytt(); } return; }
    const k = this.k; if (this.steg === 'torn') { const x = Math.round(p.x - this.grepp[0]), z = Math.round(p.z - this.grepp[1]); if (x !== k.x || z !== k.z) { k.x = x; k.z = z; ljud('rita', .35); this.ritaTorn(); this.panel(); } return; }
    if (this.bitG) { this.draBit(q); return; }
    const e = k.streck[k.streck.length - 1], d = Math.hypot(p.x - e[0], p.z - e[1]); if (d < .75) return; if (k.streck.length > 1 || d > 1.2) { const n = Math.max(1, Math.round(d / 1.3)); for (let i = 1; i <= n; i++) k.streck.push([e[0] + (p.x - e[0]) * i / n, e[1] + (p.z - e[1]) * i / n]); }
    if (k.streck.length > 120) k.streck.length = 120; const nu = performance.now(); if (nu - (this._r || 0) > 55) { this._r = nu; ljud('rita', .4, .8 + (this.b?.fart || 0) / 60); this.ritaKana(); this.panel(); }
  }
  slapp() { if (this.bitG) { this.bitG = null; this.ritaKana(); this.panel(); return; } if (this.pa === 'kana' && this.b && this.fel && this.fel !== this._sfel) { this._sfel = this.fel; stat('kana_nej', { fel: this.fel }); } if (this.pa === 'golv') { this.golvSlapp(); return; } if (this.pa === 'kana' && this.steg === 'rita') { this.ritaKana(); this.panel(); if (this.b && !this.fel) ljud('bygg', .5, 1.4); else if (this.b) ljud('oj', .6); this.sp.guide?.ritat(this.fel); } }
  brutet() { if (this.bitG) { this.bitG = null; return; } if (this.pa === 'golv') { this.drag = null; this.sist = null; this.golvBild(); this.golvPanel(); return; } if (this.pa === 'kana' && this.steg === 'rita' && this.angra) { this.k.streck = this.angra; this.ritaKana(); this.panel(); } }
  // ---------- klart ----------
  klar() {
    if (this.pa === 'sak') {
      const s = this.s; if (this.fel) { ljud('oj'); this.ruska(); return; }
      if (this.gammal) { this.sim.flytta(this.gammal, s.x, s.z, s.r); this.v.synka(); this.avbryt(); return; }
      const o = this.sim.bygg(s); if (!o) { this.sp.brist(this.sim.kostnad(s.typ)); return; } this.sp.nybyggt(o);
      if (['dekor', 'vila'].includes(SAKER[s.typ].slag) && !SAKER[s.typ].parlor && this.sim.rad(this.sim.kostnad(s.typ))) { this.nastaLediga(); this.v.ingenSpoke(); this.ritaSak(); } else this.avbryt(); return;
    }
    if (this.pa === 'flytt') { if (this.fel || !this.sim.stallKana(this.dx, this.dz)) { ljud('oj'); this.ruska(); return; } this.flO = null; stat('kana_flyttad'); this.avbryt(); this.v.synka(); this.sp.spara(); return; }
    if (!this.b || this.fel) { ljud('oj'); this.ruska(); return; }
    if (this.fast) { const k = this.k; this.fast = null; this.avbryt(); document.getElementById('hud').classList.add('undan'); this.sp.arena.veckaAk(k); return; }
    const o = this.sim.byggKana(this.k); if (!o) { this.sp.brist({ mynt: this.pris() }); return; } this.avbryt(); this.sp.nybyggt(o);
  }
  ruska() { lage.querySelector('.orsak')?.animate([{ transform: 'translate(-50%,-10px)' }, { transform: 'translate(calc(-50% - 9px),-10px)' }, { transform: 'translate(calc(-50% + 9px),-10px)' }, { transform: 'translate(-50%,-10px)' }], { duration: 220 }); }
}
