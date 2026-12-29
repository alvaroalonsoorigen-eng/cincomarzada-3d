import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
// Chopo o álamo de paseo a primeros de marzo: tronco, ramas y ramillas, sin hoja
export function desnudo () {
  let s = 7; const az = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }; const g = []; const up = new T.Vector3(0, 1, 0)
  const rama = (p, d, l, r, n) => { const lados = n > 2 ? 6 : n > 1 ? 4 : 3; const c = new T.CylinderGeometry(r * 0.62, r, l, lados, 1, true); c.deleteAttribute('uv'); c.translate(0, l / 2, 0); c.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, d)); c.translate(p.x, p.y, p.z); g.push(c); if (!n) return
    const k = n === 3 ? 6 : n === 2 ? 4 : 3; for (let i = 0; i < k; i++) { const t = n === 3 ? 0.42 + 0.58 * i / (k - 1) : 0.45 + 0.55 * i / (k - 1); const a = i * 2.4 + az(); const e = new T.Vector3(Math.cos(a), 0, Math.sin(a)).multiplyScalar(0.62 + az() * 0.3).add(d).add(new T.Vector3(0, 0.28, 0)).normalize(); rama(p.clone().addScaledVector(d, l * t), e, l * (0.46 + az() * 0.14), r * 0.5 * (1.15 - t * 0.4), n - 1) } }
  rama(new T.Vector3(), new T.Vector3(0.03, 1, 0.02).normalize(), 6.2, 0.2, 3); return mergeGeometries(g)
}
