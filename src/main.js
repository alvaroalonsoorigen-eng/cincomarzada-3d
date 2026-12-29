import * as T from 'three'
import '@fontsource/bodoni-moda/latin-600.css'
import '@fontsource/alegreya-sans/latin-400.css'
import '@fontsource/alegreya-sans/latin-700.css'
import './estilo.css'
import { levantar } from './ciudad.js'
import { U } from './materiales.js'
import { LUGARES, FUENTE } from './lugares.js'
import { senales } from './senales.js'
import { sonido, disparo, ambiente } from './sonido.js'
const $ = s => document.querySelector(s); const base = import.meta.env.BASE_URL; const q = new URLSearchParams(location.search)
const tactil = matchMedia('(any-pointer: coarse)').matches || navigator.maxTouchPoints > 0
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches
const err = m => { $('#carga').textContent = m }
let R
try { R = new T.WebGLRenderer({ canvas: $('#lienzo'), antialias: !tactil, powerPreference: 'high-performance' }) } catch { err('Este navegador no puede mostrar gráficos en 3D. Prueba con Chrome o Safari actualizados.'); throw new Error('sin WebGL') }
let dpr = Math.min(devicePixelRatio, tactil ? 1.6 : 2); R.setPixelRatio(dpr); R.toneMapping = T.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.shadowMap.autoUpdate = false
const S = new T.Scene(); const cam = new T.PerspectiveCamera(68, 1, 0.12, 5200); S.fog = new T.Fog(0, 10, 500)
const hemi = new T.HemisphereLight(0xffffff, 0x888888, 1); const sol = new T.DirectionalLight(0xffffff, 1); sol.castShadow = true; sol.shadow.mapSize.set(tactil ? 1024 : 2048, tactil ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -85, right: 85, top: 85, bottom: -85, near: 10, far: 500 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.12; S.add(hemi, sol, sol.target)
// cielo
const cu = { a: { value: new T.Color() }, b: { value: new T.Color() }, h: { value: new T.Color() }, est: { value: 1 }, s: { value: new T.Vector3() }, sk: { value: 0 } }
const cielo = new T.Mesh(new T.SphereGeometry(4000, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: cu, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 a,b,h,s;uniform float est,sk;float r(vec3 p){return fract(sin(dot(p,vec3(12.98,78.2,37.7)))*43758.5);}
void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(b,a,pow(y,.45));float e=max(dot(n,s),0.);c+=h*pow(e,6.)*(1.-y)*.9;c+=h*sk*(pow(e,900.)*6.+pow(e,40.)*.25);
vec3 g=n*140.;vec3 i=floor(g);float k=r(i);if(k>.9965){float l=length(fract(g)-.5);c+=est*vec3(.9,.93,1.)*smoothstep(.32,.0,l)*(k-.9965)*260.*smoothstep(.03,.3,n.y);}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); cielo.renderOrder = -1; S.add(cielo)
const C = h => new T.Color(h)
const HORAS = {
  noche: { rot: '4:00, el asalto', a: C(0x0b1428), b: C(0x1c2740), h: C(0x0a1020), est: 1, sk: 0, dir: [-0.6, 0.7, 0.35], ls: C(0x7f9ad0), li: 0.7, hs: C(0x5a70a6), hg: C(0x3a3430), hi: 1.7, fog: C(0x172138), fn: 14, ff: 520, exp: 1.25, noche: 1, fuego: 1 },
  alba: { rot: '6:20, la huida', a: C(0x3a527e), b: C(0xd79a72), h: C(0xff9a50), est: 0.12, sk: 0.35, dir: [0.96, 0.13, 0.16], ls: C(0xffb27a), li: 1.6, hs: C(0x9fb0d6), hg: C(0x6b5544), hi: 1.7, fog: C(0xb58f7c), fn: 40, ff: 1150, exp: 1.02, noche: 0.55, fuego: 0.6 },
  dia: { rot: 'De día', a: C(0x3f7fc4), b: C(0xbfd6e6), h: C(0xfff0cc), est: 0, sk: 1, dir: [0.42, 0.62, 0.62], ls: C(0xfff0d8), li: 3.3, hs: C(0xbcd4f0), hg: C(0x9a8468), hi: 1.5, fog: C(0xc3d3dc), fn: 220, ff: 3600, exp: 0.84, noche: 0, fuego: 0 } }
let hora = HORAS[q.get('hora')] ? q.get('hora') : 'noche'; let aereo = false; let tercera = false; let W
let tono = null
function ponHora (k) { hora = k; if (tono) tono(k); const h = HORAS[k]; cu.a.value.copy(h.a); cu.b.value.copy(h.b); cu.h.value.copy(h.h); cu.est.value = h.est; cu.sk.value = h.sk; cu.s.value.set(...h.dir).normalize(); hemi.color.copy(h.hs); hemi.groundColor.copy(h.hg); hemi.intensity = h.hi; sol.color.copy(h.ls); sol.intensity = h.li; S.fog.color.copy(h.fog); niebla(); R.toneMappingExposure = h.exp; U.uNoche.value = h.noche; if (W) W.d.vidrio.color.set(h.noche ? 0xffb35a : 0x8a8a80); fuegos.visible = h.noche > 0; sombra = null
  document.documentElement.dataset.hora = k; document.querySelectorAll('[data-h]').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === k)) }
function niebla () { const h = HORAS[hora]; const k = aereo ? 2.6 : 1; S.fog.near = h.fn * k * (aereo ? 6 : 1); S.fog.far = h.ff * k }
// llamas y fogonazos
const punto = (n, tam) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('k', new T.BufferAttribute(new Float32Array(n), 1)); const p = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: U.uT, e: { value: 1 } }, vertexShader: `attribute float k;varying float v;uniform float t,e;void main(){vec4 m=modelViewMatrix*vec4(position,1.);v=k*exp(-length(m.xyz)/420.);gl_PointSize=min(160.,${tam}*e*(.85+.15*sin(t*11.+position.x))/-m.z);gl_Position=projectionMatrix*m;}`, fragmentShader: 'varying float v;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.||v<.01)discard;float a=pow(1.-d,2.2);gl_FragColor=vec4(mix(vec3(1.,.38,.08),vec3(1.,.9,.6),pow(1.-d,6.)),1.)*a*v;}' })); p.frustumCulled = false; return p }
let llamas; let tiros; const fuegos = new T.Group(); S.add(fuegos); const chispa = new T.PointLight(0xffa050, 0, 60, 1.6); S.add(chispa); const NT = 24; let nt = 0; let proxT = 2; let sombra
// vecino en tercera persona: manta, calzón y cachirulo
const yo = new T.Group(); { const m = c => new T.MeshLambertMaterial({ color: c, flatShading: true }); const p = (g, c, x, y, z) => { const o = new T.Mesh(g, m(c)); o.position.set(x, y, z); o.castShadow = true; yo.add(o); return o }; yo.pi = p(new T.BoxGeometry(0.17, 0.8, 0.2).translate(0, -0.4, 0), 0xc9bfa8, -0.11, 0.82, 0); yo.pd = p(new T.BoxGeometry(0.17, 0.8, 0.2).translate(0, -0.4, 0), 0xc9bfa8, 0.11, 0.82, 0); p(new T.CylinderGeometry(0.2, 0.34, 0.8, 8), 0x5b3a2a, 0, 1.12, 0); p(new T.CylinderGeometry(0.215, 0.24, 0.14, 8), 0x7a1f22, 0, 0.92, 0); p(new T.SphereGeometry(0.135, 10, 8), 0xb98a68, 0, 1.64, 0); p(new T.TorusGeometry(0.125, 0.04, 6, 12).rotateX(1.5), 0x8c1c1f, 0, 1.7, 0); yo.visible = false; S.add(yo) }
const J = { x: 0, z: 0, y: 1.65, yaw: 0, pit: 0, vx: 0, vz: 0, paso: 0 }
// ---- mandos
const li = $('#lienzo'); const T_ = {}; const joy = { x: 0, y: 0 }; let vuelo = null; let rapido = false; let inv = false; try { inv = localStorage.getItem('cincomarzada-giro') === '1' } catch {}
const hayPapel = () => !!document.querySelector('.papel:not([hidden])'); let tactilYa = tactil && !matchMedia('(any-pointer: fine)').matches
addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && !tactilYa) { tactilYa = true; document.documentElement.classList.add('tactil') } }, true)
addEventListener('keydown', e => { if (e.target.closest('input,textarea') || e.metaKey || e.ctrlKey || e.altKey) return; if (e.code === 'Escape' && hayPapel()) { cierra(); return } if (!jugando) return; if (e.code === 'Escape') { portada(); return } T_[e.code] = 1; if (!e.repeat) { if (e.code === 'KeyV') alterna(); if (e.code === 'KeyQ') sinPulsar(); if (e.code === 'KeyR') prisa(); if (e.code === 'KeyL') abre('sitios'); if (e.code === 'KeyH') abre('ayuda'); if (e.code === 'KeyM') abre('plano'); if (e.code === 'KeyC') persona(); if (e.code === 'KeyN') suena(); if (e.code === 'KeyE' && cercaDe) ficha(cercaDe) } if (/Arrow/.test(e.code) && !hayPapel()) e.preventDefault() }); addEventListener('keyup', e => { T_[e.code] = 0 }); const sueltaTeclas = () => { for (const k in T_) T_[k] = 0 }; addEventListener('blur', sueltaTeclas)
// el cursor queda siempre libre: se mira arrastrando, y los botones se pueden pulsar en todo momento
let arr = null
const gira = (x, y) => { J.yaw += x; J.pit = Math.max(-1.5, Math.min(1.35, J.pit - y)); if (vuelo) vuelo.pit = J.pit }
// panel táctil o rueda: dos dedos giran la vista
li.addEventListener('wheel', e => { if (!jugando) return; e.preventDefault(); if (e.ctrlKey) return; const u = e.deltaMode ? 16 : 1; const k = inv ? -0.0022 : 0.0022; const m = v => Math.max(-90, Math.min(90, v * u)); gira(m(e.deltaX) * k, m(e.deltaY) * k); document.body.classList.add('raton') }, { passive: false })
// opcional: la vista sigue al ratón sin pulsar. Un clic, Esc o abrir cualquier ficha devuelve el cursor
let fijo = false
const libre = () => { if (document.pointerLockElement) document.exitPointerLock() }
function sinPulsar () { if (document.pointerLockElement) { libre(); return } cierra(); try { li.requestPointerLock?.()?.catch?.(() => {}) } catch {} }
document.addEventListener('pointerlockchange', () => { fijo = !!document.pointerLockElement; document.body.classList.toggle('fijo', fijo); $('#seguir').setAttribute('aria-pressed', fijo) })
addEventListener('mousemove', e => { if (fijo && Math.abs(e.movementX) < 400) gira(e.movementX * 0.0022, e.movementY * 0.0022) })
li.addEventListener('pointerdown', e => { if (fijo) { libre(); return } if (arr || (e.pointerType === 'mouse' && e.button > 0)) return; if (hayPapel() && e.pointerType === 'mouse') cierra(); document.body.classList.add('mirando'); arr = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { li.setPointerCapture(e.pointerId) } catch {} })
li.addEventListener('pointermove', e => { if (!arr || e.pointerId !== arr.id) return; const k = inv ? -0.0055 : 0.0055; J.yaw -= (e.clientX - arr.x) * k; J.pit = Math.max(-1.5, Math.min(1.35, J.pit + (e.clientY - arr.y) * k)); arr.x = e.clientX; arr.y = e.clientY; if (Math.abs(e.movementX) + Math.abs(e.movementY) > 0) document.body.classList.add('raton') })
const suelta = e => { if (arr && e.pointerId === arr.id) { arr = null; document.body.classList.remove('mirando') } }; li.addEventListener('pointerup', suelta); li.addEventListener('pointercancel', suelta); li.addEventListener('lostpointercapture', suelta)
{ const z = $('#joy'); const b = z.firstElementChild; let id = null; const mv = e => { const r = z.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width * 0.38); let y = (e.clientY - r.top - r.height / 2) / (r.width * 0.38); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l } joy.x = x; joy.y = y; b.style.transform = `translate(${x * 34}px,${y * 34}px)` }; const fin = e => { if (e.pointerId !== id) return; id = null; joy.x = joy.y = 0; b.style.transform = '' }
  z.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; try { z.setPointerCapture(id) } catch {} mv(e); e.preventDefault() }); z.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e) }); z.addEventListener('pointerup', fin); z.addEventListener('pointercancel', fin); z.addEventListener('lostpointercapture', fin); z.addEventListener('contextmenu', e => e.preventDefault())
  const todo = () => { if (id !== null) fin({ pointerId: id }); arr = null; document.body.classList.remove('mirando') }; for (const k of ['blur', 'orientationchange', 'pagehide', 'pageshow']) addEventListener(k, todo); for (const k of ['visibilitychange', 'fullscreenchange']) document.addEventListener(k, todo); for (const k of ['touchend', 'touchcancel']) addEventListener(k, e => { if (!e.touches.length) todo() }, true); document.addEventListener('gesturestart', e => { if (jugando && !hayPapel()) e.preventDefault() }, { passive: false }) }
// ---- interfaz
let jugando = false; let cercaDe = null
const cierra = () => { document.querySelectorAll('.papel').forEach(p => { p.hidden = true }); document.body.classList.remove('con-papel') }
function portada () { cierra(); libre(); jugando = false; sueltaTeclas(); $('#portada').hidden = false; document.body.classList.remove('dentro'); $('#entrar').textContent = 'Seguir paseando'; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}) }
const abre = id => { const p = $('#' + id); const v = p.hidden; cierra(); p.hidden = !v; if (v) { document.body.classList.add('con-papel'); sueltaTeclas(); libre(); p.scrollTop = 0; p.querySelector('button')?.focus({ preventScroll: true }); if (id === 'plano') marca() } }
let entro = false
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const s = b.dataset; if ('ruta' in s) { empieza(); sigue(); return } if ('para' in s) para()
  if (s.h) ponHora(s.h); if (s.ir) { empieza(); ve(s.ir) } if (s.ficha) ficha(LUGARES.find(l => l.id === s.ficha)); if (s.abre) abre(s.abre); if ('cierra' in s) cierra()
  if (b.id === 'aire') alterna(); if (b.id === 'prisa') prisa(); if (b.id === 'seguir') sinPulsar(); if (b.id === 'persona') persona(); if (b.id === 'son') suena(); if (b.id === 'salir') portada(); if (b.id === 'giro') { inv = !inv; b.setAttribute('aria-pressed', inv); b.textContent = 'Invertir el giro: ' + (inv ? 'sí' : 'no'); try { localStorage.setItem('cincomarzada-giro', inv ? '1' : '0') } catch {} }
  if (b.id === 'compartir') comparte(b); if (b.id === 'entrar') { const n = !entro; empieza(); if (n) ve('carmen') } if (b.closest('#mandos')) b.blur() })
async function comparte (b) { const url = location.origin + location.pathname; try { if (navigator.share && tactilYa) await navigator.share({ title: 'Cincomarzada en 3D', text: 'Recorre la Zaragoza de 1838 en 3D', url }); else { await navigator.clipboard.writeText(url); b.textContent = 'Enlace copiado'; setTimeout(() => { b.textContent = 'Compartir' }, 2000) } } catch {} }
function prisa () { rapido = !rapido; $('#prisa').setAttribute('aria-pressed', rapido); $('#prisa span').textContent = rapido ? 'Andar' : 'Ir rápido' }
function suena () { const b = $('#son'); const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); sonido(v) }
if (inv) { $('#giro').setAttribute('aria-pressed', true); $('#giro').textContent = 'Invertir el giro: sí' }
function empieza () { $('#portada').hidden = true; if (!entro && tactilYa) { document.body.classList.add('pista'); setTimeout(() => document.body.classList.remove('pista'), 6000) } entro = jugando = true; document.body.classList.add('dentro') }
let guia = null
function sigue () { if (aereo) alterna(); cierra(); vuelo = null; const P = W.d.ruta; const p = W.libre(P[0] - 3, P[1] + 4); J.x = p[0]; J.z = p[1]; J.y = 1.65; J.yaw = Math.atan2(P[2] - P[0], P[1] - P[3]); guia = { i: 0 }; $('#guia').hidden = false }
function para (fin) { guia = null; $('#guia').hidden = true; if (fin) { ve('engracia') } }
function alterna () { aereo = !aereo; $('#aire').setAttribute('aria-pressed', aereo); $('#aire span').textContent = aereo ? 'Bajar' : 'Vista aérea'; if (aereo) { vuelo = { y: 120, pit: -0.85 } } else { const p = W.libre(J.x, J.z); J.x = p[0]; J.z = p[1]; vuelo = { y: 1.65, pit: 0 } } niebla() }
function persona () { tercera = !tercera; $('#persona').setAttribute('aria-pressed', tercera) }
function ve (id) { const l = LUGARES.find(p => p.id === id); if (!l) return; if (guia) para(); if (aereo) alterna(); vuelo = null; const p = W.libre(...l.desde); J.x = p[0]; J.z = p[1]; J.y = 1.65; J.yaw = Math.atan2(l.x - p[0], -(l.z - p[1])); J.pit = id === 'sanfelipe' || id === 'sanpablo' ? 0.38 : 0.06; cierra() }
$('#sitios ul').innerHTML = LUGARES.map(l => `<li><button data-ir="${l.id}"><b>${l.n}</b><span>${l.hora}</span></button></li>`).join('')
$('#sitios ul').insertAdjacentHTML('afterbegin', '<li><button data-ruta><b>Recorrido entre las dos puertas</b><span>De las 4:00 a las 4:15, del Carmen a Santa Engracia</span></button></li>')
$('#lista').innerHTML = LUGARES.map((l, i) => `<li><button data-ir="${l.id}"><span>${l.hora}</span>${l.n}</button></li>`).join('')
function ficha (l) { libre(); const i = LUGARES.indexOf(l); const p = $('#ficha'); const lat = 41.6; const g = aGeo(l.x, l.z)
  p.innerHTML = `<header><p>${l.hora}</p><h2>${l.n}</h2><button data-cierra class="x" aria-label="Cerrar ficha">Cerrar</button></header>${l.t.map(t => `<p>${t}</p>`).join('')}
${l.id === 'carmen' ? '<p><button data-ruta class="ruta">Sigue a los batallones hasta Santa Engracia</button></p><p class="pie">Recorrido posible según el mapa de R. Mayoral. Las calles son las del plano de 1861.</p>' : ''}<h3>Antes y ahora</h3><div class="comp" style="--c:50%"><img src="${base}img/${l.id}-hoy.webp" alt="${l.n}: foto aérea actual" width="840" height="840"><img class="v" src="${base}img/${l.id}-1861.webp" alt="${l.n} en el plano de 1861" width="840" height="840"><i></i><input type="range" min="0" max="100" value="50" aria-label="Comparar el plano de 1861 con la foto aérea actual"></div><p class="pie">Izquierda, plano de 1861. Derecha, foto aérea actual. Mismo encuadre: 240 metros de lado.</p>
<p><strong>Hoy.</strong> ${l.hoy}</p><p><a href="https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${g[0].toFixed(6)},${g[1].toFixed(6)}" target="_blank" rel="noopener">Ver este punto hoy a pie de calle</a></p>
<p class="pie">Fuente: <a href="${FUENTE}" target="_blank" rel="noopener">Raúl Mayoral Trigo, El cinco de marzo de 1838 en Zaragoza</a>, Institución Fernando el Católico.</p><footer><button data-ir="${LUGARES[(i + 1) % 8].id}">Ir al siguiente: ${LUGARES[(i + 1) % 8].n}</button></footer>`
  p.querySelector('input').addEventListener('input', e => p.querySelector('.comp').style.setProperty('--c', e.target.value + '%')); p.hidden = true; abre('ficha') }
// UTM 30N (ETRS89) a latitud y longitud
function aGeo (x, z) { const E = 675000 + x - 500000; const N = 4614500 - z; const a = 6378137; const f = 1 / 298.257222101; const e2 = f * (2 - f); const k = 0.9996; const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2)); const mu = N / k / (a * (1 - e2 / 4 - 3 * e2 * e2 / 64)); const p = mu + (1.5 * e1 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) + 21 * e1 * e1 / 16 * Math.sin(4 * mu); const ep = e2 / (1 - e2); const c = ep * Math.cos(p) ** 2; const t = Math.tan(p) ** 2; const n = a / Math.sqrt(1 - e2 * Math.sin(p) ** 2); const r = a * (1 - e2) / (1 - e2 * Math.sin(p) ** 2) ** 1.5; const d = E / (n * k)
  return [(p - n * Math.tan(p) / r * (d * d / 2 - (5 + 3 * t + 10 * c - 4 * c * c - 9 * ep) * d ** 4 / 24)) * 57.29578, -3 + (d - (1 + 2 * t + c) * d ** 3 / 6) / Math.cos(p) * 57.29578] }
// plano: se toca para ir
const PL = { x: 330, z: 420, w: 2030, h: 1330 }
const marca = () => { const m = $('#yo'); m.style.left = (J.x - PL.x) / PL.w * 100 + '%'; m.style.top = (J.z - PL.z) / PL.h * 100 + '%'; m.style.rotate = J.yaw + 'rad' }
$('#hoja').style.backgroundImage = `url("${base}img/plano-1861.webp")`
$('#hoja').insertAdjacentHTML('beforeend', LUGARES.map((l, i) => `<button class="pin" data-ir="${l.id}" style="left:${(l.x - PL.x) / PL.w * 100}%;top:${(l.z - PL.z) / PL.h * 100}%" aria-label="Ir a ${l.n}"><b>${l.n}</b></button>`).join(''))
$('#hoja').addEventListener('click', e => { if (e.target.closest('button')) return; const r = $('#hoja').getBoundingClientRect(); const p = W.libre(PL.x + (e.clientX - r.left) / r.width * PL.w, PL.z + (e.clientY - r.top) / r.height * PL.h); J.x = p[0]; J.z = p[1]; if (guia) para(); if (!aereo) J.y = 1.65; cierra() })
// mapa redondo, con el norte arriba
const mc = $('#mini canvas'); const mx = mc.getContext('2d')
function mini () { const L = mc.width; const k = L / (aereo ? 620 : 250); const R2 = L / k / 2 + 14; mx.setTransform(1, 0, 0, 1, 0, 0); mx.fillStyle = '#efe6cd'; mx.fillRect(0, 0, L, L); mx.setTransform(k, 0, 0, k, L / 2 - J.x * k, L / 2 - J.z * k)
  const pinta = (o, d = 1) => { mx.beginPath(); for (let i = 0; i < o.length; i += 2) i ? mx.lineTo(o[i] / d, o[i + 1] / d) : mx.moveTo(o[i] / d, o[i + 1] / d) }; const D = W.d
  mx.fillStyle = mx.strokeStyle = '#8fb3bd'; pinta(D.ebro); mx.fill(); mx.lineWidth = 13; pinta(D.huerva); mx.stroke(); mx.fillStyle = '#c08d68'; for (const c of D.casas) if (Math.abs(c[2] / 10 - J.x) < R2 && Math.abs(c[3] / 10 - J.z) < R2) { pinta(c.slice(2), 10); mx.fill() }
  mx.fillStyle = '#7d3b2c'; for (const m of D.mon) { pinta(m[3]); mx.fill() } mx.lineWidth = 2.6; mx.strokeStyle = '#5b3a2a'; for (const t of D.tapia) { pinta(t); mx.stroke() } mx.lineWidth = 3; mx.strokeStyle = '#8c1c2b'; mx.setLineDash([7, 5]); pinta(D.ruta); mx.stroke(); mx.setLineDash([]); mx.fillStyle = '#8c1c2b'; for (const l of LUGARES) { mx.beginPath(); mx.arc(l.x, l.z, 5 * (aereo ? 2.4 : 1), 0, 7); mx.fill() }
  mx.setTransform(1, 0, 0, 1, L / 2, L / 2); mx.rotate(J.yaw); const u = L / 26; mx.beginPath(); mx.moveTo(0, -u * 1.5); mx.lineTo(u, u * 1.2); mx.lineTo(0, u * 0.6); mx.lineTo(-u, u * 1.2); mx.closePath(); mx.fillStyle = '#1546c8'; mx.strokeStyle = '#fff'; mx.lineWidth = L / 110; mx.fill(); mx.stroke() }
const tam = () => { const w = innerWidth; const h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 78 : 66; cam.updateProjectionMatrix() }; addEventListener('resize', tam); tam()
// ---- bucle
const v3 = new T.Vector3(); let ant = 0; let fr = 0; let t0 = 0; let anM = 0
function cuadro (ms) { const dt = Math.min(0.05, (ms - ant) / 1000 || 0.016); ant = ms; U.uT.value = calma ? 1 : (ms / 1000) % 3600
  if (jugando) { const ad = (T_.KeyW || T_.ArrowUp ? 1 : 0) - (T_.KeyS || T_.ArrowDown ? 1 : 0) - joy.y; J.yaw += ((T_.ArrowRight ? 1 : 0) - (T_.ArrowLeft ? 1 : 0)) * 1.7 * dt; const la = (T_.KeyD ? 1 : 0) - (T_.KeyA ? 1 : 0) + joy.x
    if (guia) { if (Math.hypot(ad, la) > 0.2 || aereo) para(); else { const P = W.d.ruta; const i = guia.i * 2; const dx = P[i] - J.x; const dz = P[i + 1] - J.z; if (Math.hypot(dx, dz) < 2.2) { guia.i++; if (guia.i * 2 >= P.length) para(true) } else { const o = Math.atan2(dx, -dz); let g = o - J.yaw; g = Math.atan2(Math.sin(g), Math.cos(g)); J.yaw += g * (1 - Math.exp(-dt * 1.7)); J.pit += (0.05 - J.pit) * (1 - Math.exp(-dt)); const q = W.empuja(J.x + Math.sin(o) * 5.2 * dt, J.z - Math.cos(o) * 5.2 * dt, 0.42); if (q) { J.x = q[0]; J.z = q[1] } J.paso += 5.2 * dt } } }
    const pr = T_.ShiftLeft || T_.ShiftRight || Math.hypot(joy.x, joy.y) > 0.92; const v = (rapido ? 18 * (pr ? 1.6 : 1) : pr ? 8.5 : 4.5) * (aereo ? 6 : 1); const l = Math.max(1, Math.hypot(ad, la)); const s = Math.sin(J.yaw); const c = Math.cos(J.yaw); const k = 1 - Math.exp(-dt * 10); J.vx += ((s * ad + c * la) / l * v - J.vx) * k; J.vz += ((-c * ad + s * la) / l * v - J.vz) * k
    const n = Math.ceil(Math.hypot(J.vx, J.vz) * dt / 0.3) || 1; for (let i = 0; i < n; i++) { const x = J.x + J.vx * dt / n; const z = J.z + J.vz * dt / n; if (aereo) { J.x = Math.max(-300, Math.min(2900, x)); J.z = Math.max(-200, Math.min(2200, z)); continue } const p = W.empuja(x, z, 0.42); if (p && W.pisable(...p)) { J.x = p[0]; J.z = p[1] } }
    const an = Math.hypot(J.vx, J.vz); J.paso += an * dt
    if (vuelo) { const a = 1 - Math.exp(-dt * 3.2); J.y += (vuelo.y - J.y) * a; J.pit += (vuelo.pit - J.pit) * a; if (Math.abs(J.y - vuelo.y) < 0.03) { J.y = vuelo.y; vuelo = null } }
    const b = aereo || calma || vuelo ? 0 : Math.sin(J.paso * 2.6) * 0.028 * Math.min(1, an / 3)
    cam.position.set(J.x, J.y + b, J.z); cam.rotation.set(J.pit, -J.yaw, 0, 'YXZ'); yo.visible = tercera && !aereo && !vuelo
    if (yo.visible) { yo.position.set(J.x, 0, J.z); if (an > 0.3) { const o = Math.atan2(-J.vx, -J.vz); let d = o - yo.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); yo.rotation.y += d * k } yo.pi.rotation.x = Math.sin(J.paso * 2.2) * 0.6 * Math.min(1, an / 3); yo.pd.rotation.x = -yo.pi.rotation.x; v3.set(0, 0, -1).applyEuler(cam.rotation); let r = 0.4; for (; r < 3.6; r += 0.25) if (W.dentro(J.x - v3.x * r, J.z - v3.z * r, 0.25)) break; r -= 0.25; cam.position.set(J.x - v3.x * r, Math.max(0.5, 1.75 - v3.y * r), J.z - v3.z * r) }
    let m = null; let md = 58; if (!aereo) for (const l of LUGARES) { const d = Math.hypot(l.x - J.x, l.z - J.z); if (d < md) { md = d; m = l } } { const t = m ? m.n : ''; if ($('#rotulo').textContent !== t) $('#rotulo').textContent = t } if (m !== cercaDe) { cercaDe = m; const a = $('#aviso'); a.hidden = !m; if (m) { a.dataset.ficha = m.id; a.innerHTML = `<b>${m.n}</b> Qué pasó aquí <kbd>E</kbd>` } } if (ms - anM > 90) { anM = ms; mini(); if (!$('#plano').hidden) marca() }
  } else { const a = calma ? 0.6 : ms / 26000; cam.position.set(1360 + Math.sin(a) * 330, 95, 900 + Math.cos(a) * 330); cam.lookAt(1360, 22, 890) }
  if (hora === 'noche' || hora === 'alba') { const p = tiros.geometry.attributes.k; for (let i = 0; i < NT; i++) p.array[i] *= Math.exp(-dt * 9); chispa.intensity *= Math.exp(-dt * 9); proxT -= dt
    if (proxT < 0) { proxT = (calma ? 6 : 0.7) + Math.random() * (hora === 'noche' ? 2.6 : 5); const l = jugando ? LUGARES.slice().sort((a, b) => Math.hypot(a.x - J.x, a.z - J.z) - Math.hypot(b.x - J.x, b.z - J.z))[Math.random() < 0.75 ? 0 : 1] : LUGARES[Math.floor(Math.random() * 8)]; const o = l.fach; if (o.length) { const f = o[Math.floor(Math.random() * o.length)]; tiros.geometry.attributes.position.setXYZ(nt, f[0] + f[3] * 0.7, f[1], f[2] + f[4] * 0.7); tiros.geometry.attributes.position.needsUpdate = true; p.array[nt] = calma ? 0.4 : 1.3; nt = (nt + 1) % NT; chispa.position.set(f[0] + f[3] * 1.4, f[1], f[2] + f[4] * 1.4); chispa.intensity = calma ? 0 : 160; if (jugando) disparo(Math.hypot(f[0] - J.x, f[2] - J.z)) } } p.needsUpdate = true } else chispa.intensity = 0
  if (jugando) ambiente(hora === 'dia')
  cielo.position.copy(cam.position); const sx = Math.round(cam.position.x / 6) * 6; const sz = Math.round(cam.position.z / 6) * 6; const clave = sx + '_' + sz + hora + aereo
  if (sombra !== clave && (!sombra || jugando || fr % 20 === 0)) { sombra = clave; const e = aereo ? 260 : 85; const sc = sol.shadow.camera; if (sc.right !== e) { sc.left = sc.bottom = -e; sc.right = sc.top = e; sc.far = aereo ? 1200 : 500; sc.updateProjectionMatrix() } const ax = sx + (aereo ? Math.sin(J.yaw) * 120 : 0); const az = sz - (aereo ? Math.cos(J.yaw) * 120 : 0); sol.target.position.set(ax, 0, az); sol.position.set(ax, 0, az).addScaledVector(cu.s.value.clone(), aereo ? 600 : 240); if (hora === 'noche') sol.position.y = 200; R.shadowMap.needsUpdate = true }
  R.render(S, cam); fr++
  if (ms - t0 > 1500) { const fps = fr * 1000 / (ms - t0); window.__c.fps = Math.round(fps); if (!document.hidden && t0 && fps < 38 && dpr > 0.75) { dpr = Math.max(0.75, dpr * 0.85); R.setPixelRatio(dpr); tam() } fr = 0; t0 = ms }
}
window.__c = { sigue, get guia () { return guia }, J, fps: 0, info: R.info, ve, ponHora, alterna, persona, prisa, get dpr () { return dpr }, LUGARES }
levantar(S, base).then(w => { W = w; tono = senales(S, [[0, w.d.ruta], [1, w.d.paseo]]); tono(hora); window.__c.W = w; U.uLuz.value = w.d.luz
  llamas = punto(w.antorchas.length, '900.'); w.antorchas.forEach((p, i) => { llamas.geometry.attributes.position.setXYZ(i, ...p); llamas.geometry.attributes.k.setX(i, 1) }); tiros = punto(NT, '2600.'); fuegos.add(llamas, tiros)
  const pal = new T.InstancedMesh(new T.CylinderGeometry(0.03, 0.045, 1, 5), new T.MeshLambertMaterial({ color: 0x3a2616 }), w.antorchas.length); const o = new T.Object3D(); w.antorchas.forEach((p, i) => { o.position.set(p[0], p[1] / 2 - 0.05, p[2]); o.scale.y = p[1] - 0.15; o.updateMatrix(); pal.setMatrixAt(i, o.matrix) }); fuegos.add(pal)
  for (const l of LUGARES) l.fach = w.fachadas.filter(f => { const d = Math.hypot(f[0] - l.x, f[2] - l.z); return d < l.tiro + 25 && !w.dentro(f[0] + f[3] * 1.2, f[2] + f[4] * 1.2) })
  ponHora(hora); if (q.get('pos')) { const [x, z, y, p] = q.get('pos').split(',').map(Number); empieza(); J.x = x; J.z = z; J.yaw = (y || 0) / 57.3; J.pit = (p || 0) / 57.3 } else if (q.get('ir')) { empieza(); ve(q.get('ir')) } if (q.get('aire')) { alterna(); J.y = 120; J.pit = -0.85 }
  if (q.get('foto')) document.body.classList.add('foto'); R.setAnimationLoop(cuadro); requestAnimationFrame(() => { document.body.classList.add('listo') }) }).catch(e => { console.error(e); err('No se ha podido cargar la ciudad. Recarga la página para intentarlo de nuevo.') })

// si la pestaña se quedó con una versión anterior, lo dice y ofrece recargar
{ const mio = document.querySelector('script[src*="assets/"]')?.getAttribute('src'); let ult = Date.now(); const mira = async () => { if (!mio || document.hidden || Date.now() - ult < 60000) return; ult = Date.now(); try { const t = await (await fetch(location.pathname + '?n=' + ult, { cache: 'no-store' })).text(); const n = t.match(/src="([^"]*assets\/[^"]+\.js)"/); if (n && n[1] !== mio) $('#nueva').hidden = false } catch {} }
  document.addEventListener('visibilitychange', mira); addEventListener('focus', mira); setInterval(mira, 300000); $('#nueva').addEventListener('click', () => location.replace(location.pathname + '?r=' + Date.now())) }
