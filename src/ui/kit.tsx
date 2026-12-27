import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { makeCanvas, type Craft, type Ctx } from '../engine/carve.ts'
import { drawHuman, basePose, POSE, type HumanPose } from '../engine/human.ts'
import { HUMANS } from '../engine/cast.ts'
import { drawBeast, beastPose } from '../engine/beast.ts'
import type { Lesson } from '../lessons/types.ts'
import { hit } from '../audio.ts'
import { calm } from './mount.ts'

export type Dye = 'zhu' | 'qing' | 'gold' | 'ink' | 'bai'
export const Btn = ({ dye = 'gold', big, sfx = 'rim', className = '', onClick, children, ...p }: { dye?: Dye; big?: boolean; sfx?: 'rim' | 'clap' | 'gong' | 'drum' | 'none' } & ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type="button" className={`btn nk ${dye} ${big ? 'big' : ''} ${className}`} onClick={e => { if (sfx !== 'none') hit(sfx, .8); onClick?.(e) }} {...p}><span>{children}</span></button>
)
export const Go = ({ to, dye = 'gold', big, children }: { to: string; dye?: Dye; big?: boolean; children: ReactNode }) => <a className={`btn nk ${dye} ${big ? 'big' : ''}`} href={`#${to}`}><span>{children}</span></a>

export function Slide({ label, value, min, max, step = 1, onChange, fmt = String, dye = 'zhu' }: { label: ReactNode; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; fmt?: (v: number) => string; dye?: Dye }) {
  const id = useId()
  return <div className={`slide ${dye}`}><label htmlFor={id}>{label}</label><output htmlFor={id}>{fmt(value)}</output><input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={fmt(value)} style={{ '--p': `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties} onChange={e => onChange(+e.target.value)} /></div>
}
export function Step({ label, value, onChange, min = -99, max = 99, by = 1, dye = 'ink' }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; by?: number; dye?: Dye }) {
  return <span className={`step ${dye}`} role="group" aria-label={label}><button type="button" aria-label={`${label}减少`} disabled={value <= min} onClick={() => { hit('rim', .5); onChange(Math.max(min, value - by)) }}>−</button><b>{fmtN(value)}</b><button type="button" aria-label={`${label}增加`} disabled={value >= max} onClick={() => { hit('rim', .5); onChange(Math.min(max, value + by)) }}>+</button></span>
}
export const fmtN = (n: number) => String(Math.round(n * 100) / 100).replace('-', '−')
export const pct = (n: number) => `${Math.round(n * 100)}%`
export function Seg<T extends string>({ label, value, opts, onChange }: { label: string; value: T; opts: [T, string][]; onChange: (v: T) => void }) {
  return <div className="seg" role="radiogroup" aria-label={label}>{opts.map(([v, t]) => <button key={v} type="button" role="radio" aria-checked={v === value} onClick={() => { hit('rim', .6); onChange(v) }}>{t}</button>)}</div>
}

/** 戏箱里的影人。done 是完成了几道工序：0 只有黑影，1 皮，2 镂，3 彩，4 缀好会动 */
export function Puppet({ who, done, w = 120, h = 190, live = false, label }: { who: Lesson['puppet']; done: number; w?: number; h?: number; live?: boolean; label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => { const c = ref.current!; const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '300px' }); io.observe(c); return () => io.disconnect() }, [])
  useEffect(() => {
    if (!near) return
    const c = ref.current!, d = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d') as Ctx
    c.width = w * d; c.height = h * d
    const craft = Math.max(0, Math.min(3, done - 1)) as Craft, ex = done > 0 && done < 4 ? .3 : 0
    const human = 'human' in who
    const wide = !human
    const big = human && ['xiangyu', 'sima'].includes(who.human)
    const small = human ? (HUMANS[who.human] as { scale?: number }).scale : 1
    const span = wide ? ('beast' in who && who.beast === 'hawk' ? 400 : 560) : big ? 700 : ex ? 760 : 560 * Math.max(.86, small ?? 1)
    const k = wide ? (w * .94) / span : (h * .95) / span
    const lay = makeCanvas(c.width, c.height), q = lay.getContext('2d') as Ctx
    const draw = (t: number, amp: number) => {
      q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height)
      q.setTransform(k * d, 0, 0, k * d, w * d * (wide ? .5 : big ? .46 : .5), h * d * (wide ? .74 : ex ? .93 : .97))
      if ('human' in who) {
        const p = { ...basePose(), ...POSE.stand } as HumanPose, s = Math.sin
        const m = (x: string, a: number) => { const P = POSE[x] as HumanPose; for (const i in P) (p as unknown as Record<string, number>)[i] += ((P as unknown as Record<string, number>)[i] - (p as unknown as Record<string, number>)[i]) * a }
        if (amp) { m('raise', Math.max(0, s(t * 2.2)) * amp); m('proud', Math.max(0, -s(t * 2.2)) * amp); p.head += s(t * 4) * 4 * amp; p.skirt += s(t * 3) * 3 * amp }
        drawHuman(q, who.human, HUMANS[who.human], p, { res: Math.max(.4, k * d * 1.3), craft, explode: ex, depth: 0 })
      } else {
        const p = beastPose(); p.gait = amp ? t * 5 : 0; p.head = Math.sin(t * 2) * 5 * amp; p.flap = Math.sin(t * 7) * 26 * amp; p.tail = Math.sin(t * 3) * 10 * amp
        drawBeast(q, who.beast, p, { res: Math.max(.4, k * d * 1.3), craft, depth: 0 })
      }
      if (done === 0) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#2b0a10'; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'source-over' }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.drawImage(lay, 0, 0)
    }
    draw(0, 0)
    if (done < 4 || calm()) return
    let raf = 0, amp = 0, on = live, t = 0, last = 0
    const host = (c.closest('a,button,[data-live]') ?? c) as HTMLElement
    const loop = (n: number) => { const dt = Math.max(0, Math.min(.05, (n - last) / 1000 || 0)); last = n; t += dt; amp += ((on ? 1 : 0) - amp) * .1; draw(t, amp); raf = on || amp > .01 ? requestAnimationFrame(loop) : 0 }
    const start = () => { on = true; if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop) } }, stop = () => { on = live }
    host.addEventListener('pointerenter', start); host.addEventListener('pointerleave', stop); host.addEventListener('focus', start); host.addEventListener('blur', stop)
    if (live) start()
    return () => { cancelAnimationFrame(raf); host.removeEventListener('pointerenter', start); host.removeEventListener('pointerleave', stop); host.removeEventListener('focus', start); host.removeEventListener('blur', stop) }
  }, [near, done, w, h, live, who])
  return <canvas ref={ref} className="puppet" style={{ width: w, height: h }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} />
}
