// 把每折的章节和台词时间写给网站的播放器用
import './env.ts'
import { readFileSync, writeFileSync } from 'node:fs'
import { SHOWS } from '../src/shows/index.ts'
import { lineKey } from '../src/engine/show.ts'
const D = JSON.parse(readFileSync(new URL('./durations.json', import.meta.url), 'utf8'))
const r = (n: number) => Math.round(n * 100) / 100
const o = Object.fromEntries(Object.entries(SHOWS).map(([id, mk]) => { const s = mk((w, t) => D[lineKey(w, t)]); return [id, { total: r(s.total), chapters: s.chapters.map(c => [r(c.t), c.name]), lines: s.lines.map(l => [r(l.t0), r(l.dur), l.who, l.text]) }] }))
writeFileSync(new URL('../src/lessons/timeline.json', import.meta.url), JSON.stringify(o))
console.log(Object.keys(o).length)
