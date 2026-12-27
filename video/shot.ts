// 截图自查：node video/shot.ts <name>:<hash>:<d|m>[:full] ...
import { chromium } from 'playwright-core'
const B = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] })
import { readFileSync } from 'node:fs'
const seed = process.env.SEED ? readFileSync(process.env.SEED, 'utf8') : ''
await Promise.all(process.argv.slice(2).map(async a => {
  const [name, hash, dev, full] = a.split(':')
  const c = await B.newContext(dev === 'm' ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } })
  const p = await c.newPage(); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log(name, m.type(), m.text().slice(0, 300)) }); p.on('pageerror', e => console.log(name, 'PAGEERROR', String(e).slice(0, 400)))
  if (seed) await p.addInitScript(s => { try { if (!localStorage.getItem('duiying.v1')) localStorage.setItem('duiying.v1', s) } catch {} }, seed)
  await p.goto((process.env.BASE ?? 'http://localhost:5188/') + '#' + hash, { waitUntil: 'domcontentloaded' })
  await p.waitForFunction(() => document.querySelector('main'), null, { timeout: 30000 }); await p.waitForTimeout(+(process.env.WAIT ?? 3500))
  const over = await p.evaluate(() => { const w = document.documentElement.clientWidth; return document.documentElement.scrollWidth > w ? [...document.querySelectorAll('main *')].filter(e => e.getBoundingClientRect().right > w + 2 && !e.closest('.labs,.gridwrap,svg')).slice(0, 5).map(e => e.tagName + '.' + e.className) : [] })
  if (over.length) console.log(name, 'OVERFLOW', over.join(' | '))
  if (full) { const h = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < h; y += 700) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(120) } await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(600) }
  await p.screenshot({ path: new URL(`./cache/shots/${name}.png`, import.meta.url).pathname, fullPage: !!full }); await c.close()
}))
await B.close(); console.log('done')
