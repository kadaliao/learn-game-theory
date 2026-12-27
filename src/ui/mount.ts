import { Stage, FONT, least } from '../engine/stage.ts'
import type { Ctx } from '../engine/carve.ts'

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const fonts = () => Promise.all([FONT.show, FONT.read].map(f => document.fonts.load(`20px ${f}`, '戏影').catch(() => [])))

export interface MountOpts { fit?: 'game' | 'hero'; max?: number; onFrame?: (t: number) => void }
/** 把一台戏挂到 canvas 上：自适应尺寸、离屏暂停、宽窄屏取景 */
export function mount(cv: HTMLCanvasElement, s: Stage, o: MountOpts = {}) {
  const g = cv.getContext('2d') as Ctx
  let raf = 0, seen = true, dead = false, w = 0, h = 0, cw = 1, t = 0, last = 0
  s.live = true; s.calm = calm()
  const size = () => {
    const r = cv.getBoundingClientRect()
    if (!r.width || !r.height) return
    cw = r.width
    const d = Math.min(devicePixelRatio || 1, 2, (o.max ?? 1800) / r.width)
    w = Math.round(r.width * d); h = Math.round(r.height * d)
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h }
    const A = r.width / r.height
    // 舞台永远看得见 930 高；窄屏只取中间一段，动作都排在中间
    if (o.fit === 'hero') { s.W = Math.max(930 * A, 1000); const vis = s.W / A; s.cam.y.k = []; s.cam.y.v0 = vis > 940 ? s.floor + 74 - vis / 2 : 465 }
    else s.W = 930 * A
    s.res = Math.min(2, Math.max(.7, (w / s.W) * 1.35))
  }
  const tick = (n: number) => {
    raf = 0
    if (dead || !seen || document.hidden) return
    const dt = Math.max(0, Math.min(.1, (n - last) / 1000 || 0)); last = n
    t += dt; s.now = t
    o.onFrame?.(t)
    if (w) { g.setTransform(1, 0, 0, 1, 0, 0); least.v = 17 * s.W / cw; s.render(g, t, w, h); least.v = 0 }
    go()
  }
  const go = () => { if (!raf && !dead) raf = requestAnimationFrame(tick) }
  const ro = new ResizeObserver(() => { size(); go() }); ro.observe(cv)
  const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; last = performance.now(); go() }, { rootMargin: '80px' }); io.observe(cv)
  const vis = () => { last = performance.now(); go() }
  document.addEventListener('visibilitychange', vis)
  size(); void fonts().then(go)
  return () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis) }
}
/** 屏幕坐标 → 舞台坐标 */
export function toStage(cv: HTMLCanvasElement, s: Stage, e: { clientX: number; clientY: number }): [number, number] {
  const r = cv.getBoundingClientRect(), k = (r.width / s.W) * s.cam.k.at(s.clock)
  return [s.cam.x.at(s.clock) + (e.clientX - r.left - r.width / 2) / k, s.cam.y.at(s.clock) + (e.clientY - r.top - r.height / 2) / k]
}
