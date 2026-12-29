// Sonido hecho por código: viento, disparos lejanos, campanas a rebato y tambor. Nada grabado.
let c, sal, vivo = false, ruido, prox = {}
export function sonido (on) {
  if (on && !c) {
    c = new (window.AudioContext || window.webkitAudioContext)(); sal = c.createGain(); sal.gain.value = 0; const lim = c.createDynamicsCompressor(); sal.connect(lim).connect(c.destination)
    ruido = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const v = c.createBufferSource(); v.buffer = ruido; v.loop = true; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260; const g = c.createGain(); g.gain.value = 0.05; v.connect(f).connect(g).connect(sal); v.start()
  }
  if (!c) return
  vivo = on; if (on) c.resume(); sal.gain.setTargetAtTime(on ? 0.8 : 0, c.currentTime, 0.4)
}
const env = (g, t, p, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(p, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + d) }
export function disparo (dist) { if (!vivo) return; const t = c.currentTime + dist / 340; const s = c.createBufferSource(); s.buffer = ruido; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.max(280, 3600 - dist * 14); const g = c.createGain(); env(g, t, 0.5 / (1 + dist / 45), 0.5 + dist / 220); s.connect(f).connect(g).connect(sal); s.start(t, Math.random() * 2); s.stop(t + 2) }
function campana (t, k) { [1, 2.02, 2.41, 3.01, 4.2].forEach((r, i) => { const o = c.createOscillator(); o.frequency.value = k * r; const g = c.createGain(); env(g, t, 0.05 / (i + 1), 2.6 / (i * 0.6 + 1)); o.connect(g).connect(sal); o.start(t); o.stop(t + 3) }) }
function golpe (t, p) { const s = c.createBufferSource(); s.buffer = ruido; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 210; const g = c.createGain(); env(g, t, p, 0.13); s.connect(f).connect(g).connect(sal); s.start(t, Math.random() * 2); s.stop(t + 0.3) }
export function ambiente (dia) { if (!vivo) return; const t = c.currentTime; if (dia) return
  if (!(prox.c > t)) { for (let i = 0; i < 6; i++) campana(t + i * 0.72, 392 + (i % 2) * 46); prox.c = t + 19 }
  if (!(prox.t > t)) { for (let b = 0; b < 4; b++) [0, 0.26, 0.39, 0.52, 0.78, 0.91].forEach((x, i) => golpe(t + 7 + b * 1.04 + x, i ? 0.09 : 0.17)); prox.t = t + 24 } }
