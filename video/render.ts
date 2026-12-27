// 渲染一折戏：node video/render.ts <id>  →  public/videos/<id>.mp4 + <id>.jpg
import { createCanvas } from './env.ts'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { SHOWS } from '../src/shows/index.ts'
import { lineKey, type Show } from '../src/engine/show.ts'
import { music, sfx, reverb } from '../src/engine/sound.ts'
import { cacheScreens } from '../src/engine/screen.ts'
import { voiceFile } from './voice.ts'

cacheScreens()
import { readWav, writeWav } from './wav.ts'

const FPS = 24, SR = 48000, W = 1920, H = 1080
const root = new URL('..', import.meta.url).pathname
const OUT = root + 'public/videos/', TMP = root + 'video/cache/mix/'
mkdirSync(OUT, { recursive: true }); mkdirSync(TMP, { recursive: true })
const D: Record<string, number> = JSON.parse(readFileSync(root + 'video/durations.json', 'utf8'))

function mix(s: Show, f: string) {
  const T = s.total, n = Math.ceil(T * SR), L = new Float32Array(n), R = new Float32Array(n)
  // 人声：统一响度
  for (const l of s.lines) {
    const p = voiceFile(l.who, l.text)
    if (!existsSync(p)) throw new Error('missing voice: ' + l.text)
    const { data, rate } = readWav(p)
    let e = 0, c = 0; for (const v of data) if (Math.abs(v) > 0.02) { e += v * v; c++ }
    const g = Math.min(4, 0.15 / Math.sqrt(e / Math.max(1, c)))
    const a = Math.floor(l.t0 * SR), k = rate / SR, m = Math.floor(data.length / k)
    const pan = l.who === 'zhu' ? -0.12 : l.who === 'qing' ? 0.12 : 0
    for (let i = 0; i < m && a + i < n; i++) { const x = i * k, j = Math.floor(x), v = (data[j] + ((data[j + 1] ?? 0) - data[j]) * (x - j)) * g; L[a + i] += v * (1 - pan); R[a + i] += v * (1 + pan) }
  }
  // 锣鼓
  const F = new Float32Array(n)
  for (const h of s.sfx) { const b = sfx(SR, h.k), a = Math.floor(h.t * SR), g = 0.2 * h.v; for (let i = 0; i < b.length && a + i < n; i++) F[a + i] += b[i] * g }
  reverb(F, SR, 0.2)
  // 过门：有人说话就让一让
  const [mL, mR] = music(SR, T, s.id.length * 7 + s.id.charCodeAt(0))
  let duck = 1
  let li = 0
  for (let i = 0; i < n; i++) {
    const t = i / SR
    while (li < s.lines.length && t > s.lines[li].t0 + s.lines[li].dur + 0.15) li++
    const l = s.lines[li], on = l && t > l.t0 - 0.2
    duck += ((on ? 0.34 : 1) - duck) * 0.00006
    const g = 0.2 * duck
    L[i] = Math.tanh((L[i] + F[i] + mL[i] * g) * 1.05); R[i] = Math.tanh((R[i] + F[i] + mR[i] * g) * 1.05)
  }
  writeWav(f, L, SR, R)
}

const id = process.argv[2]
const s = SHOWS[id]((w, t) => D[lineKey(w, t)] ?? (() => { throw new Error('no duration: ' + t) })())
s.res = 1.6
const wav = TMP + id + '.wav'
mix(s, wav)
const c = createCanvas(W, H), g = c.getContext('2d') as any
const draw = (t: number) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; s.frame(g, t, W, H) }
draw(0)
const poster = createCanvas(960, 540); poster.getContext('2d').drawImage(c, 0, 0, 960, 540)
writeFileSync(OUT + id + '.jpg', poster.toBuffer('image/jpeg', 86))
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-i', wav,
  '-c:v', 'libx264', '-preset', 'fast', '-crf', '23', '-tune', 'animation', '-threads', '2', '-pix_fmt', 'yuv420p', '-g', '96', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv',
  '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-c:a', 'aac', '-ar', '48000', '-b:a', '112k', '-movflags', '+faststart', '-shortest', OUT + id + '.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] })
const done = new Promise<number>(r => ff.on('close', r))
const N = Math.floor(s.total * FPS), t0 = Date.now()
const LIM = +(process.env.LIMIT ?? N)
for (let i = 0; i < Math.min(N, LIM); i++) {
  // 封面停 1.2 秒，之后正常走
  draw(i / FPS)
  if (!ff.stdin.write(Buffer.from(c.data()))) await new Promise(r => ff.stdin.once('drain', r))
}
ff.stdin.end()
const code = await done
console.log(id, code === 0 ? 'ok' : 'ffmpeg ' + code, N, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + 's')
