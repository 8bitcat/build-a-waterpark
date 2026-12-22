// Kopia av regnbågskanan i arena.js, till testet
export const PROV = { typ: 'ragnbage', x: 16, z: 17, h: 13, farg: 7, n: 4, bitar: [{ t: 'hopp', f: .45 }, { t: 'virvel', f: .75 }], streck: Array.from({ length: 58 }, (_, i) => { const u = i / 57; return [+(17 + Math.sin(u * 8.6) * 13 * Math.min(1, u * 3)).toFixed(2), +(18 + u * 18.5).toFixed(2)]; }) };
