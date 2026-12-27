import { Stage, Text, Thing, FONT, notch, drawText, type Sfx } from './stage.ts'
import { drawFrame } from './screen.ts'
import { DYE, type Ctx } from './carve.ts'

export type Voice = 'lao' | 'zhu' | 'qing' | 'jing' | 'chou' | 'wa' | 'sheng'
export interface Line { who: Voice; text: string; t0: number; dur: number; as?: string }

/** 估算时长：还没有配音时先用它排练 */
export const estimate = (s: string) => 0.35 + [...s.replace(/<[^>]+>/g, '')].reduce((a, c) => a + (/[，、：；]/.test(c) ? 0.2 : /[。？！…]/.test(c) ? 0.34 : 0.205), 0)
export const lineKey = (who: string, text: string) => `${who}|${text}`

export const COVER = 1.2

/** 一折戏：台词推动时间轴 */
export class Show extends Stage {
  id: string
  title: string
  concept: string
  lines: Line[] = []
  chapters: { t: number; name: string }[] = []
  dur: (who: Voice, text: string) => number
  coverUntil = COVER
  constructor(id: string, title: string, concept: string, dur?: (who: Voice, text: string) => number) {
    super()
    this.id = id
    this.title = title
    this.concept = concept
    this.dur = dur ?? ((_, t) => estimate(t))
  }
  /** 一句台词。fn 里可以安排这句话期间的动作，用 at() 错开 */
  say(who: Voice, text: string, fn?: (d: number) => void, o: { gap?: number; as?: string } = {}) {
    const d = this.dur(who, text)
    this.lines.push({ who, text, t0: this.now, dur: d, as: o.as })
    this.speech.push({ who: o.as ?? who, t0: this.now, t1: this.now + d })
    const n = this.now
    fn?.(d)
    this.now = n + d + (o.gap ?? 0.28)
    return this
  }
  wait(s: number, fn?: () => void) { const n = this.now; fn?.(); this.now = n + s; return this }
  at(off: number, fn: () => void) { const n = this.now; this.now = n + off; fn(); this.now = n }
  chapter(name: string) { this.chapters.push({ t: this.now, name }) }
  hit(k: Sfx, off = 0, v = 1) { this.play(k, v, off) }

  /** 片头：第一帧就是封面，停一拍再开锣 */
  open(cast: Thing[], o: { x?: number; y?: number } = {}) {
    const x = o.x ?? 1560
    const t = new Text(this, this.title, { x, y: o.y ?? 470, size: this.title.length > 4 ? 124 : 150, vertical: true, carve: true, a: 1, z: 60, color: DYE.zhuDeep })
    const c = new Text(this, this.concept, { x: x - (this.title.length > 4 ? 142 : 160), y: (o.y ?? 470) + 24, size: 46, vertical: true, a: 1, z: 60, color: DYE.qingDeep, font: 'show' })
    void cast
    this.now = COVER
    this.play('gong', 1)
    const n = this.now
    this.now = n + 1.1
    t.to({ a: 0, y: (o.y ?? 470) - 40 }, .6); c.to({ a: 0 }, .4)
    this.now = n + 1.7
    return { t, c }
  }
  /** 片尾：一句话带走 */
  close(moral: string) {
    const n = this.now
    this.light({ power: .82 }, 1)
    this.now = n + 2.2
    void moral
  }
  get total() { return this.now }

  /** 完整画面：幕布 + 台口 + 字幕 */
  frame(g: Ctx, t: number, W = 1920, H = 1080) {
    const k = W / 1920, sh = 930 * k
    g.save()
    this.render(g, t, W, sh)
    g.restore()
    drawFrame(g, W, sh, k)
    g.fillStyle = '#3a0c1a'; g.fillRect(0, sh, W, H - sh)
    g.fillStyle = '#7d2a1c'; g.fillRect(0, sh, W, 12 * k)
    g.fillStyle = '#e8a63a'; g.fillRect(0, sh + 12 * k, W, 3 * k)
    const ln = this.lines.find(l => t >= l.t0 - 0.05 && t <= l.t0 + l.dur + 0.2)
    if (ln && t > this.coverUntil - .1) {
      const parts = splitSub(ln.text), n = parts.reduce((a, p) => a + p.length, 0)
      let acc = 0, cur = parts[0]
      for (const p of parts) { if (t >= ln.t0 + (acc / n) * ln.dur) cur = p; acc += p.length }
      g.save(); g.scale(k, k); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `46px ${FONT.read}`
      g.fillStyle = ln.who === 'lao' ? '#ffe7ae' : ln.who === 'zhu' || ln.who === 'jing' ? '#ffb59a' : ln.who === 'qing' ? '#a5e6cf' : '#ffd07a'
      g.fillText(cur.replace(/[，。；、]$/, ''), 960, 1012); g.restore()
    }
  }
}
export function splitSub(s: string): string[] {
  const c = s.replace(/<[^>]+>/g, '')
  const seg = c.match(/[^，。？！；：…]+[，。？！；：…”」]*/g) ?? [c]
  const out: string[] = []
  for (const p of seg) { const l = out[out.length - 1]; if (l && (l + p).length <= 24) out[out.length - 1] = l + p; else out.push(p) }
  return out
}
export { notch, drawText, DYE }
