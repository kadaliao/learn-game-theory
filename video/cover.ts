// 分享封面：先 pnpm dev，再 node video/cover.ts → public/og.jpg
import { chromium } from 'playwright-core'
const B = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] })
const p = await B.newPage({ viewport: { width: 1200, height: 630 } })
await p.goto('http://localhost:5188/', { waitUntil: 'domcontentloaded' })
await p.waitForSelector('main'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(3500)
await p.screenshot({ path: new URL('../public/og.jpg', import.meta.url).pathname, type: 'jpeg', quality: 88 })
await B.close()
