import { useEffect, useMemo, useRef, useState } from 'react'
import TL from '../lessons/timeline.json'
import { duck } from '../audio.ts'

type T = { total: number; chapters: [number, string][]; lines: [number, number, string, string][] }
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const SPK: Record<string, string> = { lao: '说书人', zhu: '阿朱', qing: '阿青', jing: '花脸', chou: '丑角', wa: '娃娃', sheng: '生角' }

export function Player({ id, title, onSeen }: { id: string; title: string; onSeen: () => void }) {
  const tl = (TL as unknown as Record<string, T>)[id], v = useRef<HTMLVideoElement>(null), box = useRef<HTMLDivElement>(null), list = useRef<HTMLOListElement>(null)
  const [t, st] = useState(0), [on, so] = useState(false), [rate, sr] = useState(1), [err, se] = useState(false), [wait, sw] = useState(false), seen = useRef(false)
  const total = tl.total, cur = tl.lines.findLastIndex(l => t >= l[0] - .1), ch = tl.chapters.findLastIndex(c => t >= c[0] - .05)
  useEffect(() => { duck(on); return () => duck(false) }, [on])
  useEffect(() => { const el = list.current?.querySelector<HTMLElement>('[aria-current]'), ul = list.current; if (el && ul && on) ul.scrollTo({ top: el.offsetTop - ul.clientHeight * .35, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }, [cur, on])
  const go = t > total - .5 ? '再看一遍' : t > 1 ? '接着看' : '开锣'
  const play = () => { const x = v.current; if (!x) return; if (x.paused) void x.play().catch(() => so(false)); else x.pause() }
  const seek = (s: number, go = true) => { const x = v.current; if (!x) return; x.currentTime = Math.max(0, Math.min(total - .1, s)); st(x.currentTime); if (go) void x.play().catch(() => {}) }
  const full = () => { const b = box.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null, x = v.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null; if (document.fullscreenElement) { void document.exitFullscreen(); return } if (b?.requestFullscreen) b.requestFullscreen().catch(() => x?.webkitEnterFullscreen?.()); else x?.webkitEnterFullscreen?.() }
  const groups = useMemo(() => { const c = [[0, '开场'] as [number, string], ...tl.chapters.filter(x => x[0] > 1.5)]; const first = tl.chapters[0]; if (first) c[0] = [0, first[1]]; const cs = tl.chapters.length ? tl.chapters : c; return cs.map((x, i) => ({ t: i ? x[0] : 0, name: x[1], lines: tl.lines.map((l, j) => ({ l, j })).filter(({ l }) => l[0] >= (i ? x[0] - .05 : 0) && l[0] < (cs[i + 1]?.[0] ?? 1e9) - .05) })) }, [tl])
  return <div className="watch">
    <div className="screen" ref={box} onKeyDown={e => { if (e.target instanceof HTMLInputElement) return; if (e.key === 'ArrowRight') seek(t + 5, false); if (e.key === 'ArrowLeft') seek(t - 5, false) }}>
      <video ref={v} src={`./videos/${id}.mp4`} poster={`./videos/${id}.jpg`} preload="metadata" playsInline onClick={play} onPlay={() => so(true)} onPause={() => so(false)} onEnded={() => { so(false); if (!seen.current) { seen.current = true; onSeen() } }} onWaiting={() => sw(true)} onPlaying={() => sw(false)} onCanPlay={() => sw(false)} onError={() => se(true)}
        onTimeUpdate={e => { const x = e.currentTarget.currentTime; st(x); if (!seen.current && x > total * .9) { seen.current = true; onSeen() } }} aria-label={`《${title}》讲解视频`} />
      {!on && !err && <button type="button" className="bigplay nk zhu" onClick={play} aria-label={go}><span>{go}</span></button>}
      {wait && on && <p className="wait">灯正在点……</p>}
      {err && <p className="wait">这段视频没能载入。右边的唱词可以照着读，也可以直接去入戏。</p>}
      <div className="bar">
        <button type="button" className="ic" onClick={play} aria-label={on ? '停' : '播'}><svg viewBox="0 0 24 24" aria-hidden="true">{on ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M7 3l14 9-14 9z" />}</svg></button>
        <div className="seek" style={{ '--p': `${(t / total) * 100}%` } as React.CSSProperties}><input type="range" min={0} max={total} step={.1} value={t} onChange={e => seek(+e.target.value, false)} aria-label="进度" aria-valuetext={`${mmss(t)}，共 ${mmss(total)}`} />{tl.chapters.slice(1).map(c => <i key={c[0]} style={{ left: `${(c[0] / total) * 100}%` }} />)}</div>
        <time>{mmss(t)} / {mmss(total)}</time>
        <button type="button" className="tx" onClick={() => { const r = rate >= 1.5 ? 1 : rate + .25; sr(r); if (v.current) v.current.playbackRate = r }} aria-label={`倍速，现在 ${rate} 倍`}>{rate}×</button>
        <button type="button" className="ic" onClick={full} aria-label="全屏"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3h6v3H6v3zM21 9V3h-6v3h3v3zM3 15v6h6v-3H6v-3zM21 15v6h-6v-3h3v-3z" /></svg></button>
      </div>
    </div>
    <ol className="libretto" ref={list} aria-label="唱词，点一句就跳到那里">{groups.map((g, i) => <li key={i}><button type="button" className={`ch ${i === Math.max(0, ch) ? 'on' : ''}`} onClick={() => seek(g.t)}>{g.name}<time>{mmss(g.t)}</time></button><ol>{g.lines.map(({ l, j }) => <li key={j}><button type="button" className={`ln ${l[2]}`} aria-current={j === cur && t > 0 ? 'true' : undefined} onClick={() => seek(l[0])}>{l[2] !== 'lao' && <b>{SPK[l[2]]}</b>}{l[3]}</button></li>)}</ol></li>)}</ol>
  </div>
}
