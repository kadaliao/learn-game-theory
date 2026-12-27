import { P, DYE, hide, edge, band, cut, pattern, beads, curve, inside, crescent, dot, drop, rosette, cloudCut, sprite, blit, type Ctx, type Part, type Dye, type Craft } from './carve.ts'

export type BeastId = 'horse' | 'horse2' | 'horse3' | 'deer' | 'tiger' | 'goat' | 'goat2' | 'hawk' | 'dove' | 'hare' | 'peacock'
export interface BeastPose { gait: number; head: number; flap: number; hop: number; tail: number }
export const beastPose = (): BeastPose => ({ gait: 0, head: 0, flap: 0, hop: 0, tail: 0 })

interface Quad { body: Dye; trim: Dye; mane: Dye; leg: Dye; legH: number; k: number; kind: 'horse' | 'deer' | 'tiger' | 'goat' }
const QUADS: Partial<Record<BeastId, Quad>> = {
  horse: { kind: 'horse', body: DYE.zhu, trim: DYE.huang, mane: DYE.ink, leg: DYE.zhu, legH: 128, k: 1 },
  horse2: { kind: 'horse', body: DYE.qing, trim: DYE.huang, mane: DYE.ink, leg: DYE.qing, legH: 128, k: 0.92 },
  horse3: { kind: 'horse', body: DYE.raw, trim: DYE.zong, mane: DYE.zong, leg: DYE.raw, legH: 120, k: 0.84 },
  deer: { kind: 'deer', body: DYE.raw, trim: DYE.zhu, mane: DYE.zong, leg: DYE.raw, legH: 140, k: 0.96 },
  tiger: { kind: 'tiger', body: DYE.huang, trim: DYE.ink, mane: DYE.ink, leg: DYE.huang, legH: 92, k: 1.05 },
  goat: { kind: 'goat', body: DYE.bai, trim: DYE.zhu, mane: DYE.zong, leg: DYE.bai, legH: 84, k: 0.8 },
  goat2: { kind: 'goat', body: DYE.ink, trim: DYE.qing, mane: DYE.zong, leg: DYE.ink, legH: 84, k: 0.8 },
}

const bodyPart = (q: Quad): Part => ({
  box: [-190, -130, 380, 240],
  draw(g) {
    const d = q.kind === 'horse' ? 'M -128,-30 C -132,-70 -84,-86 -40,-74 C 0,-64 40,-74 78,-88 C 112,-92 130,-60 122,-22 C 116,14 88,34 54,28 C 10,18 -40,22 -78,34 C -112,40 -132,10 -128,-30 Z'
      : q.kind === 'deer' ? 'M -112,-34 C -116,-66 -80,-78 -40,-68 C 0,-60 40,-66 74,-80 C 100,-82 112,-56 106,-24 C 100,8 76,22 48,18 C 8,8 -36,10 -72,24 C -100,30 -114,2 -112,-34 Z'
        : q.kind === 'tiger' ? 'M -150,-20 C -156,-66 -108,-88 -50,-78 C 0,-70 60,-88 110,-82 C 146,-76 152,-36 138,-4 C 122,34 70,36 30,30 C -20,24 -66,34 -104,38 C -136,38 -148,12 -150,-20 Z'
          : 'M -100,-26 C -106,-66 -66,-80 -24,-72 C 14,-66 40,-72 66,-74 C 96,-72 104,-44 96,-14 C 88,18 62,28 34,24 C -4,18 -36,24 -62,28 C -90,30 -98,6 -100,-26 Z'
    const p = P(d)
    hide(g, p, q.body)
    if (q.kind === 'horse') {
      pattern(g, p, 'cloud', [-132, -92, 262, 130], 34)
      const s = P('M -56,-86 L 40,-84 C 48,-50 50,-20 44,8 C 14,18 -28,18 -58,8 C -64,-20 -62,-54 -56,-86 Z'); hide(g, s, q.trim); pattern(g, s, 'snow', [-64, -88, 116, 108], 26); band(g, s, DYE.ink, 3); edge(g, s, 2.2)
      const sd = P('M -40,-84 C -44,-104 -26,-108 -18,-94 C 0,-88 14,-94 20,-108 C 32,-110 34,-92 28,-82 Z'); hide(g, sd, DYE.zong); edge(g, sd, 2.2)
      const strap = P('M 44,-76 C 74,-60 96,-40 122,-34 L 122,-24 C 94,-30 70,-48 44,-64 Z'); hide(g, strap, DYE.ink); beads(g, curve([[48, -68], [84, -44], [120, -30]]), 10, 2.4); for (const [x, y] of [[66, -46], [88, -32], [110, -22]]) { const t = new Path2D(); t.arc(x, y, 7, 0, 7); hide(g, t, DYE.zhu, 1); edge(g, t, 1.4) }
    } else if (q.kind === 'deer') { inside(g, p, () => cut(g, () => { for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) rosette(g, -92 + i * 22 + (j % 2) * 11, -54 + j * 20, 7.5, 5) })) }
    else if (q.kind === 'tiger') {
      inside(g, p, () => { for (let i = 0; i < 9; i++) { const x = -134 + i * 30; const s = P(`M ${x},-96 C ${x + 22},-66 ${x + 4},-44 ${x + 20},-14 C ${x - 4},-34 ${x + 4},-60 ${x - 12},-92 Z`); hide(g, s, DYE.ink, .95); const u = P(`M ${x + 14},44 C ${x + 20},22 ${x + 6},10 ${x + 12},-4 C ${x - 4},14 ${x + 4},28 ${x},44 Z`); hide(g, u, DYE.ink, .95) } })
      cut(g, () => { for (let i = 0; i < 8; i++) { drop(g, -112 + i * 30, -40, 22, 4, .3); crescent(g, -110 + i * 30, 14, 7, .2) } })
    } else pattern(g, p, 'cloud', [-106, -82, 206, 112], 26)
    edge(g, p, 3)
  },
})

const HEADS: Record<Quad['kind'], (q: Quad) => Part> = {
  horse: q => ({
    box: [-90, -190, 210, 240], draw(g) {
      const n = P('M -46,34 C -40,-20 -14,-74 14,-112 C 18,-126 30,-140 36,-150 L 44,-128 C 58,-118 74,-92 88,-70 C 94,-60 90,-48 78,-46 C 66,-50 56,-58 44,-62 C 40,-30 38,10 30,40 Z')
      hide(g, n, q.body); pattern(g, n, 'moon', [-46, -150, 140, 190], 20); edge(g, n, 3)
      const m = P('M 34,-150 C 4,-140 -30,-90 -46,-40 C -56,-10 -60,16 -72,34 C -50,26 -40,10 -34,-8 C -30,0 -30,8 -36,18 C -18,0 -16,-26 -12,-48 C -4,-40 -4,-30 -6,-22 C 8,-50 10,-84 22,-104 C 30,-118 36,-130 34,-150 Z'); hide(g, m, q.mane, 1); cut(g, () => { g.lineWidth = 1.6; g.stroke(P('M 20,-134 C -10,-108 -32,-60 -50,-6 M 24,-122 C 4,-98 -14,-56 -24,-18')) }, .85); edge(g, m, 2)
      const b = P('M 32,-116 L 40,-120 L 62,-54 L 52,-58 Z M 40,-96 L 84,-74 L 80,-66 L 44,-84 Z'); hide(g, b, q.trim, 1); edge(g, b, 1.4)
      g.save(); g.fillStyle = DYE.ink; g.strokeStyle = DYE.ink; dot(g, 46, -98, 4.4); g.lineWidth = 2; g.stroke(P('M 38,-104 C 44,-110 52,-106 56,-98 M 80,-58 C 74,-58 70,-60 66,-62')); dot(g, 84, -62, 2.4); g.restore()
    },
  }),
  deer: q => ({
    box: [-100, -270, 220, 310], draw(g) {
      const an = P('M 18,-120 C 6,-150 -14,-164 -10,-206 C -8,-222 -2,-232 4,-240 M -8,-186 C -26,-192 -36,-206 -36,-226 M -4,-160 C -30,-162 -46,-172 -56,-196 M 28,-120 C 40,-146 58,-158 56,-200 C 56,-214 62,-226 70,-234 M 54,-180 C 70,-184 80,-196 82,-214 M 46,-152 C 66,-152 80,-164 88,-184')
      g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = DYE.ink; g.lineWidth = 13; g.stroke(an); g.strokeStyle = q.trim; g.lineWidth = 7; g.stroke(an); g.restore()
      const n = P('M -40,34 C -30,-14 -10,-56 6,-94 C 8,-112 20,-124 34,-122 C 52,-116 66,-98 82,-84 C 90,-76 86,-64 74,-64 C 58,-64 46,-66 36,-70 C 32,-34 28,4 22,36 Z'); hide(g, n, q.body); cut(g, () => { for (let i = 0; i < 6; i++) rosette(g, -14 + i * 5, 10 - i * 17, 6, 5) }); edge(g, n, 2.8)
      const e = P('M 8,-108 C -14,-122 -30,-118 -40,-104 C -26,-98 -8,-94 8,-98 Z'); hide(g, e, q.body); cut(g, () => drop(g, -16, -107, 22, 5, 1.6)); edge(g, e, 2)
      g.save(); g.fillStyle = DYE.ink; dot(g, 38, -100, 4.6); dot(g, 82, -78, 4); g.restore()
    },
  }),
  tiger: q => ({
    box: [-80, -110, 190, 200], draw(g) {
      const h = P('M -52,-50 C -60,-84 -40,-92 -28,-74 C -8,-88 20,-88 36,-76 C 48,-94 66,-84 60,-58 C 78,-40 92,-24 92,-6 C 94,8 86,16 72,18 C 74,30 66,44 50,46 C 20,58 -24,52 -44,28 C -62,6 -62,-26 -52,-50 Z')
      hide(g, h, q.body)
      inside(g, h, () => { hide(g, P('M 30,0 C 50,-12 84,-12 96,0 L 92,24 C 70,20 66,44 50,50 C 30,40 22,18 30,0 Z'), DYE.bai, 1); for (const s of ['M -60,-30 C -40,-34 -30,-26 -22,-16 C -34,-18 -46,-18 -60,-14 Z', 'M -60,0 C -42,-6 -30,0 -22,10 C -36,8 -46,10 -58,16 Z', 'M -48,30 C -34,20 -22,22 -14,30 C -26,30 -34,34 -42,42 Z']) hide(g, P(s), DYE.ink, 1) })
      // 王
      g.save(); g.strokeStyle = DYE.ink; g.lineWidth = 5; g.lineCap = 'round'; g.stroke(P('M 0,-70 L 30,-70 M 2,-58 L 30,-58 M -2,-46 L 32,-46 M 15,-70 L 15,-46')); g.fillStyle = DYE.ink; g.lineWidth = 2.4
      const e = P('M 20,-22 C 30,-36 48,-36 58,-22 C 46,-12 32,-12 20,-22 Z'); g.fillStyle = '#fffbe8'; g.fill(e); g.stroke(e); g.fillStyle = DYE.ink; dot(g, 42, -23, 6); g.fill(P('M 78,-20 C 88,-22 96,-14 92,-6 C 84,-4 78,-10 78,-20 Z')); g.stroke(P('M 88,-4 C 84,6 74,10 64,6'))
      g.fillStyle = DYE.zhu; g.fill(P('M 74,18 C 62,16 52,20 46,28 C 50,38 60,38 68,32 Z')); g.fillStyle = '#fff'; g.fill(P('M 72,18 L 68,28 L 64,18 Z M 58,20 L 56,28 L 51,23 Z')); g.lineWidth = 1.5; g.stroke(P('M 56,2 L 24,8 M 56,8 L 28,18 M 80,2 L 104,-2')); g.restore()
      cut(g, () => { crescent(g, -42, -66, 9, -.6); crescent(g, 50, -72, 8, .6) }); edge(g, h, 3)
    },
  }),
  goat: q => ({
    box: [-70, -130, 170, 170], draw(g) {
      const n = P('M -36,26 C -30,-6 -20,-34 -4,-52 C 4,-72 26,-76 40,-62 C 52,-48 64,-36 68,-22 C 66,-10 54,-8 44,-14 C 34,-18 26,-20 22,-18 C 22,0 22,16 16,30 Z'); hide(g, n, q.body); cut(g, () => { for (let i = 0; i < 4; i++) crescent(g, -12 + i * 4, 10 - i * 13, 8, .4) }); edge(g, n, 2.8)
      const horn = P('M 14,-66 C 4,-100 -28,-112 -52,-88 C -60,-78 -58,-64 -48,-60 C -50,-78 -36,-88 -22,-82 C -8,-78 -4,-66 -2,-54 Z'); hide(g, horn, q.trim, 1); cut(g, () => { for (let i = 0; i < 6; i++) crescent(g, -46 + i * 10, -76 - Math.sin(i / 5 * 3.1) * 14, 5, .2 * i - .6) }); edge(g, horn, 2.2)
      const be = P('M 40,-14 C 38,4 44,16 38,30 C 30,20 26,6 28,-14 Z'); hide(g, be, q.mane, 1); edge(g, be, 1.6)
      g.save(); g.fillStyle = q.body === DYE.ink ? '#fff2cc' : DYE.ink; dot(g, 32, -48, 4.4); g.restore()
    },
  }),
}
const HEAD_AT: Record<Quad['kind'], [number, number]> = { horse: [92, -58], deer: [84, -54], tiger: [128, -58], goat: [74, -44] }

const legPart = (q: Quad): Part => ({
  box: [-34, -26, 72, q.legH + 40], draw(g) {
    const h = q.legH
    const w = q.kind === 'tiger' ? 1.4 : 1
    const p = P(`M ${-22 * w},-14 C ${-16 * w},-26 ${18 * w},-26 ${22 * w},-12 C ${22 * w},16 ${9 * w},${h * .42} ${7 * w},${h * .52} L ${8 * w},${h - 14} L ${-6 * w},${h - 14} C ${-8 * w},${h * .7} ${-9 * w},${h * .56} ${-8 * w},${h * .46} C ${-16 * w},${h * .3} ${-24 * w},14 ${-22 * w},-14 Z`)
    hide(g, p, q.leg)
    if (q.kind === 'tiger') inside(g, p, () => { for (let i = 0; i < 4; i++) hide(g, P(`M -34,${i * 20 - 6} C -12,${i * 20 - 2} 0,${i * 20 + 4} 8,${i * 20 + 12} C -8,${i * 20 + 8} -20,${i * 20 + 6} -34,${i * 20 + 6} Z`), DYE.ink, 1) })
    else cut(g, () => { crescent(g, 0, 2, 9, 0); crescent(g, 0, 16, 7, 0) })
    edge(g, p, 2.6)
    const f = q.kind === 'tiger' ? P(`M -12,${h - 16} L 13,${h - 16} C 26,${h - 10} 28,${h} 20,${h + 1} L -10,${h + 1} C -16,${h - 4} -14,${h - 10} -12,${h - 16} Z`) : P(`M -8,${h - 15} L 10,${h - 15} L 16,${h} L -9,${h} Z`)
    hide(g, f, q.kind === 'tiger' ? q.body : DYE.ink, 1); edge(g, f, 2)
  },
})
const tailPart = (q: Quad): Part => ({
  box: [-130, -110, 150, 220], draw(g) {
    if (q.kind === 'tiger') { const p = P('M 0,4 C -36,8 -66,-10 -62,-46 C -60,-70 -78,-84 -96,-76'); g.save(); g.lineCap = 'round'; g.strokeStyle = DYE.ink; g.lineWidth = 21; g.stroke(p); g.strokeStyle = q.body; g.lineWidth = 15; g.stroke(p); g.strokeStyle = DYE.ink; g.lineCap = 'butt'; g.setLineDash([7, 12]); g.lineWidth = 15; g.stroke(p); g.restore(); return }
    if (q.kind === 'horse') { const p = P('M 4,-8 C -30,-22 -58,-6 -64,34 C -68,62 -84,78 -100,84 C -70,92 -46,78 -38,56 C -36,70 -42,82 -52,92 C -22,84 -12,48 -14,22 C -12,10 -4,6 6,8 Z'); hide(g, p, q.mane, 1); cut(g, () => { g.lineWidth = 1.8; g.stroke(P('M -8,-4 C -34,-8 -48,12 -54,40 C -58,60 -68,74 -80,80 M -12,6 C -28,8 -32,30 -34,50')) }, .85); edge(g, p, 2); return }
    const p = P('M 4,-10 C -14,-22 -30,-14 -32,4 C -26,10 -10,10 4,6 Z'); hide(g, p, q.body); edge(g, p, 2.4)
  },
})

function birdParts(id: 'hawk' | 'dove') {
  const hawk = id === 'hawk'
  const c = hawk ? DYE.zong : DYE.bai, t = hawk ? DYE.huang : DYE.qing
  const body: Part = {
    box: [-150, -80, 280, 160], draw(g) {
      const tail = P('M -56,4 C -90,0 -122,10 -142,30 L -112,30 L -128,48 L -96,40 L -102,58 C -80,50 -60,36 -44,22 Z'); hide(g, tail, t); cut(g, () => { for (let i = 0; i < 3; i++) drop(g, -100 + i * 10, 26 + i * 6, 30, 4, 1.1 - i * .15) }); edge(g, tail, 2.4)
      const b = P(hawk ? 'M -62,10 C -40,-28 10,-44 44,-46 C 52,-62 76,-66 88,-52 C 100,-50 110,-42 112,-28 C 104,-34 98,-32 92,-28 C 86,-8 66,18 32,30 C -4,42 -44,36 -62,10 Z' : 'M -62,10 C -40,-22 8,-34 36,-38 C 42,-58 66,-60 76,-46 L 94,-38 L 76,-30 C 74,-8 56,18 26,28 C -4,38 -44,32 -62,10 Z')
      hide(g, b, c); pattern(g, b, 'scale', [-62, -66, 176, 108], 17); edge(g, b, 2.8)
      if (hawk) { const bk = P('M 88,-52 C 100,-50 110,-42 112,-28 C 104,-34 98,-32 92,-28 C 86,-34 84,-44 88,-52 Z'); hide(g, bk, DYE.huang, 1); edge(g, bk, 2); for (const x of [-6, 16]) { g.save(); g.strokeStyle = DYE.ink; g.lineWidth = 6; g.lineCap = 'round'; g.stroke(P(`M ${x},34 L ${x + 6},54 M ${x + 6},54 L ${x + 20},58 M ${x + 6},54 L ${x + 10},66 M ${x + 6},54 L ${x - 6},62`)); g.restore() } }
      else { const bk = P('M 76,-44 L 96,-37 L 76,-31 Z'); hide(g, bk, DYE.zhu, 1); edge(g, bk, 1.6); const nk = P('M 34,-36 C 40,-20 56,-16 72,-24 L 74,-14 C 54,-4 34,-12 28,-30 Z'); hide(g, nk, t); edge(g, nk, 1.6) }
      g.save(); g.fillStyle = hawk ? '#fff7d8' : DYE.ink; dot(g, hawk ? 78 : 63, hawk ? -48 : -43, hawk ? 6 : 3.6); if (hawk) { g.fillStyle = DYE.ink; dot(g, 80, -48, 3.4); g.strokeStyle = DYE.ink; g.lineWidth = 3; g.stroke(P('M 66,-60 L 90,-52')) } g.restore()
    },
  }
  const wing: Part = {
    box: [-150, -190, 210, 220], draw(g) {
      const p = P(hawk ? 'M 40,4 C 44,-40 20,-110 -44,-176 C -48,-160 -48,-152 -50,-146 C -64,-154 -78,-160 -92,-162 C -88,-146 -84,-138 -82,-130 C -96,-132 -110,-132 -124,-128 C -112,-114 -104,-108 -98,-102 C -112,-98 -124,-92 -134,-82 C -90,-70 -60,-30 -40,6 C -16,20 20,20 40,4 Z' : 'M 34,4 C 36,-36 12,-92 -40,-134 C -44,-120 -44,-112 -46,-106 C -60,-112 -74,-114 -86,-112 C -80,-98 -76,-92 -72,-86 C -86,-84 -98,-80 -108,-70 C -70,-60 -50,-26 -36,6 C -14,18 16,18 34,4 Z')
      hide(g, p, c); inside(g, p, () => { cut(g, () => { for (let i = 0; i < 6; i++) { const a = -2.35 + i * .16; const L = hawk ? 150 - i * 4 : 116 - i * 4; drop(g, 4 + Math.cos(a) * L * .72, Math.sin(a) * L * .72, L * .46, 6, a + Math.PI / 2) } }) })
      const sh = P('M 40,4 C 42,-22 30,-52 10,-76 C 2,-56 -18,-30 -36,-8 L -36,8 C -14,20 20,20 40,4 Z'); hide(g, sh, t); pattern(g, sh, 'scale', [-40, -78, 84, 96], 15); edge(g, sh, 2); edge(g, p, 2.8)
    },
  }
  return { body, wing }
}
const HARE: Part = {
  box: [-90, -120, 180, 130], draw(g) {
    const b = P('M -62,-2 C -78,-34 -46,-62 -8,-54 C 4,-52 14,-56 22,-62 C 14,-84 8,-104 14,-114 C 26,-112 32,-90 36,-74 C 38,-92 44,-108 54,-110 C 60,-96 54,-78 48,-66 C 64,-60 76,-46 74,-36 C 70,-26 54,-26 44,-24 C 42,-14 40,-6 44,0 Z'); hide(g, b, DYE.bai); pattern(g, b, 'moon', [-78, -114, 154, 114], 20); edge(g, b, 2.8)
    const h = P('M -60,-2 C -66,-30 -34,-42 -16,-22 C -8,-12 -8,-4 -4,0 Z'); hide(g, h, DYE.fen); cut(g, () => rosette(g, -34, -16, 9, 6)); edge(g, h, 2.2)
    g.save(); g.fillStyle = DYE.zhu; dot(g, 52, -48, 4.6); g.restore()
  },
}
const PEACOCK_TAIL: Part = {
  box: [-330, -330, 380, 380], draw(g) {
    for (let i = 0; i < 11; i++) {
      const a = -Math.PI + .12 + i * .15, L = 285 - Math.abs(i - 5) * 6
      g.save(); g.rotate(a + Math.PI / 2)
      const f = P(`M 0,0 C -10,${-L * .4} -30,${-L * .7} -26,${-L * .88} C -20,${-L * 1.06} 20,${-L * 1.06} 26,${-L * .88} C 30,${-L * .7} 10,${-L * .4} 0,0 Z`)
      hide(g, f, i % 2 ? DYE.qing : DYE.dian); cut(g, () => { for (let j = 0; j < 7; j++) { crescent(g, 0, -L * .3 - j * L * .065, 4 + j * 1.4, 0) } })
      const e = new Path2D(); e.arc(0, -L * .87, 15, 0, 7); hide(g, e, DYE.huang, 1); edge(g, e, 1.6); const e2 = new Path2D(); e2.arc(0, -L * .86, 8, 0, 7); hide(g, e2, DYE.zhu, 1); edge(g, e2, 1.2); cut(g, () => dot(g, 0, -L * .85, 3)); edge(g, f, 2); g.restore()
    }
  },
}
const PEACOCK: Part = {
  box: [-80, -190, 190, 200], draw(g) {
    const b = P('M -60,-50 C -40,-84 -4,-80 14,-94 C 26,-108 24,-130 34,-148 C 42,-162 62,-160 66,-146 L 84,-138 L 66,-132 C 60,-112 66,-90 54,-64 C 40,-34 -10,-20 -40,-32 Z'); hide(g, b, DYE.dian); pattern(g, b, 'scale', [-60, -162, 146, 140], 15); edge(g, b, 2.8)
    g.save(); g.strokeStyle = DYE.ink; g.lineWidth = 2; g.stroke(P('M 48,-158 L 38,-182 M 52,-159 L 52,-186 M 57,-158 L 66,-180')); g.fillStyle = DYE.huang; for (const [x, y] of [[38, -183], [52, -187], [66, -181]]) { dot(g, x, y, 4) } g.fillStyle = '#fff'; dot(g, 57, -146, 4); g.fillStyle = DYE.ink; dot(g, 58, -146, 2.4); g.lineWidth = 5; g.lineCap = 'round'; g.stroke(P('M -4,-28 L 0,0 M 0,0 L 14,0 M 16,-34 L 22,0 M 22,0 L 36,0')); g.restore()
  },
}

const R = Math.PI / 180
export function drawBeast(g: Ctx, id: BeastId, p: BeastPose, o: { res?: number; craft?: Craft; depth?: number } = {}) {
  const res = o.res ?? 1.4, craft = o.craft ?? 3, depth = o.depth ?? 0
  const put = (n: string, part: Part) => blit(g, sprite(`${id}:${n}`, part, res, craft), depth)
  const q = QUADS[id]
  g.save()
  if (q) {
    g.scale(q.k, q.k)
    const bob = Math.abs(Math.sin(p.gait)) * 7 + p.hop
    const H = q.legH - 4
    g.translate(0, -H - bob)
    const span = q.kind === 'tiger' ? 104 : q.kind === 'goat' ? 62 : 84
    const leg = (x: number, a: number) => { g.save(); g.translate(x, 8); g.rotate(a * R); put('leg', legPart(q)); g.restore() }
    const s = Math.sin(p.gait) * 27, c = Math.sin(p.gait + 1.3) * 27
    leg(-span + 16, -s); leg(span - 14, -c)
    g.save(); g.translate(q.kind === 'tiger' ? -140 : q.kind === 'goat' ? -96 : -118, -34); g.rotate(p.tail * R); put('tail', tailPart(q)); g.restore()
    leg(-span, s); leg(span, c)
    put('body', bodyPart(q))
    const [hx, hy] = HEAD_AT[q.kind]
    g.save(); g.translate(hx, hy); g.rotate(p.head * R); put('head', HEADS[q.kind](q)); g.restore()
  } else if (id === 'hawk' || id === 'dove') {
    const k = id === 'hawk' ? 1 : 0.82
    g.scale(k, k); g.translate(0, -p.hop)
    const b = birdParts(id)
    g.save(); g.translate(6, -14); g.rotate((p.flap * 0.8 - 8) * R); g.scale(0.9, 1 - Math.max(0, p.flap) / 70); g.globalAlpha *= .8; put('wing', b.wing); g.restore()
    put('body', b.body)
    g.save(); g.translate(-6, -10); g.rotate(-p.flap * R); g.scale(1, 1 - Math.max(0, -p.flap) / 60); put('wing', b.wing); g.restore()
  } else if (id === 'hare') { g.translate(0, -p.hop); g.rotate(p.head * .4 * R); put('body', HARE) }
  else if (id === 'peacock') { g.translate(0, -p.hop); g.save(); g.translate(-10, -44); g.scale(0.25 + 0.75 * Math.min(1, p.flap), 0.4 + 0.6 * Math.min(1, p.flap)); put('fan', PEACOCK_TAIL); g.restore(); put('body', PEACOCK) }
  g.restore()
}
void cloudCut
