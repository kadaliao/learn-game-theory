import { chromium } from 'playwright-core'
const B = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] }); const p = await (await B.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
p.on('pageerror', e => console.log('ERR', String(e))); await p.addInitScript(() => { const st = window.setTimeout.bind(window); (window as any).setTimeout = (h: any, ms = 0, ...a: any[]) => st(h, ms > 30 ? ms / 12 : ms, ...a) })
await p.goto((process.env.BASE ?? 'http://localhost:5188/') + '#match-play'); const sols = [[1, 0, 2], [0, 2, 1], [1, 2, 0, 3]]
for (let r = 0; r < 3; r++) { await p.waitForSelector('.pairs', { timeout: 20000 }); await p.waitForTimeout(700)
  for (let i = 0; i < sols[r].length; i++) { await p.locator('.pcard.zhu').nth(i).click(); await p.locator('.pcard.qing').nth(sols[r][i]).click() }
  await p.waitForTimeout(300); await p.screenshot({ path: `video/cache/shots/g-d-match-${r + 1}.png` }); const b = p.locator('.ctl .btn:not(:disabled)'); console.log('round', r, await b.allInnerTexts()); await b.last().click(); await p.waitForFunction(() => !document.querySelector('.pairs'), null, { timeout: 15000 }) }
await p.waitForSelector('.end', { timeout: 20000 }); console.log((await p.locator('.end').innerText()).replace(/\n+/g, ' / ')); await p.waitForTimeout(500); await p.screenshot({ path: 'video/cache/shots/g-d-match-end.png' }); await B.close()
