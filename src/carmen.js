import * as T from 'three'
import { mat, SILLAR, MADERA, LADRILLO } from './materiales.js'
// Puerta del Carmen (1792 a 1795). Medidas: alzado de R. Magdalena (1897), foto de frente y foto aérea. Tres huecos rectos, sin arcos.
// u: metros a lo largo, visto desde el campo; v: altura; d: hacia el campo
const C = [903, 1443]; const U = [0.774, 0.633]; const N = [-0.633, 0.774]
export function carmen ({ escena, apunta, Malla }) {
  let s = 1808; const az = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
  const w = (u, v, d) => [C[0] + U[0] * u + N[0] * d, v, C[1] + U[1] * u + N[1] * d]
  const P = new Malla(); const M = new Malla(); const L = new Malla()
  // dónde está comida la piedra: jamba derecha, dintel y ala derecha
  const dano = (u, v) => Math.min(1, [[2.6, 3.7, 0.75, 1.5], [-1.5, 5.5, 0.6, 0.35], [1.1, 5.5, 0.9, 0.4], [6.7, 3.9, 0.8, 1.3], [-6.6, 0.9, 0.7, 0.7], [-2.7, 3.2, 0.6, 0.5], [0.4, 7.2, 1.6, 0.35], [5.9, 1.6, 0.6, 0.8]].reduce((a, [x, y, a1, b1]) => a + Math.exp(-(((u - x) / a1) ** 2) - ((v - y) / b1) ** 2), 0))
  const quad = (m, a, b, c, e, fa, fb, fc, fe) => { m.tri(a, b, c, fa, fb, fc); m.tri(a, c, e, fa, fc, fe) }
  // pieza con aristas matadas; q: cuatro esquinas (u, v) en sentido antihorario vistas desde el campo
  function pieza (m, q, d0, d1, bis = 0.025, tosca = 0.012, sem = az(), dm) {
    const cu = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4; const cv = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4; const D = dm ?? dano(cu, cv); const j = () => (az() - 0.5) * 2 * (tosca + D * 0.07); const com = D > 0.35 ? D * az() * 0.3 : 0; const b = bis + D * 0.05
    const an = (z, k) => q.map(([u, v]) => { const x = u + Math.sign(cu - u) * k + j(); const y = v + Math.sign(cv - v) * k + j(); return [w(x, Math.max(0, y), z + j()), [x, y, sem, D]] })
    const A = an(d1 - com, b); const B = q.map(([u, v]) => { const x = u + Math.sign(cu - u) * 0.004; const y = v + Math.sign(cv - v) * 0.004; return [w(x, y, d1 - com - b), [x, y, sem, D]] }); const E = q.map(([u, v]) => [w(u, v, d0 + b), [u + d0, v, sem, D]]); const G = an(d0, b)
    const cara = (a, b2, c, e) => quad(m, a[0], b2[0], c[0], e[0], a[1], b2[1], c[1], e[1]); cara(A[0], A[1], A[2], A[3]); cara(G[1], G[0], G[3], G[2])
    for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; cara(B[i], B[k], A[k], A[i]); cara(G[i], G[k], E[k], E[i]); const f = (p, z) => [p[0], [p[1][0] + z, p[1][1], sem, D]]; cara(f(E[i], 0), f(E[k], 0), f(B[k], d1 - d0), f(B[i], d1 - d0)) } }
  const r = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]
  // paño de sillería por hiladas
  function pano (u0, u1, v0, v1, d0, d1, hil = 0.44, lar = 0.8, bis = 0.025, tosca = 0.012) { const n = Math.max(1, Math.round((v1 - v0) / hil)); for (let i = 0; i < n; i++) { const a = v0 + (v1 - v0) * i / n; const b = v0 + (v1 - v0) * (i + 1) / n; const k = Math.max(1, Math.round((u1 - u0) / lar)); const c = [u0]; for (let j = 1; j < k; j++) c.push(u0 + (u1 - u0) * (j + (i % 2 ? 0.25 : -0.15) + (az() - 0.5) * 0.2) / k); c.push(u1); for (let j = 0; j < k; j++) pieza(P, r(c[j], a, c[j + 1], b), d0, d1, bis, tosca) } }
  const F = 0.62; const T0 = -0.66
  for (const e of [-1, 1]) { const p = (a, b, ...x) => e < 0 ? pano(-b, -a, ...x) : pano(a, b, ...x)
    p(6.22, 7.1, 0, 0.75, T0 - 0.12, F + 0.2, 0.75, 0.9, 0.03); p(6.22, 7.1, 0.75, 5.86, T0 - 0.08, F + 0.12, 0.42, 0.9, 0.07, 0.02) // pilastra almohadillada del extremo
    p(5.45, 6.22, 0, 1.91, T0, F, 0.6, 0.8); p(3.3, 4.2, 0, 1.91, T0, F, 0.6, 0.9); p(3.3, 6.22, 1.91, 2.32, T0, F, 0.4, 0.95) // puertecilla y su dintel
    p(3.3, 4.12, 2.32, 4.62, T0, F, 0.44, 0.8); p(5.42, 6.22, 2.32, 4.62, T0, F, 0.44, 0.8); p(4.12, 5.42, 2.32, 4.35, T0, F - 0.16, 1.02, 1.3) // recuadro rehundido
    p(4.12, 4.28, 2.4, 4.1, F - 0.18, F + 0.06, 1.7, 0.3, 0.02); p(5.26, 5.42, 2.4, 4.1, F - 0.18, F + 0.06, 1.7, 0.3, 0.02); p(4.02, 5.52, 4.14, 4.36, F - 0.2, F + 0.24, 0.3, 1.5, 0.05); p(4.12, 5.42, 4.35, 4.62, T0, F, 0.3, 1.3); p(4.12, 5.42, 2.3, 2.42, F - 0.2, F + 0.12, 0.2, 1.3)
    p(3.3, 6.22, 4.62, 5.44, T0, F, 0.41, 0.9); p(3.3, 6.22, 5.44, 5.86, T0 - 0.06, F + 0.16, 0.42, 0.75, 0.06, 0.02); p(6.12, 7.2, 5.86, 6.12, T0 - 0.16, F + 0.24, 0.3, 1.1, 0.05)
    p(2.62, 3.36, 0, 5.42, T0 - 0.06, F + 0.2, 0.42, 0.8, 0.06, 0.018); p(2.05, 2.62, 0, 5.42, T0 - 0.02, F + 0.1, 0.62, 0.6, 0.02) // machón y jamba
    { const q = [4.42, 5.12]; const a = e < 0 ? [-q[1], -q[0]] : q; pieza(P, r(a[0], 2.55, a[1], 3.92), F - 0.17, F - 0.06, 0.01, 0.002, 0.09, 0) }
    pano(e < 0 ? -3.4 : 2.95, e < 0 ? -2.95 : 3.4, 5.42, 7.56, T0, F, 0.43, 0.6)
    // puertecilla lateral cerrada
    const a = e < 0 ? [-5.45, -4.2] : [4.2, 5.45]; pieza(M, r(a[0], 0, a[1], 1.91), -0.12, -0.03, 0.005, 0, 0.3, 0); for (const y of [0.35, 1.5]) pieza(L, r(a[0] + 0.05, y, a[1] - 0.05, y + 0.07), -0.03, 0.0, 0.004, 0, 0.1, 0)
    const cu = [e * 3.62, e * 5.66]; for (const [x0, x1] of [[2.05, 4.2], [4.2, 5.45], [5.45, 7.1]]) { const q = [w(e * x0, 0, T0), w(e * x1, 0, T0), w(e * x1, 0, F + 0.15), w(e * x0, 0, F + 0.15)]; apunta(q.flatMap(k => [k[0], k[2]])) } }
  // dintel adovelado: nueve dovelas abiertas en abanico, con dos mordidas de cañón
  for (let i = 0; i < 9; i++) { const b0 = -2.05 + 4.1 * i / 9; const b1 = -2.05 + 4.1 * (i + 1) / 9; const t = x => x * 1.44; const q = [[b0, 5.42], [b1, 5.42], [t(b1), 6.76], [t(b0), 6.76]]; const m = [0.26, 0.3, 0.05, 0, 0, 0.12, 0.42, 0.36, 0.24][i]; if (i > 0) q[0][1] += m * (0.7 + az() * 0.5); if (i < 8) q[1][1] += m * (0.7 + az() * 0.5); pieza(P, q, T0, F + 0.12, 0.03, 0.012 + m * 0.05) }
  for (const e of [-1, 1]) pieza(P, e < 0 ? [[-2.95, 5.42], [-2.05, 5.42], [-2.88, 6.76], [-2.95, 6.76]] : [[2.05, 5.42], [2.95, 5.42], [2.95, 6.76], [2.88, 6.76]], T0, F + 0.04)
  pano(-3.0, 3.0, 6.76, 7.0, T0, F + 0.18, 0.3, 0.95, 0.03); pano(-3.05, 3.05, 7.0, 7.18, T0, F + 0.28, 0.3, 1.1, 0.04); pano(-2.95, 2.95, 7.18, 7.56, T0, F + 0.05, 0.4, 0.8)
  for (const [a, b, v] of [[3.55, 0.2, 7.56], [3.75, 0.36, 7.72], [3.98, 0.56, 7.86]]) pano(-a, a, v, v + 0.15, T0 - b * 0.7, F + b, 0.2, 0.95, 0.03, 0.018); pano(-4.15, 4.15, 8.01, 8.22, T0 - 0.42, F + 0.7, 0.3, 0.85, 0.06, 0.03)
  pano(-3.62, 3.55, 8.22, 8.5, T0 + 0.05, F - 0.05, 0.3, 0.75, 0.05, 0.03); pano(-3.3, 3.5, 8.5, 8.78, T0 + 0.1, F - 0.1, 0.3, 0.6, 0.05, 0.035); pieza(P, r(2.55, 8.78, 3.4, 9.1), -0.4, 0.42, 0.05); pieza(P, r(-7.08, 6.12, -6.24, 6.42), -0.42, 0.4, 0.05)
  // bolas de remate que se conservan: sobre el ático y sobre la pilastra izquierda
  const roc = mat(SILLAR); const bola = (u, v, R) => { for (const [g, y] of [[new T.SphereGeometry(R, 20, 14), v + R + 0.16], [new T.CylinderGeometry(R * 0.36, R * 0.6, 0.24, 14), v + 0.1]]) { const p = g.attributes.position; const f = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) { const k = 1 + (az() - 0.5) * 0.012; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); f[i * 4] = Math.atan2(p.getZ(i), p.getX(i)) * R + u; f[i * 4 + 1] = p.getY(i) + y; f[i * 4 + 2] = 0.23; f[i * 4 + 3] = 0.1 } g.setAttribute('aF', new T.BufferAttribute(f, 4)); const o = new T.Mesh(g, roc); const c = w(u, y, 0); o.position.set(...c); o.castShadow = true; escena.add(o) } }; bola(2.97, 9.1, 0.38); bola(-6.66, 6.42, 0.36)
  // hojas de madera del hueco central, abiertas hacia la ciudad como las dejó el asalto
  for (const e of [-1, 1]) { const g = e * 1.96; const l = 1.95; const t = e < 0 ? 1.32 : 1.05; const dir = [-e * Math.cos(t), -Math.sin(t)]; const q = (k, v, d) => { const u = g + dir[0] * k - dir[1] * e * d; const z = T0 + 0.1 + dir[1] * k + dir[0] * e * d; return w(u, v, z) }; const tab = (m, k0, k1, v0, v1, d0, d1) => { const f = (k, v) => [k, v, 0.4, 0]; const c = [[k0, v0], [k1, v0], [k1, v1], [k0, v1]]; const a = c.map(([k, v]) => q(k, v, d1)); const b = c.map(([k, v]) => q(k, v, d0)); const ff = c.map(([k, v]) => f(k, v)); quad(m, a[0], a[1], a[2], a[3], ...ff); quad(m, b[1], b[0], b[3], b[2], ff[1], ff[0], ff[3], ff[2]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(m, b[i], b[j], a[j], a[i], ff[i], ff[j], ff[j], ff[i]) } }
    tab(M, 0, l, 0.06, 5.36, -0.05, 0.05); for (const y of [0.35, 1.9, 3.5, 4.9]) { tab(M, 0.02, l - 0.02, y, y + 0.2, 0.05, 0.1); tab(L, 0, l * 0.8, y + 0.07, y + 0.13, -0.065, -0.05); for (let i = 0; i < 9; i++) { const k = 0.12 + i * 0.21; tab(L, k, k + 0.045, y + 0.08, y + 0.12, -0.085, -0.06) } }
    const A = q(0, 0, 0); const B = q(l, 0, 0); const nx = (B[2] - A[2]) / l * 0.08; const nz = -(B[0] - A[0]) / l * 0.08; apunta([A[0] + nx, A[2] + nz, B[0] + nx, B[2] + nz, B[0] - nx, B[2] - nz, A[0] - nx, A[2] - nz]) }
  // guardacantones y losas del paso
  for (const e of [-1, 1]) for (const d of [F + 0.42, T0 - 0.42]) { const g = new T.CylinderGeometry(0.17, 0.26, 0.85, 10); const p = g.attributes.position; const f = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) { f[i * 4] = p.getX(i) * 2; f[i * 4 + 1] = p.getY(i) + 0.42; f[i * 4 + 2] = 0.6; f[i * 4 + 3] = 0.3 } g.setAttribute('aF', new T.BufferAttribute(f, 4)); const o = new T.Mesh(g, roc); const c = w(e * 2.3, 0.4, d); o.position.set(...c); o.castShadow = true; escena.add(o) }
  for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) { const u = -2.03 + i * 0.68; const d = T0 - 0.3 + k * 0.5; const y = 0.1 + az() * 0.02; const sem = az(); const f = (a, b) => [a, b, sem, 0.2]; quad(P, w(u + 0.02, y, d + 0.48), w(u + 0.66, y, d + 0.48), w(u + 0.66, y, d + 0.02), w(u + 0.02, y, d + 0.02), f(u, d + 0.5), f(u + 0.66, d + 0.5), f(u + 0.66, d), f(u, d)) }
  // la escala del asalto, apoyada por fuera en la tapia, y las herramientas con que abrieron
  { const palo = (a, b, R, m = 0x6d4f33) => { const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const o = new T.Mesh(new T.CylinderGeometry(R, R, v.length(), 6), new T.MeshLambertMaterial({ color: m })); o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); o.castShadow = true; escena.add(o) }
    const e = [-11.2, -10.7]; for (const u of e) palo(w(u, 0, 2.1), w(u, 5.5, 0.35), 0.04); for (let i = 1; i < 14; i++) { const t = i / 14; palo(w(e[0], 5.5 * t, 2.1 - 1.75 * t), w(e[1], 5.5 * t, 2.1 - 1.75 * t), 0.024) }
    palo(w(1.5, 0.12, -2.2), w(2.35, 0.14, -2.0), 0.022); palo(w(2.3, 0.13, -2.1), w(2.42, 0.13, -1.82), 0.05, 0x3a3a3c); palo(w(-0.5, 0.13, -2.6), w(0.5, 0.15, -2.4), 0.05, 0x3a3432); palo(w(0.5, 0.15, -2.4), w(0.75, 0.13, -2.3), 0.03, 0x3a3432) }
  // cuerpo de tapia que ata la puerta con el recinto
  const pone = (m, mt) => { const o = new T.Mesh(m.geo(), mt); o.castShadow = o.receiveShadow = true; escena.add(o) }
  pone(P, roc); pone(M, mat(MADERA, { side: T.DoubleSide })); pone(L, new T.MeshLambertMaterial({ color: 0x4b4c50, side: T.DoubleSide }))
  return [[-7.9, 1.5], [7.9, 1.5], [-3.9, -1.9], [3.9, -1.9]].map(([u, d]) => { const c = w(u, 2.3, d); return c })
}
