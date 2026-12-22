// Byggläget: sätt ut en sak med fingret, eller rita en rutschkana och se farten medan du drar.
import { t, dec } from './i18n.js';
import { KANOR, SAKER, HOJD, FARGER, dagensKana, dagensOk } from './data.js';
import { rakna, kanpris, POOL } from './kana.js';
import { gorSak, gorKana, torn, Form, T } from './varld.js';
import { dagNu } from './sim.js';
import { G, prislapp } from './ui.js';
import { ljud } from './ljud.js';
const lage = document.getElementById('lage'), knapp = (a, h, k = '', d = '') => `<button class="kn ${k}" data-a="${a}" data-d="${d}">${h}</button>`;
export class Bygge {
  constructor(spel) { this.sp = spel; this.pa = null; const p = spel.varld.pa; p.ner = (q) => this.ner(q); p.dra = (q) => this.dra(q); p.slapp = (q) => this.slapp(q); p.avbryt = () => this.brutet(); }
  get sim() { return this.sp.sim; } get v() { return this.sp.varld; }
  borja(typ) { this.pa = typ; document.getElementById('hud').classList.add('undan'); this.v.rutnat.visible = true; }
  avbryt() { if (!this.pa) return; if (this.dold) this.dold.visible = true; this.dold = null; this.pa = null; this.v.ingenSpoke(); this.v.rutor(null); this.v.rutnat.visible = false; lage.innerHTML = ''; document.getElementById('hud').classList.remove('undan'); setTimeout(() => this.sp.ui.nasta(), 300); }
  // ---------- saker ----------
  sak(typ, o) { this.borja('sak'); this.s = { typ, x: 0, z: 0, r: o?.r || 0, id: o?.id || 0 }; this.gammal = o; if (o) { this.s.x = o.x; this.s.z = o.z; this.dold = this.v.nat.get(o.id)?.g; if (this.dold) this.dold.visible = false; } else this.nastaLediga(); this.ritaSak(); }
  flytta(o) { this.sak(o.typ, o); }
  nastaLediga() { const s = this.s, m = this.sim.matt(s), c = this.v.mal; let b = null, bd = 1e9; for (let r = 0; r < 2 && !b; r++) for (let x = 0; x < 36; x++) for (let z = 0; z < 44; z++) { const d = Math.hypot(x + m.w / 2 - c.x, z + m.d / 2 - c.z); if (d < bd && d < 26 && !this.sim.provaSak({ ...s, x, z })) { bd = d; b = [x, z]; } } if (b) [s.x, s.z] = b; else { s.x = Math.round(c.x); s.z = Math.round(c.z); } this.v.akTill(s.x + m.w / 2, s.z + m.d / 2, Math.min(this.v.avst, 27)); }
  ritaSak() {
    const s = this.s, m = this.sim.matt(s), f = this.fel = this.sim.provaSak(s, s.id); if (!this.v.sp || this.sakTyp !== s.typ + s.r) { this.v.spoke(gorSak({ typ: s.typ, id: s.id }), !f); this.v.sp.rotation.y = [0, -Math.PI / 2, Math.PI, Math.PI / 2][s.r]; this.sakTyp = s.typ + s.r; } this.v.sp.position.set(s.x + m.w / 2, .04, s.z + m.d / 2); this.v.spFarg(!f);
    const ru = this.sim.rutor(s).map((q) => [...q]); if (SAKER[s.typ].slag !== 'dekor') { const i = this.sim.ingang(s); ru.push([i.x, i.z, 0xffc93c]); } this.v.rutor(ru, !f);
    const p = this.sim.kostnad(s.typ), rad = this.gammal || this.sim.rad(p); lage.innerHTML = `<div class="panel" style="position:relative"><div class="orsak ${f ? 'fel' : ''}">${f ? t('x.' + f) : t('x.dra')}</div><div class="knrad" style="margin:0">${knapp('avbryt', G.kryss, 'sand liten')}${knapp('vrid', `${G.snurra}${t('x.vrid')}`, 'aqua')}${knapp('klarbygg', this.gammal ? t('x.hit') : `${t('x.bygg')} ${prislapp(p, rad)}`, f ? 'gra' : 'gron')}</div></div>`;
  }
  vrid() { this.s.r = (this.s.r + 1) % 4; ljud('rita'); this.ritaSak(); }
  // ---------- rutschkanan ----------
  kana(typ, dagens) {
    this.dagens = dagens || this.sim.S.dagens !== dagNu() && this.sim.S.niva > 0 ? dagensKana(dagNu()) : null; this.visaKrav = !!dagens; if (!typ) typ = 'oppen';
    this.borja('kana'); this.k = { typ, x: 0, z: 0, h: Math.min(HOJD.start, this.dagens?.maxhojd && dagens ? this.dagens.maxhojd : 99), streck: [], farg: KANOR[typ].farg }; this.steg = 'rita'; this.b = null; this.angra = null;
    // tornet hamnar på en ledig plats med gott om luft
    const c = this.v.mal; let b = null, bp = -1e9; for (let x = 0; x < 35; x++) for (let z = 0; z < 42; z++) { if (this.sim.provaTorn(x, z)) continue; let luft = 0; for (let i = -7; i <= 7; i += 2) for (let j = -7; j <= 7; j += 2) if (this.sim.mark(x + i, z + j) && !this.sim.upp[(z + j) * 36 + x + i]) luft++; const p = luft - Math.hypot(x - c.x, z - c.z) * .5 - z * .25; if (p > bp) { bp = p; b = [x, z]; } }
    if (b) [this.k.x, this.k.z] = b; if (this.sp.guide?.igang && !this.sim.provaTorn(18, 26)) [this.k.x, this.k.z] = [18, 26]; this.v.akTill(this.k.x + 1, this.k.z + 5, 27); this.v.gir = 0; this.ritaTorn(); this.panel();
  }
  ritaTorn() { const k = this.k, g = new T.Group(), f = new Form(), [c1, c2] = FARGER[k.farg]; this.tornFel = this.steg === 'torn' || !k.streck.length ? this.sim.provaTorn(k.x, k.z) : null; torn(f, 0, 0, k.h, c1, c2); g.add(f.nat()); g.position.set(k.x + 1, 0, k.z + 1); this.v.spoke(g, !this.tornFel); this.v.rutor([[k.x, k.z], [k.x + 1, k.z], [k.x, k.z + 1], [k.x + 1, k.z + 1], [k.x, k.z + 2, 0xffc93c]], !this.tornFel); }
  ritaKana() {
    const k = this.k; if (k.streck.length < 3) { this.b = null; this.ritaTorn(); return; } const b = this.b = rakna(k.typ, k.h, k.streck); this.fel = b.p.length ? this.sim.provaKana(k, b) : 'kort'; if (!b.p.length) { this.ritaTorn(); return; }
    const g = gorKana(k, b, true), f = new Form(), [c1, c2] = FARGER[k.farg]; torn(f, 0, 0, k.h, c1, c2); const tn = f.nat(); tn.position.set(k.x + 1, 0, k.z + 1); g.add(tn); this.v.spoke(g, !this.fel); const ru = [[k.x, k.z + 2, 0xffc93c]]; for (let i = 0; i < POOL.w; i++) for (let j = 0; j < POOL.d; j++) ru.push([b.pool.x + i, b.pool.z + j]); this.v.rutor(ru, !this.fel);
  }
  pris() { return this.b?.langd ? kanpris(this.k.typ, this.k.h, this.b.langd) : 0; }
  panel() {
    const k = this.k, b = this.b, f = this.steg === 'torn' ? this.tornFel : b ? this.fel : null, pr = this.pris(), rad = this.sim.S.mynt >= pr, m = this.dagens, ok = m && b?.p.length && !this.fel && dagensOk(m, { ...b, h: k.h });
    const txt = this.steg === 'torn' ? (f ? t('x.' + f) : t('x.tornhit')) : !b ? (this.visaKrav ? this.sp.ui.dagKrav(m).join(' · ') : t('x.rita')) : f ? t('x.' + f) : ok ? t('d.traff') : this.visaKrav ? this.sp.ui.dagKrav(m).join(' · ') : this.sp.ui.gillar(b);
    const inne = `<div class="orsak ${f ? 'fel' : ok ? 'ok' : ''}">${txt}</div><div id="kv">${this.sp.ui.kanvarden(b?.p.length ? b : { fart: 0, langd: 0, kittel: 0, svangar: 0 }, this.visaKrav ? m : null)}</div>`;
    const ned = this.steg === 'torn' ? `<div class="knrad">${knapp('avbryt', G.kryss, 'sand liten')}${knapp('rittorn', t('x.ritaknapp'), f ? 'gra' : 'gron')}</div>` : `<div class="knrad">${knapp('avbryt', G.kryss, 'sand liten')}${b ? knapp('om', t('x.om'), 'aqua') : knapp('rittorn', t('x.torn'), 'aqua')}${b ? knapp('klarbygg', `${t('x.bygg')} ${prislapp({ mynt: pr }, rad)}`, f ? 'gra' : 'gron') : ''}</div>`;
    const hr = lage.querySelector('#hojd'); if (hr && this._steg === this.steg + !!b) { lage.querySelector('#inne').innerHTML = inne; lage.querySelector('#ned').innerHTML = ned; lage.querySelector('#hv').textContent = k.h + ' m'; return; }
    const ny = !hr; this._steg = this.steg + !!b; lage.innerHTML = `<div class="panel" style="position:relative;${ny ? '' : 'animation:none'}"><div id="inne">${inne}</div><label class="hojd"><span>${t('x.hojd')}</span><input type="range" id="hojd" min="${HOJD.min}" max="${HOJD.max}" step="1" value="${k.h}"><b id="hv">${k.h} m</b></label><div class="farger">${FARGER.map((c, i) => `<button data-a="farg" data-d="${i}" class="${i === k.farg ? 'vald' : ''}" aria-label="${i + 1}"><i style="background:#${c[0].toString(16).padStart(6, '0')}"></i></button>`).join('')}</div><div id="ned">${ned}</div></div>`;
    lage.querySelector('#hojd').addEventListener('input', (e) => { this.k.h = +e.target.value; ljud('rita', .5, .7 + this.k.h * .05); this.ritaKana(); this.panel(); });
  }
  farg(i) { this.k.farg = i; this._steg = ''; this.ritaKana(); this.panel(); }
  tornLage() { if (this.steg === 'torn') { if (this.tornFel) { ljud('oj'); return; } this.steg = 'rita'; } else { this.steg = 'torn'; this.k.streck = []; this.b = null; } this.ritaTorn(); this.panel(); }
  om() { this.k.streck = []; this.b = null; this.ritaTorn(); this.panel(); }
  // ---------- fingret. true = fingret bygger, false = fingret flyttar kameran ----------
  ner(q) {
    if (!this.pa) return false; const p = this.v.golvPkt(q.x, q.y); if (!p) return false;
    if (this.pa === 'sak') { const s = this.s, m = this.sim.matt(s), i = Math.abs(p.x - s.x - m.w / 2) < m.w / 2 + 1.3 && Math.abs(p.z - s.z - m.d / 2) < m.d / 2 + 1.3; const hog = this.v.skarm(s.x + m.w / 2, SAKER[s.typ].hog / 2, s.z + m.d / 2); if (!i && Math.hypot(hog.x - q.x, hog.y - q.y) > 50) return false; this.grepp = [p.x - s.x, p.z - s.z]; return true; }
    const k = this.k; if (this.steg === 'torn') { this.grepp = [p.x - k.x, p.z - k.z]; return Math.hypot(p.x - k.x - 1, p.z - k.z - 1) < 4.5 || this.narTorn(q); }
    this.angra = [...k.streck]; const e = k.streck[k.streck.length - 1];
    if (e && Math.hypot(p.x - e[0], p.z - e[1]) < 3.2) return true;                               // fortsätt från slutet
    if (Math.hypot(p.x - k.x - 1, p.z - k.z - 1) < 4 || this.narTorn(q)) { k.streck = [[k.x + 1, k.z + 1]]; this.b = null; return true; }
    return false;
  }
  narTorn(q) { for (let h = 0; h <= this.k.h + 2; h += 1.5) { const s = this.v.skarm(this.k.x + 1, h, this.k.z + 1); if (Math.hypot(s.x - q.x, s.y - q.y) < 40) return true; } return false; }
  dra(q) {
    const p = this.v.golvPkt(q.x, q.y); if (!p) return;
    if (this.pa === 'sak') { const s = this.s, x = Math.round(p.x - this.grepp[0]), z = Math.round(p.z - this.grepp[1]); if (x !== s.x || z !== s.z) { s.x = x; s.z = z; ljud('rita', .35); this.ritaSak(); } return; }
    const k = this.k; if (this.steg === 'torn') { const x = Math.round(p.x - this.grepp[0]), z = Math.round(p.z - this.grepp[1]); if (x !== k.x || z !== k.z) { k.x = x; k.z = z; ljud('rita', .35); this.ritaTorn(); this.panel(); } return; }
    const e = k.streck[k.streck.length - 1], d = Math.hypot(p.x - e[0], p.z - e[1]); if (d < .75) return; if (k.streck.length > 1 || d > 1.2) { const n = Math.max(1, Math.round(d / 1.3)); for (let i = 1; i <= n; i++) k.streck.push([e[0] + (p.x - e[0]) * i / n, e[1] + (p.z - e[1]) * i / n]); }
    if (k.streck.length > 120) k.streck.length = 120; const nu = performance.now(); if (nu - (this._r || 0) > 55) { this._r = nu; ljud('rita', .4, .8 + (this.b?.fart || 0) / 60); this.ritaKana(); this.panel(); }
  }
  slapp() { if (this.pa === 'kana' && this.steg === 'rita') { this.ritaKana(); this.panel(); if (this.b && !this.fel) ljud('bygg', .5, 1.4); else if (this.b) ljud('oj', .6); this.sp.guide?.ritat(this.fel); } }
  brutet() { if (this.pa === 'kana' && this.steg === 'rita' && this.angra) { this.k.streck = this.angra; this.ritaKana(); this.panel(); } }
  // ---------- klart ----------
  klar() {
    if (this.pa === 'sak') {
      const s = this.s; if (this.fel) { ljud('oj'); this.ruska(); return; }
      if (this.gammal) { this.sim.flytta(this.gammal, s.x, s.z, s.r); this.v.synka(); this.avbryt(); return; }
      const o = this.sim.bygg(s); if (!o) { this.sp.brist(this.sim.kostnad(s.typ)); return; } this.sp.nybyggt(o);
      if (['dekor', 'vila'].includes(SAKER[s.typ].slag) && !SAKER[s.typ].parlor && this.sim.rad(this.sim.kostnad(s.typ))) { this.nastaLediga(); this.v.ingenSpoke(); this.ritaSak(); } else this.avbryt(); return;
    }
    if (!this.b || this.fel) { ljud('oj'); this.ruska(); return; }
    const o = this.sim.byggKana(this.k); if (!o) { this.sp.brist({ mynt: this.pris() }); return; } this.avbryt(); this.sp.nybyggt(o);
  }
  ruska() { lage.querySelector('.orsak')?.animate([{ transform: 'translate(-50%,-10px)' }, { transform: 'translate(calc(-50% - 9px),-10px)' }, { transform: 'translate(calc(-50% + 9px),-10px)' }, { transform: 'translate(-50%,-10px)' }], { duration: 220 }); }
}
