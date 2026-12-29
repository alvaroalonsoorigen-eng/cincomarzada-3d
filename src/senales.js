import * as T from 'three'
import { U } from './materiales.js'
// Señales semitransparentes en el suelo: marcan por dónde avanzaron los batallones. Trazo abierto: tramo posible. Trazo lleno: tramo que cita el relato
const TONO = { noche: [0xffb347, 0.62, 1], alba: [0xffd9a0, 0.58, 1], dia: [0x9c1526, 0.78, 0] }
export function senales (escena, tramos) {
  const L = []; for (const [seguro, o] of tramos) { let r = 3; for (let i = 0; i < o.length - 2; i += 2) { const [a, b, c, d] = o.slice(i, i + 4); const l = Math.hypot(c - a, d - b); for (; r < l; r += 5) L.push([a + (c - a) * r / l, b + (d - b) * r / l, Math.atan2(-(c - a), -(d - b)), seguro]); r -= l } }
  const g = new T.PlaneGeometry(2.2, 1.7).rotateX(-Math.PI / 2); g.setAttribute('k', new T.InstancedBufferAttribute(new Float32Array(L.flatMap((q, i) => [i, q[3]])), 2))
  const u = { col: { value: new T.Color() }, op: { value: 0.6 }, uT: U.uT }
  const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: 'attribute vec2 k;varying vec2 q;varying vec2 vk;varying float di;void main(){q=(uv-.5)*vec2(2.2,1.7);vk=k;vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);di=length(p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'uniform vec3 col;uniform float op,uT;varying vec2 q;varying vec2 vk;varying float di;void main(){float d=q.y+abs(q.x)*.62-.28,w=fwidth(d)+.012;float ab=smoothstep(1.0+w,1.0-w,abs(q.x));float f=smoothstep(.27+w,.27-w,abs(d))*ab;float hu=smoothstep(.16-w,.16+w,abs(d))+smoothstep(.86-w,.86+w,abs(q.x));f*=mix(.22+.78*min(1.,hu),1.,vk.y);float on=.62+.38*pow(.5+.5*cos(uT*2.6-vk.x*.55),3.);gl_FragColor=vec4(col,f*op*on*smoothstep(1.2,3.5,di)*smoothstep(120.,60.,di));\n#include <colorspace_fragment>\n}' })
  const o = new T.InstancedMesh(g, m, L.length); const O = new T.Object3D(); L.forEach((p, i) => { O.position.set(p[0], 0.13, p[1]); O.rotation.set(0, p[2], 0); O.updateMatrix(); o.setMatrixAt(i, O.matrix) }); o.renderOrder = 2; o.computeBoundingSphere(); escena.add(o)
  return h => { const [c, a, b] = TONO[h]; u.col.value.set(c); u.op.value = a; m.blending = b ? T.AdditiveBlending : T.NormalBlending; m.needsUpdate = true }
}
