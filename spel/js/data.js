// Allt innehåll: kantyper, bassänger, kiosker, dekor, personal, nivåer, ankor. Mått i rutor (1 ruta = 1 meter).
export const KARTA = { w: 36, d: 44 };
export const ENTRE = { x: 18, z: 43 };
// markstegen: [x0, z0, x1, z1, pris]
export const MARK = [
  [8, 24, 28, 44, 0], [4, 20, 32, 44, 1800], [0, 16, 36, 44, 5000], [0, 8, 36, 44, 24000], [0, 0, 36, 44, 90000],
];

// Snöön: öppnas när hela den första ön är köpt. Ön man inte är på tjänar halva sin takt.
export const SNO = { pris: 180000, andel: .5 };
// Kantyper. meter = pris per meter, brant = brantaste lutning som håller, fart/kittel = faktorer, plats = åkare samtidigt
export const KANOR = {
  oppen: { niva: 1, bas: 80, meter: 5, r: 0.62, brant: 0.95, drag: 0.022, kittel: 1.0, takt: 4.2, form: 'ranna', farg: 0 },
  ror: { niva: 3, bas: 260, meter: 11, r: 0.66, brant: 1.1, drag: 0.017, kittel: 1.2, takt: 3.8, form: 'ror', farg: 3 },
  flotte: { niva: 5, bas: 700, meter: 20, r: 1.05, brant: 0.8, drag: 0.026, kittel: 0.85, takt: 3.0, form: 'ranna', farg: 2 },
  stup: { niva: 7, bas: 1500, meter: 34, r: 0.62, brant: 1.9, drag: 0.010, kittel: 1.5, takt: 3.4, form: 'ranna', profil: 'stup', farg: 4 },
  puckel: { niva: 9, bas: 2800, meter: 52, r: 0.8, brant: 1.2, drag: 0.018, kittel: 1.4, takt: 3.0, form: 'ranna', profil: 'puckel', farg: 1 },
  ragnbage: { niva: 13, bas: 6000, meter: 95, r: 0.95, brant: 1.4, drag: 0.013, kittel: 1.55, takt: 2.4, form: 'ranna', farg: 7 },
};
export const FARGER = [
  [0xff7a59, 0xffa183], [0xffc93c, 0xffe08a], [0x3ddc97, 0x8df0c4], [0x2f9bff, 0x7cc4ff], [0xff4f8b, 0xff93b8], [0x9b6bff, 0xc3a6ff], [0xfdf6e8, 0xffffff], [0xff5d5d, 0xffd34d],
  [0xe9c8ff, 0xc4f1ff], [0xf5b301, 0xffe79a], [0xff2fb4, 0x3df0dc], [0x2f3f9e, 0x6f8cff],   // 8–11: dagens fynd
];
export const FARG_BAS = 8;
// bitar man lägger i kanan: halv = halva längden i meter, kittel/kul = tillägg
export const BITAR = { tunnel: { niva: 3, pris: 120, halv: 3, kittel: .6, kul: .5 }, hopp: { niva: 5, pris: 260, halv: 3, kittel: 1.1, kul: .7 }, virvel: { niva: 7, pris: 520, halv: 3.5, kittel: 1.5, kul: .8 } };
export const RINGAR = [[0xff7a59, 0xfffaf0], [0xff8fc4, 0xffe9a8], [0xff5470, 0x3fcf85], [0xffc02e, 0xfff4c4], [0x3f52c4, 0x8fd9ff]];
export const HOJD = { min: 3, max: 14, start: 5, pris: 28 };

// slag: bad | mat | vila | wc | shop | dekor. tid = sekunder per besök, plats = samtidiga, pris = betalning per besök
export const SAKER = {
  plaskdamm: { slag: 'bad', niva: 1, w: 4, d: 4, pris: 120, intakt: 3, plats: 6, tid: 14, drag: 5, smak: 1, hog: 2.4 },
  toalett: { slag: 'wc', niva: 1, w: 3, d: 2, pris: 90, intakt: 1, plats: 3, tid: 6, drag: 1, hog: 2.4 },
  glass: { slag: 'mat', niva: 1, w: 2, d: 2, pris: 110, intakt: 5, plats: 2, tid: 5, drag: 2, hog: 2.6 },
  bord: { slag: 'mat', yta: 3, niva: 2, w: 2, d: 2, pris: 85, intakt: 6, plats: 2, tid: 11, drag: 2, hog: 2.2 },
  skap: { slag: 'omkl', yta: 4, niva: 3, w: 2, d: 1, pris: 140, intakt: 4, plats: 2, tid: 5, drag: 2, hog: 2 },
  dusch: { slag: 'omkl', yta: 4, niva: 3, w: 2, d: 1, pris: 190, intakt: 5, plats: 2, tid: 6, drag: 2, hog: 2.3 },
  solstol: { slag: 'vila', yta: 2, niva: 2, w: 2, d: 2, pris: 70, intakt: 2, plats: 2, tid: 16, drag: 1, hog: 2.2 },
  barnpool: { slag: 'bad', niva: 2, w: 5, d: 4, pris: 320, intakt: 5, plats: 8, tid: 18, drag: 7, smak: 1.5, hog: 0.7 },
  burgare: { slag: 'mat', niva: 3, w: 3, d: 2, pris: 420, intakt: 10, plats: 3, tid: 6, drag: 3, hog: 2.8 },
  bubbel: { slag: 'vila', niva: 4, w: 3, d: 3, pris: 650, intakt: 8, plats: 5, tid: 20, drag: 5, hog: 0.9 },
  juice: { slag: 'mat', niva: 4, w: 2, d: 2, pris: 520, intakt: 9, plats: 2, tid: 4, drag: 3, hog: 2.6 },
  butik: { slag: 'shop', niva: 5, w: 3, d: 2, pris: 1400, intakt: 18, plats: 3, tid: 7, drag: 5, hog: 2.8 },
  vagpool: { slag: 'bad', niva: 6, w: 8, d: 7, pris: 3800, intakt: 13, plats: 18, tid: 24, drag: 18, smak: 4, hog: 0.8 },
  hopptorn: { slag: 'bad', niva: 8, w: 5, d: 6, pris: 7500, intakt: 20, plats: 6, tid: 9, drag: 16, smak: 7, hog: 5 },
  flod: { slag: 'bad', niva: 10, w: 10, d: 8, pris: 16000, intakt: 26, plats: 16, tid: 30, drag: 28, smak: 2.5, hog: 0.8 },
  solsang: { slag: 'vila', niva: 11, w: 3, d: 3, pris: 9000, intakt: 34, plats: 4, tid: 18, drag: 9, hog: 3 },
  piratskepp: { slag: 'bad', niva: 12, w: 8, d: 6, pris: 34000, intakt: 40, plats: 14, tid: 22, drag: 34, smak: 3, hog: 6 },
  palm: { slag: 'dekor', niva: 1, w: 1, d: 1, pris: 25, fint: 2, hog: 3.4 },
  blommor: { slag: 'dekor', niva: 1, w: 1, d: 1, pris: 18, fint: 1.5, hog: 0.6 },
  fackla: { slag: 'dekor', niva: 2, w: 1, d: 1, pris: 45, fint: 2.5, hog: 1.8 },
  surfbrador: { slag: 'dekor', niva: 3, w: 2, d: 1, pris: 90, fint: 4, hog: 2 },
  flamingo: { slag: 'dekor', niva: 4, w: 1, d: 1, pris: 160, fint: 5, hog: 1.8 },
  fontan: { slag: 'dekor', niva: 5, w: 2, d: 2, pris: 480, fint: 10, hog: 2 },
  snacka: { slag: 'dekor', niva: 7, w: 2, d: 2, pris: 1100, fint: 15, hog: 1.8 },
  sandslott: { slag: 'dekor', niva: 9, w: 2, d: 2, pris: 2200, fint: 22, hog: 2 },
  vulkan: { slag: 'dekor', niva: 14, w: 3, d: 3, pris: 26000, fint: 70, hog: 3.2 },
  himmelsbage: { slag: 'dekor', niva: 1, w: 3, d: 1, parlor: 90, fint: 30, hog: 2.8 },
  guldflamingo: { slag: 'dekor', niva: 1, w: 1, d: 1, parlor: 120, fint: 40, hog: 2.2, guld: true },
};
// Marken man ritar själv. Gästerna går bara på det här. stig ritas ruta för ruta, ytorna dras ut som en fyrkant.
export const GOLV = {
  stig: { nr: 1, niva: 1, pris: 0 }, trall: { nr: 2, niva: 2, pris: 5, yta: true }, cafe: { nr: 3, niva: 2, pris: 7, yta: true }, omkl: { nr: 4, niva: 3, pris: 9, yta: true },
};
export const FLIKAR = [
  ['kana', Object.keys(KANOR)],
  ['golv', Object.keys(GOLV)],
  ['bad', ['plaskdamm', 'barnpool', 'bubbel', 'vagpool', 'hopptorn', 'flod', 'piratskepp']],
  ['service', ['toalett', 'glass', 'solstol', 'solsang', 'bord', 'skap', 'dusch', 'burgare', 'juice', 'butik']],
  ['dekor', ['palm', 'blommor', 'fackla', 'surfbrador', 'flamingo', 'fontan', 'snacka', 'sandslott', 'vulkan', 'himmelsbage', 'guldflamingo']],
];
export const PERSONAL = {
  badvakt: { niva: 2, pris: 300, okning: 2.1, max: 5 },   // +6 % intäkt per badvakt, gästerna stannar längre
  stadare: { niva: 2, pris: 220, okning: 1.9, max: 5 },   // torkar pölar och skräp
  maskot: { niva: 4, pris: 900, okning: 2.3, max: 3 },    // +8 % fler gäster per maskot
};
export const UPPG = { max: 5, pris: (bas, n) => Math.round(bas * 0.9 * Math.pow(1.9, n - 1) / 10) * 10, intakt: 0.35, plats: 0.2 };

// Nivåerna: tre uppdrag var. typ → sim.matt(typ, arg). Belöning i mynt och pärlor.
const n = (mynt, parlor, ...mal) => ({ mynt, parlor, mal });
export const NIVAER = [
  n(150, 5, ['kanor', 1], ['typ:plaskdamm', 1], ['gaster', 8]),
  n(250, 5, ['typ:glass', 1], ['egnaturer', 1], ['tjanat', 700]),
  n(400, 6, ['typ:bord', 2], ['typ:toalett', 1], ['fart', 30]),
  n(600, 6, ['typ:solstol', 3], ['personal', 1], ['typ:skap', 2]),
  n(900, 8, ['kantyp:ror', 1], ['ankor', 3], ['tjanat', 6000]),
  n(1400, 8, ['mark', 2], ['typ:burgare', 1], ['kittel', 6]),
  n(2000, 10, ['kantyp:flotte', 1], ['uppgraderat', 3], ['inne', 30]),
  n(3000, 10, ['typ:vagpool', 1], ['langd', 45], ['inne', 40]),
  n(4500, 12, ['kantyp:stup', 1], ['fart', 40], ['fint', 60]),
  n(6500, 12, ['typ:hopptorn', 1], ['personal', 5], ['gaster', 500]),
  n(9000, 15, ['kantyp:puckel', 1], ['ankor', 10], ['kittel', 8]),
  n(12000, 15, ['typ:flod', 1], ['mark', 3], ['tjanat', 180000]),
  n(16000, 18, ['kanor', 7], ['uppgraderat', 12], ['inne', 60]),
  n(22000, 20, ['typ:piratskepp', 1], ['langd', 80], ['fint', 160]),
  n(30000, 25, ['mark', 4], ['ankor', 18], ['tjanat', 700000]),
];
// efter sista nivån: guldsäsonger som växer
export const nivaData = (i) => NIVAER[i] || (() => { const k = i - NIVAER.length + 1; return n(30000 + 9000 * k, 20, ['tjanat', 700000 + 450000 * k], ['gaster', 2000 + 900 * k], ['dagenskanor', k]); })();

// Badankorna: [nyckel, kropp, hatt, sällsynthet 1–3]
export const ANKOR = [
  ['klassisk', 0xffd23f, 'ingen', 1], ['kapten', 0xffd23f, 'kapten', 1], ['snorkel', 0xffd23f, 'snorkel', 1], ['blomma', 0xffb3c8, 'blomma', 1],
  ['solis', 0xffa94d, 'glasogon', 1], ['mint', 0x8ce8c0, 'mossa', 1], ['kock', 0xfff4dc, 'kock', 1], ['randig', 0x6cc4f0, 'ingen', 1],
  ['pirat', 0xffd23f, 'pirat', 1], ['cowboy', 0xd99a5b, 'cowboy', 1], ['party', 0xc79bff, 'party', 1], ['groda', 0x7ed957, 'ogon', 1],
  ['viking', 0xffd23f, 'viking', 2], ['trollkarl', 0x7a6bff, 'trollkarl', 2], ['bi', 0xffc400, 'antenner', 2], ['drottning', 0xffc8e6, 'krona', 2],
  ['haj', 0x8aa4b8, 'fena', 2], ['astronaut', 0xf4f4f8, 'hjalm', 2], ['ninja', 0x3a3f55, 'band', 2], ['enhorning', 0xffffff, 'horn', 2],
  ['robot', 0xaeb8c6, 'antenn', 3], ['guld', 0xffb700, 'krona', 3], ['spoke', 0xe8f4ff, 'spoke', 3], ['regnbage', 0xff6fae, 'party', 3],
];
// Var ankan trivs: dyker upp fem gånger oftare där. Ledtråden i albumet.
export const TRIVS = { klassisk: 'oppen', kapten: 'barnpool', snorkel: 'vagpool', blomma: 'flod', solis: 'bubbel', mint: 'barnpool', kock: 'oppen', randig: 'ror', pirat: 'vagpool', cowboy: 'flotte', party: 'bubbel', groda: 'flod', viking: 'flotte', trollkarl: 'ror', bi: 'flod', drottning: 'bubbel', haj: 'vagpool', astronaut: 'stup', ninja: 'stup', enhorning: 'ragnbage', robot: 'ror', guld: 'puckel', spoke: 'ror', regnbage: 'ragnbage' };
const fro = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; return (h ^ (h >>> 15)) >>> 0; };
export { fro };
// Veckans kana: samma torn, höjd och kantyp för alla. Veckan är ISO-veckan i UTC. Används även av servern.
export const VECKMARK = 2;
export function veckaNu(t = Date.now()) { const d = new Date(t); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); const j = Date.UTC(d.getUTCFullYear(), 0, 1); return `${d.getUTCFullYear()}-W${String(Math.ceil(((d - j) / 864e5 + 1) / 7)).padStart(2, '0')}`; }
export const veckaKvar = (t = Date.now()) => 8 - (new Date(t).getUTCDay() || 7);
export function veckansKana(v) { const h = fro('vecka' + v), typ = ['oppen', 'ror', 'flotte', 'stup', 'puckel'][h % 5]; return { typ, h: 8 + (h >>> 5) % 6, x: 7 + (h >>> 9) % 20, z: 18 + (h >>> 14) % 6, farg: (h >>> 18) % 6 }; }
// Dagens fynd i butiken: en färg, en badring eller en anka man saknar → { k, parlor } eller null
export function dagensFynd(dag, S) {
  const l = [8, 9, 10, 11].map((i) => ['farg' + i, 45]).concat([1, 2, 3, 4].map((i) => ['ring' + i, 30]), ANKOR.map((a) => ['anka-' + a[0], [0, 30, 45, 60][a[3]]])).filter(([k]) => !(k.startsWith('anka-') ? S.ankor[k.slice(5)] : S.agda?.[k]));
  const rena = l.filter(([k]) => !k.startsWith('anka-')), v = fro('fynd' + dag), q = rena.length && v % 3 ? rena : l; if (!q.length) return null; const [k, parlor] = q[(v >>> 4) % q.length]; return { k, parlor };
}
export const DAGLIGA = [['mynt', 200], ['mynt', 400], ['parlor', 8], ['mynt', 900], ['anka', 1], ['mynt', 2000], ['parlor', 30]];
// Märkena: tre steg var, pärlor per steg. Räknas med samma värden som uppdragen.
export const MARKEN = [['gaster', 200, 2000, 10000], ['egnaturer', 5, 25, 100], ['tjanat', 10000, 250000, 2000000], ['kanor', 3, 6, 10], ['fart', 30, 40, 50], ['langd', 40, 80, 120], ['ankor', 6, 12, 24], ['uppgraderat', 5, 20, 50], ['dagenskanor', 1, 7, 30], ['fint', 40, 120, 300]];
export const MARKPARLOR = [5, 10, 20];
// Så många gäster delar på en plats innan det blir trångt
export const BEHOV = { wc: 14, mat: 11, vila: 15 };
export const PROVTID = 6e5;
export const BORTA = { andel: 0.3, timmar: 2 };

// Dagens kana: samma mål för alla samma dag
export function dagensKana(dag) {
  let h = 2166136261; for (const c of 'kana' + dag) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const r = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296);
  const typ = Math.floor(r() * 4), s = Math.floor(r() * 4);
  return [
    { id: 'fartkort', fart: 30 + 2 * s, maxlangd: 30 },
    { id: 'lugnlang', minlangd: 30 + 4 * s, maxfart: 27 },
    { id: 'svangar', svangar: 4 + s % 3, maxlangd: 46 },
    { id: 'lag', maxhojd: 5, kittel: 2.5 + s * 0.3 },
  ][typ];
}
export function dagensOk(m, s) {
  return (!m.fart || s.fart >= m.fart) && (!m.maxfart || s.fart <= m.maxfart) && (!m.maxlangd || s.langd <= m.maxlangd) && (!m.minlangd || s.langd >= m.minlangd)
    && (!m.svangar || s.svangar >= m.svangar) && (!m.maxhojd || s.h <= m.maxhojd) && (!m.kittel || s.kittel >= m.kittel);
}
