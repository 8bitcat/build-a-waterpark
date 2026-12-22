// Gränssnittet: räknarna, arken nerifrån, rutorna och allt som flyger. Ritas i DOM med spelets egna bilder.
import { t, tal, dec, LANG, SPRAK, bytSprak } from './i18n.js';
import { KANOR, SAKER, GOLV, FLIKAR, PERSONAL, UPPG, MARK, ANKOR, DAGLIGA, nivaData, dagensKana } from './data.js';
import { dagNu } from './sim.js';
import { VAROR, prisFor } from './shop.js';
import { ljud, ljudVal, ljudSatt, vackLjud } from './ljud.js';
import { stat, stat8, minne, skaka, oppna } from './telefon.js';
import { satteBetyg } from './rate.js';
import * as notis from './notify.js';
import { vanner } from './vanner.js';
import { WEB, VERSION, APP_STORE_ID, BUNDLE, STATS_APP } from './config.js';

const $ = (s, r = document) => r.querySelector(s);
export const bild = (n, k = '') => `<img src="assets/ikon/${n}.png" alt="" class="${k}">`;
export const G = {   // små tecken, ritade för hand
  kryss: '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M4 4l14 14M18 4L4 18" stroke="#0a4a66" stroke-width="5" stroke-linecap="round"/></svg>',
  bock: '<svg width="20" height="20" viewBox="0 0 20 20"><path d="M4 10.5l4 4.5 8-10" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  paus: '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M7 4v14M15 4v14" stroke="#0a4a66" stroke-width="5.5" stroke-linecap="round"/></svg>',
  snurra: '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.2-5.1M18 2.6v5h-5" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const namnPa = (k) => t((KANOR[k] ? 'k.' : GOLV[k] ? 'y.' : 's.') + k);
export const prislapp = (p, rad, klass = '') => `<span class="pris ${rad ? '' : 'rod'} ${klass}">${bild(p.parlor ? 'parla' : 'mynt')}${tal(p.parlor || p.mynt || 0)}</span>`;
const stapel = (a, b) => `<span class="stapel"><i style="width:${Math.max(3, Math.min(100, a / Math.max(1, b) * 100))}%"></i></span>`;
const kn = (a, text, k = '', d = '') => `<button class="kn ${k}" data-a="${a}" ${d ? `data-d="${d}"` : ''}>${text}</button>`;
const ark = $('#ark'), rutan = $('#ruta'), hud = $('#hud');

export class Granssnitt {
  constructor(spel) {
    this.spel = spel; this.oppet = null; this.flik = 'kana'; this.ko = []; this.visat = {}; this.gor = this.handlingar();
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return; vackLjud(); if (spel.guide?.sparr(b)) return;
      ljud('klick'); skaka(6); const a = b.dataset.a; this.gor[a]?.(b.dataset.d, b); spel.guide?.tryckt(b);
    });
    this.byggHud(); this.lappar = Array.from({ length: 14 }, () => { const b = document.createElement('b'); b.style.opacity = 0; $('#lappar').append(b); return { b, l: 0 }; });
  }
  get S() { return this.spel.sim.S; }
  // ---------- räknarna ----------
  byggHud() {
    const i = (a, b, tx) => `<button class="ikn" data-a="${a}" id="i-${a}"><i>${bild(b)}</i><span>${t(tx)}</span></button>`, n = (a, b, tx, k, c, m) => `<button class="${k}" data-a="${a}" id="n-${a}" style="--c:var(--${c});--m:var(--${m})">${bild(b)}<span>${t(tx)}</span></button>`;
    hud.innerHTML = `<div class="rad1"><button class="ikn" data-a="paus" style="width:48px"><i>${G.paus}</i><span>${t('h.meny')}</span></button><button class="rakn m" data-a="butik" data-d="mynt" id="r-mynt">${bild('mynt')}<span><b id="v-mynt"></b><small id="v-takt"></small></span></button><button class="rakn" data-a="butik" data-d="parlor" id="r-parla">${bild('parla')}<b id="v-parla"></b></button></div>
      <button id="malkort" data-a="mal"></button>
      <div id="sidav"><div class="chip" id="v-gast"></div><div class="chip gomd" id="v-fest"></div></div>
      <div id="sida">${i('gava', 'gava', 'h.gava')}${i('dagens', 'dagens', 'h.dagens')}${i('ankor', 'anka-klassisk', 'h.ankor')}${i('vanner', 'vanner', 'h.vanner')}</div>
      <div id="nav">${n('personal', 'personal', 'h.personal', '', 'aqua', 'aquam')}${n('bygg', 'bygg', 'h.bygg', 'bygg', 'kor', 'korm')}${n('akval', 'aktur', 'h.ak', '', 'gron', 'gronm')}${n('butik', 'butik', 'h.butik', '', 'gul', 'gulm')}</div>`;
    hud.classList.remove('gomd'); this.vm = this.S.mynt; this.vp = this.S.parlor;
  }
  satt(id, html) { const e = document.getElementById(id); if (e && e._v !== html) { e._v = html; e.innerHTML = html; } }
  uppdatera(dt) {
    const S = this.S, sim = this.spel.sim; this.vm += (S.mynt - this.vm) * Math.min(1, dt * 9); if (Math.abs(S.mynt - this.vm) < 1) this.vm = S.mynt; this.vp += (S.parlor - this.vp) * Math.min(1, dt * 9); if (Math.abs(S.parlor - this.vp) < .6) this.vp = S.parlor;
    this.satt('v-mynt', tal(this.vm)); this.satt('v-parla', tal(this.vp));
    if ((this._u = (this._u || 0) - dt) > 0) return; this._u = .3;
    this.satt('v-takt', t('h.permin', Math.round((S.takt || 0) * 60)));
    this.satt('v-gast', `${bild('gast')}${sim.gaster.length}&ensp;${bild('stjarna')}${S.betyg ? dec(S.betyg) : '–'}`);
    const f = S.fest - Date.now(); $('#v-fest').classList.toggle('gomd', !(f > 0)); if (f > 0) this.satt('v-fest', `${bild('fest')}${Math.floor(f / 6e4)}:${String(Math.floor(f / 1000) % 60).padStart(2, '0')}`);
    const M = sim.mal(), klar = sim.nivaVantar, m = M.find((x) => !x.klar) || M[2], k = $('#malkort'); k.classList.toggle('klar', !!klar);
    this.satt('malkort', `<span class="niva">${S.niva + 1}<small>${t('h.niva')}</small></span><span class="mt">${klar ? t('m.hamta') : this.malText(m)}${klar ? '' : stapel(m.v, m.a)}</span>${klar ? bild('gava', 'mk') : `<span>${this.malSiffra(m)}</span>`}`);
    const pr = (id, v) => $(id)?.classList.toggle('prick', !!v), dag = dagNu();
    pr('#i-gava', S.gava.dag !== dag); pr('#i-dagens', S.dagens !== dag && S.niva > 0 && !minne.las('sagdagens-' + dag)); pr('#i-ankor', Object.keys(S.ankor).length > (S.tips.ankor || 0)); pr('#n-personal', ['badvakt', 'stadare', 'maskot'].some((p) => !sim.last(p) && !(S.personal[p] > 0) && S.mynt >= sim.persPris(p))); pr('#n-butik', this.spel.startErbjudande() && !this.visat.butik);
    pr('#n-bygg', this.nyaLas().length);
  }
  nyaLas() { const S = this.S; return FLIKAR.flatMap((f) => f[1]).filter((k) => { const d = KANOR[k] || SAKER[k] || GOLV[k]; return d.niva > 1 && d.niva <= S.niva + 1 && !S.tips['sedd-' + k]; }); }
  malText(m) { const [a, b] = m.typ.split(':'); if (a === 'typ' || a === 'kantyp') return t('m.typ', m.a, namnPa(b)); return m.typ === 'kittel' ? t('m.kittel', dec(m.a)) : t('m.' + a, m.a); }
  malSiffra(m) { const f = m.typ === 'kittel' ? dec : tal; return `${f(m.v)}/${f(m.a)}`; }
  // ---------- det som flyger ----------
  lapp(text, x, y, z) { const f = this.lappar.find((q) => q.l <= 0); if (!f) return; f.b.textContent = text; f.x = x; f.y = y; f.z = z; f.l = 1; }
  // «Ingen väg hit» svävar över det som gästerna inte kan nå
  ritaVagtips(v) {
    const l = this.spel.bygge.pa || this.spel.akt.pa || this.oppet || this.spel.guide?.pa ? [] : this.spel.sim.utanVag.slice(0, 4), h = $('#lappar'); this.vt ||= [];
    while (this.vt.length < l.length) { const b = document.createElement('button'); b.className = 'vagtips'; b.dataset.a = 'vagtill'; b.innerHTML = `${bild('g-stig')}<span>${t('y.hit')}</span>`; h.append(b); this.vt.push(b); }
    this.vt.forEach((b, i) => { const o = l[i]; b.style.display = o ? '' : 'none'; if (!o) return; b.dataset.d = o.id; const p = v.skarm(o.in.x + .5, 1.4, o.in.z + .5); b.style.transform = `translate(${Math.max(70, Math.min(innerWidth - 146, p.x)) | 0}px,${Math.max(190, Math.min(innerHeight - 150, p.y)) | 0}px) translate(-50%,-100%)`; });
  }
  ritaLappar(dt, v) { this.ritaVagtips(v); for (const f of this.lappar) { if (f.l <= 0) continue; f.l -= dt * .95; if (f.l <= 0) { f.b.style.opacity = 0; continue; } const p = v.skarm(f.x, f.y + (1 - f.l) * 1.5, f.z); f.b.style.transform = `translate(${p.x | 0}px,${p.y | 0}px) translate(-50%,-50%) scale(${f.l > .85 ? .7 + (1 - f.l) * 3 : 1.15})`; f.b.style.opacity = p.bak ? 0 : Math.min(1, f.l * 3); } }
  flyg(sort, x, y, n = 8) {
    const mal = $(sort === 'parla' ? '#r-parla' : sort === 'mynt' ? '#r-mynt' : '#i-ankor'), r = mal.getBoundingClientRect(), tx = r.left + 22, ty = r.top + 22;
    for (let i = 0; i < n; i++) { const m = document.createElement('img'); m.src = `assets/ikon/${sort === 'anka' ? 'anka-klassisk' : sort}.png`; $('#flyg').append(m); const a = Math.random() * 6.28, d = 30 + Math.random() * 46; m.animate([{ transform: `translate(${x}px,${y}px) scale(.3)` }, { transform: `translate(${x + Math.cos(a) * d}px,${y + Math.sin(a) * d}px) scale(1.15)`, offset: .35 }, { transform: `translate(${tx}px,${ty}px) scale(.7)` }], { duration: 620 + i * 45, easing: 'cubic-bezier(.4,0,.5,1)', fill: 'both' }).onfinish = () => { m.remove(); if (i % 2 === 0) ljud(sort === 'anka' ? 'anka' : 'mynt', .5, 1 + i * .03); mal.classList.remove('hopp'); void mal.offsetWidth; mal.classList.add('hopp'); }; }
  }
  besked(ikon, text, a = '', d = '') { $('#besked')?.remove(); const e = document.createElement('button'); e.id = 'besked'; if (a) { e.dataset.a = a; e.dataset.d = d; } e.innerHTML = `${bild(ikon)}<span>${text}</span>`; document.body.append(e); clearTimeout(this._b); this._b = setTimeout(() => { e.classList.add('bort'); setTimeout(() => e.remove(), 260); }, 3300); }
  // ---------- rutorna: en kö, en i taget ----------
  visa(html, o = {}) { return new Promise((r) => { this.ko.push({ html, o, r }); this.nasta(); }); }
  nasta() {
    if (this.nu || !this.ko.length || this.spel.guide?.pa || this.spel.akt.pa || this.spel.bygge.pa) return; if (this.oppet) this.stang();
    const q = this.nu = this.ko.shift(); q.o.fore?.(); rutan.innerHTML = `<div class="ruta">${q.o.kryss === false ? '' : `<button class="stang" data-a="rutstang" aria-label="${t('a.stang')}">${G.kryss}</button>`}${typeof q.html === 'function' ? q.html() : q.html}</div>`; rutan.classList.add('oppen'); if (q.o.ljud) ljud(q.o.ljud); if (q.o.fest) this.spel.fira();
  }
  rutKlar(v, el) { const q = this.nu; if (!q) return; const r = (el || $('.ruta', rutan)).getBoundingClientRect(); rutan.classList.remove('oppen'); rutan.innerHTML = ''; this.nu = null; q.r({ v, x: r.left + r.width / 2, y: r.top + r.height / 2 }); setTimeout(() => this.nasta(), 260); }
  // ---------- arken ----------
  oppnaArk(namn, d) { if (this.nu) return; const nytt = this.oppet !== namn; this.oppet = namn; this.arg = d; this.rita(nytt); if (nytt) { ark.classList.toggle('lag', namn === 'sak'); requestAnimationFrame(() => requestAnimationFrame(() => ark.classList.add('oppen'))); $('#hud').classList.toggle('undan', namn === 'sak'); } this.spel.pausad = namn === 'paus'; }
  rita(topp) { if (!this.oppet) return; const f = $('.rull', ark), s = topp ? 0 : f?.scrollTop || 0; const [rub, ikon, inne, extra = '', under = ''] = this['ark_' + this.oppet](this.arg); ark.innerHTML = `<div class="skugga" data-a="stang"></div><div class="ark"><div class="topp">${ikon ? bild(ikon) : ''}<h2>${rub}${under ? `<small>${under}</small>` : ''}</h2><button class="stang" data-a="stang" aria-label="${t('a.stang')}">${G.kryss}</button></div>${extra}<div class="rull">${inne}</div><div class="mer nej"></div></div>`; const r = $('.rull', ark); r.scrollTop = s; const k = () => this.merKoll(); r.addEventListener('scroll', k, { passive: true }); requestAnimationFrame(k); if (topp) setTimeout(() => $('.lys', ark)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 240); }
  merKoll() { const r = $('.rull', ark), m = $('.mer', ark); if (!r || !m) return; const n = [...r.querySelectorAll('.kort,.post,.vara,.ankk,.kn')].filter((e) => e.getBoundingClientRect().top > r.getBoundingClientRect().bottom - 26).length; m.classList.toggle('nej', !n || r.scrollTop + r.clientHeight > r.scrollHeight - 14); if (n) m.textContent = `▼ ${t('a.mer', n)}`; }
  stang() { if (!this.oppet) return; this.oppet = null; ark.classList.remove('oppen'); $('#hud').classList.remove('undan'); this.spel.pausad = false; this.spel.varld.pilar(null); setTimeout(() => { if (!this.oppet) ark.innerHTML = ''; }, 230); setTimeout(() => this.nasta(), 260); }

  ark_bygg(lys) {
    const S = this.S, sim = this.spel.sim, fl = [...FLIKAR.map((f) => f[0]), 'mark'], ik = { kana: 'k-oppen', golv: 'g-stig', bad: 's-plaskdamm', service: 's-glass', dekor: 's-palm', mark: 'mark' }; if (lys && !fl.includes(lys)) this.flik = FLIKAR.find((f) => f[1].includes(lys))?.[0] || 'kana'; else if (lys) this.flik = lys;
    const extra = `<div class="flikar">${fl.map((f) => `<button class="${f === this.flik ? 'vald' : ''} ${this.nyaLas().some((k) => FLIKAR.find((q) => q[0] === f)?.[1].includes(k)) ? 'prick' : ''}" style="position:relative" data-a="flik" data-d="${f}">${bild(ik[f])}${t('f.' + f)}</button>`).join('')}</div>`;
    let inne;
    if (this.flik === 'mark') { const m = MARK[S.mark + 1], a = MARK[S.mark], y = (q) => (q[2] - q[0]) * (q[3] - q[1]); inne = m ? `<div class="post">${bild('mark')}<span class="tx">${t('b.mark')}<small>${t('b.markt', y(m) - y(a))}</small></span>${kn('mark', prislapp({ mynt: m[4] }, S.mynt >= m[4]), 'gron')}</div><p class="not">${t('b.markn', S.mark + 1, MARK.length)}</p>` : `<p class="not">${t('b.markslut')}</p>`; }
    else {
      const l = FLIKAR.find((f) => f[0] === this.flik)[1]; inne = `${this.flik === 'golv' ? `<p class="not" style="margin-top:0">${t('y.om')}</p>` : ''}<div class="rutnat">${l.map((k) => { const kan = KANOR[k], gv = GOLV[k], d = kan || gv || SAKER[k], last = sim.last(k), ny = !last && this.nyaLas().includes(k), p = kan ? { mynt: kan.bas } : gv ? { mynt: gv.pris } : sim.kostnad(k); return `<button class="kort ${last ? 'last' : ''} ${k === lys ? 'lys' : ''}" data-a="valj" data-d="${k}">${ny ? `<span class="ny">${t('b.ny')}</span>` : ''}${bild(this.ikon(k))}<span class="na">${namnPa(k)}</span>${last ? `<span class="pris last">${t('b.niva', last)}</span>` : kan ? `<small>${t('b.fran')}</small>${prislapp(p, S.mynt >= p.mynt)}` : gv ? `<small>${t('y.perruta')}</small>${prislapp(p, S.mynt >= p.mynt)}` : `<small>${d.fint ? t('b.fint', d.fint) : t('b.intakt', d.intakt)}</small>${prislapp(p, sim.rad(p))}`}</button>`; }).join('')}</div>`;
      this._sedda = l;
    }
    return [t('b.rub'), 'bygg', inne, extra];
  }
  ark_sak(o) {
    const S = this.S, sim = this.spel.sim, n = o.n || 1, full = n >= UPPG.max, p = full ? 0 : sim.uppgPris(o);
    if (o.streck) { const v = this.kanvarden({ ...o.b, h: o.h }); return [esc(o.namn || namnPa(o.typ)), 'k-' + o.typ, `${v}<div class="knrad">${kn('ak', `${bild('aktur')}${t('o.ak')}`, 'gron stor', o.id)}</div><p class="not">${this.gillar(o.b)} · ${t('o.tjanat', o.tj || 0)}</p><div class="knrad">${full ? kn('inget', t('o.max'), 'gra') : kn('upp', `<span>${t('o.upp')}<br><small>${t('o.uppk', n + 1)}</small></span>${prislapp({ mynt: p }, S.mynt >= p)}`, 'aqua')}</div><div class="knrad">${this.riv(o)}</div>`, '', t('o.niva', n, UPPG.max)]; }
    const d = SAKER[o.typ], dek = d.slag === 'dekor'; return [namnPa(o.typ), 's-' + o.typ, `${dek ? `<p class="not">${t('o.dekor', d.fint)}</p>` : `<div class="varden" style="grid-template-columns:repeat(3,1fr)"><div>${tal(d.intakt * (1 + UPPG.intakt * (n - 1)) * sim.mult)}<small>${t('o.besok')}</small></div><div>${o.inne || 0}/${sim.plats(o)}<small>${t('o.platser')}</small></div><div>${tal(o.tj || 0)}<small>${t('o.totalt')}</small></div></div><div class="knrad">${full ? kn('inget', t('o.max'), 'gra') : kn('upp', `<span>${t('o.upp')}<br><small>${t('o.upps', Math.round(UPPG.intakt * 100), Math.round(UPPG.plats * 100))}</small></span>${prislapp({ mynt: p }, S.mynt >= p)}`, 'aqua')}</div>`}<div class="knrad">${kn('flytta', t('o.flytta'), 'sand')}${this.riv(o)}</div>`, '', dek ? '' : t('o.niva', n, UPPG.max)];
  }
  riv(o) { const v = this.spel.sim.varde(o); return kn('riv', this._riv === o.id ? t('o.sakert') : `${t('o.riv')} ${SAKER[o.typ]?.parlor ? prislapp({ parlor: SAKER[o.typ].parlor }, true) : prislapp({ mynt: v }, true)}`, this._riv === o.id ? '' : 'sand'); }
  kanvarden(b, m) { const c = (ok, bad) => (ok ? 'plus' : bad ? 'minus' : ''); return `<div class="varden"><div class="${m ? c(m.fart && b.fart >= m.fart, (m.fart && b.fart < m.fart) || (m.maxfart && b.fart > m.maxfart)) : ''}">${Math.round(b.fart)}<small>${t('v.kmh')}</small></div><div class="${m ? c((m.minlangd && b.langd >= m.minlangd), (m.minlangd && b.langd < m.minlangd) || (m.maxlangd && b.langd > m.maxlangd)) : ''}">${Math.round(b.langd)}<small>${t('v.meter')}</small></div><div class="${m ? c(m.kittel && b.kittel >= m.kittel, m.kittel && b.kittel < m.kittel) : ''}">${dec(b.kittel)}<small>${t('v.kittel')}</small></div><div class="${m ? c(m.svangar && b.svangar >= m.svangar, m.svangar && b.svangar < m.svangar) : ''}">${b.svangar}<small>${t('v.svangar', b.svangar)}</small></div></div>`; }
  gillar(b) { return t(b.kittel < 3 ? 'v.barn' : b.kittel < 5.6 ? 'v.familj' : 'v.ton'); }
  ark_mal() {
    const S = this.S, sim = this.spel.sim, N = nivaData(S.niva), M = sim.mal(), nya = this.lasesUpp(S.niva + 2);
    return [t('m.rub', S.niva + 1), 'mal', `${M.map((m) => `<div class="post ${m.klar ? 'klar' : ''}">${bild(this.malBild(m))}<span class="tx">${this.malText(m)}${stapel(m.v, m.a)}<small>${this.malSiffra(m)}</small></span>${m.klar ? `<span class="bock">${G.bock}</span>` : kn('tillmal', t('m.visa'), 'aqua', m.typ)}</div>`).join('')}<div class="vinst"><b>${bild('mynt')}${tal(N.mynt)}</b><b>${bild('parla')}${N.parlor}</b></div>${sim.nivaVantar ? kn('taniva', t('m.hamta'), 'stor bred') : `${nya.length ? `<p class="mell" style="text-align:center">${t('m.nasta', S.niva + 2)}</p><div class="nytt">${nya.map((k) => `<div>${bild(this.ikon(k))}${this.nam(k)}</div>`).join('')}</div>` : ''}`}`];
  }
  ikon(k) { return PERSONAL[k] ? 'p-' + k : (KANOR[k] ? 'k-' : GOLV[k] ? 'g-' : 's-') + k; } nam(k) { return PERSONAL[k] ? t('p.' + k) : namnPa(k); }
  lasesUpp(n) { return [...Object.keys(KANOR), ...Object.keys(GOLV), ...Object.keys(SAKER), ...Object.keys(PERSONAL)].filter((k) => (KANOR[k] || GOLV[k] || SAKER[k] || PERSONAL[k]).niva === n && n > 1); }
  malBild(m) { const [a, b] = m.typ.split(':'); return b ? this.ikon(b) : { kanor: 'k-oppen', gaster: 'gast', tjanat: 'mynt', egnaturer: 'aktur', ankor: 'anka-klassisk', fart: 'aktur', kittel: 'aktur', langd: 'k-oppen', personal: 'personal', mark: 'mark', inne: 'gast', fint: 's-flamingo', dagenskanor: 'dagens', uppgraderat: 'stjarna' }[a]; }
  ark_akval() { const l = this.S.kanor; return [t('a.valj'), 'aktur', l.length ? `${this.spel.akVarde() ? '' : `<p class="not">${t('a.vila', Math.ceil(this.spel.akVila() / 1000))}</p>`}${l.map((k) => `<div class="post">${bild('k-' + k.typ)}<span class="tx">${esc(k.namn || namnPa(k.typ))}<small>${Math.round(k.b.fart)} ${t('v.kmh')} · ${Math.round(k.b.langd)} ${t('v.meter')} · ${t('v.kittel')} ${dec(k.b.kittel)}</small></span>${kn('ak', t('o.ak'), 'gron', k.id)}</div>`).join('')}` : `<p class="not">${t('a.ingen')}</p>${kn('tillmal', t('h.bygg'), 'stor bred', 'kanor')}`]; }
  ark_personal() { const S = this.S, sim = this.spel.sim; return [t('p.rub'), 'personal', Object.keys(PERSONAL).map((k) => { const n = S.personal[k] || 0, m = PERSONAL[k].max, last = sim.last(k), p = sim.persPris(k); return `<div class="post">${bild('p-' + k)}<span class="tx">${t('p.' + k)} ${last ? '' : `${n}/${m}`}<small>${t('p.' + k + 't')}</small></span>${last ? `<span class="pris last">${t('b.niva', last)}</span>` : n >= m ? `<span class="bock">${G.bock}</span>` : kn('anstall', prislapp({ mynt: p }, S.mynt >= p), 'gron', k)}</div>`; }).join('')]; }
  parbyten() { const tk = this.S.takt || 0; return [['pase', 20, Math.max(500, tk * 1800)], ['sack', 60, Math.max(1800, tk * 7200)], ['valv', 150, Math.max(6000, tk * 21600)]].map(([k, p, m]) => [k, p, Math.round(m / 50) * 50]); }
  ark_butik() {
    const S = this.S, sp = this.spel, st = sp.startErbjudande(), har = (k) => sp.ager(k); this.visat.butik = 1;
    const v = (k, c, m, marke) => `<div class="vara" style="--c:${c};--m:${m}">${marke ? `<span class="marke">${marke}</span>` : ''}${bild(VAROR[k].bild)}<span class="tx">${t('i.' + k)}<small>${t('i.' + k + 't')}</small></span>${har(k) ? `<span class="bock">${G.bock}</span>` : kn('kop', prisFor(k), 'gul', k)}</div>`;
    return [t('i.rub'), 'butik', `${v('allt', '#9b6bff', '#6c3fd0', t('i.bast'))}${v('solpass', '#ff7a59', '#d9502f', '×2')}${st && !har('startpaket') ? v('startpaket', '#1fb8d6', '#0c83a3', t('i.timmar', Math.ceil(st / 36e5))) : ''}<div class="tre">${['handfull', 'hink', 'skattkista'].map((k) => `<div class="kort">${bild(VAROR[k].bild)}<span>${t('i.parlor', VAROR[k].parlor)}</span>${kn('kop', prisFor(k), 'gul', k)}</div>`).join('')}</div><div class="mell">${t('i.byt')}</div><div class="tre fyra">${this.parbyten().map(([k, p, m]) => `<button class="kort" data-a="byt" data-d="${k}">${bild(k)}<span>+${tal(m)}</span>${prislapp({ parlor: p }, S.parlor >= p)}</button>`).join('')}<button class="kort" data-a="fest">${bild('fest')}<span>${t('i.fest')}</span>${prislapp({ parlor: 15 }, S.parlor >= 15)}</button></div>${kn('aterstall', t('i.aterstall'), 'sand bred')}<p class="not">${t('i.not')}</p>`];
  }
  ark_gava() { const S = this.S, i = S.gava.serie % 7, tagen = S.gava.dag === dagNu(); return [t('g.rub'), 'gava', `<div class="dagar">${DAGLIGA.map(([typ, n], j) => { const d = j < i || (tagen && i === 0 && S.gava.serie > 0), nu = j === i && !tagen && !d; return `<div class="dag ${j === 6 ? 'stor' : ''} ${d ? 'tagen' : ''} ${nu ? 'nu' : ''}">${t('g.dag', j + 1)}${bild(typ === 'anka' ? 'anka-party' : j === 6 ? 'skatt' : typ === 'parlor' ? 'handfull' : 'pase')}${typ === 'anka' ? t('g.anka') : tal(this.spel.gavVarde(typ, n))}${d ? `<span class="bock">${G.bock}</span>` : ''}</div>`; }).join('')}</div><p class="not">${S.svit > 1 ? t('g.svit', S.svit, Math.min(100, (S.svit - 1) * 10)) : t('g.tips')}</p>${tagen ? kn('stang', t('g.imorgon'), 'gra stor bred') : kn('tagava', t('g.ta'), 'stor bred')}`]; }
  dagKrav(m) { const l = []; if (m.fart) l.push(t('d.fart', m.fart)); if (m.maxfart) l.push(t('d.maxfart', m.maxfart)); if (m.minlangd) l.push(t('d.minlangd', m.minlangd)); if (m.maxlangd) l.push(t('d.maxlangd', m.maxlangd)); if (m.svangar) l.push(t('d.svangar', m.svangar)); if (m.maxhojd) l.push(t('d.maxhojd', m.maxhojd)); if (m.kittel) l.push(t('d.kittel', dec(m.kittel))); return l; }
  ark_dagens() { const dag = dagNu(), m = dagensKana(dag), klar = this.S.dagens === dag; minne.spara('sagdagens-' + dag, 1); return [t('d.rub'), 'dagens', `<p class="not" style="font-size:15.5px">${t('d.om')}</p>${this.dagKrav(m).map((x) => `<div class="post ${klar ? 'klar' : ''}">${bild('dagens')}<span class="tx">${x}</span>${klar ? `<span class="bock">${G.bock}</span>` : ''}</div>`).join('')}<div class="vinst"><b>${bild('mynt')}${tal(this.spel.dagensPris())}</b><b>${bild('parla')}15</b></div>${klar ? kn('stang', t('d.klar'), 'gra stor bred') : kn('dagensbygg', t('d.bygg'), 'stor bred')}`]; }
  ark_ankor() { const S = this.S, n = Object.keys(S.ankor).length; S.tips.ankor = n; return [t('k.rub', n, ANKOR.length), 'anka-klassisk', `<p class="not">${n >= ANKOR.length ? t('k.full') : t('k.om')}</p>${n >= ANKOR.length && !S.tips.ankfull ? kn('ankfull', `${t('k.ta')} ${prislapp({ parlor: 200 }, true)}`, 'bred') + '<br><br>' : ''}<div class="anknat">${ANKOR.map(([k, , , r]) => `<div class="ankk ${S.ankor[k] ? 'r' + r : 'okand'}">${bild('anka-' + k)}${S.ankor[k] ? t('ank.' + k) : '?'}</div>`).join('')}</div>`]; }
  ark_vanner() { const l = this._v?.vanner || vanner.cachad()?.vanner || [], kod = vanner.kod(); return [t('w.rub'), 'vanner', `<p class="not">${t('w.min')}</p>${kod ? `<div class="kod">${[...kod].map((c) => `<b>${c}</b>`).join('')}</div>` : `<p class="not">${t('w.natlos')}</p>`}${kn('bjud', t('w.bjud'), 'stor bred')}<div class="knrad" style="margin-bottom:12px"><input type="text" inputmode="numeric" maxlength="7" id="vkod" placeholder="${t('w.kod')}">${kn('lagg', t('w.lagg'), 'aqua liten')}</div>${l.length ? l.map((v) => `<div class="post">${bild('gast')}<span class="tx">${esc(v.namn || v.kod)}<small>${t('w.niva', Math.max(1, v.rang | 0))} · ${t('w.idag', v.idag?.stjarnor ?? v.idag ?? 0)}</small></span>${v.inne ? `<span class="pris" style="padding-left:10px">${t('w.nu')}</span>` : ''}<button class="stang" data-a="bortvan" data-d="${v.kod}" aria-label="${t('w.bort')}">${G.kryss}</button></div>`).join('') : `<p class="not">${t('w.inga')}</p>`}<div class="post">${bild('gast')}<span class="tx">${esc(this.S.namn)}<small>${t('w.namn')}</small></span>${kn('nyttnamn', t('w.nytt'), 'aqua liten')}</div>`]; }
  ark_paus() { const L = ljudVal(), r = (k, ic, tx, pa) => `<div class="post">${bild(ic)}<span class="tx">${t(tx)}</span><button class="vax ${pa ? 'pa' : ''}" data-a="vax" data-d="${k}" aria-label="${t(tx)}"></button></div>`; return [t('q.rub'), '', `${kn('stang', t('q.fortsatt'), 'gron stor bred')}<br><br>${r('musik', 'musik', 'q.musik', L.musik)}${r('effekter', 'ljud', 'q.ljud', L.effekter)}${r('notis', 'notis', 'q.notis', notis.notiserPa())}<div class="par">${kn('guide', t('q.guide'), 'sand')}${kn('sprak', `${t('q.sprak')}: ${SPRAK[LANG]}`, 'sand')}${kn('fler', t('q.fler'), 'aqua')}${kn('betyg', t('q.betyg'), 'gul')}${kn('aterstall', t('i.aterstall'), 'sand')}${kn('lank', t('q.support'), 'sand', 'support')}${kn('lank', t('q.integritet'), 'sand', 'privacy')}${kn('bjud', t('w.bjud'), 'sand')}</div><p class="not">Build a Water Park ${VERSION} · 8bitcat</p>`]; }
  ark_sprak() { return [t('q.sprak'), '', `<div class="par">${Object.entries(SPRAK).map(([k, n]) => kn('bytsprak', n, k === LANG ? 'aqua' : 'sand', k)).join('')}</div>`]; }
  ark_fler() { const l = this._f; if (!l) { const R = [['6846571385', 'Cafe Tycoon'], ['6839119728', 'Smartphone Empire: Tycoon'], ['6849155141', 'Museum Tycoon: Dino Bones'], ['6843474604', 'Moon Dust Inc'], ['6844266864', 'Add & Conquer']].map(([id, namn]) => ({ id, namn, ikon: '' })); window.flerspel8?.hamta({ app: STATS_APP, bundle: BUNDLE, reserv: R }).then((x) => { this._f = x.filter((a) => a.id !== APP_STORE_ID); if (this.oppet === 'fler') this.rita(); }).catch(() => {}); } return [t('q.fler'), '', (l || []).map((a) => `<div class="post">${a.ikon ? `<img src="${esc(a.ikon)}" alt="" style="border-radius:13px">` : bild('aktur')}<span class="tx">${esc(a.namn)}<small>${esc(a.genre || '')}</small></span>${kn('spel', t('q.hamta'), 'aqua', a.id)}</div>`).join('')]; }

  // ---------- vad knapparna gör ----------
  handlingar() {
    const u = this, sp = this.spel, ark1 = (n) => (d) => u.oppnaArk(n, d);
    const fel = (r, plats) => { if (r === 'webb') u.besked('butik', t('i.webb')); else if (r === 'fel') u.besked('butik', t('i.fel')); else if (r === 'vantar') u.besked('butik', t('i.vantar')); else if (r === 'avbrutet') u.besked('butik', t('i.avbrutet')); return plats; };
    return {
      stang: () => u.stang(), rutstang: (d, b) => u.rutKlar(null, b), rut: (d, b) => u.rutKlar(d, b), inget() {},
      bygg: () => { u.oppnaArk('bygg'); }, flik: (d) => { u.sett(); u.flik = d; u.oppnaArk('bygg', d); u.rita(true); }, mal: () => (sp.sim.nivaVantar ? u.gor.taniva() : u.oppnaArk('mal')), personal: ark1('personal'), gava: ark1('gava'), dagens: ark1('dagens'), ankor: ark1('ankor'), paus: ark1('paus'), sprak: ark1('sprak'), fler: ark1('fler'),
      vanner: () => { u.oppnaArk('vanner'); vanner.lista().then((l) => { u._v = l; if (u.oppet === 'vanner' && document.activeElement?.tagName !== 'INPUT') u.rita(); }); },
      butik: (d) => { stat8('butik', d === 'mynt' || d === 'parlor' ? 'raknare' : d || 'knapp'); u.oppnaArk('butik'); if (sp.startErbjudande()) stat('erbjudande_visat', { id: 'startpaket' }); },
      valj: (k) => { u.sett(); const l = sp.sim.last(k); if (l) { u.besked(u.ikon(k), t('b.last', l, u.nam(k)), 'mal'); ljud('oj'); return; } if (GOLV[k]) { u.stang(); return sp.bygge.golv(k); } const p = KANOR[k] ? { mynt: KANOR[k].bas } : sp.sim.kostnad(k); if (!KANOR[k] && !sp.sim.rad(p)) return sp.brist(p); u.stang(); KANOR[k] ? sp.bygge.kana(k) : sp.bygge.sak(k); },
      mark: () => { const m = MARK[sp.sim.S.mark + 1]; if (!sp.sim.kopMark()) return sp.brist({ mynt: m[4] }); u.stang(); },
      tillmal: (d) => sp.tillMal(d), taniva: () => sp.taNiva(), akval: () => { const l = u.S.kanor; if (l.length === 1) sp.ak(l[0]); else u.oppnaArk('akval'); }, ak: (id) => { const k = u.S.kanor.find((q) => q.id === +id); u.stang(); if (k) sp.ak(k); },
      upp: () => { const o = u.arg; if (!sp.sim.uppgradera(o)) return sp.brist({ mynt: sp.sim.uppgPris(o) }); u.rita(); }, flytta: () => { const o = u.arg; u.stang(); sp.bygge.flytta(o); },
      riv: () => { const o = u.arg; if (u._riv !== o.id) { u._riv = o.id; u.rita(); setTimeout(() => { if (u._riv === o.id) { u._riv = 0; if (u.oppet === 'sak') u.rita(); } }, 2600); return; } u._riv = 0; u.stang(); sp.sim.riv(o); },
      anstall: (k) => { if (!sp.sim.anstall(k)) return sp.brist({ mynt: sp.sim.persPris(k) }); u.rita(); },
      kop: async (k, b) => { b.disabled = true; const r = await sp.kopa(k, 'butik'); fel(r); u.rita(); }, aterstall: async () => { const r = await sp.aterstall(); u.besked('butik', typeof r === 'number' ? (r ? t('i.tillbaka', r) : t('i.inget')) : t(r === 'webb' ? 'i.webb' : 'i.fel')); u.rita(); },
      byt: (k, b) => { const [, p, m] = u.parbyten().find((q) => q[0] === k); if (!sp.sim.dra({ parlor: p })) return sp.brist({ parlor: p }); const r = b.getBoundingClientRect(); sp.sim.S.mynt += m; u.flyg('mynt', r.left + 40, r.top + 30, 12); ljud('kop'); stat('parlbyte', { vad: k }); u.rita(); },
      fest: () => { if (!sp.sim.dra({ parlor: 15 })) return sp.brist({ parlor: 15 }); sp.sim.S.fest = Math.max(Date.now(), sp.sim.S.fest || 0) + 6e5; ljud('fanfar'); u.stang(); sp.fira(); u.besked('fest', t('i.festpa')); stat('parlbyte', { vad: 'fest' }); },
      tagava: (d, b) => sp.taGava(b), dagensbygg: () => { u.stang(); sp.bygge.kana(null, true); }, ankfull: (d, b) => { u.S.tips.ankfull = 1; u.S.parlor += 200; const r = b.getBoundingClientRect(); u.flyg('parla', r.left + 90, r.top, 14); ljud('fanfar'); u.rita(); },
      nyttnamn: () => { sp.nyttNamn(); u.rita(); },
      bjud: () => { stat('bjud_in'); window.flerspel8?.dela({ id: APP_STORE_ID, titel: 'Build a Water Park', text: t('w.dela') + (vanner.kod() ? ' ' + t('w.delakod', vanner.kod()) : '') }).then((r) => { if (r === 'kopierad') u.besked('vanner', t('w.kopierad')); }); },
      lagg: async () => { const f = $('#vkod'), kod = vanner.kodUrLank(f.value) || f.value; const r = await vanner.laggTill(kod); u.besked('vanner', r.ok ? t('w.ok') : t({ egen: 'w.egen', full: 'w.full', nat: 'w.natlos' }[r.fel] || 'w.felkod')); if (r.ok) { u._v = r; ljud('fanfar'); u.rita(); } }, bortvan: async (k) => { const r = await vanner.taBort(k); if (r.ok) { u._v = vanner.cachad(); u.rita(); } },
      vax: (k) => { if (k === 'notis') notis.vaxla(!notis.notiserPa()); else ljudSatt(k, !ljudVal()[k]); u.rita(); }, guide: () => { u.stang(); sp.startaGuide(true); }, bytsprak: (l) => { sp.spara(); bytSprak(l); }, betyg: () => satteBetyg(), lank: (d) => oppna(`${WEB}spel/${d}.html`),
      spel: (id) => { const a = u._f.find((q) => String(q.id) === id); stat8('flerSpel', String(a.namn).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 30)); oppna(a.url || `https://apps.apple.com/app/id${id}?pt=129555837&ct=${STATS_APP}-flerspel&mt=8`); },
      golvval: (k) => sp.bygge.golvVal(k), golvyta: (n) => { const k = Object.keys(GOLV)[n - 1]; sp.bygge.avbryt(); sp.bygge.golv(k); }, vagtill: (id) => { const o = sp.sim.obj.get(+id); u.stang(); if (o) sp.bygge.golv('stig', o); },
      avbryt: () => sp.bygge.avbryt(), vrid: () => sp.bygge.vrid(), klarbygg: () => sp.bygge.klar(), rittorn: () => sp.bygge.tornLage(), om: () => sp.bygge.om(), farg: (d) => sp.bygge.farg(+d), avak: () => sp.akt.slut(true),
      nastasteg: () => sp.guide?.nasta(), hoppa: () => sp.guide?.slut(true),
    };
  }
  sett() { if (this._sedda) for (const k of this._sedda) if (!this.spel.sim.last(k)) this.S.tips['sedd-' + k] = 1; this._sedda = null; }
}
