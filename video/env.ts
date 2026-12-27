// Node 端画布环境：把 @napi-rs/canvas 接到引擎上
import { createCanvas, GlobalFonts, Path2D as NPath } from '@napi-rs/canvas'
import { existsSync, readdirSync } from 'node:fs'
import { setCanvasFactory } from '../src/engine/carve.ts'

;(globalThis as any).Path2D = NPath
setCanvasFactory((w, h) => createCanvas(w, h) as any)
const dir = new URL('../video/fonts/', import.meta.url).pathname
if (existsSync(dir)) for (const f of readdirSync(dir)) if (/\.(ttf|otf)$/.test(f)) GlobalFonts.registerFromPath(dir + f, f.replace(/\.\w+$/, ''))
export { createCanvas, GlobalFonts }
