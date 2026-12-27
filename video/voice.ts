// 配音：逐句合成（OpenRouter 上的 Gemini TTS），裁掉首尾静音，写出 durations.json
import './env.ts'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { homedir } from 'node:os'
import { SHOWS } from '../src/shows/index.ts'
import { lineKey, type Voice } from '../src/engine/show.ts'
import { readWav, writeWav } from './wav.ts'

const TTS = process.env.TTS_SCRIPT ?? homedir() + '/.config/magpie/library/skills/tts/scripts/tts.py'
export const CAST: Record<Voice, [string, string]> = {
  lao: ['Charon', 'seasoned Chinese teahouse storyteller, warm, witty, lively pace, a smile in the voice'],
  zhu: ['Puck', 'cocky young man, scheming and playful, quick'],
  qing: ['Leda', 'clever young woman, crisp, teasing, confident'],
  jing: ['Algenib', 'booming Chinese opera warlord, gruff and commanding'],
  chou: ['Fenrir', 'comic sly clown, mischievous, lively'],
  wa: ['Zephyr', 'little child, loud, bright and stubborn'],
  sheng: ['Iapetus', 'calm refined strategist, confident, measured'],
}
const DIR = new URL('./cache/voice/', import.meta.url).pathname
mkdirSync(DIR, { recursive: true })
export const voiceFile = (who: Voice, text: string) => DIR + createHash('sha1').update(CAST[who].join('|') + '|' + text).digest('hex').slice(0, 16) + '.wav'

const run = (args: string[]) => new Promise<void>((ok, bad) => { const p = spawn('python3', [TTS, ...args], { stdio: ['ignore', 'ignore', 'pipe'] }); let e = ''; p.stderr.on('data', d => (e += d)); p.on('close', c => (c ? bad(new Error(e.slice(-300))) : ok())) })

function trim(f: string) {
  const { data, rate } = readWav(f)
  const win = Math.round(rate * 0.01), lv: number[] = []
  for (let i = 0; i < data.length; i += win) { let m = 0; for (let j = i; j < Math.min(i + win, data.length); j++) m = Math.max(m, Math.abs(data[j])); lv.push(m) }
  const peak = Math.max(...lv), th = peak * 0.02
  let a = lv.findIndex(v => v > th), b = lv.length - 1
  while (b > a && lv[b] <= th) b--
  a = Math.max(0, a - 3); b = Math.min(lv.length, b + 10)
  writeWav(f, data.slice(a * win, b * win), rate)
}

if (import.meta.main) {
  const only = process.argv.slice(2)
  const jobs = new Map<string, [Voice, string]>()
  for (const [id, mk] of Object.entries(SHOWS)) if (!only.length || only.includes(id)) for (const l of mk().lines) jobs.set(lineKey(l.who, l.text), [l.who, l.text])
  const todo = [...jobs.values()].filter(([w, t]) => !existsSync(voiceFile(w, t)))
  console.log('lines', jobs.size, 'to synthesize', todo.length)
  let i = 0, fail = 0
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (i < todo.length) {
      const [w, t] = todo[i++], f = voiceFile(w, t)
      for (let k = 0; ; k++) {
        try { await run([t, '-o', f, '--voice', CAST[w][0], '--style', CAST[w][1]]); trim(f); break } catch (e) { if (k >= 3) { fail++; console.log('FAIL', w, t, String(e).slice(0, 200)); break } await new Promise(r => setTimeout(r, 1500 * (k + 1))) }
      }
      if (i % 20 === 0) console.log(i, '/', todo.length)
    }
  }))
  const D: Record<string, number> = {}
  for (const mk of Object.values(SHOWS)) for (const l of mk().lines) { const f = voiceFile(l.who, l.text); if (existsSync(f)) { const { data, rate } = readWav(f); D[lineKey(l.who, l.text)] = +(data.length / rate).toFixed(3) } }
  writeFileSync(new URL('./durations.json', import.meta.url), JSON.stringify(D, null, 1))
  console.log('done', Object.keys(D).length, 'failed', fail)
}
