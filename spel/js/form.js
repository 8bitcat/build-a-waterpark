// Ritverktyget: enkla former samlas till ETT nät med färg per hörn och platta ytor. Low poly, inga bildfiler.
import * as T from '../vendor/three.module.js';
export { T };
// ---------- STILEN: low (appens), mid eller high ----------
export const STIL = (() => { try { return new URLSearchParams(location.search).get('stil') || localStorage.getItem('waterpark.stil') || 'mid'; } catch { return 'mid'; } })();
// val = spelaren valde själv, annars orkade telefonen inte. Ett eget val ändras aldrig av spelet. Gäller från nästa start.
export function bytStil(s, val) { try { if (!val && localStorage.getItem('waterpark.stilval')) return false; localStorage.setItem('waterpark.stil', s); if (val) localStorage.setItem('waterpark.stilval', '1'); return true; } catch { return false; } }
export const LOW = STIL === 'low', HIGH = STIL === 'high'; const K = HIGH ? 3 : 2, VECK = Math.cos((HIGH ? 52 : 46) * Math.PI / 180);
const cache = new Map();
function finare(g) {
  if (LOW) return g; const p = g.parameters; if (!p) return g; const k = g.type + JSON.stringify(p, (a, b) => (a === 'shapes' ? undefined : b)); if (g.type === 'ExtrudeGeometry') return g; if (cache.has(k)) return cache.get(k); let n = g; const kap = (x) => Math.min(HIGH ? 40 : 24, Math.round(x * K));
  if (g.type === 'CylinderGeometry' && p.radialSegments > 4) n = new T.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, Math.max(HIGH ? 12 : 8, kap(p.radialSegments)), 1, p.openEnded);
  else if (g.type === 'ConeGeometry' && p.radialSegments > 4) n = new T.ConeGeometry(p.radius, p.height, kap(p.radialSegments), 1, p.openEnded);
  else if (g.type === 'SphereGeometry') n = new T.SphereGeometry(p.radius, kap(p.widthSegments), kap(p.heightSegments), p.phiStart, p.phiLength, p.thetaStart, p.thetaLength);
  else if (g.type === 'TorusGeometry') n = new T.TorusGeometry(p.radius, p.tube, kap(p.radialSegments), Math.min(48, p.tubularSegments * K), p.arc);
  else if (g.type === 'IcosahedronGeometry') n = new T.IcosahedronGeometry(p.radius, p.radius < .07 ? 1 : p.radius > 3 ? 5 : HIGH ? 4 : 2);
  n = n.index ? n.toNonIndexed() : n; cache.set(k, n); return n;
}
// låda med rundade kanter i verkliga mått
function mjuklada(w, h, d) {
  const m = Math.min(w, h, d); if (LOW || m < .045) return null; const k = `L${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}`; if (cache.has(k)) return cache.get(k);
  const n = HIGH ? 5 : 3, r = Math.min(HIGH ? .055 : .07, m * .3), g = new T.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed(), a = g.attributes.position.array, H = [w / 2, h / 2, d / 2], b = (n - 1) / 2;
  for (let i = 0; i < a.length; i += 3) { const u = [0, 1, 2].map((j) => { const q = Math.round((a[i + j] + .5) * n), t = q <= b ? -1 : 1, f = q <= b ? 1 - q / b : (q - b - 1) / b; return [t * (H[j] - r), t * f]; }); const o = u.map((x) => x[1]), l = Math.hypot(...o) || 1, mx = Math.max(...o.map(Math.abs)); for (let j = 0; j < 3; j++) a[i + j] = u[j][0] + o[j] / l * r * (mx > 0 ? 1 : 0); }
  cache.set(k, g); return g;
}
// mjuka normaler med veck: ytor som möts i flack vinkel blir runda, skarpa hörn stannar skarpa
function mjuka(g) {
  const p = g.attributes.position.array, n = p.length / 3, N = new Float32Array(p.length), F = new Float32Array(p.length / 3), map = new Map(); const a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3();
  for (let i = 0; i < n; i += 3) { const j = i * 3; a.set(p[j + 3] - p[j], p[j + 4] - p[j + 1], p[j + 5] - p[j + 2]); b.set(p[j + 6] - p[j], p[j + 7] - p[j + 1], p[j + 8] - p[j + 2]); d.crossVectors(a, b); const l = d.length(); if (l > 0) d.divideScalar(l); F[i] = d.x; F[i + 1] = d.y; F[i + 2] = d.z;
    for (let q = 0; q < 3; q++) { const v = i + q, key = (Math.round(p[v * 3] * 500) * 73856093) ^ (Math.round(p[v * 3 + 1] * 500) * 19349663) ^ (Math.round(p[v * 3 + 2] * 500) * 83492791); let L = map.get(key); if (!L) map.set(key, L = []); L.push(i, l); } }
  for (let v = 0; v < n; v++) { const i = v - v % 3, fx = F[i], fy = F[i + 1], fz = F[i + 2], key = (Math.round(p[v * 3] * 500) * 73856093) ^ (Math.round(p[v * 3 + 1] * 500) * 19349663) ^ (Math.round(p[v * 3 + 2] * 500) * 83492791), L = map.get(key); let x = 0, y = 0, z = 0; for (let q = 0; q < L.length; q += 2) { const j = L[q]; if (F[j] * fx + F[j + 1] * fy + F[j + 2] * fz >= VECK) { const w = L[q + 1] + 1e-6; x += F[j] * w; y += F[j + 1] * w; z += F[j + 2] * w; } } const l = Math.hypot(x, y, z) || 1; N[v * 3] = x / l; N[v * 3 + 1] = y / l; N[v * 3 + 2] = z / l; }
  g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g;
}
const KURVA = LOW ? 4 : HIGH ? 12 : 7, skiva = (s, h) => { if (LOW || h < .05) return new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: KURVA }); const b = Math.min(.05, h * .35); const g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: HIGH ? 3 : 2, curveSegments: KURVA }); g.translate(0, 0, b); return g; };
const c = new T.Color(), m4 = new T.Matrix4(), nm = new T.Matrix3(), e = new T.Euler(), q = new T.Quaternion(), v = new T.Vector3(), s1 = new T.Vector3();
export class Form {
  constructor() { this.p = []; this.f = []; this.nn = []; this.tr = []; this.bas = new T.Matrix4(); }
  lagg(g, farg, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    g = finare(g); const i = g.index ? g.toNonIndexed() : g, a = i.attributes.position.array; if (!LOW && !i._m) { mjuka(i); i._m = 1; } const no = LOW ? null : i.attributes.normal.array;
    m4.compose(s1.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new T.Vector3(sx, sy, sz)).premultiply(this.bas); if (no) { nm.getNormalMatrix(m4); for (let k = 0; k < no.length; k += 3) { v.set(no[k], no[k + 1], no[k + 2]).applyMatrix3(nm).normalize(); this.nn.push(v.x, v.y, v.z); } }
    const F = typeof farg === 'function' ? farg : null; if (!F) c.set(farg);
    for (let k = 0; k < a.length; k += 9) { if (F) { c.set(F((a[k] + a[k + 3] + a[k + 6]) / 3, (a[k + 1] + a[k + 4] + a[k + 7]) / 3, (a[k + 2] + a[k + 5] + a[k + 8]) / 3)); } for (let j = 0; j < 9; j += 3) { v.set(a[k + j], a[k + j + 1], a[k + j + 2]).applyMatrix4(m4); this.p.push(v.x, v.y, v.z); this.f.push(c.r, c.g, c.b); } }
    return this;
  }
  // y = undersidan för lådor och cylindrar
  lada(f, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) { const m = mjuklada(w, h, d); return m ? this.lagg(m, f, x, y + h / 2, z, rx, ry, rz) : this.lagg(LADA, f, x, y + h / 2, z, rx, ry, rz, w, h, d); }
  rundlada(f, x, y, z, w, h, d, r = 0.2, ry = 0) { const s = new T.Shape(), a = w / 2 - r, b = d / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2); const kk = `S${w},${h},${d},${r}`, g = LOW ? skiva(s, h) : cache.get(kk) || skiva(s, h); if (!LOW) cache.set(kk, g); return this.lagg(g, f, x, y + h, z, Math.PI / 2, 0, ry); }
  // rund kant runt en rektangel (bassängkant)
  kant(f, x, y, z, w, h, d, t = 0.4, r = 0.6) {
    const form = (s, W, D, R) => { const a = W / 2 - R, b = D / 2 - R; s.absarc(a, b, R, 0, Math.PI / 2); s.absarc(-a, b, R, Math.PI / 2, Math.PI); s.absarc(-a, -b, R, Math.PI, Math.PI * 1.5); s.absarc(a, -b, R, Math.PI * 1.5, Math.PI * 2); return s; };
    const s = form(new T.Shape(), w, d, r); s.holes.push(form(new T.Path(), w - 2 * t, d - 2 * t, Math.max(.05, r - t)));
    return this.lagg(LOW ? skiva(s, h) : (cache.get(`K${w},${h},${d},${t},${r}`) || cache.set(`K${w},${h},${d},${t},${r}`, skiva(s, h)).get(`K${w},${h},${d},${t},${r}`)), f, x, y + h, z, Math.PI / 2);
  }
  cyl(f, x, y, z, r1, h, r2 = r1, n = 8, rx = 0, rz = 0, ry = 0) { return this.lagg(new T.CylinderGeometry(r2, r1, h, n), f, x, y + h / 2, z, rx, ry, rz); }
  klot(f, x, y, z, r, d = 1, sx = 1, sy = 1, sz = 1) { return this.lagg(new T.IcosahedronGeometry(r, d), f, x, y, z, 0, 0, 0, sx, sy, sz); }
  ring(f, x, y, z, R, r, rx = Math.PI / 2, n = 12, m = 6, ry = 0) { return this.lagg(new T.TorusGeometry(R, r, m, n), f, x, y, z, rx, ry); }
  strut(f, a, b, r = .05, n = 5) { if (!LOW) n = Math.max(5, n); const d = new T.Vector3().subVectors(b, a), l = d.length(); q.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); const r0 = new T.Euler().setFromQuaternion(q); return this.lagg(new T.CylinderGeometry(r, r, l, n), f, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, r0.x, r0.y, r0.z); }
  tri(f, a, b, d) { c.set(f); if (!LOW) { this.tr.push(this.p.length); this.nn.push(0, 1, 0, 0, 1, 0, 0, 1, 0); } for (const k of [a, b, d]) { v.set(...k).applyMatrix4(this.bas); this.p.push(v.x, v.y, v.z); this.f.push(c.r, c.g, c.b); } return this; }
  yta(f, a, b, d, g) { return this.tri(f, a, b, d).tri(f, a, d, g); }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.f, 3)); if (LOW) g.computeVertexNormals(); else { const N = new Float32Array(this.nn); if (this.tr.length) { const P = new Float32Array(this.tr.length * 9); this.tr.forEach((o, i) => { for (let k = 0; k < 9; k++) P[i * 9 + k] = this.p[o + k]; }); const h = new T.BufferGeometry(); h.setAttribute('position', new T.BufferAttribute(P, 3)); mjuka(h); const M = h.attributes.normal.array; this.tr.forEach((o, i) => { for (let k = 0; k < 9; k++) N[o + k] = M[i * 9 + k]; }); } g.setAttribute('normal', new T.BufferAttribute(N, 3)); } return g; }
  nat(mat = MAT.fast) { const m = new T.Mesh(this.geo(), mat); m.castShadow = mat !== MAT.glas; m.receiveShadow = true; return m; }
}
const LADA = new T.BoxGeometry(1, 1, 1);
// Mid och high: fysiska material. Högsta stilen får ytor ritade i skuggaren: gräs, ådrat trä, sten, blank plast.
const BRUS = `float hs(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float br(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z); }
`;
export function yta(o = {}, hud = 0) {
  if (LOW) return new T.MeshLambertMaterial({ vertexColors: true, ...o }); const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: HIGH ? .5 : .7, metalness: 0, envMapIntensity: HIGH ? .85 : .6, ...o });
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'varying vec3 vW; varying vec3 vNW;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wp = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        wp = instanceMatrix * wp;
      #endif
      vW = (modelMatrix * wp).xyz; vNW = mat3(modelMatrix) * objectNormal;`);
    s.fragmentShader = 'varying vec3 vW; varying vec3 vNW; float gT, gK, gG, gP;\n' + BRUS + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 q = diffuseColor.rgb; float mx = max(q.r,max(q.g,q.b)), mn = min(q.r,min(q.g,q.b)), sa = (mx-mn)/max(mx,.001);
        gG = step(q.r*1.12, q.g) * step(q.b*1.5, q.g) * step(.3, sa); gT = step(q.g*1.18, q.r) * step(q.b*1.7, q.g) * step(q.r, .78) * step(.12, q.r); gK = (1.-gG) * (1.-gT) * step(sa, .42) * smoothstep(.3,.6,mx); ${hud ? 'gG = 0.; gT = 0.; gK = 0.;' : ''} gP = (1.-gG)*(1.-gT)*(1.-gK);
        float stor = br(vW*.55), mellan = br(vW*3.1); q *= .93 + .14*stor;
        ${HIGH ? `if (gG > .5) { float f = br(vec3(vW.x*22., vW.y*9., vW.z*22.)), f2 = br(vec3(vW.x*61.,vW.y*20.,vW.z*61.)); q *= .62 + .42*f + .34*f2; q = mix(q, q*vec3(1.18,1.05,.62), smoothstep(.55,.9,mellan)*.45); }
        if (gT > .5) { vec3 a = abs(vNW); float l = br(vec3(vW.x*2.2+vW.z*26.*step(.5,a.y), vW.y*2.2, vW.z*4.+vW.x*22.*step(.5,a.z))), r = sin((l*7.+br(vW*vec3(3.,1.,14.))*3.)*3.1); q *= .78 + .2*l + .1*r; }
        if (gK > .5) { float k = br(vW*34.), k2 = br(vW*9.); q *= .9 + .1*k + .06*k2; }` : `if (gG > .5) q *= .9 + .2*br(vec3(vW.x*7.,vW.y*4.,vW.z*7.));`}
        float mark = smoothstep(-.05,.55,vW.y); q *= mix(mix(.72,1.,mark), 1., step(.75, abs(vNW.y))); float gra = dot(q, vec3(.3,.59,.11)); diffuseColor.rgb = max(mix(vec3(gra), q, 1.16), 0.); }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = ${HIGH ? 'gG*.92 + gT*.62 + gK*.55 + gP*' + (hud ? '.62' : '.24') : 'gG*.95 + gT*.75 + gK*.7 + gP*' + (hud ? '.8' : '.45')};`)
      .replace('#include <normal_fragment_maps>', !HIGH ? '#include <normal_fragment_maps>' : `#include <normal_fragment_maps>
        { float h = gG*(br(vec3(vW.x*30.,vW.y*12.,vW.z*30.)))*.05 + gK*br(vW*26.)*.0015 + gT*br(vec3(vW.x*4.,vW.y*4.,vW.z*30.))*.012; vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1); vec3 gr = sign(det)*(dFdx(h)*r1 + dFdy(h)*r2); normal = normalize(abs(det)*normal - gr); }`);
  }; m.customProgramCacheKey = () => STIL + hud + (o.side || '') + (o.transparent ? 't' : ''); return m;
}
export const MAT = {
  fast: yta(), hud: LOW ? null : yta({}, 1), tva: yta({ side: T.DoubleSide }),
  glas: LOW ? new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, transparent: true, opacity: 0.42, depthWrite: false }) : new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, transparent: true, opacity: HIGH ? .34 : .4, depthWrite: false, roughness: HIGH ? .06 : .25, envMapIntensity: 1.4 }),
};
// ---------- vattnet: ljusa solstrimmor (celler) som rör sig ----------
export const TID = { value: 0 };
const CELL = `
uniform float uTid; varying vec2 vV; varying float vK;
vec2 slump2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
float cell(vec2 x){ vec2 n=floor(x),f=fract(x); float a=8.,b=8.; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j)),o=slump2(n+g); o=.5+.42*sin(uTid*1.1+6.2831*o); float d=length(g+o-f); if(d<a){b=a;a=d;}else if(d<b)b=d; } return b-a; }`;
export function vattenMat({ djup = 0x18a4d8, ljus = 0x5fdcf0, skala = 1, strom = 0, linje = .85 } = {}) {
  if (!LOW) return finVatten({ djup, ljus, skala, strom, linje }); const m = new T.MeshLambertMaterial({ color: djup });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTid = TID; s.uniforms.uLjus = { value: new T.Color(ljus) };
    s.vertexShader = 'varying vec2 vV; varying float vK;\n' + (strom ? 'attribute vec2 flode;\n' : '') + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${strom ? 'vV = flode; vK = 1.0;' : 'vec4 wq = modelMatrix * vec4(position,1.0); vV = wq.xz; vK = 1.0;'}`);
    s.fragmentShader = CELL + '\nuniform vec3 uLjus;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec2 w = vV * ${skala.toFixed(2)}; ${strom ? `w.y -= uTid * ${strom.toFixed(2)};` : 'w += .12*sin(w.yx*1.7+uTid*.6);'}
      float c0 = cell(w); float l = 1.0 - smoothstep(.03,.13,c0);
      diffuseColor.rgb = mix(diffuseColor.rgb, uLjus, .35*smoothstep(.0,.7,c0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), l*${linje.toFixed(2)}*.55);`);
  };
  m.customProgramCacheKey = () => `v${skala}_${strom}_${linje}`;
  return m;
}
// Mid och high: vatten med riktig spegling av himlen, krusningar som vrider ljuset och solnät på botten.
function finVatten({ djup, ljus, skala, strom, linje }) {
  const m = new T.MeshStandardMaterial({ color: djup, roughness: HIGH ? .05 : .16, metalness: 0, envMapIntensity: HIGH ? 1.5 : 1 });
  m.onBeforeCompile = (s) => { s.uniforms.uTid = TID; s.uniforms.uLjus = { value: new T.Color(ljus) };
    s.vertexShader = 'varying vec2 vV; varying float vK;\n' + (strom ? 'attribute vec2 flode;\n' : '') + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${strom ? 'vV = flode; vK = 1.0;' : 'vec4 wq = modelMatrix * vec4(position,1.0); vV = wq.xz; vK = 1.0;'}`);
    s.fragmentShader = CELL + BRUS + `\nuniform vec3 uLjus; float vag(vec2 p){ return br(vec3(p*2.3, uTid*.9))*.6 + br(vec3(p*5.7+3., uTid*1.5))*.28${HIGH ? ' + br(vec3(p*13., uTid*2.2))*.12' : ''}; }\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec2 w = vV * ${skala.toFixed(2)}; ${strom ? `w.y -= uTid * ${strom.toFixed(2)};` : ''} vec2 wv = w + .22*vec2(vag(w*.8), vag(w.yx*.8+7.)); float c0 = cell(wv*${HIGH ? '1.25' : '1.'}); float nat = pow(1.-smoothstep(.0,.${HIGH ? '34' : '26'},c0), ${HIGH ? '2.6' : '1.8'});
      float vh = vag(w); diffuseColor.rgb = mix(diffuseColor.rgb*${HIGH ? '.82' : '.95'}, uLjus, .3*vh + .2); diffuseColor.rgb += nat*${(linje * (HIGH ? .34 : .3)).toFixed(3)}; ${strom ? 'float sk = smoothstep(.62,.9,br(vec3(w.x*3.,w.y*1.1,uTid*.4))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), sk*.55);' : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float e = .04; float a = vag(w), bx = vag(w+vec2(e,0.)), by = vag(w+vec2(0.,e)); vec3 u = normalize(dFdx(-vViewPosition)), v = normalize(cross(normal,u)); normal = normalize(normal - (u*(bx-a) + v*(by-a))/e*${HIGH ? '.16' : '.09'}); }`); };
  m.customProgramCacheKey = () => `f${STIL}${skala}_${strom}_${linje}`; return m;
}
export const VATTEN = { pool: vattenMat({}), kana: vattenMat({ djup: 0x3cc0ea, ljus: 0xa9f0ff, skala: 1.5, strom: 5 }), flod: vattenMat({ djup: 0x18a4d8, skala: 1.0 }), hav: vattenMat({ djup: 0x1b9fd0, ljus: 0x3cc9e0, skala: .33, linje: .5 }), varm: vattenMat({ djup: 0x2bc2c9, ljus: 0x9ff5e6, skala: 1.8 }) };
