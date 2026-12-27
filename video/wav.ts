import { readFileSync, writeFileSync } from 'node:fs'
/** 读 16bit PCM 单声道/立体声 wav，返回 -1..1 的单声道浮点 */
export function readWav(f: string): { data: Float32Array; rate: number } {
  const b = readFileSync(f)
  let p = 12, rate = 24000, ch = 1, data = b.subarray(44)
  while (p + 8 <= b.length) {
    const id = b.toString('ascii', p, p + 4), n = b.readUInt32LE(p + 4)
    if (id === 'fmt ') { ch = b.readUInt16LE(p + 10); rate = b.readUInt32LE(p + 12) }
    if (id === 'data') { data = b.subarray(p + 8, Math.min(b.length, p + 8 + n)); break }
    p += 8 + n + (n & 1)
  }
  const n = Math.floor(data.length / 2 / ch), o = new Float32Array(n)
  for (let i = 0; i < n; i++) o[i] = data.readInt16LE(i * 2 * ch) / 32768
  return { data: o, rate }
}
export function writeWav(f: string, d: Float32Array, rate: number, right?: Float32Array) {
  const ch = right ? 2 : 1, n = d.length * 2 * ch, b = Buffer.alloc(44 + n)
  b.write('RIFF', 0); b.writeUInt32LE(36 + n, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(ch, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2 * ch, 28); b.writeUInt16LE(2 * ch, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n, 40)
  const c = (v: number) => Math.max(-32768, Math.min(32767, Math.round(v * 32767)))
  for (let i = 0; i < d.length; i++) { b.writeInt16LE(c(d[i]), 44 + i * 2 * ch); if (right) b.writeInt16LE(c(right[i]), 46 + i * 4) }
  writeFileSync(f, b)
}
