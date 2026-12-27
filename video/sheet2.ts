import { createCanvas } from './env.ts'
import { writeFileSync } from 'node:fs'
import { PROPS, drawProp, type PropId } from '../src/engine/props.ts'
import { drawBeast, beastPose, type BeastId } from '../src/engine/beast.ts'
import { drawScreen } from '../src/engine/screen.ts'
const mk = (n: number, cols: number, cw: number, ch: number, fn: (g: any, i: number) => void, out: string) => {
  const c = createCanvas(cols * cw, Math.ceil(n / cols) * ch), g = c.getContext('2d') as any
  drawScreen(g, c.width, c.height)
  const l = createCanvas(c.width, c.height), L = l.getContext('2d') as any
  for (let i = 0; i < n; i++) { L.save(); L.translate((i % cols + .5) * cw, (Math.floor(i / cols) + .5) * ch); fn(L, i); L.restore() }
  g.globalCompositeOperation = 'multiply'; g.drawImage(l, 0, 0); writeFileSync(out, c.toBuffer('image/png'))
}
const ids = Object.keys(PROPS) as PropId[]
mk(ids.length, 7, 260, 260, (g, i) => { const b = PROPS[ids[i]].box, k = Math.min(230 / b[2], 230 / b[3]); g.scale(k, k); g.translate(-b[0] - b[2] / 2, -b[1] - b[3] / 2); drawProp(g, ids[i], { depth: 4 }) }, process.argv[2] + '/props.png')
const bs: BeastId[] = ['horse', 'horse2', 'horse3', 'deer', 'tiger', 'goat', 'goat2', 'hawk', 'dove', 'hare', 'peacock']
mk(bs.length, 4, 480, 400, (g, i) => { g.translate(0, i > 6 && i < 9 ? 30 : 150); g.scale(.85, .85); drawBeast(g, bs[i], { ...beastPose(), gait: i * .7, flap: bs[i] === 'peacock' ? 1 : 10, tail: 0 }, { depth: 4 }) }, process.argv[2] + '/beasts.png')
