// 点还没加载到的唱词，要等多久才出声（一次只放一段，不抢带宽）：BASE=… node video/seek.ts evo auction
import { chromium } from 'playwright-core'
const B = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] })
for (const id of process.argv.slice(2)) {
  const p = await (await B.newContext()).newPage(); await p.goto(`${process.env.BASE ?? 'http://localhost:5188/'}#${id}`, { waitUntil: 'domcontentloaded' })
  await p.locator('.bigplay').click(); await p.waitForFunction("document.querySelector('video').currentTime > .3", null, { timeout: 30000 }); const o: string[] = []
  const n = await p.locator('.ln').count()
  for (const k of [.85, .5, .68]) o.push(await p.evaluate(i => new Promise<string>(r => { const v = document.querySelector('video')!, t = performance.now(); document.querySelectorAll<HTMLElement>('.ln')[i].click(); const to = v.currentTime, f = () => v.currentTime > to + .1 ? r(`${Math.round(performance.now() - t)}ms`) : performance.now() - t > 15000 ? r('>15s') : requestAnimationFrame(f); f() }), Math.floor(n * k)))
  console.log(id, '点后面、点前面、再点后面：', o.join('  ')); await p.context().close()
}
await B.close()
