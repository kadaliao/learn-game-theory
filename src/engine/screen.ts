import { makeCanvas, P, type Cnv, type Ctx } from './carve.ts'

/** 灯色：幕布透出来的光 */
export interface Tone { core: string; mid: string; rim: string; fall: string }
export const TONES = {
  lamp: { core: '#fff3bf', mid: '#ffdc7d', rim: '#f2ac3d', fall: '#b9561a' },
  dusk: { core: '#ffe9b0', mid: '#ffc266', rim: '#ea7f35', fall: '#96301c' },
  moon: { core: '#f8f7cf', mid: '#dfe3a0', rim: '#93b07a', fall: '#2f6257' },
  blood: { core: '#ffd9a0', mid: '#f79a55', rim: '#d5482a', fall: '#74141c' },
} satisfies Record<string, Tone>
export type ToneName = keyof typeof TONES

const hex = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b)
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`
}
export const mixTone = (a: Tone, b: Tone, t: number): Tone =>
  t <= 0 ? a : t >= 1 ? b : { core: rgbHex(mix(a.core, b.core, t)), mid: rgbHex(mix(a.mid, b.mid, t)), rim: rgbHex(mix(a.rim, b.rim, t)), fall: rgbHex(mix(a.fall, b.fall, t)) }
const rgbHex = (s: string) => '#' + s.slice(4, -1).split(',').map(v => (+v).toString(16).padStart(2, '0')).join('')

let weave: Cnv | null = null
/** 幕布经纬：低对比的织纹 + 旧水渍，只算一次 */
function weaveTile() {
  if (weave) return weave
  const S = 512
  weave = makeCanvas(S, S)
  const g = weave.getContext('2d')! as Ctx
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let y = 0; y < S; y += 3) { g.fillStyle = `rgba(110,48,10,${0.02 + rnd() * 0.045})`; g.fillRect(0, y, S, 1) }
  for (let x = 0; x < S; x += 3) { g.fillStyle = `rgba(110,48,10,${0.02 + rnd() * 0.045})`; g.fillRect(x, 0, 1, S) }
  for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(120,60,20,${rnd() * 0.06})`; const w = 6 + rnd() * 40; g.fillRect(rnd() * S, rnd() * S, w, 1) }
  return weave
}

/** 离线渲染时缓存幕布：灯不动就不重画 */
let keep: Map<string, Cnv> | null = null
export const cacheScreens = () => { keep = new Map() }
export function drawScreen(g: Ctx, w: number, h: number, o: Parameters<typeof paintScreen>[3] = {}) {
  if (!keep) return paintScreen(g, w, h, o)
  const flick = Math.round((o.flick ?? 0) * 2) / 2
  const k = [w, h, o.tone?.core, o.tone?.fall, (o.lx ?? .5).toFixed(4), (o.ly ?? .46).toFixed(4), (o.power ?? 1).toFixed(4), flick].join()
  let c = keep.get(k)
  if (!c) { c = makeCanvas(w, h); paintScreen(c.getContext('2d')! as Ctx, w, h, { ...o, flick }); keep.set(k, c); if (keep.size > 8) keep.delete(keep.keys().next().value!) }
  g.drawImage(c, 0, 0)
}
function paintScreen(g: Ctx, w: number, h: number, o: { tone?: Tone; lx?: number; ly?: number; power?: number; flick?: number } = {}) {
  const t = o.tone ?? TONES.lamp
  const lx = (o.lx ?? 0.5) * w, ly = (o.ly ?? 0.46) * h
  const pw = (o.power ?? 1) * (1 + (o.flick ?? 0) * 0.02)
  const R = Math.hypot(w, h) * 0.62 * pw
  const gr = g.createRadialGradient(lx, ly, 0, lx, ly, Math.max(1, R))
  gr.addColorStop(0, t.core)
  gr.addColorStop(0.3, t.mid)
  gr.addColorStop(0.72, t.rim)
  gr.addColorStop(1, t.fall)
  g.fillStyle = gr
  g.fillRect(0, 0, w, h)
  const tile = weaveTile()
  g.save()
  g.fillStyle = g.createPattern(tile, 'repeat')!
  g.fillRect(0, 0, w, h)
  g.restore()
}

/** 台口：上沿垂帘 + 左右边框，给视频画面用 */
export function drawFrame(g: Ctx, w: number, h: number, k = 1) {
  g.save()
  const v = 54 * k
  g.fillStyle = '#4b0d1c'
  g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, v * 0.5)
  const n = 16, s = w / n
  for (let i = n; i > 0; i--) g.quadraticCurveTo((i - 0.5) * s, v * 1.45, (i - 1) * s, v * 0.5)
  g.closePath(); g.fill()
  g.strokeStyle = '#e8a63a'; g.lineWidth = 3 * k
  g.beginPath(); g.moveTo(w, v * 0.5)
  for (let i = n; i > 0; i--) g.quadraticCurveTo((i - 0.5) * s, v * 1.45, (i - 1) * s, v * 0.5)
  g.stroke()
  g.fillStyle = 'rgba(232,166,58,.85)'
  for (let i = 0; i < n; i++) { const x = (i + 0.5) * s; g.fillRect(x - 1.5 * k, v * 0.98, 3 * k, 20 * k); g.fill(P(`M ${x - 5 * k},${v * 0.98 + 18 * k} L ${x + 5 * k},${v * 0.98 + 18 * k} L ${x + 3 * k},${v * 0.98 + 34 * k} L ${x - 3 * k},${v * 0.98 + 34 * k} Z`)) }
  g.restore()
}
