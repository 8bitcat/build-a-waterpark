// Guiden: sex steg på de riktiga knapparna. Spelaren kommer vidare genom att göra saken, och den går alltid att hoppa över.
import { t } from './i18n.js';
import { bild } from './ui.js';
import { ljud } from './ljud.js';
import { stat } from './telefon.js';
const rot = document.getElementById('guide');
const STEG = [
  { id: 'bygg', pa: '#n-bygg' }, { id: 'kort', pa: '#ark [data-a=valj][data-d=oppen]' }, { id: 'rita', rita: 1 }, { id: 'klar', pa: '#lage [data-a=klarbygg]' }, { id: 'vag', rita: 1 }, { id: 'ak', pa: '#n-akval' }, { id: 'mal', pa: '#malkort' },
];
export class Guide {
  constructor(spel, om) {
    this.sp = spel; this.om = om; this.i = -1; this.igang = true; this.vila = false; if (spel.ui) spel.ui.flik = 'kana';
    // appen stängdes mitt i guiden: kanan står redan, så fortsätt med vägen eller åkturen
    const k = spel.sim.S.kanor.at(-1), vag = k && !k.nas && spel.sim.forslag(k).length; if (k && !om) { this.i = STEG.findIndex((s) => s.id === (vag ? 'vag' : 'ak')) - 1; if (vag) setTimeout(() => this.igang && spel.bygge.golv('stig', k), 700); this.nasta(); return; }
    if (om) { spel.varld.akTill(18, 33, 27); this.nasta(); } else { document.getElementById('hud').classList.add('undan'); spel.varld.resa({ x: 21, z: 66, avst: 46, lut: .2, gir: .5 }, { x: 18, z: 33, avst: 27, gir: 0 }, 3.2, () => { document.getElementById('hud').classList.remove('undan'); if (this.igang) this.nasta(); }); }
  }
  get pa() { return this.igang && !this.vila; }
  get steg() { return STEG[this.i] || {}; }
  nasta() {
    this.i++; if (this.i >= STEG.length) return this.slut(); stat('guide_steg_' + (this.i + 1)); this.rekt = null; this.vila = false;
    if (this.om && this.steg.id === 'ak' && !this.sp.sim.S.kanor.length) this.i++;
    rot.innerHTML = ''; clearTimeout(this.tm); this.tm = setTimeout(() => this.rita(), this.steg.id === 'kort' ? 330 : this.steg.id === 'vag' ? 900 : 120);
  }
  rita() {
    if (!this.pa) return; const s = this.steg; rot.innerHTML = `${s.pa ? '<div class="tack" style="position:absolute;inset:0;pointer-events:auto"></div><div class="hal"></div><svg class="pilen" viewBox="0 0 46 46"><path d="M23 42L6 22h10V4h14v18h10z" fill="#ffc93c" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>' : '<svg class="vag"><path></path></svg><div class="handen">' + bild('hand') + '</div>'}<div class="bubbla">${bild('anka-kapten')}<span>${t('u.' + s.id)}</span><div class="r"><button class="over" data-a="hoppa">${t('u.hoppa')}</button></div></div>`;
    const tack = rot.querySelector('.tack'); tack?.addEventListener('pointerdown', (e) => e.preventDefault());
    // på click, inte pointerdown: annars träffar samma tryck knappen som hamnar under fingret efteråt
    tack?.addEventListener('click', (e) => { const r = this.rekt; if (r && e.clientX > r.left - 6 && e.clientX < r.right + 6 && e.clientY > r.top - 6 && e.clientY < r.bottom + 6) {
      // «Visa guiden» igen: kortet pekas bara ut, ingen ny kana byggs
      if (this.om && s.id === 'kort' && this.sp.sim.S.kanor.length) { ljud('klick'); this.sp.ui.stang(); this.i = STEG.findIndex((q) => q.id === 'ak') - 1; this.nasta(); return; }
      document.querySelector(s.pa)?.click(); } else this.skaka(); });
    this.stall();
  }
  skaka() { ljud('oj', .5); const h = rot.querySelector('.hal'); if (h) { h.classList.remove('skak'); void h.offsetWidth; h.classList.add('skak'); } }
  // följer målet varje bild
  stall() {
    if (!this.pa || !rot.firstChild) return; const s = this.steg, bub = rot.querySelector('.bubbla'); if (!bub) return;
    if (s.pa) { const m = document.querySelector(s.pa), tack = rot.querySelector('.tack'); if (tack) { tack.style.pointerEvents = m ? 'auto' : 'none'; rot.querySelector('.hal').style.opacity = rot.querySelector('.pilen').style.opacity = m ? '' : 0; } if (!m) { this.rekt = null; return; } const r = this.rekt = m.getBoundingClientRect(), h = rot.querySelector('.hal'), p = rot.querySelector('.pilen'), upp = r.top > innerHeight * .45; Object.assign(h.style, { left: r.left - 5 + 'px', top: r.top - 5 + 'px', width: r.width + 10 + 'px', height: r.height + 10 + 'px' }); Object.assign(p.style, { left: r.left + r.width / 2 - 23 + 'px', top: upp ? r.top - 66 + 'px' : r.bottom + 20 + 'px', transform: '' }); p.firstElementChild.setAttribute('transform', upp ? '' : 'rotate(180 23 23)'); bub.style.top = upp ? 'auto' : r.bottom + 78 + 'px'; bub.style.bottom = upp ? innerHeight - r.top + 76 + 'px' : 'auto'; return; }
    const v = this.sp.varld, k = this.sp.bygge.k; if ((!k && s.id !== 'vag') || !this.sp.bygge.pa) return;
    const golv = innerHeight - (document.querySelector('#lage .panel')?.offsetHeight || 0) - 30; let w = this.vagen(k).map((q) => v.skarm(q[0], 0, q[1])); const nere = w.findIndex((q) => q.y > golv); if (nere > 6) w = w.slice(0, nere); const d = 'M' + w.map((q) => `${q.x | 0} ${q.y | 0}`).join('L'); rot.querySelector('path').setAttribute('d', d);
    this.bubblan(bub, w);
    const u = performance.now() / 2600 % 1.25, i = Math.min(w.length - 1, Math.floor(u * w.length)), hand = rot.querySelector('.handen'), drar = v.P.size > 0 || (s.id === 'rita' && this.sp.bygge.b); hand.style.opacity = drar ? 0 : u > 1 ? .2 : 1; hand.style.transform = `translate(${w[i].x}px,${w[i].y}px)`; rot.querySelector('.vag').style.opacity = s.id === 'rita' && this.sp.bygge.b ? .35 : 1;
  }
  // bubblan ligger överst eller strax ovanför panelen, där den täcker minst av det som ska ritas. Början är viktigast.
  bubblan(bub, w) {
    if (this._t0 === undefined) { bub.style.bottom = 'auto'; bub.style.top = 'calc(var(--t) + 6px)'; this._t0 = bub.offsetTop; } const h = bub.offsetHeight, t0 = this._t0, botten = innerHeight - (document.querySelector('#lage .panel')?.offsetHeight || 0) - 12;
    const tackt = (a, b) => w.reduce((n, q, i) => n + (q.y > a - 26 && q.y < b + 26 ? (i < 3 ? 20 : 1) : 0), 0), upp = tackt(t0, t0 + h), ner = tackt(botten - h, botten);
    if (this._bs !== this.steg.id) { this._bs = this.steg.id; this._ner = ner < upp; } else if (this._ner ? upp + 4 < ner : ner + 4 < upp) this._ner = !this._ner;
    bub.style.top = this._ner ? 'auto' : 'calc(var(--t) + 6px)'; bub.style.bottom = this._ner ? innerHeight - botten + 'px' : 'auto';
  }
  vagen(k) { if (this.steg.id === 'vag') return this.sp.bygge.vag?.length > 1 ? this.sp.bygge.vag.map(([x, z]) => [x + .5, z + .5]) : (this._sv || [[18, 38]]); if (this._k === k && this._w) return this._w; this._k = k; const cx = k.x + 1, cz = k.z + 1, m = k.x > 20 ? -1 : 1, w = []; let x = cx, z = cz; for (let i = 0; i <= 60; i++) { w.push([x, z]); const v = 1.62 * Math.cos(i / 60 * 6.283) + .1; x += m * Math.sin(v) * .35; z += Math.cos(v) * .35; } return (this._w = w); }
  ritat(fel) { if (!this.pa || this.steg.id !== 'rita') return; const s = rot.querySelector('.bubbla span'); if (fel || !this.sp.bygge.b) { if (s) s.textContent = t('u.igen'); return; } this.nasta(); }
  sparr(b) { if (!this.pa || b.dataset.a === 'hoppa') return false; const s = this.steg; if (!s.id) return true; if (s.rita) { const nej = ['avbryt', 'rittorn', 'om', 'golvval'].includes(b.dataset.a); if (nej) this.skaka(); return nej; } if (b.matches(s.pa) || !document.querySelector(s.pa)) return false; this.skaka(); return true; }
  tryckt(b) { if (!this.pa || !this.steg.pa || !b.matches(this.steg.pa)) return; if (this.steg.id === 'klar') return; if (this.steg.id === 'ak') { this.vila = true; rot.innerHTML = ''; return; } this.nasta(); }
  // kanan står: nu ska den få en väg från entrén
  byggt() { if (!this.igang || !['rita', 'klar'].includes(this.steg.id)) return; this.i = STEG.findIndex((s) => s.id === 'klar'); const k = this.sp.sim.S.kanor[this.sp.sim.S.kanor.length - 1]; if (k.nas || !this.sp.sim.forslag(k).length) this.i++; else setTimeout(() => this.igang && this.sp.bygge.golv('stig', k), 700); this.nasta(); }
  vag() { if (!this.igang || this.steg.id !== 'vag') return; if (this.sp.sim.S.kanor.some((k) => k.nas)) { this.sp.bygge.avbryt(); this.nasta(); } }
  akt() { if (this.igang && this.steg.id === 'ak') this.nasta(); }
  slut(hoppad) { if (!this.igang) return; this.igang = false; const r = this.sp.varld.res; if (r) r.t = r.sek; clearTimeout(this.tm); rot.innerHTML = ''; if (hoppad && this.sp.bygge.pa) this.sp.bygge.avbryt(); this.sp.guideKlar(hoppad); }
}
