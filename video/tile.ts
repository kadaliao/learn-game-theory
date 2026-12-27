import { createCanvas, loadImage } from '@napi-rs/canvas'; import { writeFileSync, existsSync } from 'node:fs'
const [out, cols, w, h, ...f] = process.argv.slice(2); const W = +w, H = +h, C = +cols, L = f.filter(x => existsSync(x)); const c = createCanvas(W * C, H * Math.ceil(L.length / C)), x = c.getContext('2d')
for (let i = 0; i < L.length; i++) x.drawImage(await loadImage(L[i]), (i % C) * W, (i / C | 0) * H, W - 4, H - 4); writeFileSync(out, c.toBuffer('image/jpeg', 88)); console.log(out, L.length)
