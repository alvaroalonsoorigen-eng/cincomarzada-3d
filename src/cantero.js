// Herramientas de cantería: piezas con aristas matadas, paños por hiladas, arcos de dovelas y fustes. u a lo largo, v altura, d hacia el campo
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export function cantero ({ Malla, C, U, N, semilla = 1808, dano = () => 0, limpio = false }) {
  let s = semilla; const az = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
  const w = (u, v, d) => [C[0] + U[0] * u + N[0] * d, v, C[1] + U[1] * u + N[1] * d]; const P = new Malla()
  const quad = (m, a, b, c, e, fa, fb, fc, fe) => { m.tri(a, b, c, fa, fb, fc); m.tri(a, c, e, fa, fc, fe) }
  function pieza (m, q, d0, d1, bis = 0.025, tosca = 0.012, sem = az(), dm) {
    const cu = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4; const cv = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4; const D = dm ?? dano(cu, cv); const V = limpio ? -1 : D; const j = () => (az() - 0.5) * 2 * (tosca + D * 0.07); const com = D > 0.35 ? D * az() * 0.3 : 0; const b = bis + D * 0.05
    const an = (z, k) => q.map(([u, v]) => { const x = u + Math.sign(cu - u) * k + j(); const y = v + Math.sign(cv - v) * k + j(); return [w(x, Math.max(0, y), z + j()), [x, y, sem, V]] }); const an0 = z => q.map(([u, v]) => { const x = u + Math.sign(cu - u) * 0.004; const y = v + Math.sign(cv - v) * 0.004; return [w(x, y, z), [x, y, sem, V]] })
    const A = an(d1 - com, b); const B = an0(d1 - com - b); const E = an0(d0 + b); const G = an(d0, b); const cara = (a, b2, c, e) => quad(m, a[0], b2[0], c[0], e[0], a[1], b2[1], c[1], e[1]); cara(A[0], A[1], A[2], A[3]); cara(G[1], G[0], G[3], G[2])
    for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; cara(B[i], B[k], A[k], A[i]); cara(G[i], G[k], E[k], E[i]); const f = (p, z) => [p[0], [p[1][0] + z, p[1][1], sem, V]]; cara(f(E[i], 0), f(E[k], 0), f(B[k], d1 - d0), f(B[i], d1 - d0)) } }
  const r = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]
  function pano (u0, u1, v0, v1, d0, d1, hil = 0.44, lar = 0.8, bis = 0.025, tosca = 0.012) { if (u1 - u0 < 0.05 || v1 - v0 < 0.03) return; const n = Math.max(1, Math.round((v1 - v0) / hil)); for (let i = 0; i < n; i++) { const a = v0 + (v1 - v0) * i / n; const b = v0 + (v1 - v0) * (i + 1) / n; const k = Math.max(1, Math.round((u1 - u0) / lar)); const c = [u0]; for (let j = 1; j < k; j++) c.push(u0 + (u1 - u0) * (j + (i % 2 ? 0.25 : -0.15) + (az() - 0.5) * 0.2) / k); c.push(u1); for (let j = 0; j < k; j++) pieza(P, r(c[j], a, c[j + 1], b), d0, d1, bis, tosca) } }
  // arco de medio punto con su enjuta: c centro, R radio, va arranque, vt altura donde acaba el paño, e semiancho del paño
  function arco (c, R, va, vt, e, d0, d1, n = 13, bis = 0.03) { const X = R + 0.7
    for (let i = 0; i < n; i++) { const a = Math.PI - Math.PI * i / n; const b = Math.PI - Math.PI * (i + 1) / n; const p = (g, q) => [c + Math.cos(g) * q, va + Math.sin(g) * q]; const cl = i === (n - 1) / 2; pieza(P, [p(a, R), p(b, R), p(b, X + (cl ? 0.18 : 0)), p(a, X + (cl ? 0.18 : 0))], d0 - (cl ? 0.12 : 0.03), d1 + (cl ? 0.12 : 0.03), bis) }
    const m = Math.round((vt - va) / 0.46); for (let i = 0; i < m; i++) { const a = va + (vt - va) * i / m; const b = va + (vt - va) * (i + 1) / m; const y = b - va; const x = y < X ? Math.sqrt(X * X - y * y) - 0.06 : 0; if (x > 0) { pano(c - e, c - x, a, b, d0, d1, 0.5, 0.85, bis); pano(c + x, c + e, a, b, d0, d1, 0.5, 0.85, bis) } else pano(c - e, c + e, a, b, d0, d1, 0.5, 0.95, bis) } }
  const torno = (g, u, v, d, mt, escena, sem = 0.23) => { const p = g.attributes.position; const f = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) { f[i * 4] = Math.atan2(p.getZ(i), p.getX(i)) * 0.45 + u; f[i * 4 + 1] = p.getY(i) + v; f[i * 4 + 2] = sem; f[i * 4 + 3] = limpio ? -1 : 0.05 } g.setAttribute('aF', new T.BufferAttribute(f, 4)); const o = new T.Mesh(g, mt); o.position.set(...w(u, v, d)); o.castShadow = o.receiveShadow = true; escena.add(o); return o }
  return { az, w, P, quad, pieza, r, pano, arco, torno }
}
// junta en una sola malla por material todo lo que cuelga de un grupo
export function funde (g, escena) {
  g.updateMatrixWorld(true); const L = new Map(); g.traverse(o => { if (!o.isMesh) return; let q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); q.applyMatrix4(o.matrixWorld); const con = Object.hasOwn(o.material, 'onBeforeCompile') && q.attributes.aF; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', ...(con ? ['aF'] : [])].includes(k)) q.deleteAttribute(k); const m = o.material; if (!L.has(m)) L.set(m, []); L.get(m).push(q) })
  for (const [m, l] of L) { const o = new T.Mesh(mergeGeometries(l), m); o.castShadow = o.receiveShadow = true; escena.add(o) }
}
