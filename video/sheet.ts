// 定妆照：把所有影人排成一张图，调美术用
import { createCanvas } from './env.ts'
import { writeFileSync } from 'node:fs'
import { HUMANS } from '../src/engine/cast.ts'
import { drawHuman, basePose, POSE } from '../src/engine/human.ts'
import { drawScreen } from '../src/engine/screen.ts'

const ids = (process.argv[3] ? process.argv[3].split(',') : Object.keys(HUMANS)) as (keyof typeof HUMANS)[]
const cols = Math.min(ids.length, +(process.argv[4] ?? 6)), rows = Math.ceil(ids.length / cols)
const cw = +(process.argv[5] ?? 330), ch = cw * 1.36
const c = createCanvas(cols * cw, rows * ch), g = c.getContext('2d') as any
drawScreen(g, c.width, c.height)
const layer = createCanvas(c.width, c.height), L = layer.getContext('2d') as any
const poses = ['stand', 'point', 'offer', 'proud', 'hold', 'raise']
ids.forEach((id, i) => {
  L.save()
  L.translate((i % cols + 0.5) * cw, (Math.floor(i / cols) + 1) * ch - ch * 0.05)
  L.scale(cw / 480, cw / 480)
  drawHuman(L, id, HUMANS[id], { ...basePose(), ...POSE[poses[i % poses.length]] }, { res: 1.6, depth: 5, rods: true, rodTo: (Math.floor(i / cols) + 1) * ch })
  L.restore()
})
g.globalCompositeOperation = 'multiply'
g.drawImage(layer, 0, 0)
writeFileSync(process.argv[2], c.toBuffer('image/png'))
