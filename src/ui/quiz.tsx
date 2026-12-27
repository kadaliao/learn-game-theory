import { useEffect, useRef, useState } from 'react'
import { byId, type Quiz } from '../lessons/index.ts'
import { Grid } from '../labs/a.tsx'
import { hit } from '../audio.ts'
import { seeCard } from '../store.ts'
import { Btn } from './kit.tsx'

export const cardOf = (key: string): { q: Quiz; title: string } | null => { const [id, i] = key.split(':'); const l = byId(id), q = l?.quiz[+i]; return l && q ? { q, title: l.title } : null }

export function Ask({ q, onAnswer, last }: { q: Quiz; onAnswer: (right: boolean) => void; last: string }) {
  const [sel, set] = useState<number | null>(null), [cells, sc] = useState<[number, number][]>([]), [shown, show] = useState(false), nx = useRef<HTMLDivElement>(null)
  const right = q.kind === 'one' ? sel === q.a : cells.length === q.a.length && q.a.every(a => cells.some(c => c[0] === a[0] && c[1] === a[1]))
  const reveal = (ok: boolean) => { show(true); hit(ok ? 'bell' : 'sad', .8) }
  useEffect(() => { if (shown) nx.current?.querySelector('button')?.focus({ preventScroll: true }) }, [shown])
  return <div className="ask1">
    <h3>{q.q}</h3>
    {q.kind === 'one' ? <div className="opts">{q.opts.map((o, i) => <button key={i} type="button" disabled={shown} className={`opt ${shown ? (i === q.a ? 'right' : i === sel ? 'wrong' : 'dim') : ''}`} onClick={() => { set(i); reveal(i === q.a) }}>{o}</button>)}</div>
      : <><Grid rows={q.rows} cols={q.cols} pay={q.pay} sel={cells} ne={shown ? q.a : []} onCell={shown ? undefined : (r, c) => { hit('rim', .6); sc(cells.some(x => x[0] === r && x[1] === c) ? cells.filter(x => x[0] !== r || x[1] !== c) : [...cells, [r, c]]) }} />{!shown && <div className="row"><Btn dye="zhu" disabled={!cells.length} onClick={() => reveal(right)}>就是{cells.length > 1 ? '这几格' : '这一格'}</Btn><Btn onClick={() => { sc([]); reveal(q.a.length === 0) }}>一格也没有</Btn></div>}</>}
    {shown && <div className={`why ${right ? 'ok' : 'no'}`} ref={nx} role="status"><b>{right ? '对了。' : '不对。'}</b>{q.why}<div className="row"><Btn dye="zhu" onClick={() => onAnswer(right)}>{last}</Btn></div></div>}
  </div>
}
/** 一组题：做完报成绩，错的进温戏 */
export function Round({ keys, onDone }: { keys: string[]; onDone: (right: number, total: number) => void }) {
  const [i, si] = useState(0), [ok, so] = useState(0), c = cardOf(keys[i])
  if (!c) return null
  return <div className="round"><ol className="beads" aria-label={`第 ${i + 1} 题，共 ${keys.length} 题`}>{keys.map((k, j) => <li key={k} className={j < i ? 'past' : j === i ? 'now' : ''} />)}</ol>
    <Ask key={keys[i]} q={c.q} last={i + 1 < keys.length ? '下一题' : '看成绩'} onAnswer={r => { seeCard(keys[i], r); const n = ok + (r ? 1 : 0); so(n); if (i + 1 < keys.length) si(i + 1); else onDone(n, keys.length) }} /></div>
}
