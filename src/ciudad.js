import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { mat, MURO, TEJA, SUELO, PIEDRA, LADRILLO, AGUA, CAMINO, HUERTA, TIERRA, CORTEZA } from './materiales.js'
import { LUGARES } from './lugares.js'
import { carmen } from './carmen.js'
import { desnudo } from './arbol.js'
import { engracia } from './engracia.js'
import { entorno } from './entorno.js'
const CEL = 16
class Malla { // acumulador de triángulos
  constructor () { this.p = []; this.n = []; this.f = [] }
  tri (a, b, c, fa, fb, fc) {
    const ux = b[0] - a[0]; const uy = b[1] - a[1]; const uz = b[2] - a[2]; const vx = c[0] - a[0]; const vy = c[1] - a[1]; const vz = c[2] - a[2]
    let x = uy * vz - uz * vy; let y = uz * vx - ux * vz; let z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l
    this.p.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) this.n.push(x, y, z); this.f.push(...fa, ...fb, ...fc)
  }
  geo () { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('aF', new T.Float32BufferAttribute(this.f, 4)); return g }
}
export async function levantar (escena, base) {
  const d = await (await fetch(base + 'data/ciudad.json?v=' + __DATOS__)).json()
  const mMuro = mat(MURO); const mTeja = mat(TEJA, { side: T.DoubleSide }); const mPiedra = mat(PIEDRA, { color: 0xc6b192 }); const mLad = mat(LADRILLO, { color: 0xb07a54 }); const mSuelo = mat(SUELO); const mAgua = mat(AGUA)
  const rej = new Map(); const bloques = []
  const apunta = o => { const xs = o.filter((_, i) => i % 2 === 0); const zs = o.filter((_, i) => i % 2); const i = bloques.push(o) - 1
    for (let a = Math.floor((Math.min(...xs) - 1) / CEL); a <= Math.floor((Math.max(...xs) + 1) / CEL); a++) for (let b = Math.floor((Math.min(...zs) - 1) / CEL); b <= Math.floor((Math.max(...zs) + 1) / CEL); b++) { const k = a * 4096 + b; if (!rej.has(k)) rej.set(k, []); rej.get(k).push(i) } }
  const en = (x, z) => rej.get(Math.floor(x / CEL) * 4096 + Math.floor(z / CEL)) || []
  const enPol = (x, z, o) => seg(x, z, o)[2]
  const tejas = new Map()
  const zona = (x, z) => { const k = Math.floor(x / 220) + '_' + Math.floor(z / 220); if (!tejas.has(k)) tejas.set(k, { m: new Malla(), t: new Malla() }); return tejas.get(k) }
  const pol = o => { const r = []; for (let i = 0; i < o.length; i += 2) r.push([o[i], o[i + 1]]); return r }
  const fachadas = []
  // casa con tejado a dos aguas: la cumbrera corre paralela a la calle
  function casa (P, H, s, pend = 0.36, malla, vuelo = true, largo = !!malla) {
    let L = 0; let dx = 1; let dz = 0; let cx = 0; let cz = 0
    P.forEach((a, i) => { const b = P[(i + 1) % P.length]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > L) { L = l; dx = (b[0] - a[0]) / l; dz = (b[1] - a[1]) / l } cx += a[0] / P.length; cz += a[1] / P.length })
    if (largo) [dx, dz] = [-dz, dx] // cumbrera a lo largo del edificio
    const dist = p => (p[0] - cx) * dx + (p[1] - cz) * dz; const D = Math.max(...P.map(p => Math.abs(dist(p))))
    const Q = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; Q.push(a); const da = dist(a); const db = dist(b); if (da * db < -0.01) { const t = da / (da - db); Q.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) } })
    const alt = p => H + pend * (D - Math.abs(dist(p))); const m = malla || zona(cx, cz); let u = 0
    Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.05) return; const ha = alt(a); const hb = alt(b)
      const A = [a[0], 0, a[1]]; const B = [b[0], 0, b[1]]; const A1 = [a[0], ha, a[1]]; const B1 = [b[0], hb, b[1]]; const fa = [u, 0, s, H]; const fb = [u + l, 0, s, H]; const fa1 = [u, ha, s, H]; const fb1 = [u + l, hb, s, H]
      m.m.tri(A, B1, B, fa, fb1, fb); m.m.tri(A, A1, B1, fa, fa1, fb1); if (l > 5) fachadas.push([(a[0] + b[0]) / 2, H * 0.62, (a[1] + b[1]) / 2, (b[1] - a[1]) / l, -(b[0] - a[0]) / l]); u += l })
    const k = vuelo ? 0.35 : 0
    for (const lado of [1, -1]) { const R = Q.filter(p => dist(p) * lado > -0.02).map(p => { const v = Math.hypot(p[0] - cx, p[1] - cz) || 1; const e = 1 + k / v; return [cx + (p[0] - cx) * e, alt(p) + 0.03, cz + (p[1] - cz) * e] })
      const f = p => [(p[0] - cx) * -dz + (p[2] - cz) * dx, Math.abs((p[0] - cx) * dx + (p[2] - cz) * dz), s, H]
      for (let i = 1; i < R.length - 1; i++) { const [a, b, c] = [R[0], R[i], R[i + 1]]; const cr = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]); cr < 0 ? m.t.tri(a, b, c, f(a), f(b), f(c)) : m.t.tri(a, c, b, f(a), f(c), f(b)) } }
  }
  const horario = P => { let a = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1] }); return a > 0 ? P : P.slice().reverse() }
  for (const c of d.casas) { const o = c.slice(2).map(v => v / 10); apunta(o); casa(horario(pol(o)), c[0] / 10, (c[1] < 0 ? -c[1] - 1 : c[1]) / 100 + (o[0] % 1) * 0.0099, 0.36, undefined, true, c[1] < 0) }
  // plaza de toros: anillo
  { const [x, z, r] = d.toros; for (let i = 0; i < 28; i++) { if (i === 5) continue; const a = i / 28 * 6.2832; const b = (i + 1) / 28 * 6.2832; const o = [x + r * Math.cos(a), z + r * Math.sin(a), x + r * Math.cos(b), z + r * Math.sin(b), x + (r - 8) * Math.cos(b), z + (r - 8) * Math.sin(b), x + (r - 8) * Math.cos(a), z + (r - 8) * Math.sin(a)]; apunta(o); casa(horario(pol(o)), 8, 0.31, 0.2) } }
  for (const { m, t } of tejas.values()) for (const [g, mt] of [[m, mMuro], [t, mTeja]]) { const o = new T.Mesh(g.geo(), mt); o.castShadow = o.receiveShadow = true; escena.add(o) }
  // piezas de fábrica: monumentos, torres, tapia, puertas, puente
  const lad = []; const pie = []
  const F = (g, x = 0, y = 0, z = 0, ry = 0, rz = 0) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position; const uv = g.attributes.uv; const bb = new T.Box3().setFromBufferAttribute(p); const w = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z); const f = new Float32Array(p.count * 4)
    for (let i = 0; i < p.count; i++) { f[i * 4] = uv.getX(i) * w * 2; f[i * 4 + 1] = p.getY(i) + y; f[i * 4 + 2] = 0.3; f[i * 4 + 3] = 1 } g.deleteAttribute('uv'); g.setAttribute('aF', new T.BufferAttribute(f, 4)); g.rotateZ(rz); g.rotateY(ry); g.translate(x, y, z); g.computeVertexNormals(); return g }
  const caja = (w, h, l) => new T.BoxGeometry(w, h, l)
  const mon = { m: new Malla(), t: new Malla() }
  for (const [n, h, tipo, o] of d.mon) { apunta(o); const P = horario(pol(o)); casa(P, h, 0.6, tipo === 'pilar' ? 0.12 : 0.3, mon); const cx = P.reduce((s, p) => s + p[0], 0) / P.length; const cz = P.reduce((s, p) => s + p[1], 0) / P.length
    if (tipo === 'pilar') { const g = new T.SphereGeometry(10, 24, 10, 0, 6.2832, 0, 1.57); g.scale(1.25, 1, 1); lad.push(F(new T.CylinderGeometry(10.5, 11, 9, 24), cx + 24, h + 4, cz + 12), F(g, cx + 24, h + 8.5, cz + 12), F(new T.CylinderGeometry(1.6, 1.8, 5, 8), cx + 24, h + 20, cz + 12)) } }
  { const a = new T.Mesh(mon.m.geo(), mLad); const b = new T.Mesh(mon.t.geo(), mTeja); a.castShadow = b.castShadow = a.receiveShadow = true; escena.add(a, b) }
  for (const [n, x, z, r, h, l, inc] of d.torres) { const ry = l === 8 ? 0.39 : 0.6; const rz = -Math.atan2(inc, h); const g = []
    const pon = (geo, y) => { const q = F(geo, 0, 0, 0, ry); q.translate(0, y, 0); g.push(q) }
    pon(new T.CylinderGeometry(r, r * 1.05, h * 0.5, l), h * 0.25); pon(new T.CylinderGeometry(r * 1.1, r * 1.1, 0.8, l), h * 0.5); pon(new T.CylinderGeometry(r * 0.88, r * 0.92, h * 0.24, l), h * 0.62); pon(new T.CylinderGeometry(r, r, 0.7, l), h * 0.745); pon(new T.CylinderGeometry(r * 0.62, r * 0.7, h * 0.1, l), h * 0.795); pon(new T.ConeGeometry(r * 0.72, h * 0.16, l), h * 0.92)
    for (let i = 0; i < l; i++) { const a = (i + 0.5) / l * 6.2832 + ry; const q = F(caja(r * 0.3, h * 0.13, 0.5), 0, 0, 0, a); const e = l === 4 ? 0.63 : 0.84; q.translate(Math.sin(a) * r * e, h * 0.63, Math.cos(a) * r * e); q.userData.hueco = true; g.push(q) }
    for (const q of g) { q.rotateZ(rz); q.translate(x, 0, z); (q.userData.hueco ? (lad.hueco ||= []) : lad).push(q) }
    const o = []; for (let i = 0; i < 8; i++) o.push(x + Math.cos(i * 0.785) * r, z + Math.sin(i * 0.785) * r); apunta(o) }
  const muro = (a, b, h, e, dest = lad, choca = true) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.2) return; const ang = Math.atan2(b[1] - a[1], b[0] - a[0]); dest.push(F(caja(l + e * 0.6, h, e), (a[0] + b[0]) / 2, h / 2, (a[1] + b[1]) / 2, -ang)); if (choca) { const nx = -Math.sin(ang) * e / 2; const nz = Math.cos(ang) * e / 2; apunta([a[0] + nx, a[1] + nz, b[0] + nx, b[1] + nz, b[0] - nx, b[1] - nz, a[0] - nx, a[1] - nz]) } }
  const cabos = []
  for (const t of d.tapia) { const P = pol(t); cabos.push(P[0], P[P.length - 1]); for (let i = 0; i < P.length - 1; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); const n = Math.ceil(l / 24); for (let k = 0; k < n; k++) { const q = j => [P[i][0] + (P[i + 1][0] - P[i][0]) * j / n, P[i][1] + (P[i + 1][1] - P[i][1]) * j / n]; muro(q(k), q(k + 1), 4.6, 0.8); const A = q(k); const B = q(k + 1); const lb = Math.hypot(B[0] - A[0], B[1] - A[1]); lad.push(F(caja(lb + 0.5, 0.16, 1.02), (A[0] + B[0]) / 2, 4.66, (A[1] + B[1]) / 2, -Math.atan2(B[1] - A[1], B[0] - A[0]))) } } }
  const antorchas = []; const puertas = []
  for (const [n, x, z, , v, h] of d.puertas) { if (/Carmen|Engracia/.test(n)) { puertas.push([n, x, z]); continue } const [a, b] = cabos.slice().sort((p, q) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z)); const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const ux = (b[0] - a[0]) / L; const uz = (b[1] - a[1]) / L; const cx = (a[0] + b[0]) / 2; const cz = (a[1] + b[1]) / 2; const pt = t => [cx + ux * t, cz + uz * t]
    const an = v === 3 ? 3.6 : Math.min(4, L - 3); const pil = 1.5; const tot = v * an + (v + 1) * pil; const dest = v === 3 ? pie : lad
    if (L > tot) { muro(a, pt(-tot / 2), 4.6, 0.8); muro(pt(tot / 2), b, 4.6, 0.8) }
    for (let i = 0; i <= v; i++) { const t = -tot / 2 + pil / 2 + i * (an + pil); const c = pt(t); dest.push(F(caja(pil, h * 0.96, 2.2), c[0], h * 0.48, c[1], -Math.atan2(uz, ux))); const nx = -uz * 1.1; const nz = ux * 1.1; const e = pil / 2; apunta([c[0] - ux * e + nx, c[1] - uz * e + nz, c[0] + ux * e + nx, c[1] + uz * e + nz, c[0] + ux * e - nx, c[1] + uz * e - nz, c[0] - ux * e - nx, c[1] - uz * e - nz])
      if (i < v) { const m = pt(t + (an + pil) / 2); const s = new T.Shape(); const r = an / 2; const y1 = h * 0.96 - (h * 0.62 - r * 0.55); s.moveTo(-r, y1); s.lineTo(-r, 0); s.absarc(0, 0, r, Math.PI, 0, true); s.lineTo(r, y1); s.lineTo(-r, y1); const g = new T.ExtrudeGeometry(s, { depth: 2.2, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -1.1); const y = h * 0.62 - r * 0.55; const q = F(g, m[0], y, m[1], -Math.atan2(uz, ux)); dest.push(q) } }
    const alto = v === 3 ? an + pil * 2 : tot; dest.push(F(caja(tot + 0.6, 0.6, 2.8), cx, h * 0.98, cz, -Math.atan2(uz, ux)), F(caja(alto, h * 0.18, 2), cx, h * 1.1, cz, -Math.atan2(uz, ux))); if (v === 3) dest.push(F(caja(alto + 0.5, 0.45, 2.6), cx, h * 1.2, cz, -Math.atan2(uz, ux)))
    for (const l of [-1, 1]) for (const f of [-1, 1]) { const t = pt(l * (tot / 2 - 0.7)); antorchas.push([t[0] - uz * f * 1.5, 2.6, t[1] + ux * f * 1.5]) } puertas.push([n, cx, cz]) }
  antorchas.push(...carmen({ escena, apunta, Malla }), ...engracia({ escena, apunta, Malla }))
  // porches del Mercado, fuente en obras, portada en ruinas de Santa Engracia
  { const [a, b, c, e] = d.soportal; const n = 34; for (let i = 0; i <= n; i++) pie.push(F(caja(0.5, 3.4, 0.5), a + (c - a) * i / n, 1.7, b + (e - b) * i / n)); const L = Math.hypot(c - a, e - b); pie.push(F(caja(L, 0.5, 0.7), (a + c) / 2, 3.6, (b + e) / 2, -Math.atan2(e - b, c - a))) }
  { const [x, z] = d.fuente; pie.push(F(new T.CylinderGeometry(4.2, 4.4, 0.9, 16), x, 0.45, z), F(caja(2.2, 2.6, 2.2), x, 1.6, z)); const o = []; for (let i = 0; i < 8; i++) o.push(x + Math.cos(i * 0.785) * 4.4, z + Math.sin(i * 0.785) * 4.4); apunta(o) }
  // puente de Piedra
  { const [a, b, c, e] = d.puente; const L = Math.hypot(c - a, e - b); const ang = Math.atan2(e - b, c - a); pie.push(F(caja(L, 1.6, 9), (a + c) / 2, -0.78, (b + e) / 2, -ang)); for (const l of [-1, 1]) muro([a - Math.sin(ang) * 4.3 * l, b + Math.cos(ang) * 4.3 * l], [c - Math.sin(ang) * 4.3 * l, e + Math.cos(ang) * 4.3 * l], 1.1, 0.5, pie); for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8; pie.push(F(caja(6, 4, 15), a + (c - a) * t, -2.4, b + (e - b) * t, -ang)) } }
  const junta = (l, m) => { const o = new T.Mesh(mergeGeometries(l.map(g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'aF'].includes(k)) g.deleteAttribute(k); return g })), m); o.castShadow = o.receiveShadow = true; escena.add(o); return o }
  junta(lad.hueco, new T.MeshBasicMaterial({ color: 0x1a120c })).castShadow = false; delete lad.hueco; junta(lad, mLad); junta(pie, mPiedra)
  // suelo, ríos, islas
  const forma = (o, hueco) => { const s = new T.Shape(pol(o).map(p => new T.Vector2(p[0], -p[1]))); if (hueco) s.holes.push(new T.Path(pol(hueco).map(p => new T.Vector2(p[0], -p[1])))); const g = new T.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g }
  const plano = (g, y, m, urb) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const f = new Float32Array(g.attributes.position.count * 4); for (let i = 0; i < f.length; i += 4) f[i] = urb; g.setAttribute('aF', new T.BufferAttribute(f, 4)); const o = new T.Mesh(g, m); o.position.y = y; o.receiveShadow = true; escena.add(o); return o }
  plano(forma([-901, -1200, 3601, -1200, 3601, 3000, -901, 3000], d.ebro), 0, mSuelo, 0); plano(new T.PlaneGeometry(4600, 2600).rotateX(-Math.PI / 2).translate(1350, 0, 700), -2.6, mAgua, 0)
  plano(new T.PlaneGeometry(16000, 16000).rotateX(-Math.PI / 2), -6, mSuelo, 0)
  const recinto = d.tapia.flat(); plano(forma(recinto), 0.04, mSuelo, 1); for (const i of d.islas) plano(forma(i), -1.7, mSuelo, 0)
  for (const z of [d.zona, d.zona2]) plano(forma(z), 0.045, mat(TIERRA), 1)
  for (const h of d.huertas) plano(forma(h), 0.055, mat(HUERTA), 1)
  // acequias: agua, cajeros de tierra y losas de paso donde las cruza el camino
  for (const a of d.acequias) { const P = pol(a); const f = (r0, r1, y0, y1, mt) => { const m = new Malla(); const B = P.map((p, i) => { const s = P[Math.max(0, i - 1)]; const e = P[Math.min(P.length - 1, i + 1)]; const l = Math.hypot(e[0] - s[0], e[1] - s[1]); return [-(e[1] - s[1]) / l, (e[0] - s[0]) / l] }); const o = [0, 0, 0, 0]; const q = (i, r, y) => [P[i][0] + B[i][0] * r, y, P[i][1] + B[i][1] * r]; for (let i = 0; i < P.length - 1; i++) { m.tri(q(i, r0, y0), q(i, r1, y1), q(i + 1, r1, y1), o, o, o); m.tri(q(i, r0, y0), q(i + 1, r1, y1), q(i + 1, r0, y0), o, o, o) } const e = new T.Mesh(m.geo(), mt); e.receiveShadow = true; escena.add(e) }; const ti = mat(TIERRA, { side: T.DoubleSide }); f(-0.62, 0.62, 0.075, 0.075, mat(AGUA, { side: T.DoubleSide })); for (const s of [-1, 1]) { f(s * 0.58, s * 0.8, 0.06, 0.24, ti); f(s * 0.8, s * 1.7, 0.24, 0.03, ti) } for (const i of [0, P.length - 1]) { const c = new T.Mesh(new T.BoxGeometry(2.6, 0.42, 0.7), new T.MeshLambertMaterial({ color: 0x9a8d74 })); const e = P[i ? i - 1 : 1]; c.position.set(P[i][0], 0.16, P[i][1]); c.rotation.y = Math.atan2(e[0] - P[i][0], e[1] - P[i][1]); c.castShadow = c.receiveShadow = true; escena.add(c) } }
  { const m = new Malla(); for (const [w, o] of d.caminos) { const P = pol(o); let s = 0; const L = P.map((p, i) => { const a = P[Math.max(0, i - 1)]; const b = P[Math.min(P.length - 1, i + 1)]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (i) s += Math.hypot(p[0] - a[0], p[1] - a[1]); const e = w / 2; const nx = -(b[1] - a[1]) / l; const nz = (b[0] - a[0]) / l; return [-1, 0, 1].map(k => [[p[0] + nx * e * k, 0, p[1] + nz * e * k], [0, e * k, s, e]]) }); for (let i = 0; i < L.length - 1; i++) for (let k = 0; k < 2; k++) { const [a, b, c, q] = [L[i][k], L[i][k + 1], L[i + 1][k + 1], L[i + 1][k]]; m.tri(a[0], b[0], c[0], a[1], b[1], c[1]); m.tri(a[0], c[0], q[0], a[1], c[1], q[1]) } } const o = new T.Mesh(m.geo(), mat(CAMINO, { side: T.DoubleSide })); o.position.y = 0.075; o.receiveShadow = true; const n = o.geometry.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); escena.add(o) }
  { const m = new Malla(); const E = pol(d.ebro); E.forEach((a, i) => { const b = E[(i + 1) % E.length]; const f = [0, 0, 0, 0]; m.tri([a[0], 0, a[1]], [b[0], -3, b[1]], [b[0], 0, b[1]], f, f, f); m.tri([a[0], 0, a[1]], [a[0], -3, a[1]], [b[0], -3, b[1]], f, f, f) }); const ms = mat(SUELO, { side: T.DoubleSide }); escena.add(new T.Mesh(m.geo(), ms)) }
  { const P = pol(d.huerva).slice(0, -1); P.push([2695, 1112]); const I = []; const D = []; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)]; const b = P[Math.min(P.length - 1, i + 1)]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const nx = -(b[1] - a[1]) / l * 7; const nz = (b[0] - a[0]) / l * 7; I.push([p[0] + nx, p[1] + nz]); D.push([p[0] - nx, p[1] - nz]) }); plano(forma([...I, ...D.reverse()].flat()), 0.07, mAgua, 0) }
  // árboles: chopos y álamos de los paseos (en marzo, sin hoja) y olivos de las huertas
  { const g = mergeGeometries([new T.CylinderGeometry(0.12, 0.22, 2, 5).translate(0, 1, 0), new T.IcosahedronGeometry(1.7, 0).scale(1, 0.85, 1).translate(0, 2.9, 0)].map(q => { q = q.index ? q.toNonIndexed() : q; q.deleteAttribute('uv'); return q })); const h = mergeGeometries([0, 1, 2, 3, 4, 5, 6].map(i => { const q = new T.CylinderGeometry(0.02, i ? 0.07 : 0.16, i ? 4 : 8, 4).translate(0, i ? 2 : 4, 0); if (i) { q.rotateZ(0.42); q.rotateY(i * 1.05); q.translate(0, 2.2 + i * 0.5, 0) } return q }))
    for (const [k, geo, col] of [[1, g, 0x5d6640], [0, h, 0x5a4a3a]]) { const l = d.arboles.filter(a => a[2] === k && !dentro(a[0], a[1], 1) && (k !== 1 || LUGARES.every(l => Math.hypot(a[0] - l.x, a[1] - l.z) > 60))); const m = new T.InstancedMesh(geo, new T.MeshLambertMaterial({ color: col, flatShading: true }), l.length); const o = new T.Object3D(); l.forEach((a, i) => { const s = 0.75 + ((a[0] * 7.3 + a[1] * 3.1) % 1) * 0.6; o.position.set(a[0], 0, a[1]); o.rotation.y = a[0]; o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); m.castShadow = true; escena.add(m) } }
  { const movil = matchMedia('(pointer:coarse)').matches; const l = d.arboles.filter(a => a[2] === 2 && !dentro(a[0], a[1], 1)); const R = movil ? 24 : 42; const cer = a => Math.min(Math.hypot(a[0] - 903, a[1] - 1443), Math.hypot(a[0] - 940, a[1] - 1398), Math.hypot(a[0] - 1216, a[1] - 1500), Math.hypot(a[0] - 1180, a[1] - 1438)) < R; const mc = mat(CORTEZA); const o = new T.Object3D()
    for (const [geo, L] of [[desnudo(true, 7), l.filter((a, i) => cer(a) && i % 2)], [desnudo(true, 91), l.filter((a, i) => cer(a) && !(i % 2))], [desnudo(false, 7), l.filter(a => !cer(a))]]) { const m = new T.InstancedMesh(geo, mc, L.length); L.forEach((a, i) => { const s = 0.75 + ((a[0] * 7.3 + a[1] * 3.1) % 1) * 0.6; o.position.set(a[0], -0.02, a[1]); o.rotation.set(0, a[0] * 3, 0); o.scale.set(s, s * (0.95 + (a[1] % 1) * 0.15), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; escena.add(m) }
    entorno({ escena, apunta, Malla, edif: d.edif, dentro, movil }) }
  for (const l of LUGARES) if (!/carmen|engracia|portillo/.test(l.id)) for (let i = 0; i < 4; i++) { const v = Math.atan2(l.desde[1] - l.z, l.desde[0] - l.x) + 0.785 + i * 1.571; const p = libre(l.x + Math.cos(v) * 12, l.z + Math.sin(v) * 12); antorchas.push([p[0], 1.9, p[1]]) }
  // faroles: brazo de hierro y cristal
  { const g = mergeGeometries([new T.BoxGeometry(0.06, 0.06, 0.8).translate(0, 0.42, -0.2), new T.CylinderGeometry(0.2, 0.13, 0.08, 6).translate(0, 0.38, 0), new T.BoxGeometry(0.26, 0.04, 0.26).translate(0, -0.02, 0)]); const v = new T.CylinderGeometry(0.17, 0.1, 0.36, 6).translate(0, 0.17, 0); const n = d.faroles.length; const a = new T.InstancedMesh(g, new T.MeshLambertMaterial({ color: 0x15130f }), n); const vid = new T.MeshBasicMaterial({ color: 0xffb35a }); const b = new T.InstancedMesh(v, vid, n); const o = new T.Object3D(); d.faroles.forEach((p, i) => { const c = cerca(p[0], p[1]); o.position.set(p[0], 3.3, p[1]); o.rotation.y = Math.atan2(p[0] - c[0], p[1] - c[1]); o.updateMatrix(); a.setMatrixAt(i, o.matrix); b.setMatrixAt(i, o.matrix) }); escena.add(a, b); d.vidrio = vid }
  // mapa de luz visto desde arriba: rojo, faroles; verde, antorchas
  { const c = document.createElement('canvas'); c.width = 2048; c.height = 1463; const x = c.getContext('2d'); const e = 2048 / 2800; x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'lighter'
    const p = (a, b, r, k) => { const g = x.createRadialGradient(a * e, b * e, 0, a * e, b * e, r * e); g.addColorStop(0, `rgba(${k},1)`); g.addColorStop(0.35, `rgba(${k},.42)`); g.addColorStop(1, `rgba(${k},0)`); x.fillStyle = g; x.fillRect((a - r) * e, (b - r) * e, 2 * r * e, 2 * r * e) }
    for (const f of d.faroles) p(f[0], f[1], 12, '205,0,0'); for (const f of antorchas) p(f[0], f[2], 15, '0,150,0'); const t = new T.CanvasTexture(c); t.flipY = false; t.colorSpace = T.NoColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; d.luz = t }
  // choques
  function seg (x, z, o) { let m = 1e9; let q; let din = false; for (let i = 0, j = o.length - 2; i < o.length; j = i, i += 2) { const ax = o[j]; const az = o[j + 1]; const bx = o[i]; const bz = o[i + 1]; if ((bz > z) !== (az > z) && x < (ax - bx) * (z - bz) / (az - bz) + bx) din = !din; const l = (bx - ax) ** 2 + (bz - az) ** 2; const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l)); const px = ax + (bx - ax) * t; const pz = az + (bz - az) * t; const e = Math.hypot(x - px, z - pz); if (e < m) { m = e; q = [px, pz] } } return [m, q, din] }
  for (const a of d.arboles) if (a[2] === 2) apunta([a[0] - 0.2, a[1] - 0.2, a[0] + 0.2, a[1] - 0.2, a[0] + 0.2, a[1] + 0.2, a[0] - 0.2, a[1] + 0.2])
  function dentro (x, z, r = 0) { for (const i of en(x, z)) { const [m, , di] = seg(x, z, bloques[i]); if (di || m < r) return true } return false }
  function cerca (x, z) { let m = 1e9; let q = [x, z - 1]; for (const i of en(x, z)) { const s = seg(x, z, bloques[i]); if (s[0] < m) { m = s[0]; q = s[1] } } return q }
  function empuja (x, z, r) { for (let k = 0; k < 4; k++) { let ok = true; for (const i of en(x, z)) { const [m, q, di] = seg(x, z, bloques[i]); if (di || m < r) { ok = false; const l = m || 1e-4; const s = di ? -(r + m) / l : (r - m) / l; x += (x - q[0]) * s; z += (z - q[1]) * s } } if (ok) return [x, z] } return dentro(x, z, r * 0.6) ? null : [x, z] }
  function pisable (x, z) { if (!enPol(x, z, d.ebro)) return x > -700 && x < 3300 && z > -500 && z < 2500; const [a, b, c, e] = d.puente; const L = Math.hypot(c - a, e - b); const t = ((x - a) * (c - a) + (z - b) * (e - b)) / L; return t > -4 && t < L + 4 && Math.abs((x - a) * (e - b) - (z - b) * (c - a)) / L < 3.8 }
  function libre (x, z) { for (let r = 0; r < 60; r += 1.5) for (let a = 0; a < 12; a++) { const p = [x + Math.cos(a * 0.524) * r, z + Math.sin(a * 0.524) * r]; if (!dentro(...p, 1.1) && pisable(...p)) return p } return [x, z] }
  return { d, antorchas, puertas, fachadas, dentro, empuja, pisable, libre }
}
