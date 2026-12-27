import {
  P, DYE, hide, edge, band, cut, pattern, beads, curve, inside, crescent, dot, drop, rosette, coinCut, cloudCut,
  sprite, blit, type Ctx, type Part, type Pattern, type Dye, type Craft,
} from './carve.ts'

export type Face = 'sheng' | 'dan' | 'lao' | 'chou' | 'jing' | 'wa'
export type Hat =
  | 'luomao' | 'flower' | 'turban' | 'crown' | 'wusha' | 'guanjin' | 'general' | 'monk' | 'straw' | 'topknot' | 'scholar' | 'bun' | 'none'
export type Beard = 'none' | 'san' | 'full' | 'white' | 'stub'
export type Hand = 'open' | 'point' | 'fist' | 'palm'

export interface HumanSpec {
  kind: 'human'
  face: Face
  faceDye?: Dye
  /** 花脸的勾画色 */
  mark?: Dye
  hat: Hat
  hatDye?: Dye
  hatTrim?: Dye
  beard?: Beard
  robe: Dye
  trim: Dye
  pattern: Pattern
  hem?: Pattern
  cut: 'long' | 'short' | 'armor' | 'bare'
  sleeve?: 'wide' | 'tight' | 'water'
  belt?: Dye
  fat?: number
  scale?: number
  flags?: boolean
}

export interface HumanPose {
  lean: number; head: number; hop: number; skirt: number
  aF: number; eF: number; hF: number
  aB: number; eB: number; hB: number
  lF: number; kF: number; lB: number; kB: number
}
export const POSE: Record<string, Partial<HumanPose>> = {
  stand: { lean: 0, head: 0, hop: 0, skirt: 0, aF: 16, eF: 38, hF: 0, aB: -6, eB: 30, hB: 0, lF: 3, kF: 0, lB: -4, kB: 0 },
  bow: { lean: 24, head: 14, aF: 52, eF: 62, hF: 0, aB: 46, eB: 66, hB: 0 },
  point: { lean: 5, head: -3, aF: 84, eF: 6, hF: 0, aB: -22, eB: 46 },
  raise: { lean: -5, head: -12, aF: 148, eF: 14, aB: -18, eB: 40 },
  cheer: { lean: -6, head: -14, aF: 152, eF: 22, aB: 138, eB: 26 },
  think: { lean: 3, head: 9, aF: 40, eF: 108, hF: 20, aB: 14, eB: 74 },
  sad: { lean: 14, head: 24, aF: 6, eF: 10, aB: 2, eB: 8 },
  refuse: { lean: -9, head: -7, aF: 70, eF: 42, hF: -50, aB: -24, eB: 26 },
  offer: { lean: 8, head: 2, aF: 58, eF: 32, hF: 20, aB: 40, eB: 48, hB: 20 },
  sneak: { lean: 20, head: -8, aF: 46, eF: 96, aB: 28, eB: 100, lF: 20, kF: -34, lB: -8, kB: -24 },
  proud: { lean: -9, head: -9, aF: 26, eF: 76, aB: -34, eB: 64 },
  shock: { lean: -14, head: -10, aF: 98, eF: 52, hF: -30, aB: 76, eB: 56, hB: -30 },
  kneel: { lean: 9, head: 9, hop: -92, aF: 30, eF: 52, aB: 20, eB: 56, lF: 78, kF: -84, lB: 8, kB: -94 },
  hold: { lean: 0, head: 0, aF: 38, eF: 74, hF: 0, aB: 28, eB: 78 },
  whisper: { lean: 17, head: 9, aF: 62, eF: 112, hF: 10, aB: -8, eB: 28 },
  wait: { lean: -2, head: 2, aF: 26, eF: 92, aB: 18, eB: 90 },
}
export const basePose = (): HumanPose => ({ ...(POSE.stand as HumanPose) })

// ---------------- 头 ----------------
const FACE = 'M -8,-96 L 25,-91 C 29,-84 31,-76 34,-69 L 49,-49 C 49,-45 44,-45 40,-44.500 C 40,-42 44,-40 43,-37.500 C 42,-36 40,-36 40.500,-34.500 C 43,-33 41,-29 38.500,-28.500 C 39,-22 37,-15 29,-11 C 20,-7 9,-8 2,-14 L -1,6 L -19,6 C -19,-8 -23,-18 -26,-32 C -31,-60 -27,-88 -8,-96 Z'

function drawFace(g: Ctx, s: HumanSpec) {
  const f = P(FACE)
  const pale = s.face !== 'jing'
  hide(g, f, s.faceDye ?? (pale ? DYE.skin : DYE.zhu), pale ? 0.6 : 0.95)
  if (s.face === 'jing') {
    // 花脸：眼窝、额纹、颊纹分色勾画
    const m = s.mark ?? DYE.ink
    inside(g, f, () => {
      hide(g, P('M -2,-70 C 8,-88 28,-86 36,-70 C 30,-54 10,-52 -2,-70 Z'), m, 0.95)
      hide(g, P('M 30,-52 C 20,-44 14,-26 24,-10 L 44,-14 L 46,-40 Z'), m, 0.95)
      hide(g, P('M 6,-98 C 10,-88 20,-84 28,-88 L 28,-100 Z'), DYE.huang, 0.95)
      hide(g, P('M -24,-52 C -10,-54 2,-40 -2,-20 C -12,-14 -22,-26 -26,-40 Z'), DYE.bai, 0.9)
    })
    cut(g, () => {
      const eye = P('M 5,-68 C 13,-77 27,-76 34,-68 C 26,-62 13,-61 5,-68 Z'); g.fill(eye)
      crescent(g, 18, -82, 13, 0.08, 0.35)
      for (let i = 0; i < 4; i++) crescent(g, -12 + i * 1.5, -44 + i * 7, 8 - i, 2.2, 0.4)
      for (let i = 0; i < 3; i++) drop(g, 28 + i * 2, -40 + i * 9, 8, 2.4, 0.9)
      g.lineWidth = 1.6
      g.stroke(P('M 0,-60 C 10,-50 24,-50 36,-58'))
    })
  }
  if (s.face === 'chou') {
    // 丑：鼻梁一块白
    hide(g, P('M 10,-80 C 22,-84 34,-78 38,-66 L 48,-50 C 40,-42 24,-46 14,-56 C 6,-64 6,-74 10,-80 Z'), '#fffdf2', 1)
    edge(g, P('M 10,-80 C 22,-84 34,-78 38,-66 M 48,-50 C 40,-42 24,-46 14,-56 C 6,-64 6,-74 10,-80'), 1.2)
  }
  if (s.face === 'dan' || s.face === 'wa') {
    g.save(); g.globalAlpha = 0.5; g.fillStyle = DYE.zhu
    dot(g, 14, -46, s.face === 'wa' ? 9 : 10); g.restore()
    cut(g, () => rosette(g, 14, -46, 6.5, 5), 0.7)
  }
  edge(g, f, 2.6)
  // 眉眼口：阳刻细线
  const old = s.face === 'lao'
  g.save()
  g.strokeStyle = DYE.ink; g.fillStyle = DYE.ink; g.lineCap = 'round'; g.lineJoin = 'round'
  if (s.face !== 'jing') {
    g.lineWidth = s.face === 'dan' ? 1.8 : 3
    if (s.face === 'chou') g.stroke(P('M 6,-74 C 14,-86 22,-84 30,-90'))
    else if (old) { g.lineWidth = 2.6; g.strokeStyle = s.beard === 'white' ? '#6a5a4c' : DYE.ink; g.stroke(P('M 4,-76 C 14,-86 26,-84 36,-70 C 40,-66 40,-62 38,-58')); g.strokeStyle = DYE.ink }
    else g.stroke(P(s.face === 'dan' ? 'M 3,-76 C 12,-88 25,-86 34,-76' : 'M 3,-78 C 14,-92 26,-90 32,-80'))
    g.lineWidth = 2
    g.stroke(P('M 4,-66 C 13,-75 27,-74 35,-66 C 26,-61 14,-60 4,-66 L -5,-68'))
  }
  dot(g, 23, -67, 3.6)
  g.lineWidth = 1.6
  g.stroke(P('M 43,-49 C 40,-52 37,-50 38,-47'))
  if (old) { g.lineWidth = 1.2; g.stroke(P('M 0,-60 C 6,-56 10,-55 16,-56 M 28,-50 C 26,-44 28,-40 31,-38')) }
  g.fillStyle = DYE.zhu
  g.fill(P(s.face === 'chou' ? 'M 43,-40 C 36,-40 30,-36 26,-40 C 28,-31 36,-28 41,-30 Z' : 'M 43.500,-39 C 38,-41 33,-38 31,-36.500 C 34,-31 39,-29 41.500,-30.500 L 40.500,-35 Z'))
  // 耳
  g.lineWidth = 1.8
  g.fillStyle = s.face === 'jing' ? (s.faceDye ?? DYE.zhu) : DYE.skin
  const ear = P('M -10,-62 C -20,-68 -24,-54 -18,-46 C -14,-40 -8,-42 -9,-50 Z'); g.fill(ear); g.stroke(ear)
  g.stroke(P('M -13,-60 C -18,-58 -18,-52 -14,-48'))
  g.restore()
}

function hairBase(g: Ctx, d = 'M -8,-98 L 24,-93 C 14,-86 2,-84 -4,-74 C -8,-64 -10,-56 -9,-46 C -10,-34 -14,-24 -18,-8 C -30,-22 -36,-50 -32,-74 C -30,-90 -20,-99 -8,-98 Z') {
  const h = P(d)
  hide(g, h, DYE.ink, 1)
  cut(g, () => { g.lineWidth = 1.3; g.stroke(P('M -26,-76 C -14,-88 2,-92 12,-92 M -29,-62 C -20,-76 -8,-80 -4,-80 M -29,-46 C -24,-56 -18,-62 -12,-66 M -25,-30 C -22,-38 -18,-44 -14,-48')) }, 0.8)
}

function drawHat(g: Ctx, s: HumanSpec) {
  const c = s.hatDye ?? s.robe, t = s.hatTrim ?? s.trim
  const pom = (x: number, y: number, r: number, dye: Dye = DYE.zhu) => {
    const p = new Path2D(); p.arc(x, y, r, 0, 7); hide(g, p, dye, 1); edge(g, p, 1.6)
    cut(g, () => rosette(g, x, y, r * 0.72, 5), 0.85)
  }
  switch (s.hat) {
    case 'luomao': { // 壮士罗帽
      hairBase(g)
      const b = P('M -34,-84 C -40,-112 -24,-140 4,-146 C 26,-148 42,-128 40,-106 L 34,-86 C 10,-98 -12,-96 -34,-84 Z')
      hide(g, b, c); pattern(g, b, 'plum', [-40, -148, 84, 66], 17); band(g, b, t, 5); edge(g, b, 2.8)
      const r = P('M -38,-80 C -12,-98 14,-100 38,-88 L 40,-99 C 14,-111 -14,-108 -40,-91 Z')
      hide(g, r, t); beads(g, curve([[-36, -86], [0, -108], [38, -94]]), 8, 2.2); edge(g, r, 2.2)
      pom(6, -153, 9, t); pom(-22, -138, 6.5, DYE.huang); pom(31, -136, 6.5, DYE.huang); pom(42, -112, 7, DYE.zhu)
      const tie = P('M -34,-86 C -58,-80 -66,-60 -62,-36 L -52,-40 C -54,-58 -48,-70 -32,-74 Z'); hide(g, tie, t); beads(g, curve([[-38, -80], [-60, -72], [-57, -40]]), 9, 1.8); edge(g, tie, 2)
      break
    }
    case 'flower': { // 旦角满头珠翠
      hairBase(g, 'M -8,-98 L 26,-94 C 16,-90 10,-84 4,-78 C -4,-70 -6,-60 -8,-48 C -10,-30 -12,-14 -22,6 C -34,-8 -40,-40 -36,-72 C -34,-92 -22,-100 -8,-98 Z')
      const bun = P('M -30,-86 C -62,-96 -66,-142 -30,-146 C -20,-166 18,-164 24,-140 C 38,-128 34,-104 26,-94 C 8,-102 -14,-98 -30,-86 Z')
      hide(g, bun, DYE.ink, 1)
      cut(g, () => { g.lineWidth = 1.4; g.stroke(P('M -46,-104 C -50,-124 -38,-136 -26,-134 M -38,-100 C -40,-116 -32,-126 -20,-124 M -12,-150 C 2,-158 16,-150 18,-136 M -10,-142 C 0,-148 10,-142 12,-130')) }, 0.8)
      const phx = P('M -14,-104 C -2,-122 16,-122 30,-108 L 44,-104 L 32,-98 C 18,-104 0,-102 -14,-104 Z'); hide(g, phx, DYE.huang); edge(g, phx, 1.8)
      beads(g, curve([[-6, -106], [10, -118], [30, -103]]), 7, 1.8)
      const fl = (x: number, y: number, r: number, d: Dye) => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.5; const p = new Path2D(); p.arc(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .5, 0, 7); hide(g, p, d, 1); edge(g, p, 1.2) } const p = new Path2D(); p.arc(x, y, r * .32, 0, 7); hide(g, p, DYE.huang, 1); edge(g, p, 1); cut(g, () => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.5; dot(g, x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7, r * .15) } }) }
      fl(-22, -122, 15, c); fl(8, -134, 12, DYE.zhu); fl(-44, -106, 9, t)
      // 步摇
      g.save(); g.strokeStyle = DYE.ink; g.lineWidth = 1.4; g.stroke(P('M 42,-103 L 44,-78 M 34,-100 L 35,-84')); g.restore()
      for (const [x, y] of [[43, -92], [44, -78], [35, -83]]) { const p = new Path2D(); p.arc(x, y, 3.4, 0, 7); hide(g, p, DYE.zhu, 1); edge(g, p, 1) }
      const tail = P('M -34,-70 C -54,-60 -58,-20 -50,14 L -40,10 C -44,-16 -40,-42 -28,-54 Z'); hide(g, tail, DYE.ink, 1)
      cut(g, () => { g.lineWidth = 1.2; g.stroke(P('M -38,-60 C -50,-40 -51,-14 -47,8')) }, .8)
      break
    }
    case 'turban': {
      hairBase(g)
      const b = P('M -34,-80 C -42,-108 -26,-128 2,-130 C 26,-130 40,-114 36,-92 C 12,-98 -12,-94 -34,-80 Z')
      hide(g, b, c); band(g, b, t, 4)
      cut(g, () => { g.lineWidth = 2.2; g.stroke(P('M -34,-94 C -14,-114 12,-118 32,-106 M -28,-106 C -10,-122 10,-126 26,-118')) })
      edge(g, b, 2.8)
      const k = P('M -30,-94 C -52,-104 -66,-96 -74,-82 C -60,-84 -52,-82 -46,-76 C -58,-70 -62,-58 -60,-46 C -50,-62 -40,-70 -28,-78 Z'); hide(g, k, c); cut(g, () => { crescent(g, -52, -88, 8, -.3); crescent(g, -50, -68, 7, -1) }); edge(g, k, 2.2)
      break
    }
    case 'crown': {
      hairBase(g)
      const b = P('M -30,-90 L -32,-134 L 26,-138 L 34,-94 C 12,-102 -12,-100 -30,-90 Z'); hide(g, b, c); pattern(g, b, 'coin', [-34, -140, 70, 52], 21); band(g, b, t, 5); edge(g, b, 2.6)
      const top = P('M -56,-140 L 60,-152 L 62,-143 L -54,-130 Z'); hide(g, top, DYE.ink, 1); beads(g, [[-50, -136], [58, -147]], 9, 2); edge(g, top, 2)
      g.save(); g.strokeStyle = DYE.ink; g.lineWidth = 1.1
      for (const [x, y0, n] of [[58, -145, 6], [50, -144, 5], [-52, -132, 6], [-44, -133, 5]] as const) {
        g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + n * 9 + 4); g.stroke()
        for (let i = 0; i < n; i++) { const p = new Path2D(); p.arc(x, y0 + 8 + i * 9, 3, 0, 7); hide(g, p, i % 2 ? DYE.zhu : DYE.huang, 1); edge(g, p, .9) }
      }
      g.restore()
      break
    }
    case 'wusha': {
      hairBase(g)
      const b = P('M -36,-82 C -42,-108 -34,-124 -14,-126 C -12,-148 14,-152 24,-134 C 36,-124 40,-108 34,-90 C 10,-100 -14,-96 -36,-82 Z')
      hide(g, b, DYE.ink, 1); cut(g, () => { g.lineWidth = 1.8; g.stroke(P('M -12,-122 C 4,-130 22,-126 32,-112')); rosette(g, 8, -108, 9); rosette(g, -18, -104, 7) }); edge(g, b, 2.4)
      const wing = P('M -30,-100 C -60,-112 -92,-104 -98,-94 C -92,-84 -60,-86 -30,-92 Z'); hide(g, wing, DYE.ink, 1); cut(g, () => { for (let i = 0; i < 5; i++) coinCut(g, -44 - i * 11, -97 + i * .4, 5) }); edge(g, wing, 2)
      const r = P('M -38,-80 C -12,-96 14,-98 36,-88 L 37,-96 C 14,-106 -14,-103 -39,-89 Z'); hide(g, r, c); beads(g, curve([[-34, -86], [0, -104], [34, -92]]), 8, 2); edge(g, r, 1.8)
      break
    }
    case 'guanjin': { // 纶巾
      hairBase(g)
      const b = P('M -34,-82 C -46,-116 -34,-152 -6,-156 C 2,-162 22,-158 30,-146 C 42,-130 40,-108 34,-90 C 10,-100 -14,-96 -34,-82 Z')
      hide(g, b, c); band(g, b, t, 5)
      cut(g, () => { for (let i = 0; i < 5; i++) { g.lineWidth = 3.4; g.beginPath(); g.moveTo(-22 + i * 11, -148 + Math.abs(i - 2) * 4); g.quadraticCurveTo(-26 + i * 12, -122, -22 + i * 12, -103); g.stroke() } })
      edge(g, b, 2.6)
      const tail = P('M -32,-88 C -48,-70 -52,-30 -46,6 L -30,2 C -34,-28 -30,-56 -22,-72 Z'); hide(g, tail, c); band(g, tail, t, 3); cut(g, () => { for (let i = 0; i < 5; i++) crescent(g, -38, -62 + i * 14, 6, .1) }); edge(g, tail, 2)
      break
    }
    case 'general': {
      hairBase(g)
      const fe = (d: string) => { const p = P(d); g.save(); g.strokeStyle = DYE.zong; g.lineWidth = 6.5; g.lineCap = 'round'; g.stroke(p); g.strokeStyle = DYE.ink; g.setLineDash([2.5, 7]); g.lineWidth = 6.5; g.lineCap = 'butt'; g.stroke(p); g.restore() }
      fe('M -4,-150 C -40,-240 -110,-250 -168,-196'); fe('M 6,-150 C -14,-262 -84,-292 -150,-262')
      const b = P('M -38,-78 C -46,-114 -28,-146 4,-152 C 34,-148 46,-120 38,-88 C 12,-100 -12,-96 -38,-78 Z')
      hide(g, b, c); pattern(g, b, 'scale', [-46, -152, 92, 76], 15); band(g, b, t, 5); edge(g, b, 2.8)
      const crest = P('M -10,-148 L 2,-182 L 14,-150 Z'); hide(g, crest, t); cut(g, () => drop(g, 2, -160, 16, 4)); edge(g, crest, 2)
      pom(2, -186, 7, DYE.zhu)
      const r = P('M -40,-76 C -12,-98 14,-100 40,-86 L 46,-104 L 30,-104 L 20,-116 L 8,-107 L -6,-117 L -16,-104 L -30,-108 L -44,-92 Z'); hide(g, r, t); beads(g, curve([[-38, -84], [0, -104], [40, -93]]), 9, 2.4); edge(g, r, 2.2)
      const flap = P('M -34,-84 C -48,-70 -48,-34 -36,-16 L -14,-22 C -20,-44 -16,-62 -12,-76 Z'); hide(g, flap, c); pattern(g, flap, 'scale', [-50, -86, 40, 72], 11); band(g, flap, t, 3); edge(g, flap, 2.2)
      break
    }
    case 'monk': {
      const sc = P('M -8,-97 L 25,-92 C 22,-104 4,-110 -10,-104 C -26,-98 -33,-78 -30,-56 C -26,-80 -20,-90 -8,-97 Z'); hide(g, sc, DYE.skin, .8); edge(g, sc, 2.2)
      g.save(); g.fillStyle = DYE.ink; for (let i = 0; i < 3; i++) { dot(g, 14 - i * 11, -101 + i * 1.2, 2.2) } g.restore()
      break
    }
    case 'straw': {
      hairBase(g)
      const b = P('M -78,-74 C -50,-96 -18,-128 -2,-150 C 2,-154 8,-154 12,-150 C 26,-130 52,-104 80,-84 C 40,-100 -30,-96 -78,-74 Z')
      hide(g, b, c); cut(g, () => { g.lineWidth = 1.8; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(5, -148); g.lineTo(2 + i * 15, -80 - (5 - Math.abs(i)) * 3.4); g.stroke() } })
      g.save(); g.strokeStyle = DYE.ink; g.lineWidth = 1.6; g.clip(b); g.stroke(P('M -46,-88 C -10,-108 30,-108 54,-98 M -26,-110 C -4,-122 16,-122 32,-116')); g.restore()
      edge(g, b, 2.8)
      break
    }
    case 'topknot': {
      const w = s.beard === 'white'
      const hc = w ? '#f3e8d2' : DYE.ink
      const h = P('M -8,-98 L 24,-93 C 14,-86 2,-84 -4,-74 C -8,-64 -10,-56 -9,-46 C -12,-30 -16,-20 -22,-6 C -34,-24 -38,-50 -33,-74 C -30,-92 -20,-100 -8,-98 Z'); hide(g, h, hc, 1); edge(g, h, 2)
      const k = P('M -18,-98 C -30,-116 -16,-132 0,-128 C 16,-126 16,-106 4,-97 Z'); hide(g, k, hc, 1); edge(g, k, 2.2)
      const L = () => { g.lineWidth = 1.3; g.stroke(P('M -26,-76 C -14,-88 0,-92 10,-92 M -29,-60 C -20,-74 -10,-78 -5,-78 M -28,-44 C -24,-56 -18,-60 -12,-64 M -16,-104 C -14,-116 -4,-120 4,-116')) }
      if (w) { g.save(); g.strokeStyle = '#7b6a57'; L(); g.restore() } else cut(g, L, .8)
      const pin = P('M -34,-108 L 28,-118 L 29,-114 L -33,-103 Z'); hide(g, pin, t, 1); edge(g, pin, 1.4)
      pom(32, -117, 5, c)
      break
    }
    case 'scholar': {
      hairBase(g)
      const b = P('M -34,-82 L -38,-128 C -20,-142 14,-146 32,-136 L 36,-90 C 12,-100 -12,-96 -34,-82 Z'); hide(g, b, c); band(g, b, t, 4); cut(g, () => { cloudCut(g, 0, -118, 14, 2.4) }); edge(g, b, 2.6)
      for (const dx of [0, -12]) { const tl = P(`M ${-34 + dx * .3},-96 C ${-56 + dx},-84 ${-58 + dx},-44 ${-64 + dx},-14 L ${-54 + dx},-12 C ${-48 + dx},-44 ${-44 + dx},-70 -30,-84 Z`); hide(g, tl, c); beads(g, curve([[-36 + dx * .3, -90], [-52 + dx, -70], [-58 + dx, -18]]), 10, 1.6); edge(g, tl, 1.8) }
      const jade = P('M 22,-116 L 34,-116 L 34,-102 L 22,-102 Z'); hide(g, jade, DYE.bai, 1); edge(g, jade, 1.4)
      break
    }
    case 'bun': { // 小童双髻
      hairBase(g)
      for (const [x, y] of [[-20, -108], [16, -108]]) { const p = new Path2D(); p.arc(x, y, 14, 0, 7); hide(g, p, DYE.ink, 1); cut(g, () => { g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, 8, 0, 4.6); g.stroke() }, .8); const rb = P(`M ${x - 12},-98 L ${x + 12},-98 L ${x + 9},-91 L ${x - 9},-91 Z`); hide(g, rb, c, 1); edge(g, rb, 1.4) }
      break
    }
  }
}

function drawBeard(g: Ctx, k: Beard) {
  if (k === 'none') return
  const col = k === 'white' ? '#f3e8d2' : DYE.ink
  const line = k === 'white' ? '#7b6a57' : DYE.ink
  if (k === 'stub') { g.save(); g.strokeStyle = DYE.ink; g.lineWidth = 1.8; g.lineCap = 'round'; g.stroke(P('M 36,-41 C 44,-42 52,-46 56,-52 M 34,-24 L 38,-6 M 29,-19 L 30,-3')); g.restore(); return }
  const d = k === 'san'
    ? ['M 32,-27 C 40,-22 42,-8 40,8 C 38,28 36,44 30,60 C 30,34 26,8 24,-16 Z', 'M 36,-40 C 50,-36 54,-14 50,18 C 46,0 42,-18 32,-32 Z', 'M -8,-46 C 0,-26 4,0 -2,36 C -10,10 -14,-20 -14,-42 Z']
    : ['M -10,-50 C 2,-28 16,-30 30,-40 C 40,-44 48,-38 48,-28 C 54,0 48,42 26,74 C 6,58 -14,18 -14,-34 Z']
  for (const s of d) {
    const p = P(s); hide(g, p, col, 1); edge(g, p, 1.8, line)
    const strands = () => { g.save(); g.clip(p); g.lineWidth = 1.5; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-12 + i * 7.5, -44); g.bezierCurveTo(-6 + i * 6, -10, 4 + i * 5.4, 20, 20 + i * 1.6, 76); g.stroke() } g.restore() }
    if (k === 'white') { g.save(); g.strokeStyle = '#a8947a'; strands(); g.restore() } else cut(g, strands, .8)
  }
  if (k !== 'san') { g.save(); g.fillStyle = DYE.zhu; g.fill(P('M 44,-39 C 38,-41 33,-38 31,-36 C 34,-31 39,-30 42,-31 Z')); g.restore() }
}

// ---------------- 身 ----------------
const fatten = (d: string, k: number) => k === 1 ? d : d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${(+x * k).toFixed(1)},${y}`)

function torsoPart(s: HumanSpec): Part {
  const k = s.fat ?? 1
  const w = 60 * k
  return {
    box: [-w - 30, -190, w * 2 + 60, 215],
    draw(g) {
      const t = P(fatten('M -31,8 C -36,-40 -46,-96 -38,-134 C -32,-152 -14,-162 2,-164 C 18,-162 32,-150 35,-130 C 40,-96 34,-44 33,8 Z', k))
      const main = s.cut === 'bare' ? DYE.skin : s.robe
      hide(g, t, main, s.cut === 'bare' ? 0.7 : 0.95)
      if (s.cut === 'armor') pattern(g, t, 'scale', [-46 * k, -164, 92 * k, 172], 17)
      else if (s.cut !== 'bare') pattern(g, t, s.pattern, [-46 * k, -164, 92 * k, 172], 23)
      band(g, t, s.cut === 'bare' ? DYE.skin : s.trim, 5)
      if (s.cut === 'bare') {
        g.save(); g.strokeStyle = DYE.ink; g.lineWidth = 1.8; g.lineCap = 'round'; g.stroke(P(fatten('M 28,-78 C 14,-68 2,-70 -6,-78 M 26,-40 C 10,-30 -8,-32 -18,-42', k))); dot(g, 14 * k, -24, 2.4); g.restore()
        const sash = P(fatten('M -34,-140 C -10,-110 14,-60 34,-14 L 34,8 L 8,8 C -8,-50 -26,-96 -42,-112 Z', k)); hide(g, sash, s.robe); pattern(g, sash, s.pattern, [-46 * k, -150, 92 * k, 162], 18); band(g, sash, s.trim, 4); edge(g, sash, 2.2)
      } else {
        // 交领
        const collar = P(fatten('M -14,-163 C -6,-132 14,-104 38,-92 L 39,-108 C 22,-120 10,-140 8,-165 Z', k)); hide(g, collar, s.trim); beads(g, curve([[-3 * k, -160], [6 * k, -122], [37 * k, -101]]), 9, 2.3, 'moon'); edge(g, collar, 2)
        const inner = P(fatten('M 8,-165 C 10,-150 16,-138 24,-130 L 30,-144 C 22,-156 14,-162 8,-165 Z', k)); hide(g, inner, DYE.bai, .9); edge(g, inner, 1.4)
      }
      edge(g, t, 3)
      // 腰带
      const b = P(fatten('M -36,-14 L 37,-14 L 37,8 L -35,8 Z', k)); hide(g, b, s.belt ?? DYE.huang); cut(g, () => { const n = Math.round(5 * k); for (let i = 0; i < n; i++) coinCut(g, (-28 + (56 / (n - 1)) * i) * k, -3, 6.5) }); edge(g, b, 2.4)
      if (s.cut === 'armor') { // 护心镜
        const m = new Path2D(); m.arc(6, -74, 21, 0, 7); hide(g, m, DYE.huang, 1); cut(g, () => rosette(g, 6, -74, 15, 8)); edge(g, m, 2.4)
      }
    },
  }
}

const flagsPart: (s: HumanSpec) => Part = s => ({
  box: [-240, -330, 300, 300],
  draw(g) {
    for (const [a, L] of [[-74, 178], [-52, 196], [-30, 200], [-8, 186]] as const) {
      g.save(); g.translate(-22, -118); g.rotate((a * Math.PI) / 180)
      g.fillStyle = DYE.ink; g.fillRect(-1.6, -L, 3.2, L)
      const f = P(`M 2,${-L + 6} L -66,${-L + 40} C -56,${-L + 60} -60,${-L + 78} -52,${-L + 92} L 2,${-L + 96} Z`)
      hide(g, f, s.trim === DYE.huang ? s.robe : s.trim); pattern(g, f, 'cloud', [-66, -L, 70, 100], 34); band(g, f, DYE.huang, 6); beads(g, [[-60, -L + 42], [0, -L + 10]], 9, 1.8); edge(g, f, 2.4)
      const tip = P(`M -4,${-L + 2} L 0,${-L - 16} L 4,${-L + 2} Z`); hide(g, tip, DYE.huang); edge(g, tip, 1.4)
      g.restore()
    }
  },
})

function skirtPart(s: HumanSpec): Part {
  const k = s.fat ?? 1
  if (s.cut === 'long') return {
    box: [-100 * k, -12, 200 * k, 232],
    draw(g) {
      const p = P(fatten('M -34,-4 C -40,56 -58,130 -74,196 C -40,206 30,206 66,196 C 56,130 42,60 35,-4 Z', k))
      hide(g, p, s.robe); pattern(g, p, s.pattern, [-76 * k, -4, 144 * k, 166], 27)
      const hem = P(fatten('M -68,160 C -30,170 26,170 60,160 L 66,196 C 30,206 -40,206 -74,196 Z', k)); hide(g, hem, s.trim); pattern(g, hem, s.hem ?? 'wave', [-76 * k, 156, 146 * k, 54], 22); edge(g, hem, 2)
      const front = P(fatten('M 2,-4 C 6,60 8,140 6,203 L 32,202 C 32,140 28,60 22,-4 Z', k)); hide(g, front, s.trim); beads(g, curve([[12 * k, 4], [19 * k, 90], [19 * k, 200]], 20), 15, 4.4, 'moon'); edge(g, front, 2)
      edge(g, p, 3)
    },
  }
  if (s.cut === 'armor') return {
    box: [-84, -12, 168, 170],
    draw(g) {
      for (const d of ['M -36,-4 C -52,40 -66,90 -70,136 L -10,146 C -8,90 -4,40 -2,-4 Z', 'M 36,-4 C 48,40 58,90 62,134 L 4,146 C 0,90 0,40 0,-4 Z']) {
        const p = P(d); hide(g, p, s.robe); pattern(g, p, 'scale', [-72, -4, 136, 152], 18); band(g, p, s.trim, 9); beads(g, [[-60, 134], [-12, 141]], 9, 2.2); beads(g, [[6, 141], [56, 130]], 9, 2.2); edge(g, p, 2.8)
      }
      const tg = P('M -12,-2 L 16,-2 L 20,92 L 3,112 L -14,92 Z'); hide(g, tg, s.trim); cut(g, () => { coinCut(g, 3, 24, 10); coinCut(g, 3, 52, 10); drop(g, 3, 82, 24, 6) }); edge(g, tg, 2.2)
    },
  }
  return {
    box: [-80 * k, -12, 160 * k, 100],
    draw(g) {
      const p = P(fatten('M -34,-4 C -40,24 -50,48 -56,72 C -30,82 24,82 52,70 C 46,46 40,22 35,-4 Z', k)); hide(g, p, s.robe); pattern(g, p, s.pattern, [-60 * k, -4, 116 * k, 84], 23); band(g, p, s.trim, 8); edge(g, p, 2.8)
      const sash = P(fatten('M 6,-6 C 10,24 4,52 14,86 L 26,82 C 22,50 26,24 22,-6 Z', k)); hide(g, sash, s.belt ?? DYE.huang); cut(g, () => { for (let i = 0; i < 4; i++) crescent(g, (15 + i) * k, 14 + i * 18, 5, .1) }); edge(g, sash, 1.8)
    },
  }
}

function upperArm(s: HumanSpec): Part {
  const bare = s.cut === 'bare'
  return {
    box: [-30, -28, 60, 124],
    draw(g) {
      const p = P(s.sleeve === 'tight' || bare ? 'M -17,-8 C -18,-22 16,-24 18,-6 C 19,28 16,58 13,84 C 6,92 -8,92 -13,84 C -16,58 -18,28 -17,-8 Z' : 'M -20,-8 C -20,-24 18,-26 21,-6 C 22,28 20,58 18,86 C 8,94 -10,94 -18,86 C -20,58 -21,28 -20,-8 Z')
      hide(g, p, bare ? DYE.skin : s.robe, bare ? .8 : .95)
      if (!bare) { pattern(g, p, s.cut === 'armor' ? 'scale' : s.pattern, [-22, -26, 44, 118], s.cut === 'armor' ? 14 : 21); band(g, p, s.trim, 3) }
      edge(g, p, 2.6)
      if (s.cut === 'armor') { const sh = P('M -26,-10 C -26,-30 24,-32 27,-8 C 26,8 18,24 2,30 C -14,24 -24,8 -26,-10 Z'); hide(g, sh, s.trim); cut(g, () => { rosette(g, 1, -2, 13, 8); }); edge(g, sh, 2.4) }
    },
  }
}
function lowerArm(s: HumanSpec): Part {
  const bare = s.cut === 'bare'
  return {
    box: [-54, -20, 104, 150],
    draw(g) {
      if (s.sleeve === 'tight' || bare) {
        const p = P('M -13,-6 C -12,-16 12,-16 13,-6 C 15,26 12,56 10,80 L -10,80 C -13,56 -15,26 -13,-6 Z'); hide(g, p, bare ? DYE.skin : s.robe, bare ? .8 : .95); if (!bare) pattern(g, p, s.pattern, [-16, -16, 32, 98], 19); edge(g, p, 2.6)
        if (!bare) { const c = P('M -13,48 L 13,48 L 11,82 L -11,82 Z'); hide(g, c, s.trim); beads(g, [[-10, 58], [10, 58]], 6, 1.8); beads(g, [[-10, 72], [10, 72]], 6, 1.8); edge(g, c, 2) }
        return
      }
      const water = s.sleeve === 'water'
      const p = P('M -17,-8 C -14,-18 14,-18 17,-8 C 22,24 28,56 34,82 C 14,92 -28,92 -40,78 C -28,50 -22,22 -17,-8 Z')
      hide(g, p, s.robe); pattern(g, p, s.pattern, [-42, -18, 80, 108], 21)
      const c = P('M -34,60 C -12,72 14,72 30,62 L 35,84 C 14,94 -28,94 -41,79 Z'); hide(g, c, s.trim); beads(g, curve([[-35, 72], [-4, 84], [31, 74]]), 9, 2.6, 'moon'); edge(g, c, 2)
      edge(g, p, 2.8)
      if (water) { const w = P('M -36,82 C -14,92 14,92 31,84 C 34,100 28,116 20,126 C 4,122 -20,118 -34,104 Z'); hide(g, w, '#fffaf0', .75); g.save(); g.strokeStyle = '#8b6d50'; g.lineWidth = 1.2; g.stroke(P('M -22,92 C -20,102 -16,110 -12,116 M -4,94 C -2,104 0,114 4,120 M 14,92 C 16,102 16,112 14,120')); g.restore(); edge(g, w, 2) }
    },
  }
}
const handPart = (k: Hand, dye: Dye = DYE.skin): Part => ({
  box: [-24, -14, 54, 58],
  draw(g) {
    const d = k === 'point' ? 'M -8,-10 L 8,-10 C 12,-2 12,6 10,12 C 12,22 12,32 10,40 C 7,42 5,40 5,36 L 2,16 C -2,22 -6,22 -8,18 C -12,10 -12,-2 -8,-10 Z'
      : k === 'fist' ? 'M -8,-10 L 8,-10 C 16,-4 16,14 8,20 C -2,24 -12,18 -12,8 C -12,0 -10,-6 -8,-10 Z'
        : k === 'palm' ? 'M -8,-10 L 8,-10 C 14,-4 22,2 26,8 C 24,12 18,10 14,8 C 18,16 20,24 18,30 C 14,30 10,22 8,18 C 8,26 6,32 2,34 C -2,30 0,22 -1,18 C -4,24 -8,26 -10,24 C -12,12 -12,0 -8,-10 Z'
          : 'M -8,-10 L 8,-10 C 14,-4 17,2 21,5 C 19,10 14,10 11,7 C 14,18 12,30 5,38 C 1,38 1,34 3,28 C -2,34 -6,34 -6,30 C -4,26 -4,24 -4,20 C -8,22 -11,20 -11,15 C -12,6 -11,-4 -8,-10 Z'
    const p = P(d); hide(g, p, dye, .85); edge(g, p, 2)
    g.save(); g.strokeStyle = DYE.ink; g.lineWidth = 1.2; g.lineCap = 'round'; if (k === 'open') g.stroke(P('M 3,28 L 5,18 M -4,20 L -1,12')); if (k === 'fist') g.stroke(P('M 10,0 L 2,2 M 11,7 L 3,8 M 9,14 L 2,14')); g.restore()
  },
})
function thigh(s: HumanSpec): Part {
  const c = s.cut === 'short' || s.cut === 'bare' ? (s.trim === DYE.huang ? DYE.zong : s.trim) : s.robe
  return { box: [-28, -14, 56, 130], draw(g) { const p = P('M -20,-8 C -18,-14 18,-14 20,-8 C 22,30 18,70 14,104 C 6,112 -8,112 -14,104 C -18,70 -22,30 -20,-8 Z'); hide(g, p, c); pattern(g, p, 'moon', [-22, -14, 44, 126], 18); edge(g, p, 2.6) } }
}
function shin(s: HumanSpec): Part {
  const c = s.cut === 'short' || s.cut === 'bare' ? (s.trim === DYE.huang ? DYE.zong : s.trim) : s.robe
  return {
    box: [-30, -14, 84, 142], draw(g) {
      const p = P('M -14,-6 C -12,-12 12,-12 14,-6 C 15,20 13,40 12,56 L -12,56 C -14,40 -16,20 -14,-6 Z'); hide(g, p, c); edge(g, p, 2.4)
      const b = P('M -13,38 C -4,44 6,44 14,38 L 13,82 C 22,90 36,94 46,88 C 52,96 50,106 42,110 L -14,110 C -17,86 -16,60 -13,38 Z'); hide(g, b, DYE.ink, 1); cut(g, () => { cloudCut(g, 0, 66, 9, 1.8); crescent(g, 24, 100, 7, .3) }); edge(g, b, 2)
      const sole = P('M -15,108 L 44,108 C 46,112 44,118 38,119 L -12,119 C -15,116 -16,112 -15,108 Z'); hide(g, sole, DYE.bai, 1); edge(g, sole, 2)
    },
  }
}

const headPart = (s: HumanSpec): Part => ({
  box: s.hat === 'general' ? [-190, -300, 270, 390] : [-106, -200, 200, 290],
  draw(g) { drawFace(g, s); drawHat(g, s); drawBeard(g, s.beard ?? 'none') },
})

// ---------------- 组装 ----------------
export interface DrawOpts {
  res?: number; craft?: Craft; depth?: number; rods?: boolean; rodTo?: number
  handF?: Hand; handB?: Hand
  propF?: (g: Ctx) => void; propB?: (g: Ctx) => void
  /** 散件视图（缀结之前）0..1 */
  explode?: number
}
const R = Math.PI / 180

/** 以脚底为原点绘制，身高约 500 单位，默认面朝右 */
export function drawHuman(g: Ctx, id: string, s: HumanSpec, pose: HumanPose, o: DrawOpts = {}) {
  const res = o.res ?? 1.5, craft = o.craft ?? 3, depth = o.depth ?? 0
  const k = s.scale ?? 1, ex = o.explode ?? 0
  const sp = (n: string, p: () => Part) => sprite(`${id}:${n}`, p(), res, craft)
  const put = (n: string, p: () => Part) => blit(g, sp(n, p), depth)
  const HIP = -222 - pose.hop
  const rods: [number, number][] = []
  const pin = () => { const m = g.getTransform(); rods.push([m.e, m.f]) }
  const off = (x: number, y: number) => ex && g.translate(x * ex, y * ex)

  g.save()
  g.scale(k, k)
  g.save()
  g.translate(0, HIP)

  const leg = (a: number, kn: number, x: number, n: string) => {
    g.save(); off(x < 0 ? -70 : 60, 60); g.translate(x, 0); g.rotate(-a * R); put('thigh', () => thigh(s)); g.translate(0, 100); off(0, 40); g.rotate(-kn * R); put('shin', () => shin(s)); g.restore(); void n
  }
  const arm = (a: number, e: number, h: number, hand: Hand, prop?: (g: Ctx) => void, side = 1) => {
    g.save(); off(95 * side, 20); g.rotate(-a * R); put('ua', () => upperArm(s)); g.translate(0, 80); off(0, 34); g.rotate(-e * R)
    const L = s.sleeve === 'tight' || s.cut === 'bare' ? 86 : 88
    if (s.sleeve !== 'water') { g.save(); g.translate(0, L); g.rotate(-h * R); prop?.(g); put('hand' + hand, () => handPart(hand, s.face === 'jing' && s.faceDye === DYE.ink ? DYE.zong : DYE.skin)); g.translate(0, 18); pin(); g.restore(); put('la', () => lowerArm(s)) }
    else { g.save(); g.translate(0, L + 6); prop?.(g); pin(); g.restore(); put('la', () => lowerArm(s)) }
    g.restore()
  }

  leg(pose.lB, pose.kB, -9, 'B')
  leg(pose.lF, pose.kF, 9, 'F')

  g.save()
  g.rotate(pose.lean * R)
  if (s.flags) { g.save(); off(-60, -60); put('flags', () => flagsPart(s)); g.restore() }
  g.save(); off(0, -30); g.translate(2, -138); arm(pose.aB, pose.eB, pose.hB, o.handB ?? 'open', o.propB, -1); g.restore()
  g.restore()

  g.save(); off(0, 24); g.rotate((pose.skirt + pose.lean * 0.18) * R); put('skirt', () => skirtPart(s)); g.restore()

  g.save()
  g.rotate(pose.lean * R)
  g.save(); off(0, -30); put('torso', () => torsoPart(s)); g.restore()
  g.save(); off(0, -110); g.translate(4, -160); pin(); g.rotate(pose.head * R); g.scale(1.14, 1.14); put('head', () => headPart(s)); g.restore()
  g.save(); off(0, -30); g.translate(6, -136); arm(pose.aF, pose.eF, pose.hF, o.handF ?? 'open', o.propF); g.restore()
  g.restore()
  g.restore()
  g.restore()

  if (o.rods) {
    // 签子：三根竹竿伸到幕布底下
    const m = g.getTransform()
    const sc = Math.hypot(m.a, m.b)
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0)
    g.strokeStyle = 'rgba(52,18,8,.42)'; g.lineWidth = 3 * sc * k; g.lineCap = 'round'
    const bx = m.e, by = o.rodTo ?? m.f + 260 * sc
    rods.forEach(([x, y], i) => { g.beginPath(); g.moveTo(x, y); g.lineTo(bx + (x - bx) * 0.42 + (i - 1) * 9 * sc, by); g.stroke() })
    g.restore()
  }
}
