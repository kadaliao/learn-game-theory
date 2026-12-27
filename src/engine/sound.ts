// 文武场：所有乐器都是合成的，浏览器音效和视频配乐用同一套函数
import type { Sfx } from './stage.ts'

type Buf = Float32Array
const TAU = Math.PI * 2
const mk = (sr: number, s: number) => new Float32Array(Math.ceil(sr * s))
let seed = 1
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1
const add = (o: Buf, sr: number, f: number, a: number, d: number, glide = 0, at = 0) => {
  let ph = 0
  for (let i = Math.floor(at * sr); i < o.length; i++) { const t = i / sr - at; const e = Math.exp(-t / d); if (e < 1e-4) break; ph += (TAU * f * (1 + glide * Math.exp(-t * 7))) / sr; o[i] += Math.sin(ph) * a * e * Math.min(1, t * 900) }
}
const noise = (o: Buf, sr: number, a: number, d: number, lp = 0.5, at = 0) => { let y = 0; for (let i = Math.floor(at * sr); i < o.length; i++) { const t = i / sr - at; const e = Math.exp(-t / d); if (e < 1e-4) break; y += (rnd() - y) * lp; o[i] += y * a * e } }

/** 弹拨：Karplus–Strong，近似月琴/古筝 */
export function pluck(sr: number, f: number, dur = 2.2, bright = 0.6, gain = 0.8): Buf {
  const o = mk(sr, dur), n = Math.max(2, Math.round(sr / f)), b = new Float32Array(n)
  let y = 0
  for (let i = 0; i < n; i++) { y += (rnd() - y) * bright; b[i] = y }
  const damp = Math.pow(0.001, 1 / (f * dur * 0.85))
  for (let i = 0, p = 0; i < o.length; i++) { const q = (p + 1) % n; o[i] = b[p] * gain; b[p] = (b[p] * 0.52 + b[q] * 0.48) * damp; p = q }
  const fade = Math.min(o.length, Math.floor(sr * 0.08))
  for (let i = 0; i < fade; i++) o[o.length - 1 - i] *= i / fade
  return o
}

export function sfx(sr: number, k: Sfx): Buf {
  seed = 7
  switch (k) {
    case 'clap': { const o = mk(sr, 0.35); add(o, sr, 1180, 0.6, 0.035); add(o, sr, 1770, 0.4, 0.022); add(o, sr, 2650, 0.16, 0.012); noise(o, sr, 0.3, 0.005, 0.9); return o }
    case 'rim': { const o = mk(sr, 0.2); add(o, sr, 760, 0.5, 0.022); add(o, sr, 1330, 0.25, 0.014); noise(o, sr, 0.2, 0.004, 0.8); return o }
    case 'gong': { const o = mk(sr, 3.2); const f = 236; for (const [m, a, d] of [[1, 0.42, 1.5], [1.48, 0.3, 1.1], [2.02, 0.26, 0.9], [2.67, 0.2, 0.7], [3.41, 0.15, 0.5], [4.3, 0.12, 0.35], [5.7, 0.08, 0.22]]) add(o, sr, f * m, a, d, 0.05); noise(o, sr, 0.35, 0.05, 0.4); return o }
    case 'drum': { const o = mk(sr, 0.7); add(o, sr, 82, 0.95, 0.16, 0.9); add(o, sr, 146, 0.3, 0.08, 0.6); noise(o, sr, 0.35, 0.018, 0.25); return o }
    case 'roll': { const o = mk(sr, 1.3); for (let i = 0; i < 14; i++) { const t = i * 0.075 * (1 - i * 0.015); add(o, sr, 118, 0.18 + i * 0.03, 0.07, 0.6, t); noise(o, sr, 0.12 + i * 0.012, 0.012, 0.3, t) } return o }
    case 'coin': { const o = mk(sr, 0.7); add(o, sr, 2380, 0.28, 0.14); add(o, sr, 3560, 0.22, 0.1); add(o, sr, 5120, 0.12, 0.06); add(o, sr, 2520, 0.2, 0.16, 0, 0.07); add(o, sr, 3780, 0.16, 0.1, 0, 0.07); return o }
    case 'bell': { const o = mk(sr, 2.6); add(o, sr, 988, 0.4, 1); add(o, sr, 1976 * 1.38, 0.12, 0.5); add(o, sr, 988 * 4.1, 0.06, 0.2); return o }
    case 'whoosh': { const o = mk(sr, 0.6); let y = 0; for (let i = 0; i < o.length; i++) { const u = i / o.length; const lp = 0.03 + 0.3 * Math.sin(u * Math.PI) ** 2; y += (rnd() - y) * lp; o[i] = y * Math.sin(u * Math.PI) * 0.7 } return o }
    case 'pluck': return pluck(sr, 587.33, 1.6, 0.7, 0.8)
    case 'sad': { const o = mk(sr, 1.9); [[440, 0], [392, 0.18], [329.63, 0.36]].forEach(([f, t]) => { const p = pluck(sr, f, 1.4, 0.5, 0.7); const s = Math.floor(t * sr); for (let i = 0; i < p.length && i + s < o.length; i++) o[i + s] += p[i] }); return o }
  }
}

/** 一段五声音阶的过门，给视频垫底，也给网站当背景乐 */
export function music(sr: number, dur: number, sd = 1): [Buf, Buf] {
  const L = mk(sr, dur), R = mk(sr, dur)
  const scale = [146.83, 164.81, 185, 220, 246.94, 293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25]
  let s = sd * 7919 + 13
  const r = () => ((s = (s * 48271) % 2147483647) / 2147483647)
  const put = (b: Buf, t: number, g: number, pan: number) => { const a = Math.floor(t * sr); for (let i = 0; i < b.length && a + i < L.length; i++) { L[a + i] += b[i] * g * (1 - pan); R[a + i] += b[i] * g * (1 + pan) } }
  const bar = 60 / 76 * 4
  // 动机：四小节一循环，每次略变
  const motif = Array.from({ length: 8 }, () => 4 + Math.floor(r() * 5))
  seed = sd * 31 + 5
  for (let t = 0, b = 0; t < dur - 1; t += bar, b++) {
    put(pluck(sr, scale[[0, 3, 1, 3][b % 4]] / 1, 3.4, 0.28, 0.9), t, 0.7, -0.25)
    if (b % 2) put(pluck(sr, scale[[3, 5][(b >> 1) % 2]], 2.6, 0.3, 0.7), t + bar / 2, 0.5, -0.2)
    for (let i = 0; i < 8; i++) {
      if (r() < (i % 2 ? 0.62 : 0.24)) continue
      let n = motif[(i + b * 3) % 8] + (r() < 0.25 ? (r() < 0.5 ? -1 : 1) : 0)
      n = Math.max(2, Math.min(11, n))
      const tt = t + (i * bar) / 8 + r() * 0.012
      put(pluck(sr, scale[n], 1.8, 0.55, 0.7), tt, 0.42 + r() * 0.2, 0.28)
      if (r() < 0.14) put(pluck(sr, scale[Math.min(11, n + 1)], 1.2, 0.5, 0.5), tt + 0.09, 0.3, 0.3)
    }
    if (b % 4 === 3) { const c = sfx(sr, 'rim'); put(c, t + bar * 0.75, 0.16, 0.1); put(c, t + bar * 0.875, 0.12, 0.1) }
  }
  reverb(L, sr, 0.24); reverb(R, sr, 0.27)
  const f = Math.floor(sr * 1.8)
  for (let i = 0; i < f; i++) { const g = i / f; L[L.length - 1 - i] *= g; R[R.length - 1 - i] *= g }
  return [L, R]
}

export function reverb(b: Buf, sr: number, wet: number) {
  const out = new Float32Array(b.length)
  for (const [ms, g] of [[29.7, 0.74], [37.1, 0.72], [41.1, 0.7], [43.7, 0.68]]) { const n = Math.floor((ms / 1000) * sr), d = new Float32Array(n); let lp = 0; for (let i = 0, p = 0; i < b.length; i++) { const y = d[p]; lp += (y - lp) * 0.45; d[p] = b[i] + lp * g; out[i] += y * 0.25; p = (p + 1) % n } }
  for (const [ms, g] of [[5, 0.7], [1.7, 0.7]]) { const n = Math.floor((ms / 1000) * sr), d = new Float32Array(n); for (let i = 0, p = 0; i < out.length; i++) { const y = d[p], v = out[i] + y * -g; d[p] = v; out[i] = y + v * g; p = (p + 1) % n } }
  for (let i = 0; i < b.length; i++) b[i] = b[i] * (1 - wet * 0.4) + out[i] * wet
}
