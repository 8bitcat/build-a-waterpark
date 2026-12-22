// Ritverktyget: enkla former samlas till ETT nät med färg per hörn och platta ytor. Low poly, inga bildfiler.
import * as T from '../vendor/three.module.js';
export { T };
const c = new T.Color(), m4 = new T.Matrix4(), e = new T.Euler(), q = new T.Quaternion(), v = new T.Vector3(), s1 = new T.Vector3();
export class Form {
  constructor() { this.p = []; this.f = []; this.bas = new T.Matrix4(); }
  lagg(g, farg, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const i = g.index ? g.toNonIndexed() : g, a = i.attributes.position.array;
    m4.compose(s1.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new T.Vector3(sx, sy, sz)).premultiply(this.bas);
    const F = typeof farg === 'function' ? farg : null; if (!F) c.set(farg);
    for (let k = 0; k < a.length; k += 9) { if (F) { c.set(F((a[k] + a[k + 3] + a[k + 6]) / 3, (a[k + 1] + a[k + 4] + a[k + 7]) / 3, (a[k + 2] + a[k + 5] + a[k + 8]) / 3)); } for (let j = 0; j < 9; j += 3) { v.set(a[k + j], a[k + j + 1], a[k + j + 2]).applyMatrix4(m4); this.p.push(v.x, v.y, v.z); this.f.push(c.r, c.g, c.b); } }
    return this;
  }
  // y = undersidan för lådor och cylindrar
  lada(f, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) { return this.lagg(LADA, f, x, y + h / 2, z, rx, ry, rz, w, h, d); }
  rundlada(f, x, y, z, w, h, d, r = 0.2, ry = 0) { const s = new T.Shape(), a = w / 2 - r, b = d / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2); const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 4 }); return this.lagg(g, f, x, y + h, z, Math.PI / 2, 0, ry); }
  // rund kant runt en rektangel (bassängkant)
  kant(f, x, y, z, w, h, d, t = 0.4, r = 0.6) {
    const form = (s, W, D, R) => { const a = W / 2 - R, b = D / 2 - R; s.absarc(a, b, R, 0, Math.PI / 2); s.absarc(-a, b, R, Math.PI / 2, Math.PI); s.absarc(-a, -b, R, Math.PI, Math.PI * 1.5); s.absarc(a, -b, R, Math.PI * 1.5, Math.PI * 2); return s; };
    const s = form(new T.Shape(), w, d, r); s.holes.push(form(new T.Path(), w - 2 * t, d - 2 * t, Math.max(.05, r - t)));
    return this.lagg(new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 4 }), f, x, y + h, z, Math.PI / 2);
  }
  cyl(f, x, y, z, r1, h, r2 = r1, n = 8, rx = 0, rz = 0, ry = 0) { return this.lagg(new T.CylinderGeometry(r2, r1, h, n), f, x, y + h / 2, z, rx, ry, rz); }
  klot(f, x, y, z, r, d = 1, sx = 1, sy = 1, sz = 1) { return this.lagg(new T.IcosahedronGeometry(r, d), f, x, y, z, 0, 0, 0, sx, sy, sz); }
  ring(f, x, y, z, R, r, rx = Math.PI / 2, n = 12, m = 6, ry = 0) { return this.lagg(new T.TorusGeometry(R, r, m, n), f, x, y, z, rx, ry); }
  strut(f, a, b, r = .05, n = 5) { const d = new T.Vector3().subVectors(b, a), l = d.length(); q.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); const r0 = new T.Euler().setFromQuaternion(q); return this.lagg(new T.CylinderGeometry(r, r, l, n), f, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, r0.x, r0.y, r0.z); }
  tri(f, a, b, d) { c.set(f); for (const k of [a, b, d]) { v.set(...k).applyMatrix4(this.bas); this.p.push(v.x, v.y, v.z); this.f.push(c.r, c.g, c.b); } return this; }
  yta(f, a, b, d, g) { return this.tri(f, a, b, d).tri(f, a, d, g); }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.f, 3)); g.computeVertexNormals(); return g; }
  nat(mat = MAT.fast) { const m = new T.Mesh(this.geo(), mat); m.castShadow = mat !== MAT.glas; m.receiveShadow = true; return m; }
}
const LADA = new T.BoxGeometry(1, 1, 1);
export const MAT = {
  fast: new T.MeshLambertMaterial({ vertexColors: true }),
  tva: new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
  glas: new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, transparent: true, opacity: 0.42, depthWrite: false }),
};
// ---------- vattnet: ljusa solstrimmor (celler) som rör sig ----------
export const TID = { value: 0 };
const CELL = `
uniform float uTid; varying vec2 vV; varying float vK;
vec2 slump2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
float cell(vec2 x){ vec2 n=floor(x),f=fract(x); float a=8.,b=8.; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j)),o=slump2(n+g); o=.5+.42*sin(uTid*1.1+6.2831*o); float d=length(g+o-f); if(d<a){b=a;a=d;}else if(d<b)b=d; } return b-a; }`;
export function vattenMat({ djup = 0x18a4d8, ljus = 0x5fdcf0, skala = 1, strom = 0, linje = .85 } = {}) {
  const m = new T.MeshLambertMaterial({ color: djup });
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
export const VATTEN = { pool: vattenMat({}), kana: vattenMat({ djup: 0x3cc0ea, ljus: 0xa9f0ff, skala: 1.5, strom: 5 }), flod: vattenMat({ djup: 0x18a4d8, skala: 1.0 }), hav: vattenMat({ djup: 0x1b9fd0, ljus: 0x3cc9e0, skala: .33, linje: .5 }), varm: vattenMat({ djup: 0x2bc2c9, ljus: 0x9ff5e6, skala: 1.8 }) };
