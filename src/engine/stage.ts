import { makeCanvas, P, DYE, crescent, dot, type Cnv, type Ctx, type Craft } from './carve.ts'
import { drawHuman, basePose, POSE, type HumanPose, type Hand } from './human.ts'
import { HUMANS, type HumanId } from './cast.ts'
import { drawBeast, beastPose, type BeastId } from './beast.ts'
import { drawProp, type PropId } from './props.ts'
import { drawScreen, TONES, mixTone, type ToneName } from './screen.ts'

export const FONT = { show: '"WDXL Lubrifont SC", WDXL, sans-serif', read: '"Zhuque Fangsong", Zhuque, serif' }

// ---------- 缓动与轨道 ----------
export type Ease = (t: number) => number
export const E = {
  lin: (t: number) => t,
  io: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  out: (t: number) => 1 - (1 - t) ** 3,
  in: (t: number) => t * t * t,
  back: (t: number) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2 },
  spring: (t: number) => (t >= 1 ? 1 : 1 - Math.exp(-6 * t) * Math.cos(11 * t)),
}
export class Track {
  k: { t0: number; t1: number; from: number; to: number; e: Ease }[] = []
  v0: number
  constructor(v0: number) { this.v0 = v0 }
  at(t: number): number {
    let i = this.k.length - 1
    while (i >= 0 && this.k[i].t0 > t) i--
    if (i < 0) return this.v0
    const s = this.k[i]
    if (t >= s.t1) return s.to
    return s.from + (s.to - s.from) * s.e((t - s.t0) / (s.t1 - s.t0))
  }
  to(t0: number, to: number, dur: number, e: Ease = E.io) {
    if (t0 <= 0 && dur <= 0) { this.v0 = to; return }
    const from = this.at(t0)
    this.k.push({ t0, t1: t0 + Math.max(1e-4, dur), from, to, e })
    this.k.sort((a, b) => a.t0 - b.t0)
    if (this.k.length > 400) this.k.splice(0, 200)
  }
}

type Props = Record<string, number>
export abstract class Thing {
  s: Stage
  z: number
  tr: Record<string, Track> = {}
  constructor(s: Stage, z: number, init: Props) {
    this.s = s
    this.z = z
    for (const k in init) this.tr[k] = new Track(init[k])
    s.things.push(this)
  }
  v(k: string, t = this.s.clock) { return this.tr[k].at(t) }
  /** 从当前时刻起，把若干属性推到目标值 */
  to(p: Props, dur = 0.6, ease: Ease = E.io, delay = 0) {
    for (const k in p) (this.tr[k] ??= new Track(0)).to(this.s.now + delay, p[k], dur, ease)
    return this
  }
  set(p: Props, delay = 0) { return this.to(p, 0, E.lin, delay) }
  show(dur = 0.5, delay = 0) { return this.to({ a: 1 }, dur, E.out, delay) }
  hide(dur = 0.4, delay = 0) { return this.to({ a: 0 }, dur, E.io, delay) }
  abstract draw(g: Ctx, t: number): void
}

export interface HumanOpts { x?: number; y?: number; k?: number; face?: 1 | -1; pose?: string; z?: number; a?: number; voice?: string; rods?: boolean; craft?: Craft }
export class Human extends Thing {
  id: HumanId
  voice: string
  hands: { t: number; f?: Hand; b?: Hand }[] = []
  props: { t: number; f?: PropId | null; b?: PropId | null; k?: number; rot?: number }[] = []
  seed: number
  rods: boolean
  craft: Craft
  constructor(s: Stage, id: HumanId, o: HumanOpts = {}) {
    const pose = { ...basePose(), ...POSE[o.pose ?? 'stand'] } as HumanPose
    super(s, o.z ?? 10, { x: o.x ?? 960, y: o.y ?? s.floor, k: o.k ?? 1.16, face: o.face ?? 1, a: o.a ?? 1, gait: 0, stride: 0, explode: 0, shake: 0, ...pose })
    this.id = id
    this.voice = o.voice ?? id
    this.seed = [...id].reduce((a, c) => a + c.charCodeAt(0), 0) + s.things.length * 3.7
    this.rods = o.rods ?? true
    this.craft = o.craft ?? 3
  }
  pose(name: string, dur = 0.5, delay = 0, ease: Ease = E.back) {
    const p = { ...POSE.stand, ...POSE[name] } as Props
    return this.to(p, dur, ease, delay)
  }
  hand(f?: Hand, b?: Hand, delay = 0) { this.hands.push({ t: this.s.now + delay, f, b }); return this }
  hold(f: PropId | null, k = 0.5, rot = 0, delay = 0) { this.props.push({ t: this.s.now + delay, f, k, rot }); return this }
  face(d: 1 | -1, dur = 0.35, delay = 0) { return this.to({ face: d }, dur, E.io, delay) }
  walk(x: number, dur = 1.4, delay = 0) {
    const t0 = this.s.now + delay
    const from = this.tr.x.at(t0), dir = x >= from ? 1 : -1
    if (Math.sign(this.tr.face.at(t0)) !== dir && Math.abs(x - from) > 20) this.face(dir as 1 | -1, 0.25, delay)
    this.tr.x.to(t0, x, dur, E.io)
    this.tr.gait.to(t0, this.tr.gait.at(t0) + Math.abs(x - from) / 62, dur, E.io)
    this.tr.stride.to(t0, 1, 0.2, E.out)
    this.tr.stride.to(t0 + dur - 0.25, 0, 0.3, E.io)
    return this
  }
  draw(g: Ctx, t: number) {
    const v = (k: string) => this.tr[k].at(t)
    const a = v('a')
    if (a < 0.01) return
    const p = {} as HumanPose
    for (const k of Object.keys(basePose()) as (keyof HumanPose)[]) p[k] = v(k)
    const s = this.seed
    if (this.s.calm) t = 0
    p.lean += Math.sin(t * 1.5 + s) * 0.9
    p.head += Math.sin(t * 1.1 + s * 2) * 1.6
    p.aF += Math.sin(t * 1.3 + s) * 1.6; p.eF += Math.sin(t * 1.7 + s) * 2
    p.aB += Math.sin(t * 1.2 + s + 1) * 1.6
    p.skirt += Math.sin(t * 1.4 + s) * 0.8
    const st = v('stride'), gp = v('gait')
    if (st > 0.01) {
      p.lF += Math.sin(gp) * 24 * st; p.kF -= Math.max(0, Math.cos(gp)) * 34 * st
      p.lB -= Math.sin(gp) * 24 * st; p.kB -= Math.max(0, -Math.cos(gp)) * 34 * st
      p.aF -= Math.sin(gp) * 12 * st; p.aB += Math.sin(gp) * 12 * st
      p.hop += Math.abs(Math.sin(gp)) * 9 * st; p.skirt += Math.sin(gp) * 5 * st
    }
    // 说话时：点头、手上带戏
    const talk = this.s.calm ? 0 : this.s.talking(this.voice, t)
    if (talk > 0) {
      p.head += (Math.sin(t * 9 + s) * 3.4 + Math.sin(t * 5.3) * 2.4) * talk
      p.aF += Math.sin(t * 4.1 + s) * 6 * talk; p.eF += Math.sin(t * 5.2) * 9 * talk
      p.hF += Math.sin(t * 6.2) * 9 * talk; p.lean += Math.sin(t * 3.2) * 1.6 * talk
    }
    const h = lastOf(this.hands, t), pr = lastOf(this.props, t)
    const f = v('face'), k = v('k')
    g.save()
    g.globalAlpha *= a
    g.translate(v('x') + Math.sin(t * 60) * v('shake'), v('y'))
    g.scale(k * (Math.abs(f) < 0.08 ? 0.08 * Math.sign(f || 1) : f), k)
    const held = pr?.f
    drawHuman(g, this.id, HUMANS[this.id], p, {
      res: this.s.res, craft: this.craft, depth: 6, rods: this.rods && v('explode') < 0.05, rodTo: this.s.rodY(g), handF: h?.f ?? (held ? 'fist' : 'open'), handB: h?.b ?? 'open', explode: v('explode'),
      propF: held ? q => { q.save(); q.translate(2, 12); const m = q.getTransform(), th = m.a * m.d - m.b * m.c < 0 ? Math.atan2(m.b, -m.a) : Math.atan2(m.b, m.a); q.rotate(-th + ((pr!.rot ?? 0) * Math.PI) / 180); if (held === 'bucket') q.translate(0, 74 * (pr!.k ?? 0.5)); q.scale(pr!.k ?? 0.5, pr!.k ?? 0.5); drawProp(q, held, { res: this.s.res }); q.restore() } : undefined,
    })
    g.restore()
  }
}
const lastOf = <T extends { t: number }>(a: T[], t: number): T | undefined => { let r: T | undefined; for (const x of a) if (x.t <= t) r = x; return r }

export class Beast extends Thing {
  id: BeastId
  running = false
  constructor(s: Stage, id: BeastId, o: { x?: number; y?: number; k?: number; face?: 1 | -1; z?: number; a?: number; flap?: number } = {}) {
    super(s, o.z ?? 9, { x: o.x ?? 960, y: o.y ?? s.floor, k: o.k ?? 1, face: o.face ?? 1, a: o.a ?? 1, gait: 0, head: 0, flap: o.flap ?? 0, hop: 0, tail: 0, fly: 0, rot: 0 })
    this.id = id
  }
  walk(x: number, dur = 1.4, delay = 0, ease: Ease = E.io) {
    const t0 = this.s.now + delay, from = this.tr.x.at(t0)
    if (Math.abs(x - from) > 20) this.to({ face: x >= from ? 1 : -1 }, 0.2, E.io, delay)
    this.tr.x.to(t0, x, dur, ease)
    this.tr.gait.to(t0, this.tr.gait.at(t0) + Math.abs(x - from) / 60, dur, ease)
    return this
  }
  draw(g: Ctx, t: number) {
    const v = (k: string) => this.tr[k].at(t)
    const a = v('a'); if (a < 0.01) return
    const p = beastPose(), fly = v('fly')
    p.gait = v('gait'); p.head = v('head') + Math.sin(t * 1.4 + this.z) * 2; p.tail = v('tail') + Math.sin(t * 1.9) * 7; p.hop = v('hop'); p.flap = v('flap') + Math.sin(t * 9) * 34 * fly
    g.save(); g.globalAlpha *= a; g.translate(v('x'), v('y') + Math.sin(t * 9 + 1) * 8 * fly); g.rotate(v('rot') * Math.PI / 180); const f = v('face'); g.scale(v('k') * (Math.abs(f) < .08 ? .08 : f), v('k'))
    drawBeast(g, this.id, p, { res: this.s.res, depth: 5 }); g.restore()
  }
}
export class Prop extends Thing {
  id: PropId
  constructor(s: Stage, id: PropId, o: { x?: number; y?: number; k?: number; z?: number; a?: number; rot?: number; flip?: boolean } = {}) {
    super(s, o.z ?? 5, { x: o.x ?? 960, y: o.y ?? s.floor, k: o.k ?? 1, a: o.a ?? 1, rot: o.rot ?? 0, sx: o.flip ? -1 : 1, sway: 0 })
    this.id = id
  }
  draw(g: Ctx, t: number) {
    const v = (k: string) => this.tr[k].at(t)
    const a = v('a'); if (a < 0.01) return
    g.save(); g.globalAlpha *= a; g.translate(v('x'), v('y')); g.rotate(((v('rot') + Math.sin(t * 2.1 + this.z) * v('sway')) * Math.PI) / 180); g.scale(v('k') * v('sx'), v('k'))
    drawProp(g, this.id, { res: this.s.res, depth: 5 }); g.restore()
  }
}
export interface TextOpts { x?: number; y?: number; size?: number; color?: string; z?: number; a?: number; font?: 'show' | 'read'; align?: CanvasTextAlign; vertical?: boolean; carve?: boolean; gap?: number; plate?: string; light?: boolean }
export class Text extends Thing {
  text: string
  o: TextOpts
  constructor(s: Stage, text: string, o: TextOpts = {}) {
    super(s, o.z ?? 40, { x: o.x ?? 960, y: o.y ?? 200, k: 1, a: o.a ?? 0, rot: 0, n: 1e4 })
    this.text = text
    this.o = o
  }
  pop(delay = 0) { this.set({ k: 0.6 }, delay); this.to({ k: 1 }, 0.5, E.back, delay); return this.to({ a: 1 }, 0.2, E.out, delay) }
  draw(g: Ctx, t: number) {
    const a = this.tr.a.at(t); if (a < 0.01) return
    const o = this.o, size = o.size ?? 64
    g.save(); g.globalAlpha *= a; g.translate(this.tr.x.at(t), this.tr.y.at(t)); g.rotate(this.tr.rot.at(t) * Math.PI / 180); const k = this.tr.k.at(t); g.scale(k, k)
    drawText(g, this.text.slice(0, Math.floor(this.tr.n.at(t))), size, o)
    g.restore()
  }
}
/** 屏幕很小的时候，把台上的小字适当放大（最多三成半） */
export const least = { v: 0 }
export function drawText(g: Ctx, text: string, size: number, o: TextOpts) {
  if (size < least.v) size = Math.min(least.v, size * 1.35)
  g.font = `${size}px ${FONT[o.font ?? 'show']}`
  g.textAlign = o.align ?? 'center'
  g.textBaseline = 'middle'
  g.fillStyle = o.color ?? DYE.ink
  const lines = text.split('\n')
  const gap = o.gap ?? 1.24
  if (o.plate) {
    const w = o.vertical ? size * 1.5 * lines.length : Math.max(...lines.map(l => g.measureText(l).width)) + size * 1.1
    const h = o.vertical ? size * 1.08 * Math.max(...lines.map(l => l.length)) + size * .8 : size * gap * (lines.length - 1) + size * 1.55
    const x = o.align === 'left' ? -size * .55 : -w / 2
    const p = notch(x, -h / 2, w, h, size * 0.26)
    g.save(); g.fillStyle = o.plate; g.globalAlpha *= .95; g.fill(p); g.lineWidth = Math.max(2.4, size * .055); g.strokeStyle = DYE.ink; g.stroke(p)
    g.restore()
  }
  if (o.vertical) {
    lines.forEach((l, c) => { const x = ((lines.length - 1) / 2 - c) * size * 1.4;[...l].forEach((ch, i) => g.fillText(ch, x, (i - (l.length - 1) / 2) * size * 1.08)) })
  } else lines.forEach((l, i) => g.fillText(l, 0, (i - (lines.length - 1) / 2) * size * gap))
  if (o.carve) {
    g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .85
    const n = o.vertical ? Math.max(...lines.map(l => l.length)) : text.length
    const span = size * 1.08
    for (let i = 0; i < n * 3; i++) for (let j = 0; j < 3; j++) { const u = (i - n * 1.5 + .5) * span / 3, w = (j - 1) * size * .32; crescent(g, o.vertical ? w : u, o.vertical ? u : w, size * .05, (i + j) % 2 ? .6 : -.5, .5) }
    g.restore()
  }
}
/** 委角矩形：四角内凹 */
export const notch = (x: number, y: number, w: number, h: number, r: number) => P(`M ${x + r},${y} L ${x + w - r},${y} A ${r} ${r} 0 0 0 ${x + w},${y + r} L ${x + w},${y + h - r} A ${r} ${r} 0 0 0 ${x + w - r},${y + h} L ${x + r},${y + h} A ${r} ${r} 0 0 0 ${x},${y + h - r} L ${x},${y + r} A ${r} ${r} 0 0 0 ${x + r},${y} Z`)

export interface MatrixOpts { x?: number; y?: number; w?: number; h?: number; rows: string[]; cols: string[]; pay: [number, number][][]; a?: number; z?: number; rowName?: string; colName?: string; labels?: string[][] }
/** 窗棂矩阵：红方选行，青方选列 */
export class Matrix extends Thing {
  o: MatrixOpts
  constructor(s: Stage, o: MatrixOpts) {
    super(s, o.z ?? 20, { x: o.x ?? 960, y: o.y ?? 420, k: 1, a: o.a ?? 0, row: -1, rowA: 0, col: -1, colA: 0, num: 1, dim: 0 })
    this.o = o
    o.rows.forEach((_, r) => o.cols.forEach((_, c) => { this.tr[`L${r}${c}`] = new Track(0); this.tr[`N${r}${c}`] = new Track(1); this.tr[`S${r}${c}`] = new Track(0) }))
    s.lights.push((g, t) => this.light(g, t))
  }
  get W() { return this.o.w ?? 520 }
  get H() { return this.o.h ?? 380 }
  lit(r: number, c: number, on = 1, dur = 0.4, delay = 0) { return this.to({ [`L${r}${c}`]: on }, dur, E.out, delay) }
  only(r: number, c: number, delay = 0) { this.o.rows.forEach((_, i) => this.o.cols.forEach((_, j) => this.lit(i, j, i === r && j === c ? 1 : 0, 0.35, delay))); return this }
  none(delay = 0) { return this.only(-1, -1, delay) }
  stamp(r: number, c: number, on = 1, delay = 0) { return this.to({ [`S${r}${c}`]: on }, 0.4, E.back, delay) }
  nums(on: number, delay = 0) { this.o.rows.forEach((_, i) => this.o.cols.forEach((_, j) => this.to({ [`N${i}${j}`]: on }, 0.3, E.out, delay + (on ? (i * 2 + j) * 0.25 : 0)))); return this }
  cell(r: number, c: number): [number, number, number, number] { const w = this.W / this.o.cols.length, h = this.H / this.o.rows.length; return [-this.W / 2 + c * w, -this.H / 2 + r * h, w, h] }
  light(g: Ctx, t: number) {
    const a = this.tr.a.at(t); if (a < 0.01) return
    this.o.rows.forEach((_, r) => this.o.cols.forEach((_, c) => {
      const L = this.tr[`L${r}${c}`].at(t) * a; if (L < 0.01) return
      const [x, y, w, h] = this.cell(r, c), k = this.tr.k.at(t), cx = this.tr.x.at(t) + (x + w / 2) * k, cy = this.tr.y.at(t) + (y + h / 2) * k
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, w * .8 * k); gr.addColorStop(0, `rgba(255,255,240,${.95 * L})`); gr.addColorStop(.6, `rgba(255,250,214,${.8 * L})`); gr.addColorStop(1, 'rgba(255,240,180,0)')
      g.fillStyle = gr; g.fillRect(cx - w * k, cy - h * k, w * 2 * k, h * 2 * k)
    }))
  }
  draw(g: Ctx, t: number) {
    const a = this.tr.a.at(t); if (a < 0.01) return
    const { rows, cols, pay } = this.o, W = this.W, H = this.H, k = this.tr.k.at(t)
    g.save(); g.globalAlpha *= a; g.translate(this.tr.x.at(t), this.tr.y.at(t)); g.scale(k, k)
    const cw = W / cols.length, ch = H / rows.length, fs = Math.min(cw, ch) * 0.36
    let any = 0
    rows.forEach((_, r) => cols.forEach((_, c) => { any = Math.max(any, this.tr[`L${r}${c}`].at(t)) }))
    rows.forEach((_, r) => cols.forEach((_, c) => {
      const [x, y, w, h] = this.cell(r, c), L = this.tr[`L${r}${c}`].at(t), n = this.tr[`N${r}${c}`].at(t), S = this.tr[`S${r}${c}`].at(t)
      g.save(); g.globalAlpha *= .16 + .3 * any * (1 - L); g.fillStyle = '#a4571d'; g.fillRect(x, y, w, h); g.restore()
      // 角花
      g.save(); g.strokeStyle = 'rgba(34,16,15,.5)'; g.lineWidth = 2.4; for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X = x + (sx ? w - 7 : 7), Y = y + (sy ? h - 7 : 7), d = Math.min(w, h) * .14; g.beginPath(); g.moveTo(X, Y + (sy ? -d : d)); g.lineTo(X + (sx ? -d : d) * .45, Y + (sy ? -d : d) * .45); g.lineTo(X + (sx ? -d : d), Y); g.stroke() } g.restore()
      if (n > .01) {
        g.save(); g.globalAlpha *= n; g.font = `${fs}px ${FONT.show}`; g.textAlign = 'center'; g.textBaseline = 'middle'
        g.fillStyle = DYE.zhuDeep; g.fillText(fmt(pay[r][c][0]), x + w * .29, y + h * .64); g.fillStyle = DYE.qingDeep; g.fillText(fmt(pay[r][c][1]), x + w * .71, y + h * .36)
        g.strokeStyle = 'rgba(34,16,15,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + w * .36, y + h * .26); g.lineTo(x + w * .64, y + h * .74); g.stroke(); g.restore()
      }
      if (S > .01) { g.save(); g.globalAlpha *= Math.min(1, S); g.translate(x + w * .84, y + h * .82); g.rotate(-.16); g.scale(2 - S, 2 - S); const q = notch(-26, -26, 52, 52, 7); g.fillStyle = DYE.zhu; g.fill(q); g.globalCompositeOperation = 'destination-out'; g.font = `36px ${FONT.show}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('稳', 0, 1); g.restore() }
    }))
    g.strokeStyle = DYE.ink; g.lineWidth = 7; g.lineCap = 'square'
    for (let i = 1; i < cols.length; i++) { g.beginPath(); g.moveTo(-W / 2 + i * cw, -H / 2); g.lineTo(-W / 2 + i * cw, H / 2); g.stroke() }
    for (let i = 1; i < rows.length; i++) { g.beginPath(); g.moveTo(-W / 2, -H / 2 + i * ch); g.lineTo(W / 2, -H / 2 + i * ch); g.stroke() }
    g.lineWidth = 13; g.strokeRect(-W / 2, -H / 2, W, H); g.strokeStyle = DYE.huang; g.lineWidth = 2.4; g.strokeRect(-W / 2, -H / 2, W, H)
    const ls = Math.min(46, ch * .28)
    g.font = `${ls}px ${FONT.show}`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = DYE.qingDeep; cols.forEach((s, c) => g.fillText(s, -W / 2 + (c + .5) * cw, -H / 2 - ls * .95))
    g.fillStyle = DYE.zhuDeep; g.textAlign = 'right'; rows.forEach((s, r) => g.fillText(s, -W / 2 - ls * .6, -H / 2 + (r + .5) * ch))
    g.font = `${ls * .66}px ${FONT.show}`
    if (this.o.colName) { g.fillStyle = DYE.qingDeep; g.textAlign = 'center'; g.fillText(this.o.colName, 0, -H / 2 - ls * 2) }
    if (this.o.rowName) { g.fillStyle = DYE.zhuDeep; g.textAlign = 'right'; g.fillText(this.o.rowName, -W / 2 - ls * .6, -H / 2 - ls * .95) }
    g.restore()
  }
}
export const fmt = (n: number) => (Number.isInteger(n) ? String(n).replace('-', '−') : n.toFixed(1).replace('-', '−'))

/** 自定义图形：图表、树、红线……都用它 */
export class Custom extends Thing {
  fn: (g: Ctx, t: number, v: (k: string) => number) => void
  constructor(s: Stage, fn: Custom['fn'], init: Props = {}, z = 15) { super(s, z, { a: 0, x: 0, y: 0, p: 0, ...init }); this.fn = fn }
  draw(g: Ctx, t: number) { const a = this.tr.a.at(t); if (a < .01) return; g.save(); g.globalAlpha *= a; g.translate(this.tr.x.at(t), this.tr.y.at(t)); this.fn(g, t, k => this.tr[k].at(t)); g.restore() }
}

export type Sfx = 'clap' | 'gong' | 'drum' | 'coin' | 'pluck' | 'whoosh' | 'bell' | 'rim' | 'roll' | 'sad'

export class Stage {
  W = 1920
  H = 930
  floor = 846
  /** 当前绘制时刻 */
  clock = 0
  /** 写入关键帧的时刻：离线脚本里是游标，实时模式里等于 clock */
  now = 0
  live = false
  /** 减弱动态：关掉影人的呼吸和摇摆 */
  calm = false
  res = 1.5
  things: Thing[] = []
  lights: ((g: Ctx, t: number) => void)[] = []
  lamp = { x: new Track(0.5), y: new Track(0.42), power: new Track(1), mix: new Track(1) }
  cam = { x: new Track(960), y: new Track(465), k: new Track(1) }
  tones: { t: number; from: ToneName; to: ToneName }[] = [{ t: 0, from: 'lamp', to: 'lamp' }]
  sfx: { t: number; k: Sfx; v: number }[] = []
  onSfx?: (k: Sfx, v: number) => void
  speech: { who: string; t0: number; t1: number }[] = []
  private layer: Cnv | null = null

  talking(who: string, t: number) { for (const s of this.speech) if (s.who === who && t >= s.t0 && t <= s.t1) return Math.min(1, (t - s.t0) * 5, (s.t1 - t) * 5); return 0 }
  rodY(g: Ctx) { const m = g.getTransform(); return m.f > 0 ? 1e4 > 0 ? this.rodBottom : 0 : 0 }
  rodBottom = 1200
  human(id: HumanId, o?: HumanOpts) { return new Human(this, id, o) }
  beast(id: BeastId, o?: ConstructorParameters<typeof Beast>[2]) { return new Beast(this, id, o) }
  prop(id: PropId, o?: ConstructorParameters<typeof Prop>[2]) { return new Prop(this, id, o) }
  text(s: string, o?: TextOpts) { return new Text(this, s, o) }
  matrix(o: MatrixOpts) { return new Matrix(this, o) }
  custom(fn: Custom['fn'], init?: Props, z?: number) { return new Custom(this, fn, init, z) }
  play(k: Sfx, v = 1, delay = 0) { if (this.live) this.onSfx?.(k, v); else this.sfx.push({ t: this.now + delay, k, v }) }
  tone(to: ToneName, dur = 1) { const last = this.tones[this.tones.length - 1]; this.tones.push({ t: this.now, from: last.to, to }); this.lamp.mix.to(this.now, 0, 0); this.lamp.mix.to(this.now + .001, 1, dur) }
  light(p: { x?: number; y?: number; power?: number }, dur = 0.8, delay = 0) { for (const k in p) this.lamp[k as 'x'].to(this.now + delay, p[k as 'x']!, dur) }
  camera(p: { x?: number; y?: number; k?: number }, dur = 1, delay = 0) { for (const k in p) this.cam[k as 'x'].to(this.now + delay, p[k as 'x']!, dur) }
  /** 暗场换景 */
  blackout(fn: () => void, dur = 0.9) {
    this.light({ power: 0.1 }, dur / 2)
    const n = this.now; this.now = n + dur / 2; fn(); this.light({ power: 1 }, dur / 2, 0.05); this.now = n
  }
  /** 场上全体隐去（换景用） */
  clear(keep: Thing[] = [], dur = 0) { for (const x of this.things) if (!keep.includes(x) && x.tr.a) x.tr.a.to(this.now, 0, dur) }
  remove(x: Thing) { this.things = this.things.filter(y => y !== x) }

  render(g: Ctx, t: number, w: number, h: number) {
    this.clock = t
    const s = w / this.W
    const m = lastOf(this.tones, t)!
    const tone = mixTone(TONES[m.from], TONES[m.to], this.lamp.mix.at(t))
    drawScreen(g, w, h, { tone, lx: this.lamp.x.at(t), ly: this.lamp.y.at(t), power: this.lamp.power.at(t), flick: Math.sin(t * 7.3) * 0.5 + Math.sin(t * 17.1) * 0.3 + Math.sin(t * 2.3) * .6 })
    const ck = this.cam.k.at(t) * s, cx = this.cam.x.at(t), cy = this.cam.y.at(t)
    const world = (q: Ctx) => q.setTransform(ck, 0, 0, ck, w / 2 - cx * ck, h / 2 - cy * ck)
    const base = g.getTransform()
    if (!this.layer || this.layer.width !== Math.ceil(w) || this.layer.height !== Math.ceil(h)) this.layer = makeCanvas(w, h)
    const L = this.layer.getContext('2d')! as Ctx
    this.rodBottom = h + 20
    g.save(); world(g); for (const f of this.lights) f(g, t); g.restore()
    L.setTransform(1, 0, 0, 1, 0, 0); L.clearRect(0, 0, w, h); world(L)
    for (const x of [...this.things].sort((a, b) => a.z - b.z)) x.draw(L, t)
    g.setTransform(base)
    g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(this.layer, 0, 0, w, h); g.restore()
  }
}

/** 软光斑（月亮、火、宝物） */
export const halo = (s: Stage, get: (t: number) => [number, number, number, number], color = '255,252,226') => s.lights.push((g, t) => {
  const [x, y, r, a] = get(t); if (a <= 0.01 || r <= 0) return
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${color},${a})`); gr.addColorStop(.45, `rgba(${color},${a * .7})`); gr.addColorStop(1, `rgba(${color},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2)
})
void dot
