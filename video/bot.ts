// 自动玩家：把对局从头打到尾，抓报错、卡死和关键画面。node video/bot.ts d|m id id ...
import { chromium } from 'playwright-core'
const [dev, ...ids] = process.argv.slice(2), FAST = +(process.env.FAST ?? 14), LIMIT = +(process.env.LIMIT ?? 50000)
const B = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] })
const one = async (id: string) => {
  const c = await B.newContext(dev === 'm' ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } })
  const p = await c.newPage(), errs: string[] = []
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)) }); p.on('pageerror', e => errs.push('PAGE ' + String(e).slice(0, 300)))
  await p.addInitScript(f => { const st = window.setTimeout.bind(window); (window as any).__st = st; (window as any).setTimeout = (h: any, ms = 0, ...a: any[]) => st(h, ms > 30 ? ms / f : ms, ...a) }, FAST)
  await p.goto(`${process.env.BASE ?? 'http://localhost:5188/'}#${id}-play`, { waitUntil: 'domcontentloaded' })
  await p.waitForSelector('.house .box canvas', { timeout: 25000 })
  const t0 = Date.now(); let shots = 0, acts = 0, seen = new Set<string>(), res: any = null
  while (Date.now() - t0 < LIMIT) {
    const st = await p.evaluate(() => {
      const e = document.querySelector('.house .end'); if (e) return { end: (e as HTMLElement).innerText.replace(/\n+/g, ' / ') }
      const ctl = document.querySelector('.house .ctl'), en = ctl ? [...ctl.querySelectorAll('button:not(:disabled), input')] : []
      return { sig: ctl ? [...ctl.querySelectorAll('button,label')].map(b => b.textContent).join('|').replace(/[\d.]+/g, '#').slice(0, 80) : '', n: en.length, h: (document.querySelector('.house') as HTMLElement)?.getBoundingClientRect().bottom - (dev => dev)(0), line: (document.querySelector('.sub') as HTMLElement)?.innerText }
    })
    if (st.end) { res = st.end; break }
    if (!st.n) { await p.evaluate(() => (document.querySelector('.house .sub') as HTMLElement)?.click()); await p.waitForTimeout(40); continue }
    if (st.sig && !seen.has(st.sig) && shots < 3) { seen.add(st.sig); shots++; await p.waitForTimeout(900); await p.screenshot({ path: new URL(`./cache/shots/g-${dev}-${id}-${shots}.png`, import.meta.url).pathname }) }
    await p.evaluate(() => {
      const ctl = document.querySelector('.house .ctl')!; const R = <T,>(a: T[]) => a[Math.random() * a.length | 0]
      for (const i of ctl.querySelectorAll('input[type=range]')) { const e = i as HTMLInputElement, v = +e.min + Math.random() * (+e.max - +e.min); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(e, String(v)); e.dispatchEvent(new Event('input', { bubbles: true })) }
      const b = [...ctl.querySelectorAll('button:not(:disabled)')] as HTMLElement[]; if (b.length) R(b).click()
    }); acts++; await p.waitForTimeout(60)
  }
  await p.waitForTimeout(500); await p.screenshot({ path: new URL(`./cache/shots/g-${dev}-${id}-end.png`, import.meta.url).pathname })
  console.log(`${res ? 'OK  ' : 'STUCK'} ${id} ${((Date.now() - t0) / 1000).toFixed(0)}s ${acts}手 ${String(res).slice(0, 170)}${errs.length ? '\n   ERR ' + [...new Set(errs)].join('\n   ERR ') : ''}`); await c.close()
}
const q = [...ids]; await Promise.all(Array.from({ length: 5 }, async () => { while (q.length) { const id = q.shift()!; try { await one(id) } catch (e) { console.log('FAIL', id, String(e).slice(0, 200)) } } }))
await B.close()
