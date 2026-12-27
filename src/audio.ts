import type { Sfx } from './engine/stage.ts'
import { music, sfx } from './engine/sound.ts'
import { getSave, patch } from './store.ts'

let ctx: AudioContext | null = null
const bufs = new Map<string, AudioBuffer>()
let bgm: { src: AudioBufferSourceNode; g: GainNode } | null = null
const ac = () => { if (!ctx) { try { ctx = new AudioContext() } catch { return null } } if (ctx.state === 'suspended') void ctx.resume(); return ctx }

export function hit(k: Sfx, v = 1) {
  if (getSave().mute || !navigator.userActivation?.hasBeenActive) return
  const c = ac(); if (!c) return
  let b = bufs.get(k)
  if (!b) { const d = sfx(c.sampleRate, k); b = c.createBuffer(1, d.length, c.sampleRate); b.copyToChannel(d as Float32Array<ArrayBuffer>, 0); bufs.set(k, b) }
  const s = c.createBufferSource(), g = c.createGain()
  s.buffer = b; g.gain.value = 0.34 * v; s.connect(g).connect(c.destination); s.start()
}
export function setMusic(on: boolean) {
  patch({ music: on })
  if (!on) { if (bgm && ctx) { bgm.g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6); const b = bgm; setTimeout(() => b.src.stop(), 700); bgm = null } return }
  const c = ac(); if (!c || bgm) return
  setTimeout(() => {
    const [L, R] = music(c.sampleRate, 60 / 76 * 4 * 16, 3)
    const b = c.createBuffer(2, L.length, c.sampleRate); b.copyToChannel(L as Float32Array<ArrayBuffer>, 0); b.copyToChannel(R as Float32Array<ArrayBuffer>, 1)
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; g.gain.linearRampToValueAtTime(0.11, c.currentTime + 2); s.connect(g).connect(c.destination); s.start(); bgm = { src: s, g }
  }, 30)
}
/** 放视频时让一让 */
export const duck = (on: boolean) => { if (bgm && ctx) bgm.g.gain.linearRampToValueAtTime(on ? 0 : 0.11, ctx.currentTime + 0.5) }
