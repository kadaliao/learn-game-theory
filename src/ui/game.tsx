import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Stage, type Human, type Sfx } from '../engine/stage.ts'
import { hit } from '../audio.ts'
import { Btn, Slide, type Dye } from './kit.tsx'
import { calm, mount, toStage } from './mount.ts'

export type Who = 'lao' | 'zhu' | 'qing' | 'jing' | 'chou' | 'sheng' | 'wa' | 'you'
export interface Opt<T> { v: T; t: string; sub?: string; dye?: Dye; off?: boolean }
export interface End { title: string; text: string; score?: string; best?: number; good: boolean; more?: [string, string][] }
interface Ui { who: Who; line: string; hint: string; hud: [string, string, Dye?][]; ctl: ReactNode; end: End | null; n: number }
const GONE = Symbol('gone')

/** 对局脚本的手柄：像写剧本一样写对局 */
export class Game {
  s: Stage
  cv: HTMLCanvasElement
  dead = false
  private put: (f: (u: Ui) => Ui) => void
  private skip: (() => void) | null = null
  private outs = new Set<(e: unknown) => void>()
  onDrag: ((x: number, y: number, phase: 'down' | 'move' | 'up') => void) | null = null
  constructor(s: Stage, cv: HTMLCanvasElement, put: Game['put']) { this.s = s; this.cv = cv; this.put = put }
  private ask<T>(f: (ok: (v: T) => void) => void) { return new Promise<T>((ok, no) => { if (this.dead) return no(GONE); this.outs.add(no); f(v => { this.outs.delete(no); ok(v) }) }) }
  kill() { this.dead = true; this.outs.forEach(f => f(GONE)); this.outs.clear() }
  wait(sec: number) { return this.ask<void>(ok => setTimeout(ok, sec * 1000)) }
  /** 说一句。看完自己往下走，点一下可以跳过 */
  async say(who: Who, line: string, o: { as?: Human; hold?: number } = {}) {
    const sec = o.hold ?? .7 + line.length * .105
    if (o.as) this.s.speech.push({ who: o.as.voice, t0: this.s.now, t1: this.s.now + sec })
    if (this.s.speech.length > 20) this.s.speech.splice(0, 10)
    this.put(u => ({ ...u, who, line, n: u.n + 1 }))
    await this.ask<void>(ok => { const id = setTimeout(done, sec * 1000); const me = this; function done() { clearTimeout(id); if (me.skip === done) me.skip = null; ok() } this.skip = done })
    if (o.as) { const l = this.s.speech[this.s.speech.length - 1]; if (l) l.t1 = Math.min(l.t1, this.s.now) }
  }
  next() { this.skip?.() }
  /** 停在一句话上，不等待 */
  line(who: Who, line: string) { this.put(u => ({ ...u, who, line, n: u.n + 1 })) }
  hint(hint: string) { this.put(u => ({ ...u, hint })) }
  hud(...hud: Ui['hud']) { this.put(u => ({ ...u, hud })) }
  play(k: Sfx, v = 1) { hit(k, v) }
  /** 自定义操作区 */
  panel<T>(f: (ok: (v: T) => void) => ReactNode): Promise<T> {
    return this.ask<T>(ok => { const done = (v: T) => { this.put(u => ({ ...u, ctl: null })); ok(v) }; this.put(u => ({ ...u, ctl: f(done) })) })
  }
  pick<T>(opts: Opt<T>[]): Promise<T> {
    return this.panel<T>(ok => <div className="sticks">{opts.map((o, i) => <Btn key={i} big dye={o.dye ?? 'gold'} sfx="clap" disabled={o.off} onClick={() => ok(o.v)}>{o.t}{o.sub && <small>{o.sub}</small>}</Btn>)}</div>)
  }
  slide(o: { label: string; min: number; max: number; step?: number; value: number; fmt?: (v: number) => string; ok: string; dye?: Dye; onMove?: (v: number) => void }): Promise<number> {
    return this.panel<number>(ok => <SlideAsk {...o} done={ok} />)
  }
  async end(e: End) { this.put(u => ({ ...u, end: e, ctl: null, hint: '' })); hit(e.good ? 'gong' : 'sad', .8) }
}
function SlideAsk({ done, ok, ...o }: Parameters<Game['slide']>[0] & { done: (v: number) => void }) {
  const [v, set] = useState(o.value)
  return <div className="ask"><Slide {...o} value={v} onChange={x => { set(x); o.onMove?.(x) }} /><Btn big dye={o.dye ?? 'zhu'} sfx="clap" onClick={() => done(v)}>{ok}</Btn></div>
}

const blank: Ui = { who: 'lao', line: '', hint: '', hud: [], ctl: null, end: null, n: 0 }
export type Script = (g: Game) => Promise<void>

export function Playhouse({ script, name, fit = 'game', onEnd, after, className = '' }: { script: Script; name: string; fit?: 'game' | 'hero'; onEnd?: (e: End) => void; after?: ReactNode; className?: string }) {
  const cv = useRef<HTMLCanvasElement>(null), g = useRef<Game | null>(null)
  const [ui, set] = useState<Ui>(blank)
  const [run, again] = useState(0)
  const cb = useRef(onEnd); cb.current = onEnd
  useEffect(() => {
    set(blank)
    const s = new Stage(); s.live = true; s.onSfx = hit; s.now = 0
    const gm = new Game(s, cv.current!, set); g.current = gm
    const off = mount(cv.current!, s, { fit })
    script(gm).catch(e => { if (e !== GONE) console.error('[对局]', name, e) })
    return () => { gm.kill(); off() }
  }, [run, script, fit, name])
  const ended = ui.end
  useEffect(() => { if (ended) cb.current?.(ended) }, [ended])
  const drag = (p: 'down' | 'move' | 'up') => (e: React.PointerEvent<HTMLCanvasElement>) => {
    const m = g.current; if (!m) return
    if (!m.onDrag) { if (p === 'down') m.next(); return }
    if (p === 'down') e.currentTarget.setPointerCapture(e.pointerId)
    if (p === 'move' && !e.currentTarget.hasPointerCapture(e.pointerId)) return
    const [x, y] = toStage(e.currentTarget, m.s, e); m.onDrag(x, y, p)
  }
  return <section className={`house ${fit} ${className}`} aria-label={name}>
    <div className="box">
      <canvas ref={cv} onPointerDown={drag('down')} onPointerMove={drag('move')} onPointerUp={drag('up')} style={{ touchAction: 'pan-y' }} aria-hidden="true" />
      {ui.hud.length > 0 && <dl className="hud">{ui.hud.map(([k, v, d], i) => <div key={i} className={d ?? ''}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
    </div>
    <div className="apron">
      <button type="button" className={`sub ${ui.who}`} onClick={() => g.current?.next()} aria-live="polite" key={calm() ? 0 : ui.n} title="点一下跳到下一句">{ui.line || '\u00a0'}</button>
      {ui.end ? <div className="end nk lampbg">
        <h3>{ui.end.title}</h3>{ui.end.score && <p className="score">{ui.end.score}</p>}
        <p>{ui.end.text}</p>
        {ui.end.more && <dl className="more">{ui.end.more.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        <div className="row"><Btn onClick={() => again(n => n + 1)}>再来一局</Btn>{after}</div>
      </div> : <><div className="ctl">{ui.ctl}</div>{ui.hint && <p className="hint">{ui.hint}</p>}</>}
    </div>
  </section>
}
