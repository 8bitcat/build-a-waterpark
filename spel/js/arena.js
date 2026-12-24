// Arenan: en tom strand vid sidan av parken. Provåk regnbågskanan, åk en kompis kana eller rita veckans kana.
import { Sim, nyttSpel, dagNu } from './sim.js';
import { KANOR, veckansKana, veckaNu, VECKMARK } from './data.js';
import { rakna } from './kana.js';
import { t, tal, dec } from './i18n.js';
import { bild } from './ui.js';
import { ljud } from './ljud.js';
import { stat } from './telefon.js';
import { vanner } from './vanner.js';
import * as butik from './shop.js';
export const PROV = { typ: 'ragnbage', x: 16, z: 17, h: 13, farg: 7, n: 4, bitar: [{ t: 'hopp', f: .45 }, { t: 'virvel', f: .75 }], streck: Array.from({ length: 58 }, (_, i) => { const u = i / 57; return [+(17 + Math.sin(u * 8.6) * 13 * Math.min(1, u * 3)).toFixed(2), +(18 + u * 18.5).toFixed(2)]; }) };
export class Arena {
  constructor(sp) { this.sp = sp; this.pa = null; this.sim = null; }
  oppna(vad, kanor = []) {
    if (this.pa) return; const S = Object.assign(nyttSpel(), { mark: VECKMARK, mynt: 1e9, guide: 1, niva: 20, kanor: kanor.map((k, i) => ({ ...k, id: i + 1, n: k.n || 1 })), nid: 9 }); this.pa = vad; this.sim = new Sim(S); this.sp.varld.bytPark(this.sim); document.getElementById('hud').classList.add('undan');
    document.body.classList.add('arena');
  }
  stang() { if (!this.pa) return; this.pa = null; this.sim = null; this.sp.varld.bytPark(null); document.body.classList.remove('arena'); document.getElementById('hud').classList.remove('undan'); setTimeout(() => this.sp.ui.nasta(), 300); }
  // ---------- åk en färdig kana. o: { typ: 'prov'|'van', namn, mal, kod } ----------
  ak(kana, o) { this.sp.ui.stang(); const T = document.getElementById('tona'); T.classList.add('tom'); T.classList.remove('bort'); setTimeout(() => { this.oppna(o.typ, [kana]); this.o = o; this.sp.ak(this.sim.S.kanor[0], { fro: 1 }); if (o.mal !== undefined) this.sp.ui.besked('gast', t('w.mal', esc(o.namn), o.mal)); }, 220); }
  klar(d) {
    const o = this.o || {}, sp = this.sp, u = sp.ui; if (d.avbruten) { this.stang(); return; }
    if (this.pa === 'vecka') { this.veckaKlar(d); return; }
    if (this.pa === 'van') {
      const slog = d.tagna > o.mal, S = sp.sim.S, ny = slog && S.tips['slog' + o.kod] !== dagNu(); stat('kompiskana', { slog: slog ? 1 : 0 }); if (ny) S.tips['slog' + o.kod] = dagNu();
      u.visa(`${bild('aktur', 'stor-bild')}<h2>${slog ? t('w.slog', esc(o.namn)) : t('a.klart')}</h2><div class="varden" style="grid-template-columns:1fr 1fr"><div>${d.tagna}<small>${esc(S.namn)}</small></div><div>${o.mal}<small>${esc(o.namn)}</small></div></div>${ny ? `<div class="vinst"><b>${bild('parla')}+5</b></div>` : ''}<button class="kn stor bred" data-a="rut">${t(ny ? 'm.hamta' : 'q.fortsatt')}</button><button class="kn aqua bred" data-a="rut" data-d="igen">${t('a.igen')}</button>`, slog ? { ljud: 'fanfar', fest: 1 } : { ljud: 'gava' }).then((r) => { if (ny) { S.parlor += 5; u.flyg('parla', r.x, r.y, 5); sp.spara(); } if (r.v === 'igen') { setTimeout(() => { sp.ak(this.sim.S.kanor[0], { fro: 1 }); }, 300); return; } this.stang(); }); return;
    }
    // provet av regnbågskanan → Hela parken
    stat('erbjudande_visat', { id: 'allt' }); u.visa(`${bild('k-ragnbage', 'stor-bild')}<h2>${t('i.allt')}</h2><p>${t('i.provslut')}</p><p class="not">${t('i.alltt')}</p><button class="kn gul stor bred" data-a="rut" data-d="kop">${butik.prisFor('allt')}</button>`, { ljud: 'fanfar', fest: 1 }).then(async (r) => { this.stang(); if (r.v !== 'kop') return; const x = await sp.kopa('allt', 'prov'); if (x !== 'ok') u.besked('butik', t({ webb: 'i.webb', vantar: 'i.vantar', avbrutet: 'i.avbrutet' }[x] || 'i.fel')); });
  }
  // en gång, när nivå 4 är nådd
  bjudProv() { const S = this.sp.sim.S; if (S.tips.regnprov || this.sp.erbjudet || S.niva < 3 || this.sp.ager('allt') || !this.sp.sim.last('ragnbage')) return false; S.tips.regnprov = 1; this.sp.erbjudet = 1; stat('regnprov'); this.sp.ui.visa(`${bild('k-ragnbage', 'stor-bild')}<h2>${t('i.prova')}</h2><p>${t('i.provat')}</p><button class="kn gron stor bred" data-a="rut" data-d="ak">${t('o.ak')}</button>`).then((r) => { if (r.v === 'ak') this.ak(PROV, { typ: 'prov' }); }); return true; }
  // ---------- kompisens kana ----------
  async van(kod, namn) { const j = await vanner.kana(kod); if (!j?.ok) { this.sp.ui.besked('vanner', t(j ? 'w.ingen' : 'w.natlos')); return; } if (rakna(j.kana.typ, j.kana.h, j.kana.streck, j.kana.bitar).fel) { this.sp.ui.besked('vanner', t('w.ingen')); return; } this.ak(j.kana, { typ: 'van', kod, namn: j.namn || namn, mal: j.mynt | 0 }); }
  // ens bästa kana (högst kittel) delas med kompisarna när den eller rekordet har ändrats
  dela() { const S = this.sp.sim.S, k = [...S.kanor].sort((a, b) => b.b.kittel - a.b.kittel)[0]; if (!k) return; const kana = { typ: k.typ, x: k.x, z: k.z, h: k.h, farg: k.farg ?? KANOR[k.typ].farg, n: k.n || 1, streck: k.streck, bitar: k.bitar || [] }, nu = JSON.stringify([kana, k.rek || 0]); if (S.delad === nu.length + ':' + (k.rek || 0) + ':' + k.id + ':' + kana.farg) return; vanner.delaKana(kana, k.rek || 0).then((j) => { if (j?.ok) S.delad = nu.length + ':' + (k.rek || 0) + ':' + k.id + ':' + kana.farg; }); }
  // ---------- veckans kana ----------
  veckaRita() { const v = this.v = veckaNu(), m = veckansKana(v); stat('vecka_oppnad'); this.sp.ui.stang(); this.oppna('vecka'); this.sp.bygge.kana(m.typ, false, m); }
  veckaAk(k) { this.o = { typ: 'vecka' }; const kana = { typ: k.typ, x: k.x, z: k.z, h: k.h, farg: k.farg, streck: k.streck.map((p) => [+p[0].toFixed(2), +p[1].toFixed(2)]) }; this.vk = kana; this.sim.S.kanor = [{ ...kana, id: 1, n: 1 }]; this.sim.bygglage(); this.sp.varld.synka(); this.sp.ak(this.sim.S.kanor[0], { fro: 1 }); }
  async veckaKlar() {
    const u = this.sp.ui, S = this.sp.sim.S, kana = this.vk, ki = this.sim.S.kanor[0].b.kittel, j = await vanner.vecka(this.v, kana); stat('veckans_kana', { k: Math.round(ki) }); if (!S.vecka || S.vecka.v !== this.v) S.vecka = { v: this.v, k: 0, p: 0 }; const forst = !S.vecka.p; S.vecka.p = 1; const rek = ki > S.vecka.k; if (rek) S.vecka.k = ki; if (j?.ok) this.lista = j;
    u.visa(`${bild('dagens', 'stor-bild')}<h2>${t(rek && !forst ? 'a.rekord' : 'a.klart')}</h2><div class="varden" style="grid-template-columns:${j?.ok ? '1fr 1fr' : '1fr'}"><div>${dec(ki)}<small>${t('v.kittel')}</small></div>${j?.ok ? `<div>${j.plats}/${j.antal}<small>${esc(S.namn)}</small></div>` : ''}</div>${forst ? `<div class="vinst"><b>${bild('parla')}+10</b></div>` : ''}${j?.ok ? '' : `<p class="not">${t('w.natlos')}</p>`}<button class="kn stor bred" data-a="rut">${t(forst ? 'm.hamta' : 'q.fortsatt')}</button><button class="kn aqua bred" data-a="rut" data-d="igen">${t('x.om')}</button>`, { ljud: 'fanfar', fest: 1 }).then((r) => { if (forst) { S.parlor += 10; u.flyg('parla', r.x, r.y, 6); this.sp.spara(); } if (r.v === 'igen') { this.stang(); setTimeout(() => this.veckaRita(), 350); return; } this.stang(); setTimeout(() => u.oppnaArk('vecka'), 420); });
  }
  hamtaLista() { vanner.vecka(veckaNu()).then((j) => { if (j?.ok) { this.lista = j; if (this.sp.ui.oppet === 'vecka') this.sp.ui.rita(); } }); }
}
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); void ljud; void tal;
