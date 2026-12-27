// 扫全站页面：溢出、报错、过小的字、过小的点击区
import { chromium } from 'playwright-core'
import { LESSONS } from '../src/lessons/index.ts'
const B = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] }); let bad = 0
const all = ['', 'drill', 'lab', 'book', 'backstage', ...LESSONS.flatMap(l => ['watch', 'play', 'dissect', 'test'].map(s => `${l.id}-${s}`))]
await Promise.all([360, 768, 1440].map(async w => { const p = await (await B.newContext({ viewport: { width: w, height: 800 } })).newPage(); let cur = ''; p.on('pageerror', e => { bad++; console.log(w, cur, String(e).slice(0, 160)) }); p.on('console', m => { if (m.type() === 'error') { bad++; console.log(w, cur, m.text().slice(0, 160)) } })
  await p.goto(process.env.BASE ?? 'http://localhost:5188/', { waitUntil: 'commit' }); await p.waitForSelector('main'); const small = new Set<string>()
  for (cur of all) { await p.evaluate(h => { location.hash = h }, cur); await p.waitForTimeout(260)
    const r = await p.evaluate(() => { const W = document.documentElement.clientWidth, o: string[] = [], s: string[] = []; for (const e of document.querySelectorAll('header *, main *, footer *')) { const b = e.getBoundingClientRect(); if (!b.width || e.closest('svg,.libretto')) continue; if (b.right > W + 2 && !e.closest('.labs,.gridwrap')) o.push(e.tagName + '.' + e.className); if ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent!.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13) s.push(e.tagName + '.' + e.className); if (e.matches('button, a') && b.height < 24 && !e.closest('p,dd,dl')) s.push('小点击区 ' + e.className + ' ' + Math.round(b.height)) } return { o: o.slice(0, 3), s, t: document.querySelector('main')!.textContent!.length } })
    if (r.o.length) { bad++; console.log(w, cur, '溢出', r.o.join(' | ')) } if (r.t < 60) { bad++; console.log(w, cur, '内容过少', r.t) } r.s.forEach(x => small.add(x)) } if (small.size) console.log(w, '小字/小按钮', [...small].slice(0, 8).join(' | ')) }))
await B.close(); console.log(all.length, '页 × 3 宽度，', bad ? bad + ' 处问题' : '全部通过')
