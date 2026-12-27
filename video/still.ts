// 抽帧看戏：node video/still.ts <id> <out.png> t1 t2 ...（或 every=6）
import { createCanvas } from './env.ts'
import { writeFileSync, existsSync, readFileSync } from 'node:fs'
import { SHOWS } from '../src/shows/index.ts'
import { estimate, lineKey } from '../src/engine/show.ts'
const [id, out, ...ts] = process.argv.slice(2)
const f = new URL('./durations.json', import.meta.url).pathname
const D = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {}
const s = SHOWS[id]((w, t) => D[lineKey(w, t)] ?? estimate(t))
let times = ts.map(Number)
if (ts[0]?.startsWith('n=')) { const n = +ts[0].slice(2); times = Array.from({ length: n }, (_, i) => (i / (n - 1)) * (s.total - .3)) }
const W = 640, H = 360, cols = Math.min(4, times.length)
const sheet = createCanvas(cols * W, Math.ceil(times.length / cols) * H), sg = sheet.getContext('2d')
const c = createCanvas(960, 540)
s.res = .8
times.forEach((t, i) => { const g = c.getContext('2d') as any; g.setTransform(1, 0, 0, 1, 0, 0); s.frame(g, t, 960, 540); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.font = '20px WDXL'; g.textAlign = 'left'; g.fillText(t.toFixed(1), 8, 530); sg.drawImage(c, (i % cols) * W, Math.floor(i / cols) * H, W, H) })
writeFileSync(out, sheet.toBuffer('image/png'))
console.log(id, 'total', s.total.toFixed(1), 'lines', s.lines.length)
