import { DYE, dot, type Ctx } from '../engine/carve.ts'
import { E, FONT, Stage, drawText, halo, notch, type Custom, type Prop } from '../engine/stage.ts'
import { Show, type Voice } from '../engine/show.ts'

export { Show, E, DYE, dot, halo, notch, drawText, FONT }
export type Dur = (who: Voice, text: string) => number
export type Make = (dur?: Dur) => Show
export const INK: string = DYE.ink, RED: string = DYE.zhuDeep, GRN: string = DYE.qingDeep

export const ground = (s: Stage) => { const g = s.prop('ground', { x: 960, y: s.floor - 2, z: 1 }); return s.live ? g.set({ sx: Math.max(1.7, s.W / 1860) }) : g }

export function arrow(g: Ctx, x1: number, y1: number, x2: number, y2: number, c: string = INK, w = 8, p = 1) {
  const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1) * p
  g.save(); g.translate(x1, y1); g.rotate(a); g.strokeStyle = c; g.fillStyle = c; g.lineWidth = w; g.lineCap = 'round'
  if (L > w * 3) { g.beginPath(); g.moveTo(0, 0); g.lineTo(L - w * 2.4, 0); g.stroke(); g.beginPath(); g.moveTo(L, 0); g.lineTo(L - w * 3.4, -w * 1.9); g.lineTo(L - w * 2.6, 0); g.lineTo(L - w * 3.4, w * 1.9); g.closePath(); g.fill() }
  g.restore()
}
export function line(g: Ctx, pts: [number, number][], c: string = INK, w = 6, p = 1, dash?: number[]) {
  let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
  let rest = L * p
  g.save(); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; if (dash) g.setLineDash(dash)
  g.beginPath(); g.moveTo(...pts[0])
  for (let i = 1; i < pts.length && rest > 0; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]), u = Math.min(1, rest / d); g.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u); rest -= d }
  g.stroke(); g.restore()
}
export function plate(g: Ctx, x: number, y: number, w: number, h: number, c: string, r = 12, lw = 3.4) { const p = notch(x, y, w, h, r); g.fillStyle = c; g.fill(p); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(p) }
export function word(g: Ctx, t: string, x: number, y: number, size: number, c: string = INK, align: CanvasTextAlign = 'center', font: 'show' | 'read' = 'show') { g.save(); g.translate(x, y); drawText(g, t, size, { color: c, align, font }); g.restore() }
export function person(g: Ctx, x: number, y: number, c: string, k = 1) { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = c; dot(g, 0, -34, 9); g.beginPath(); g.moveTo(-6, -25); g.quadraticCurveTo(-13, -10, -14, 0); g.lineTo(14, 0); g.quadraticCurveTo(13, -10, 6, -25); g.closePath(); g.fill(); g.restore() }

/** 祥云慢慢飘 */
export function clouds(s: Show, n = 2, y = 150) { const r: Prop[] = []; for (let i = 0; i < n; i++) { const c = s.prop('cloud', { x: 260 + i * (1400 / Math.max(1, n - 1)), y: y + (i % 2) * 70, k: .8 + (i % 2) * .3, z: 2, a: .75 }); c.to({ x: 420 + i * (1400 / Math.max(1, n - 1)) }, 90, E.lin); r.push(c) } return r }
/** 大概念词：灯前一块匾 */
export const plaque = (s: Show, t: string, o: { x?: number; y?: number; size?: number; color?: string } = {}) => s.text(t, { x: o.x ?? 960, y: o.y ?? 170, size: o.size ?? 92, plate: o.color ?? DYE.huang, color: INK, z: 50 })
export const appear = (c: Custom, d = .5, delay = 0) => { c.to({ a: 1 }, .3, E.out, delay); c.to({ p: 1 }, d, E.io, delay); return c }
export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
