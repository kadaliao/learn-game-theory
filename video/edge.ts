// 存档的边角：旧存档升级、进度串搬家、浏览器不让存。node video/edge.ts
import { chromium } from 'playwright-core'
const U = process.env.BASE ?? 'http://localhost:5188/', B = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] }); let bad = 0
const need = (ok: unknown, m: string) => { if (!ok) bad++; console.log(ok ? '  过' : '  没过', m) }
const page = async (h: string, init?: string) => { const p = await (await B.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => need(false, '页面报错 ' + String(e).slice(0, 160))); if (init) await p.addInitScript(init); await p.goto(U + '#' + h); await p.waitForSelector('main'); return p }
const top = async (p: any) => (await p.locator('header.top').innerText()).replace(/\s+/g, ''), saved = (p: any) => p.evaluate(() => JSON.parse(localStorage.getItem('duiying.v1') ?? 'null'))
// 没有 at 这一项的旧存档
const old = { v: 1, fire: 95, steps: { pd: { watch: 1, play: 2 } }, best: {}, days: ['2026-12-26'], moves: { coop: [3, 2] }, badges: { first: 1 }, cards: {}, drill: {}, mute: false, music: false, met: true }
const a = await page('pd', `if(!localStorage.getItem('duiying.v1'))localStorage.setItem('duiying.v1',${JSON.stringify(JSON.stringify(old))})`)
need((await top(a)).includes('票友火候95'), '旧存档读得出：' + (await top(a)).match(/..火候\d+/)); await a.locator('.ln').nth(5).click(); await a.waitForFunction("document.querySelector('video').currentTime > 5"); await a.evaluate(() => { location.hash = 'backstage' }); await a.waitForTimeout(500)
const sa = await saved(a); need(sa.at.pd > 3 && sa.steps.pd.play === 2 && sa.fire >= 95, '旧存档上能接着记，原来的都在')
await a.getByRole('button', { name: '抄一份进度' }).click(); const code = await a.locator('#code').inputValue()
const b = await page('backstage'); await b.locator('#code').fill(code); await b.getByRole('button', { name: '用这串恢复' }).click(); await b.waitForTimeout(300); const sb = await saved(b); need(sb.fire === sa.fire && sb.at.pd === sa.at.pd, '进度串搬到新浏览器，连看到哪都带着')
await b.getByRole('button', { name: '从头学起' }).click(); await b.getByRole('button', { name: /再点一次/ }).click(); await b.waitForTimeout(200); const s0 = await saved(b); need(s0.fire === 0 && !Object.keys(s0.at).length, '从头学起，清干净')
// 不让存：读写都报错
const c = await page('pd', "Object.defineProperty(window,'localStorage',{get(){throw new DOMException('禁用','SecurityError')}})"); await c.locator('.bigplay').click(); await c.waitForFunction("document.querySelector('video').currentTime > .3"); await c.evaluate(() => { const v = document.querySelector('video')!; v.currentTime = v.duration - 1.2 }); await c.waitForFunction("document.querySelector('video').ended"); await c.waitForTimeout(300); need((await top(c)).includes('火候15'), '不让存也能玩，火候照涨：' + (await top(c)).match(/火候\d+/))
// 能读不能写（满了）：别拿旧的盖掉这次的
const d = await page('pd', `localStorage.setItem('duiying.v1',${JSON.stringify(JSON.stringify(old))});Storage.prototype.setItem=()=>{throw new DOMException('满了','QuotaExceededError')}`); await d.evaluate(() => { location.hash = 'nash' }); await d.waitForTimeout(400); await d.locator('.bigplay').click(); await d.waitForFunction("document.querySelector('video').currentTime > .3"); await d.evaluate(() => { const v = document.querySelector('video')!; v.currentTime = v.duration - 1.2 }); await d.waitForFunction("document.querySelector('video').ended"); await d.waitForTimeout(300); await d.evaluate(() => { location.hash = 'backstage'; dispatchEvent(new Event('pageshow')) }); await d.waitForTimeout(300); need((await top(d)).includes('火候110'), '存满了写不进，这次得的火候也不倒退：' + (await top(d)).match(/火候\d+/))
await B.close(); console.log(bad ? `${bad} 处问题` : '全部通过'); process.exit(bad ? 1 : 0)
