// 雕刻层：把「皮料 → 敷彩 → 镂空 → 描边」这套皮影工序变成 Canvas 原语。
// 浏览器和 Node（离线渲染视频）共用，所以画布由外部注入。

export type Ctx = CanvasRenderingContext2D
export type Cnv = HTMLCanvasElement

let factory: (w: number, h: number) => Cnv = (w, h) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
export const setCanvasFactory = (f: (w: number, h: number) => Cnv) => { factory = f }
export const makeCanvas = (w: number, h: number) => factory(Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h)))
export const P = (d: string) => new Path2D(d)

/** 皮影的染料。透光后会再乘上灯色，所以比看上去的要艳。 */
export const DYE = {
  ink: '#22100f',
  zhu: '#cf2a1b',
  zhuDeep: '#8f1512',
  qing: '#0b7a66',
  qingDeep: '#07493f',
  huang: '#eda41c',
  bai: '#fff4d6',
  skin: '#ffe9bf',
  zong: '#7a3b14',
  dian: '#1d4f86',
  fen: '#ee8a6a',
  hui: '#a99a86',
  raw: '#d99a4a',
} as const
export type Dye = string

export type Pattern =
  | 'scale' | 'snow' | 'coin' | 'plum' | 'lattice' | 'rain' | 'wave' | 'cloud' | 'stripe' | 'moon' | 'none'

/** 工序阶段：0 选皮（生皮剪影） 1 镂刻 2 敷彩 3 缀结（成品） */
export type Craft = 0 | 1 | 2 | 3

let craft: Craft = 3
export const withCraft = <T,>(c: Craft, fn: () => T): T => {
  const old = craft
  craft = c
  try { return fn() } finally { craft = old }
}
const tint = (dye: Dye): Dye => (craft >= 2 ? dye : DYE.raw)

export function hide(g: Ctx, p: Path2D, dye: Dye, alpha = 0.9) {
  g.save()
  g.globalAlpha = alpha
  g.fillStyle = tint(dye)
  g.fill(p)
  g.restore()
}

export function edge(g: Ctx, p: Path2D, w = 3, color: string = DYE.ink) {
  g.save()
  g.lineWidth = w
  g.lineJoin = 'round'
  g.lineCap = 'round'
  g.strokeStyle = craft >= 1 ? color : '#8a5a24'
  g.stroke(p)
  g.restore()
}

/** 贴着边走的一道色带 */
export function band(g: Ctx, p: Path2D, dye: Dye, w: number) {
  g.save()
  g.clip(p)
  g.lineWidth = w * 2
  g.strokeStyle = tint(dye)
  g.stroke(p)
  g.restore()
}

export function inside(g: Ctx, p: Path2D, fn: () => void) {
  g.save()
  g.clip(p)
  fn()
  g.restore()
}

/** 在当前图层上挖洞 */
export function cut(g: Ctx, fn: () => void, alpha = 0.92) {
  if (craft < 1) return
  g.save()
  g.globalCompositeOperation = 'destination-out'
  g.globalAlpha = alpha
  g.fillStyle = '#000'
  g.strokeStyle = '#000'
  g.lineCap = 'round'
  fn()
  g.restore()
}

/** 月牙：皮影最基本的一刀 */
export function crescent(g: Ctx, x: number, y: number, r: number, rot = 0, thick = 0.55) {
  g.save()
  g.translate(x, y)
  g.rotate(rot)
  g.beginPath()
  g.arc(0, 0, r, Math.PI * 1.08, Math.PI * 1.92)
  g.quadraticCurveTo(0, -r * (1 - thick) * 0.9, -r * Math.cos(Math.PI * 0.08), -r * Math.sin(Math.PI * 0.08))
  g.fill()
  g.restore()
}

export function drop(g: Ctx, x: number, y: number, len: number, w: number, rot = 0) {
  g.save()
  g.translate(x, y)
  g.rotate(rot)
  g.beginPath()
  g.moveTo(0, -len / 2)
  g.bezierCurveTo(w, 0, w * 0.8, len / 2, 0, len / 2)
  g.bezierCurveTo(-w * 0.8, len / 2, -w, 0, 0, -len / 2)
  g.fill()
  g.restore()
}

export function dot(g: Ctx, x: number, y: number, r: number) {
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.fill()
}

export function rosette(g: Ctx, x: number, y: number, r: number, n = 6, rot = 0) {
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * Math.PI * 2
    drop(g, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.78, r * 0.24, a - Math.PI / 2)
  }
  dot(g, x, y, r * 0.15)
}

export function coinCut(g: Ctx, x: number, y: number, r: number) {
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4
    crescent(g, x, y, r, a + Math.PI / 2, 0.38)
  }
  g.fillRect(x - r * 0.24, y - r * 0.24, r * 0.48, r * 0.48)
}

/** 祥云：两个卷加一条尾巴，用描线挖出来 */
export function cloudCut(g: Ctx, x: number, y: number, r: number, w = 2) {
  g.lineWidth = w
  g.beginPath()
  g.arc(x - r * 0.42, y, r * 0.34, Math.PI * 0.4, Math.PI * 2.05)
  g.arc(x + r * 0.38, y - r * 0.06, r * 0.42, Math.PI * 1.02, Math.PI * 2.6)
  g.stroke()
  g.beginPath()
  g.moveTo(x - r * 0.95, y + r * 0.42)
  g.quadraticCurveTo(x, y + r * 0.7, x + r * 1.0, y + r * 0.36)
  g.stroke()
}

export function pattern(g: Ctx, clip: Path2D, kind: Pattern, box: [number, number, number, number], s = 16, rot = 0) {
  if (kind === 'none' || craft < 1) return
  const [bx, by, bw, bh] = box
  g.save()
  g.clip(clip)
  cut(g, () => {
    const cx = bx + bw / 2, cy = by + bh / 2
    g.translate(cx, cy)
    g.rotate(rot)
    const R = Math.hypot(bw, bh) / 2 + s
    if (kind === 'stripe') {
      g.lineWidth = s * 0.16
      for (let x = -R; x < R; x += s * 0.62) { g.beginPath(); g.moveTo(x, -R); g.lineTo(x, R); g.stroke() }
      return
    }
    const rowH = kind === 'scale' || kind === 'wave' ? s * 0.62 : s * 0.92
    let row = 0
    for (let y = -R; y < R; y += rowH, row++) {
      const off = row % 2 ? s / 2 : 0
      for (let x = -R; x < R; x += s) {
        const px = x + off
        switch (kind) {
          case 'scale': crescent(g, px, y, s * 0.46, Math.PI, 0.42); break
          case 'snow': rosette(g, px, y, s * 0.46, 6, row); break
          case 'coin': coinCut(g, px, y, s * 0.42); break
          case 'plum': for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 - 1.57; dot(g, px + Math.cos(a) * s * 0.22, y + Math.sin(a) * s * 0.22, s * 0.105) } dot(g, px, y, s * 0.05); break
          case 'lattice': g.beginPath(); g.moveTo(px, y - s * 0.32); g.lineTo(px + s * 0.32, y); g.lineTo(px, y + s * 0.32); g.lineTo(px - s * 0.32, y); g.fill(); break
          case 'rain': drop(g, px, y, s * 0.72, s * 0.17); break
          case 'wave': crescent(g, px, y, s * 0.5, 0, 0.3); crescent(g, px, y, s * 0.27, 0, 0.45); break
          case 'cloud': cloudCut(g, px, y, s * 0.36, s * 0.09); break
          case 'moon': crescent(g, px, y, s * 0.36, row % 2 ? 0.5 : -0.5, 0.6); break
        }
      }
    }
  })
  g.restore()
}

/** 沿一条折线均匀打孔 */
export function beads(g: Ctx, pts: [number, number][], gap: number, r: number, kind: 'dot' | 'moon' | 'drop' = 'dot') {
  cut(g, () => {
    let carry = gap / 2
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i]
      const L = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax)
      let d = carry
      for (; d <= L; d += gap) {
        const x = ax + Math.cos(a) * d, y = ay + Math.sin(a) * d
        if (kind === 'dot') dot(g, x, y, r)
        else if (kind === 'moon') crescent(g, x, y, r, a, 0.5)
        else drop(g, x, y, r * 2.4, r * 0.8, a)
      }
      carry = d - L
    }
  })
}

/** 二次/三次贝塞尔取样，给 beads 用 */
export function curve(p: [number, number][], n = 14): [number, number][] {
  const out: [number, number][] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t
    if (p.length === 3) out.push([0, 1].map(k => u * u * p[0][k] + 2 * u * t * p[1][k] + t * t * p[2][k]) as [number, number])
    else out.push([0, 1].map(k => u ** 3 * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t ** 3 * p[3][k]) as [number, number])
  }
  return out
}

// ---------- 精灵缓存 ----------
export interface Part {
  /** 局部坐标包围盒 x,y,w,h */
  box: [number, number, number, number]
  draw: (g: Ctx) => void
}
export interface Sprite { img: Cnv; soft: Cnv; x: number; y: number; w: number; h: number }

const cache = new Map<string, Sprite>()
export function sprite(key: string, part: Part, res: number, stage: Craft = 3): Sprite {
  const k = `${key}@${res}#${stage}`
  const hit = cache.get(k)
  if (hit) return hit
  const [x, y, w, h] = part.box
  const img = makeCanvas(w * res, h * res)
  const g = img.getContext('2d')! as Ctx
  g.scale(res, res)
  g.translate(-x, -y)
  withCraft(stage, () => part.draw(g))
  // 软影：离开幕布时投下的虚影
  const pad = 14, sr = Math.min(res, 1) * 0.5
  const soft = makeCanvas((w + pad * 2) * sr, (h + pad * 2) * sr)
  const sg = soft.getContext('2d')! as Ctx
  sg.filter = `blur(${5 * sr}px)`
  sg.drawImage(img, pad * sr, pad * sr, w * sr, h * sr)
  sg.filter = 'none'
  sg.globalCompositeOperation = 'source-in'
  sg.fillStyle = '#6b2a10'
  sg.fillRect(0, 0, soft.width, soft.height)
  const s = { img, soft, x, y, w, h }
  cache.set(k, s)
  return s
}
export const clearSprites = () => cache.clear()

export function blit(g: Ctx, s: Sprite, depth = 0) {
  if (depth > 0) {
    const pad = 14
    g.save()
    g.globalAlpha *= 0.3
    g.drawImage(s.soft, s.x - pad + depth, s.y - pad + depth * 0.7, s.w + pad * 2, s.h + pad * 2)
    g.restore()
  }
  g.drawImage(s.img, s.x, s.y, s.w, s.h)
}
