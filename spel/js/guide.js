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
  constructor(spel, om) { this.sp = spel; this.om = om; this.i = -1; this.igang = true; this.vila = false; if (om) { spel.varld.akTill(18, 33, 27); this.nasta(); } else { document.getElementById('hud').classList.add('undan'); spel.varld.resa({ x: 21, z: 66, avst: 46, lut: .2, gir: .5 }, { x: 18, z: 33, avst: 27, gir: 0 }, 3.2, () => { document.getElementById('hud').classList.remove('undan'); if (this.igang) this.nasta(); }); } }
  get pa() { return this.igang && !this.vila; }
  get steg() { return STEG[this.i] || {}; }
  nasta() {
    this.i++; if (this.i >= STEG.length) return this.slut(); stat('guide_steg_' + (this.i + 1)); this.rekt = null; this.vila = false;
    if (this.om && this.steg.id === 'ak' && !this.sp.sim.S.kanor.length) this.i++;
    rot.innerHTML = ''; clearTimeout(this.tm); this.tm = setTimeout(() => this.rita(), this.steg.id === 'kort' ? 330 : this.steg.id === 'vag' ? 900 : 120);
  }
  rita() {
    if (!this.pa) return; const s = this.steg; rot.innerHTML = `${s.pa ? '<div class="tack" style="position:absolute;inset:0;pointer-events:auto"></div><div class="hal"></div><svg class="pilen" viewBox="0 0 46 46"><path d="M23 42L6 22h10V4h14v18h10z" fill="#ffc93c" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>' : '<svg class="vag"><path></path></svg><div class="handen">' + bild('hand') + '</div>'}<div class="bubbla">${bild('anka-kapten')}<span>${t('u.' + s.id)}</span><div class="r"><button class="over" data-a="hoppa">${t('u.hoppa')}</button></div></div>`;
    const tack = rot.querySelector('.tack'); tack?.addEventListener('pointerdown', (e) => { e.preventDefault(); const r = this.rekt; if (r && e.clientX > r.left - 6 && e.clientX < r.right + 6 && e.clientY > r.top - 6 && e.clientY < r.bottom + 6) { document.querySelector(s.pa)?.click(); } else this.skaka(); });
    this.stall();
  }
  skaka() { ljud('oj', .5); const h = rot.querySelector('.hal'); if (h) { h.classList.remove('skak'); void h.offsetWidth; h.classList.add('skak'); } }
  // följer målet varje bild
  stall() {
    if (!this.pa || !rot.firstChild) return; const s = this.steg, bub = rot.querySelector('.bubbla'); if (!bub) return;
    if (s.pa) { const m = document.querySelector(s.pa); if (!m) return; const r = this.rekt = m.getBoundingClientRect(), h = rot.querySelector('.hal'), p = rot.querySelector('.pilen'), upp = r.top > innerHeight * .45; Object.assign(h.style, { left: r.left - 5 + 'px', top: r.top - 5 + 'px', width: r.width + 10 + 'px', height: r.height + 10 + 'px' }); Object.assign(p.style, { left: r.left + r.width / 2 - 23 + 'px', top: upp ? r.top - 66 + 'px' : r.bottom + 20 + 'px', transform: '' }); p.firstElementChild.setAttribute('transform', upp ? '' : 'rotate(180 23 23)'); bub.style.top = upp ? 'auto' : r.bottom + 78 + 'px'; bub.style.bottom = upp ? innerHeight - r.top + 76 + 'px' : 'auto'; return; }
    bub.style.top = 'calc(var(--t) + 6px)'; const v = this.sp.varld, k = this.sp.bygge.k; if (!k || !this.sp.bygge.pa) return;
    const golv = innerHeight - (document.querySelector('#lage .panel')?.offsetHeight || 0) - 30; let w = this.vagen(k).map((q) => v.skarm(q[0], 0, q[1])); const nere = w.findIndex((q) => q.y > golv); if (nere > 6) w = w.slice(0, nere); const d = 'M' + w.map((q) => `${q.x | 0} ${q.y | 0}`).join('L'); rot.querySelector('path').setAttribute('d', d);
    const u = performance.now() / 2600 % 1.25, i = Math.min(w.length - 1, Math.floor(u * w.length)), hand = rot.querySelector('.handen'), drar = v.P.size > 0 || (s.id === 'rita' && this.sp.bygge.b); hand.style.opacity = drar ? 0 : u > 1 ? .2 : 1; hand.style.transform = `translate(${w[i].x}px,${w[i].y}px)`; rot.querySelector('.vag').style.opacity = s.id === 'rita' && this.sp.bygge.b ? .35 : 1;
  }
  vagen(k) { if (this.steg.id === 'vag') return this.sp.bygge.vag?.length > 1 ? this.sp.bygge.vag.map(([x, z]) => [x + .5, z + .5]) : (this._sv || [[18, 38]]); if (this._k === k && this._w) return this._w; this._k = k; const cx = k.x + 1, cz = k.z + 1, m = k.x > 20 ? -1 : 1, w = []; for (let i = 0; i <= 40; i++) { const f = i / 40; w.push([cx + m * (Math.sin(f * 1.75) * 4.1 + Math.sin(f * 6.28) * 1.1), cz - 1.2 * Math.sin(f * 3.14) + f * 10.5]); } return (this._w = w); }
  ritat(fel) { if (!this.pa || this.steg.id !== 'rita') return; const s = rot.querySelector('.bubbla span'); if (fel || !this.sp.bygge.b) { if (s) s.textContent = t('u.igen'); return; } this.nasta(); }
  sparr(b) { if (!this.pa || b.dataset.a === 'hoppa') return false; const s = this.steg; if (!s.id) return true; if (s.rita) return ['avbryt', 'rittorn', 'om', 'golvval'].includes(b.dataset.a); if (b.matches(s.pa)) return false; this.skaka(); return true; }
  tryckt(b) { if (!this.pa || !this.steg.pa || !b.matches(this.steg.pa)) return; if (this.steg.id === 'klar') return; if (this.steg.id === 'ak') { this.vila = true; rot.innerHTML = ''; return; } this.nasta(); }
  // kanan står: nu ska den få en väg från entrén
  byggt() { if (!this.igang || this.steg.id !== 'klar') return; const k = this.sp.sim.S.kanor[this.sp.sim.S.kanor.length - 1]; if (k.nas || !this.sp.sim.forslag(k).length) this.i++; else setTimeout(() => this.igang && this.sp.bygge.golv('stig', k), 700); this.nasta(); }
  vag() { if (!this.igang || this.steg.id !== 'vag') return; if (this.sp.sim.S.kanor.some((k) => k.nas)) { this.sp.bygge.avbryt(); this.nasta(); } }
  akt() { if (this.igang && this.steg.id === 'ak') this.nasta(); }
  slut(hoppad) { if (!this.igang) return; this.igang = false; const r = this.sp.varld.res; if (r) r.t = r.sek; clearTimeout(this.tm); rot.innerHTML = ''; if (hoppad && this.sp.bygge.pa) this.sp.bygge.avbryt(); this.sp.guideKlar(hoppad); }
}
