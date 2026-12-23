// Startar parken, sparar den och binder ihop världen, gränssnittet, köpen och åkturen.
import { Sim, nyttSpel, dagNu, renSak, renKana } from './sim.js';
import { Varld, gorAnka } from './varld.js';
import { Granssnitt, bild } from './ui.js';
import { Bygge } from './bygge.js';
import { Aktur } from './aktur.js';
import { Guide } from './guide.js';
import { Arena } from './arena.js';
import { KANOR, SAKER, PERSONAL, DAGLIGA, ANKOR, MARK, SNO, PROVTID, dagensFynd } from './data.js';
import { t, tal, dec } from './i18n.js';
import * as butik from './shop.js';
import * as notis from './notify.js';
import { gladStund } from './rate.js';
import { startaUppdatering } from './appupdate.js';
import { ljud, musik, forsLjud, vackLjud } from './ljud.js';
import { FRAGA, stat, stat8, minne, skaka } from './telefon.js';
import { VERSION, STATS_APP } from './config.js';
import { LOW, bytStil } from './form.js';

const SPARFIL = 'park', ENG = ['allt', 'solpass', 'startpaket'], DYGN = 864e5;
class Spel {
  constructor() {
    const sparad = minne.las(SPARFIL), S = Object.assign(nyttSpel(), sparad || {}); S.fest ||= 0; S.idag ||= { dag: '', n: 0 }; S.takt ||= 0; this.ny = !sparad; this.bortaMs = sparad ? Date.now() - S.t : 0;
    this.pausad = false; this.brister = 0; this.akt = { pa: false }; this.bygge = { pa: null }; this.akKlar = 0;
    this.sim = new Sim(S, (n, d) => this['vid_' + n]?.(d)); this.varld = new Varld(document.getElementById('park'), this.sim); this.bygge = new Bygge(this); this.akt = new Aktur(this.varld, this.sim, (n, d) => this['ak_' + n]?.(d)); this.ui = new Granssnitt(this); this.arena = new Arena(this);
    this.varld.pa.tryck = (p) => this.tryck(p); this.nySession(); butik.koppla({ ge: (k) => this.ge(k), har: (id) => S.tx.includes(id), bokford: (id) => { S.tx.push(id); this.spara(); }, ager: (k) => this.ager(k) }); butik.oppnaButiken((k) => { if (k) this.ui.besked('butik', t('i.' + k)); if (this.ui.oppet === 'butik') this.ui.rita(); });
    // parken ska leva redan vid start: kör fram gästerna tyst
    if (!this.ny) for (let i = 0; i < 260; i++) this.sim.steg(.25); this.tyst = false;
    const m = this.mitten(); this.varld.mal.set(m.x, 0, m.z); this.varld.avst = 34;
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.spara(); this.gomd = Date.now(); if (this.akt.pa) this.akt.slut(true); } else { const b = Date.now() - (this.gomd || Date.now()); if (b > 18e5) { this.bortaMs = b; this.nySession(); this.valkommen(); } } }); addEventListener('pagehide', () => this.spara());
    if (!S.namn) { S.namn = 'x'; this.nyttNamn(); }
    notis.startaNotiser({ lage: () => { const b = this.sim.borta(1e12); return { fullt: Date.now() + b.max * 1000, summa: tal(b.mynt) }; }, jag: () => ({ namn: S.namn, svit: S.svit, rang: S.niva + 1, idag: S.idag.dag === dagNu() ? S.idag.n : 0 }), oppnad: () => {} });
    let f = performance.now(), t0 = 0, sp = 0, seg = 0; const varv = (nu) => {
      requestAnimationFrame(varv); if (this.nollad) return; if (!this.startad) { this.startad = 1; if (!LOW && nu > 12000 && bytStil('low')) stat('stil_sankt', { start: Math.round(nu / 1000) }); } const dt = Math.min(.1, (nu - f) / 1000); f = nu; t0 += dt; this.tid = t0; seg += ((dt > .026 ? 1 : 0) - seg) * .01; if (seg > .6 && this.varld.kval !== 0) { this.varld.sank(); seg = 0; } else if (seg > .7 && !LOW && !this.trott) { this.trott = 1; if (bytStil('low')) stat('stil_sankt', {}); }
      if (!this.pausad) this.sim.steg(dt * (this.akt.pa ? .6 : 1)); this.akt.steg?.(dt, t0); this.varld.rita(this.pausad ? 0 : dt, t0, this.akt.pa ? null : undefined); this.ui.uppdatera(dt); this.ui.ritaLappar(dt, this.varld); this.guide?.stall(); if ((this.zt = (this.zt || 0) + dt) > 2.2) { this.zt = 0; this.zz(); } if ((sp += dt) > 6) { sp = 0; this.spara(); this.kollaSolprov(); }
    };
    const vack = () => { vackLjud(); }; addEventListener('pointerdown', vack); addEventListener('touchend', vack);
    startaUppdatering(); this.varld.forbered().then(() => { f = performance.now(); requestAnimationFrame(varv); document.getElementById('tona').classList.add('bort'); setTimeout(() => (this.ny ? this.startaGuide() : this.valkommen()), 350); });
  }
  mitten() { const l = [...this.sim.S.kanor.map((k) => ({ x: k.b.pool.x + 2, z: k.b.pool.z + 2 })), ...this.sim.S.saker]; return l.length ? { x: l.reduce((a, o) => a + o.x, 0) / l.length, z: l.reduce((a, o) => a + o.z, 0) / l.length } : { x: 18, z: 34 }; }
  spara() { if (this.nollad) return; const S = this.sim.S; S.t = Date.now(); minne.spara(SPARFIL, { ...S, golv: S.golv, saker: S.saker.map(renSak), kanor: [...S.kanor, ...(this.sim.lyft ? [this.sim.lyft] : [])].map(renKana) }); }
  nySession() { const S = this.sim.S, d = dagNu(); S.pass++; if (S.sistDag !== d) { S.sistDag = d; S.dagar++; } this.brister = 0; if (S.pass === 1) stat8('start', STATS_APP, { version: VERSION }); else if (!this.statPa) stat8('start', STATS_APP, { version: VERSION, befintlig: S.start < Date.now() - DYGN }); this.statPa = true; }
  // ---------- händelserna ur simuleringen ----------
  vid_mynt(d) { if (this.ui && !this.tyst && !this.akt.pa) this.ui.lapp('+' + tal(d.b), d.x, d.y, d.z, d.vip ? 'vip' : ''); }
  vid_vip() { if (!this.ui || this.tyst || this.akt.pa || this.sim.S.tips.vip) return; this.sim.S.tips.vip = 1; this.ui.besked('guldgast', t('j.vipny'), 'gaster'); ljud('fanfar', .5); }
  vid_plask(d) { if (!this.ui) return; this.varld.plask(d.x, .3, d.z); const p = this.varld.skarm(d.x, 0, d.z); if (!this.akt.pa && p.x > 0 && p.x < innerWidth && p.y > 0 && p.y < innerHeight) ljud('plask', .22, .9 + Math.random() * .3); if (d.passar > .5 && Math.random() < .5 && !this.akt.pa) for (let i = 0; i < 2; i++) setTimeout(() => this.ui.lapp('♥', d.x + (Math.random() - .5), 1.2, d.z, 'hjarta'), 120 + i * 260); }
  vid_vader(d) { if (!this.ui || this.tyst || this.akt.pa || this.guide?.igang) return; this.ui.besked(d.typ === 'regn' ? 'anka-snorkel' : 'sol', t(d.typ === 'regn' ? 'e.regn' : 'e.hetta')); ljud(d.typ === 'regn' ? 'plask' : 'gava', .4); stat('vader', { typ: d.typ }); }
  synlig(x, z) { const p = this.varld.skarm(x, 0, z); return !this.akt.pa && !this.tyst && p.x > 0 && p.x < innerWidth && p.y > 0 && p.y < innerHeight; }
  vid_vissla(d) { if (this.ui && this.synlig(d.x, d.z)) ljud('vissla', .35); }
  vid_dyk(d) { if (!this.ui) return; this.varld.plask(d.x, .3, d.z, 30); if (this.synlig(d.x, d.z)) ljud('plask', .4); }
  zz() { const L = this.sim.gaster.filter((g) => g.fas === 'inne' && g.tid > 3 && this.sim.obj.get(g.mal)?.typ === 'solstol'), g = L[Math.random() * L.length | 0]; if (!g || this.akt.pa) return; const o = this.sim.obj.get(g.mal); for (let i = 0; i < 2; i++) setTimeout(() => this.ui.lapp(i ? 'Z' : 'z', o.x + 1 + (Math.random() - .5), 1.1, o.z + 1, 'zz'), i * 450); }
  vid_gast() { const S = this.sim.S, d = dagNu(); if (!this.ui) return; if (S.idag.dag !== d) S.idag = { dag: d, n: 0 }; S.idag.n++; }
  // parknamnet som kompisarna ser: alltid ur listan, aldrig fri text
  nyttNamn() { const a = 'Coral Sunny Splashy Breezy Sandy Pearly Salty Lucky Turquoise Mango Bubbly Golden'.split(' '), b = 'Turtle Pelican Dolphin Seahorse Starfish Otter Flamingo Crab Penguin Walrus Toucan Whale'.split(' '), v = (l) => l[Math.random() * l.length | 0], f = this.sim.S.namn; do this.sim.S.namn = `${v(a)} ${v(b)}`; while (this.sim.S.namn === f); this.spara(); notis.sagTill(); }
  vid_hjalp({ b }) { if (!this.ui) return; ljud('gava', .7); this.ui.besked('sack', t('m.hjalp', tal(b)), 'mal'); }
  vid_mal() { if (!this.ui || this.guide?.igang) return; ljud('gava', .7); this.ui.besked('mal', t('m.klart'), 'mal'); }
  vid_nivaklar(d) { if (!this.ui) return; stat('niva_klar', { niva: d.niva }); if (d.niva === 1) stat('forsta_vinst'); }
  vid_saknas(d) { if (!this.ui || this.guide?.pa || Date.now() - (this._sn || 0) < 7e4 || this.tid < 30) return; this._sn = Date.now(); const k = { wc: 'toalett', mat: 'glass', vila: 'solstol' }[d.behov]; if (this.sim.last(k)) return; this.ui.besked('s-' + k, t('h.saknas', this.ui.nam(k)), 'tillmal', 'typ:' + k); }
  vid_dagens() { const m = this.dagensPris(); this._dag = 1; setTimeout(() => this.ui.visa(`${bild('dagens', 'stor-bild')}<h2>${t('d.klart')}</h2><div class="vinst"><b>${bild('mynt')}${tal(m)}</b><b>${bild('parla')}15</b></div>${'<button class="kn stor bred" data-a="rut">' + t('m.hamta') + '</button>'}`, { ljud: 'fanfar', fest: 1, kryss: false }).then((r) => { this.sim.S.mynt += m; this.sim.S.parlor += 15; this.ui.flyg('mynt', r.x, r.y); this.ui.flyg('parla', r.x, r.y, 5); gladStund('dagens', this.sim.S.dagar); }), 900); stat('dagens_kana'); }
  vid_golv() { this.sim.gaster.length && this.sim.andratGolv?.(); } vid_stadat() {} vid_mark() { this.varld.synka(); const m = this.varld; const A = MARK[this.sim.S.mark - 1], B = MARK[this.sim.S.mark], y = (q) => (q[2] - q[0]) * (q[3] - q[1]); ljud('fanfar'); m.akTill(18, (B[1] + A[1]) / 2 + 5, 48); setTimeout(() => { this.ui.besked('mark', `+${tal(y(B) - y(A))} m²`); ljud('jubel', .5); this.fira(); }, 1900); stat('mark', { n: this.sim.S.mark }); }
  vid_anstalld(d) { ljud('vissla'); this.ui.besked('p-' + d.t, t('p.valkommen', this.ui.nam(d.t))); }
  vid_uppgraderat({ o }) { this.varld.synka(); ljud('kop'); const p = this.varld.nat.get(o.id)?.g.position; if (o.streck) { this.varld.konfetti(o.x + 1, o.h + 1, o.z + 1, 40); setTimeout(() => this.langsKanan(o), 60); } else this.varld.konfetti(p.x, 2, p.z, 40); }
  // kameran följer kanan ner när den har blivit finare
  langsKanan(o) { const P = o.b.p, m = (u) => P[Math.min(P.length - 1, Math.floor(u * (P.length - 1)))], a = m(.1), b = m(.95); this.varld.akTill(a.x, a.z + 1, 24); setTimeout(() => { if (!this.ui.oppet && !this.akt.pa && !this.bygge.pa) { this.varld.akTill(b.x, b.z + 1, 24); for (let i = 0; i < 9; i++) setTimeout(() => { const q = m(i / 8); this.varld.konfetti(q.x, q.y + .8, q.z, 12); }, i * 110); } }, 900); }
  vid_rivet() { this.varld.synka(); ljud('bygg', 1, .7); this.spara(); }
  nybyggt(o) {
    this.varld.synka(o.id); this.varld.puff(o.x + 1, 0, o.z + 1, 1.6, 26); ljud('bygg'); skaka(18); this.spara(); if (o.streck) { this.varld.konfetti(o.x + 1, o.h + 2, o.z + 1); setTimeout(() => ljud('jubel', .6), 250); stat('kana_byggd', { typ: o.typ, n: this.sim.S.kanor.length }); const p = o.b.pool; this.varld.akTill((o.x + 1 + p.x + 2) / 2, (o.z + p.z + 2) / 2, 30); }
    this.kanAngra(o); for (let i = 0; i < 4 && this.sim.gaster.length < 5; i++) { const g = this.sim.nyGast(); g.z -= i * .7; } if (this.guide?.igang) this.guide.byggt(); else if (this.sim.utanVag.includes(o) && !this.bygge.pa) this.ui.besked('g-stig', t('y.behov'), 'vagtill', o.id);
  }
  // ---------- ångra det senaste bygget i åtta sekunder ----------
  kanAngra(o) { document.getElementById('angra')?.remove(); if (this.guide?.igang || this._dag) { this._dag = 0; return; } const e = document.createElement('button'); e.id = 'angra'; e.dataset.a = 'angra'; e.innerHTML = `<svg width="22" height="20" viewBox="0 0 22 20"><path d="M8 2L3 7l5 5M3.500 7H13a5.500 5.500 0 0 1 0 11H7" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></svg>${t('j.angra')}`; document.body.append(e); this._ang = o; clearTimeout(this._angT); this._angT = setTimeout(() => { e.remove(); this._ang = null; }, 8000); }
  angraBygge() { const o = this._ang; document.getElementById('angra')?.remove(); this._ang = null; if (!o || (o.n || 1) > 1 || !this.sim.angra(o)) return; ljud('bygg', 1, .7); stat('angrat', { typ: o.typ }); this.spara(); }
  // ---------- tio minuters gratis solsken, en gång ----------
  solProv() { const S = this.sim.S; if (S.solprov || this.ager('solpass')) return; S.solprov = Date.now() + PROVTID; S.provmynt = 0; stat('solprov'); ljud('fanfar'); this.ui.stang(); this.fira(); this.ui.besked('sol', t('i.solpa')); this.spara(); }
  kollaSolprov() { const S = this.sim.S; if (!S.solprov || S.solprov > Date.now() || S.provsagt || this.ager('solpass') || this.guide?.igang || this.akt.pa || this.bygge.pa || this.ui.oppet || this.ui.nu) return; S.provsagt = 1; if (!(S.provmynt > 50)) return; stat('erbjudande_visat', { id: 'solprov' }); this.ui.visa(`${bild('sol', 'stor-bild')}<h2>${t('i.solpass')}</h2><p>${t('i.solslut', tal(S.provmynt))}</p><p class="not">${t('i.solpasst')}</p><button class="kn gul stor bred" data-a="rut" data-d="kop">${butik.prisFor('solpass')}</button><button class="kn sand bred" data-a="rut">${t('n.nej')}</button>`).then((r) => { if (r.v === 'kop') this.kopMed('solpass', 'solprov'); }); }
  async kopMed(k, plats) { const x = await this.kopa(k, plats); if (x !== 'ok') this.ui.besked('butik', t({ webb: 'i.webb', vantar: 'i.vantar', avbrutet: 'i.avbrutet' }[x] || 'i.fel')); }
  helaParken(l) { const u = this.ui; stat('erbjudande_visat', { id: 'ragnbage' }); u.stang(); setTimeout(() => u.visa(`${bild('k-ragnbage', 'stor-bild')}<h2>${u.nam('ragnbage')}</h2><p>${t('b.last', l, u.nam('ragnbage'))}</p><p class="not"><b>${t('i.allt')}:</b> ${t('i.alltt')}</p><button class="kn gul stor bred" data-a="rut" data-d="kop">${t('i.allt')} · ${butik.prisFor('allt')}</button><button class="kn sand bred" data-a="rut">${t('q.fortsatt')}</button>`).then((r) => { if (r.v === 'kop') this.kopMed('allt', 'ragnbage'); }), 280); }
  // ---------- fota parken: en bild utan knappar, med namnet på en remsa ----------
  fota() {
    const v = this.varld; document.getElementById('hud').classList.add('undan'); if (this.sim.S.kanor.length) { const m = this.mitten(); v.akTill(m.x, m.z, 44); }
    setTimeout(async () => {
      v.r.render(v.scen, v.kam); const src = v.r.domElement, W = 1080, H = Math.round(W * Math.min(1.5, src.height / src.width)), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; const sk = Math.max(W / src.width, H / src.height); x.drawImage(src, (W - src.width * sk) / 2, (H - src.height * sk) / 2, src.width * sk, src.height * sk);
      x.fillStyle = '#fffaf0'; x.beginPath(); x.roundRect(40, H - 190, W - 80, 150, 60); x.fill(); x.fillStyle = '#0a4a66'; x.textAlign = 'center'; x.font = '800 58px Baloo, sans-serif'; x.fillText(this.sim.S.namn, W / 2, H - 118); x.font = '700 34px Baloo, sans-serif'; x.fillStyle = '#0c83a3'; x.fillText('Build a Water Park: Slide Sim', W / 2, H - 66);
      ljud('klick'); document.getElementById('hud').classList.remove('undan'); stat('foto'); const url = c.toDataURL('image/jpeg', .9), fil = new File([Uint8Array.from(atob(url.split(',')[1]), (q) => q.charCodeAt(0))], 'water-park.jpg', { type: 'image/jpeg' }), kan = !!navigator.canShare?.({ files: [fil] });
      this.ui.visa(`<img class="fotot" src="${url}" alt=""><h2>${t('j.fotot')}</h2>${kan ? `<button class="kn gron stor bred" data-a="rut" data-d="dela">${t('j.dela')}</button>` : `<p class="not">${t('j.hall')}</p>`}`, { ljud: 'gava' }).then((r) => { if (r.v === 'dela') { stat('foto_delat'); navigator.share({ files: [fil] }).catch(() => {}); } });
    }, 1500);
  }
  tryck(p) {
    if (this.bygge.pa || this.guide?.pa || this.ui.oppet) return; const h = this.varld.traff(p.x, p.y); if (!h) return;
    if (h.skrap) { const b = this.sim.torka(h.skrap); this.varld.puff(h.skrap.x, .1, h.skrap.z, .4, 10); this.ui.flyg('mynt', p.x, p.y, 3); ljud('plums'); void b; return; }
    if (h.anka) { this.ankfynd(this.sim.taAnka(h.anka, !Object.keys(this.sim.S.ankor).length), p); return; }
    if (h.o) { ljud('klick'); this.ui.oppnaArk('sak', h.o); const m = h.o.streck ? { w: 2, d: 2 } : this.sim.matt(h.o), x = h.o.x + m.w / 2, z = h.o.z + m.d / 2; this.varld.akTill(x, z, Math.min(this.varld.avst, 30)); this.varld.pilar({ x, y: (h.o.streck ? h.o.h + 4 : SAKER[h.o.typ].hog + 1), z }); }
  }
  // ---------- gästernas önskemål ----------
  vid_onske() { if (this.ui && !this.guide?.igang) ljud('gava', .4, 1.3); }
  vid_onskeklart() { if (this.ui) { ljud('gava', .7); this.ui.besked('gava', t('e.klar'), 'onske'); } }
  visaOnske() {
    const m = this.sim.onskeLage(); if (!m) return; const u = this.ui, pr = this.sim.onskePris(); u.stang();
    u.visa(`${bild(u.malBild(m), 'stor-bild')}<h2>${t(m.klar ? 'e.klar' : 'e.onskar')}</h2><p>${u.malText(m)}</p>${m.klar ? '' : `<p class="not">${u.malSiffra(m)}</p>`}<div class="vinst"><b>${bild('mynt')}${tal(pr)}</b><b>${bild('parla')}2</b></div>${m.klar ? `<button class="kn stor bred" data-a="rut" data-d="ta">${t('m.hamta')}</button>` : u.malKnapp(m).replace('data-a="valj"', 'data-a="rut"').replace('data-a="tillmal"', 'data-a="rut"').replace('byggk', 'stor bred')}`, m.klar ? { ljud: 'fanfar', fest: 1 } : {}).then((r) => {
      if (m.klar) { if (!this.sim.S.onske) return; this.sim.taOnske(); u.flyg('mynt', r.x, r.y); u.flyg('parla', r.x, r.y, 2); u.besked('gast', t('e.stam', this.sim.S.stam)); stat('onske', { n: this.sim.S.stam }); this.spara(); return; } if (r.v) setTimeout(() => (KANOR[r.v] || SAKER[r.v] ? u.gor.valj(r.v) : this.tillMal(r.v)), 280);
    });
  }
  // ---------- dagens fynd ----------
  fyndet() { const S = this.sim.S, d = dagNu(); if (S.niva < 1) return null; if (S.fynd?.dag !== d) { const f = dagensFynd(d, S); S.fynd = f ? { dag: d, ...f, kopt: 0 } : { dag: d }; } return S.fynd.k ? S.fynd : null; }
  kopFynd(b) {
    const S = this.sim.S, f = this.fyndet(); if (!f || f.kopt) return; if (!this.sim.dra({ parlor: f.parlor })) return this.brist({ parlor: f.parlor }); f.kopt = 1; stat('parlbyte', { vad: 'fynd', k: f.k }); ljud('kop'); this.fira();
    if (f.k.startsWith('anka-')) { S.ankor[f.k.slice(5)] = 1; const rad = this.sim.ankrader(); this.ui.stang(); this.ankfynd({ nyckel: f.k.slice(5), ny: true, rad }, { x: innerWidth / 2, y: innerHeight / 2 }); } else { S.agda[f.k] = 1; if (f.k.startsWith('ring')) S.ring = +f.k.slice(4); this.ui.rita(); this.ui.besked('butik', t(f.k.startsWith('farg') ? 'i.farg' : 'i.ring')); } this.spara();
  }
  ankfynd(r, p) { ljud('anka'); if (!r.ny) { this.ui.flyg('mynt', p.x, p.y, 6); return; } stat('anka', { n: Object.keys(this.sim.S.ankor).length }); this.ui.visa(`${bild('anka-' + r.nyckel, 'stor-bild')}<h2>${t('ank.' + r.nyckel)}</h2><p>${t('k.ny', Object.keys(this.sim.S.ankor).length, ANKOR.length)}</p>${r.rad ? `<p><b>${t('k.rad')}</b></p><div class="vinst"><b>${bild('parla')}+${r.rad * 10}</b></div>` : ''}<button class="kn stor bred" data-a="rut">${t('k.album')}</button>`, { ljud: 'gava', fest: 1 }).then((q) => { this.sim.S.tips.ankor = Object.keys(this.sim.S.ankor).length; this.ui.flyg('anka', q.x, q.y - 80, 1); }); }
  fira() { const m = this.varld.mal; for (const d of [-3, 0, 3]) this.varld.konfetti(m.x + d, 4, m.z + d * .4, 45); }
  // ---------- pengar och köp ----------
  ager(k) { const K = this.sim.S.kop; return !!(K[k] || (K.allt && ENG.includes(k) && k !== 'startpaket')); }
  ge(k) { const S = this.sim.S, v = butik.VAROR[k]; if (v.en && S.kop[k]) return; if (v.en) S.kop[k] = Date.now(); if (k === 'allt') S.kop.solpass ||= Date.now(); S.mynt += v.mynt || 0; S.parlor += v.parlor || 0; if (k === 'allt' || k === 'startpaket') S.guld = (S.guld || 0) + 1; if (S.guld > 0) this.guldplats(); ljud('fanfar'); this.fira(); if (v.parlor) this.ui?.flyg('parla', innerWidth / 2, innerHeight / 2, 12); if (v.mynt) this.ui?.flyg('mynt', innerWidth / 2, innerHeight / 2, 10); this.spara(); }
  // guldflamingon ställs ut direkt på närmaste lediga plats vid entrén, så att köpet syns
  guldplats() { const S = this.sim.S; while (S.guld > 0) { let b = null, bd = 1e9; for (let x = 0; x < 36; x++) for (let z = 0; z < 44; z++) { const d = Math.hypot(x - 18, z - 38); if (d < bd && d > 2 && !this.sim.provaSak({ typ: 'guldflamingo', x, z, r: 0 })) { bd = d; b = { typ: 'guldflamingo', x, z, r: 0 }; } } if (!b) return; S.guld--; const o = this.sim.bygg(b, true); if (o) { this.varld.synka(o.id); this.varld.konfetti(b.x, 2, b.z, 50); } } }
  async kopa(k, plats) { return butik.kop(k, plats); }
  aterstall() { return butik.aterstall(); }
  startErbjudande() { const S = this.sim.S; if (S.kop.startpaket || S.niva < 1 || (S.pass < 2 && S.niva < 3)) return 0; S.spT ||= Date.now(); return Math.max(0, S.spT + 72 * 36e5 - Date.now()); }
  brist(p) {
    const S = this.sim.S; if (this.guide?.igang && p.mynt) { S.mynt = Math.max(S.mynt, p.mynt); this.bygge.klar(); return; }
    const parl = !!p.parlor, fattas = (p.parlor || p.mynt) - (parl ? S.parlor : S.mynt); stat('pengar_racker_inte', { vad: parl ? 'parlor' : 'mynt' }); ljud('oj'); const minuter = Math.max(1, Math.ceil(fattas / Math.max(1, (S.takt || .5) * 60)));
    const txt = parl ? t('r.parlor', fattas) : t('r.mynt', fattas) + ' ' + (minuter < 180 ? t('r.tid', minuter) : ''); if (this.brister++ || S.pass < 2) { this.ui.besked(parl ? 'parla' : 'mynt', txt); return; }
    const vag = !parl && S.kanor.length && this.akVarde(); this.ui.stang(); if (this.bygge.pa) this.bygge.avbryt(); this.ui.visa(`${bild(parl ? 'handfull' : 'sack', 'stor-bild')}<h2>${t(parl ? 'r.rubp' : 'r.rubm')}</h2><p>${txt}</p>${vag ? `<button class="kn gron stor bred" data-a="rut" data-d="ak">${bild('aktur')}${t('r.ak')}</button>` : ''}<button class="kn gul stor bred" data-a="rut" data-d="butik">${bild('butik')}${t('h.butik')}</button>`).then((r) => { if (r.v === 'ak') this.ui.gor.akval(); if (r.v === 'butik') this.ui.gor.butik('brist'); });
  }
  gavVarde(typ, n) { const S = this.sim.S, b = 1 + Math.min(1, Math.max(0, S.svit - 1) * .1); return typ === 'mynt' ? Math.round(n * b * Math.max(1, (S.takt || 0) * 1.2) / 10) * 10 : n; }
  taGava(knapp) {
    const S = this.sim.S, d = dagNu(); if (S.gava.dag === d) return; const igar = dagNu(Date.now() - DYGN), [typ, n] = DAGLIGA[S.gava.serie % 7]; S.svit = S.sviten === igar ? S.svit + 1 : 1; S.sviten = d; const v = this.gavVarde(typ, n), r = knapp.getBoundingClientRect(); S.gava = { dag: d, serie: S.gava.serie + 1 }; stat('gava', { dag: S.gava.serie });
    if (typ === 'anka') { this.ui.stang(); setTimeout(() => this.ankfynd(this.sim.taAnka(null, true), { x: innerWidth / 2, y: innerHeight / 2 }), 260); } else { S[typ] += v; this.ui.flyg(typ === 'mynt' ? 'mynt' : 'parla', r.left + r.width / 2, r.top, 12); ljud('gava'); this.ui.rita(); } this.spara();
  }
  dagensPris() { return Math.max(400, Math.round(this.sim.taktAlla * 600 / 50) * 50); }
  // ---------- mål och nivåer ----------
  tillMal(typ) {
    const [a, b] = String(typ).split(':'), u = this.ui; if (a === 'typ' || a === 'kantyp') return u.oppnaArk('bygg', b), u.rita(true); if (['kanor', 'fart', 'kittel', 'langd'].includes(a)) return u.oppnaArk('bygg', 'kana'), u.rita(true);
    if (a === 'egnaturer') { u.stang(); return u.gor.akval(); } if (a === 'personal') return u.oppnaArk('personal'); if (a === 'mark') return u.oppnaArk('bygg', 'mark'), u.rita(true); if (a === 'dagenskanor') return u.oppnaArk('dagens'); if (a === 'fint') return u.oppnaArk('bygg', 'dekor'), u.rita(true);
    u.stang(); if (a === 'ankor') { const n = this.sim.ankor[0]; if (n) { this.varld.akTill(n.x, n.z, 18); this.varld.pilar({ x: n.x, y: 2.2, z: n.z }); setTimeout(() => this.varld.pilar(null), 5000); } return u.besked('anka-klassisk', t(n ? 'k.dar' : 'k.vanta')); } if (a === 'uppgraderat') return u.besked('stjarna', t('h.upptips')); u.besked('gast', t('h.gasttips'));
  }
  taNiva() {
    const S = this.sim.S, N = this.sim.taNiva(); if (!N) return; this.ui.stang(); const nya = this.ui.lasesUpp(S.niva + 1); this.spara();
    this.ui.visa(`${bild('pokal', 'stor-bild')}<h2>${t('m.niva', S.niva + 1)}</h2><div class="vinst"><b>${bild('mynt')}${tal(N.mynt)}</b><b>${bild('parla')}${N.parlor}</b></div>${nya.length ? `<p>${t('m.nytt')}</p><div class="nytt">${nya.map((k) => `<div>${bild(this.ui.ikon(k))}${this.ui.nam(k)}</div>`).join('')}</div>` : ''}<button class="kn stor bred" data-a="rut" data-d="${nya[0] || ''}">${nya[0] ? t('m.prova') : t('q.fortsatt')}</button>`, { ljud: 'fanfar', fest: 1 }).then((r) => {
      this.ui.flyg('mynt', r.x, r.y, 10); this.ui.flyg('parla', r.x, r.y, 5); if (this.arena.bjudProv()) return; if (gladStund('niva', S.dagar)) return; if (r.v) setTimeout(() => (PERSONAL[r.v] ? this.ui.oppnaArk('personal') : this.tillMal('typ:' + r.v)), 700);
    });
  }
  // ---------- den andra ön ----------
  resTill() { if (!this.sim.S.oar) { if (!this.sim.kopSno()) return this.brist({ mynt: SNO.pris }); stat('snoon_kopt'); ljud('fanfar'); } this.sim.resa(); this.spara(); this.nollad = true; stat('resa', { o: this.sim.S.o }); const T = document.getElementById('tona'); T.classList.add('tom'); T.classList.remove('bort'); setTimeout(() => location.reload(), 420); }
  // ---------- åkturen ----------
  akVila() { return Math.max(0, (this.sim.S.akT || 0) + 9e4 - Date.now()); }
  akVarde() { return this.akVila() <= 0; }
  ak(k, o) {
    if (this.akt.pa || !k?.b?.p.length) return; this.ui.stang(); const tn = document.getElementById('tona'); tn.classList.add('tom'); tn.classList.remove('bort'); ljud('vissla'); musik('aktur'); document.getElementById('hud').classList.add('undan'); this.fullt = this.akVarde();
    setTimeout(() => { const v = Math.max(1, Math.round(this.sim.akpris(k) * .45 * this.sim.mult * (this.fullt ? 1 : .2))); this.akt.start(k, o ? 1 : v, !o && this.fullt && Math.random() < .3 && Object.keys(this.sim.S.ankor).length < ANKOR.length, { ring: this.sim.S.ring || 0, skugga: k.sk?.length > 4 ? k.sk : null, fro: o?.fro }); tn.classList.add('bort'); }, 210);
  }
  ak_ankmodell() { const m = gorAnka('klassisk').nat(); m.castShadow = false; return m; }
  ak_start() { const l = document.getElementById('lage'); l.innerHTML = `<div class="akhud"><div class="fartvind"></div><div class="rakn">${bild('mynt')}<b>0</b></div><span class="stapel"><i style="width:0;transition:none"></i></span><button class="stang" data-a="avak" aria-label="${t('a.stang')}"></button><div class="drahar">${t('a.dra')}</div><div class="kmh">0<small> ${t('v.kmh')}</small></div></div>`; l.querySelector('.stang').innerHTML = '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M4 4l14 14M18 4L4 18" stroke="#0a4a66" stroke-width="5" stroke-linecap="round"/></svg>'; this.dr = l.querySelector('.drahar'); this.kmh = l.querySelector('.kmh'); this.akn = l.querySelector('.rakn b'); this.st = l.querySelector('.stapel i'); this.vind = l.querySelector('.fartvind'); }
  ak_hud(d) { this.kmh.firstChild.data = Math.round(d.fart); this.st.style.width = d.del * 100 + '%'; this.vind.style.opacity = Math.max(0, d.v - .35) * .9; if (d.del > .28 && this.dr) { this.dr.remove(); this.dr = null; } if ((this._fl = (this._fl || 0) + 1) % 8 === 0) forsLjud(Math.min(1, d.v)); }
  ak_mynt(d) { this.akn.textContent = tal(d.n * this.akt.varde); ljud('mynt', .55, 1 + Math.min(.8, d.n * .02)); skaka(5); const r = this.akn.parentNode; r.classList.remove('hopp'); void r.offsetWidth; r.classList.add('hopp'); }
  ak_text(txt) { document.querySelector('.akrad')?.remove(); const e = document.createElement('div'); e.className = 'akrad'; e.textContent = txt; document.querySelector('.akhud')?.append(e); setTimeout(() => e.remove(), 1100); }
  ak_rad(d) { this.ak_text(t('a.rad')); ljud('gava', .5, 1 + d.n * .05); } ak_knuff() { this.ak_text(t('a.knuff', 10)); ljud('anka', .8, 1.5); ljud('jubel', .35, 1.4); skaka(14); }
  ak_repris() { const h = document.querySelector('.akhud'); if (!h) return; h.classList.add('rep'); h.insertAdjacentHTML('beforeend', `<div class="reprisen">${t('a.repris')}</div>`); forsLjud(null); }
  ak_bit(d) { this.ak_text(t('x.' + d.t) + '!'); ljud(d.t === 'hopp' ? 'jubel' : 'gava', .4, d.t === 'tunnel' ? .7 : 1.2); skaka(12); }
  ak_anka() { ljud('anka'); }
  ak_plask() { forsLjud(null); ljud('plask'); ljud('jubel', .5); }
  ak_slut(d) {
    forsLjud(null); musik('park'); document.getElementById('lage').innerHTML = ''; if (this.arena.pa) { this.arena.klar(d); return; } document.getElementById('hud').classList.remove('undan'); const S = this.sim.S; if (d.avbruten) { stat('tur_avbruten', { typ: d.k.typ }); this.guide?.akt(); return; }
    S.egnaturer++; if (this.fullt) S.akT = Date.now(); const v = this.akt.varde, bas = Math.max(5, v * 5), alla = d.tagna === d.antal && d.antal > 0, forsta = S.egnaturer === 1, k = d.k, st = !d.antal ? 1 : alla ? 3 : d.tagna >= d.antal * .75 ? 2 : d.tagna >= d.antal * .4 ? 1 : 0, eget = (k.rek === undefined || d.tagna > k.rek), forut = k.rek, sum = d.tagna * v + bas + (alla ? bas * 2 : 0) + d.rader * v * 2 + d.knuffar * 10 + (forsta ? 100 : 0), b = d.k.b, rek = b.fart > (S.rekord || 0); if (rek) S.rekord = b.fart; S.mynt += sum; S.tjanat += sum; if (eget) { k.rek = d.tagna; k.sk = d.logg.slice(0, 160); this.arena.dela(); } k.st = Math.max(k.st || 0, st); stat('egen_tur', { n: S.egnaturer, st }); if (S.egnaturer === 1) stat('forsta_beloning');
    this.ui.vm = S.mynt - sum; const nara = !forsta && k.st < 3; this.guide && (this.guide.vila = true); this.ui.visa(`${bild('aktur', 'stor-bild')}<h2>${t(forsta ? 'a.forsta' : alla ? 'a.alla' : eget && forut !== undefined ? 'a.rekord' : 'a.klart')}</h2>${this.ui.stjarnor(st)}<div class="varden" style="grid-template-columns:1fr 1fr 1fr"><div>${Math.round(b.fart)}<small>${t('v.kmh')}</small></div><div>${d.tagna}/${d.antal}<small>${t('a.mynt')}</small></div><div>${dec(d.tid)}<small>${t('a.tid')}</small></div></div>${forut === undefined ? '' : `<p class="not">${t('a.basta', k.rek, d.antal)}</p>`}<div class="vinst"><b>${bild('mynt')}+${tal(sum)}</b></div>${nara ? `<button class="kn gron stor bred" data-a="rut" data-d="igen">${t('a.igen')}</button>` : ''}<button class="kn ${nara ? 'sand' : 'stor'} bred" data-a="rut">${t('m.hamta')}</button>${forsta || nara ? '' : `<button class="kn aqua bred" data-a="rut" data-d="igen">${t('a.igen')}</button>`}`, { ljud: 'fanfar', fest: 1 }).then((r) => {
      this.ui.flyg('mynt', r.x, r.y, 12); this.spara(); if (r.v === 'igen') { setTimeout(() => this.ak(d.k), 300); return; } if (d.anka && this.guide?.igang) this.vantAnka = 1; else if (d.anka) setTimeout(() => this.ankfynd(this.sim.taAnka(null, true), { x: innerWidth / 2, y: innerHeight / 2 }), 500);
      if (this.guide?.igang) { this.guide.akt(); return; } if (S.egnaturer >= 2 && notis.kanFraga()) this.fragaNotis(); else if (alla || rek) gladStund('akt', S.dagar);
    });
  }
  fragaNotis() { this.ui.visa(`${bild('notis', 'stor-bild')}<h2>${t('n.rub')}</h2><p>${t('n.text')}</p><button class="kn gron stor bred" data-a="rut" data-d="ja">${t('n.ja')}</button><button class="kn sand bred" data-a="rut" data-d="nej">${t('n.nej')}</button>`, { kryss: false }).then((r) => (r.v === 'ja' ? notis.fragaApple() : notis.nejTack())); }
  // ---------- start ----------
  startaGuide(om) { this.guide?.slut(); this.guide = new Guide(this, om); }
  guideKlar(hoppad) { const S = this.sim.S; if (!S.guide) { S.guide = 1; stat('intro_klar', { hoppad: hoppad ? 1 : 0 }); } this.spara(); setTimeout(() => this.ui.nasta(), 400); if (!this.forstaVisad && !hoppad && S.pass === 1 && this.sim.S.kanor.length) { this.forstaVisad = 1; setTimeout(() => { if (this.ui.oppet || this.akt.pa || this.bygge.pa) return; const p = S.kanor[0].b.pool; this.varld.akTill((18 + p.x) / 2, (43 + p.z) / 2 - 2, 36); for (let i = 0; i < 5; i++) { const g = this.sim.nyGast(); g.z -= i * .8 - 1; g.x += (i % 2) * .5 - .25; } this.ui.besked('anka-kapten', t('h.forsta')); ljud('jubel', .6); }, 900); }
    if (this.vantAnka) { this.vantAnka = 0; setTimeout(() => this.ankfynd(this.sim.taAnka(null, true), { x: innerWidth / 2, y: innerHeight / 2 }), hoppad ? 1200 : 9000); } }
  // högst en ruta av sig själv per start: pengarna man tjänat, annars startpaketet
  valkommen() {
    if (this.guide?.igang) return; const S = this.sim.S; if (!S.guide) return this.startaGuide(); const ms = this.bortaMs, b = this.sim.borta(ms); this.bortaMs = 0;
    if (b.mynt > 20) { const pass = !this.ager('solpass') && S.pass >= 2 && S.tips.zdag !== dagNu(); if (pass) { S.tips.zdag = dagNu(); stat('erbjudande_visat', { id: 'solpass' }); } this.ui.visa(`${bild('sack', 'stor-bild')}<h2>${t('z.rub')}</h2><p>${t('z.text', Math.max(1, Math.round(b.s / 60)))}</p><div class="vinst"><b>${bild('mynt')}+${tal(b.mynt)}</b></div><button class="kn stor bred" data-a="rut">${t('m.hamta')}</button>${pass ? `<div class="solrad">${bild('sol')}<span>${t('z.sol', tal(b.mynt * 2 * Math.min(ms / 1000, b.max * 2) / b.s))}</span></div><button class="kn gul bred" data-a="rut" data-d="pass">${t('i.solpass')} · ${butik.prisFor('solpass')}</button>` : ''}`, { ljud: 'gava', kryss: false }).then((r) => { if (r.v === 'pass') this.kopa('solpass', 'tillbaka').then((x) => { if (x !== 'ok') this.ui.besked('butik', t({ webb: 'i.webb', vantar: 'i.vantar', avbrutet: 'i.avbrutet' }[x] || 'i.fel')); }); S.mynt += b.mynt; S.tjanat += b.mynt; this.ui.flyg('mynt', r.x, r.y, 14); this.spara(); }); return; }
    const e = this.startErbjudande(); if (e && !S.tips.sp) { S.tips.sp = 1; stat('erbjudande_visat', { id: 'startpaket' }); this.ui.visa(`${bild('startpaket', 'stor-bild')}<h2>${t('i.startpaket')}</h2><p>${t('i.startpakett')}</p><p class="not">${t('i.timmar', Math.ceil(e / 36e5))}</p><button class="kn gul stor bred" data-a="rut" data-d="kop">${butik.prisFor('startpaket')}</button>`).then(async (r) => { if (r.v === 'kop') { const x = await this.kopa('startpaket', 'erbjudande'); if (x !== 'ok') this.ui.besked('butik', t({ webb: 'i.webb', vantar: 'i.vantar', avbrutet: 'i.avbrutet' }[x] || 'i.fel')); } }); }
  }
}
const spel = new Spel(); if (FRAGA.has('prov')) Object.assign(window, { spel, KANOR });
