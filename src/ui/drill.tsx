import { useCallback, useState } from 'react'
import { Grid } from '../labs/a.tsx'
import { dominant, frac, mixNE, pureNE, type P2 } from '../labs/solve.ts'
import { check, gain, getSave, patch, useSave } from '../store.ts'
import { hit } from '../audio.ts'
import { Btn, Puppet, fmtN } from './kit.tsx'

const R = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))
const mix = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = R(0, i); [b[i], b[j]] = [b[j], b[i]] } return b }
type Q = { q: string; why: string; pay?: P2[][]; rows?: string[]; cols?: string[]; cells?: P2[]; opts?: string[]; a?: number; tree?: { v: P2[] } }
const RW = ['上', '中', '下'], CW = ['左', '中', '右']
const names = (n: number, w: string[]) => (n === 2 ? [w[0], w[2]] : w)

const KINDS: { id: string; name: string; about: string; make: (lv: number) => Q }[] = [
  { id: 'ne', name: '找稳', about: '点出所有纯策略均衡', make: lv => {
    const n = lv > 3 ? 3 : 2, m = lv > 1 ? 3 : 2
    for (;;) { const pay = Array.from({ length: n }, () => Array.from({ length: m }, () => [R(0, 9), R(0, 9)] as P2)), ne = pureNE(pay); if (ne.length > 2 || (!ne.length && Math.random() < .75)) continue
      const rows = names(n, RW), cols = names(m, CW); return { q: '点出所有纯策略均衡。一个也没有的话，就说没有。', pay, rows, cols, cells: ne, why: ne.length ? ne.map(([i, j]) => `（${rows[i]}，${cols[j]}）：这一列里红方的 ${pay[i][j][0]} 最大，这一行里绿方的 ${pay[i][j][1]} 最大。`).join('') : '每一格里，都有一方换一换会更好。这时均衡要靠随机。' } } } },
  { id: 'dom', name: '挑必选', about: '看谁有占优策略', make: lv => {
    for (;;) { const m = lv > 2 ? 3 : 2, who = R(0, 1) as 0 | 1, pay = Array.from({ length: who ? m : m }, () => Array.from({ length: m }, () => [R(0, 9), R(0, 9)] as P2)), d = dominant(pay, who); if (d === null && Math.random() < .8) continue
      const rows = names(m, RW), cols = names(m, CW), nm = who ? cols : rows, opts = [...nm, '没有']; return { q: `${who ? '绿方（选列）' : '红方（选行）'}有没有严格占优的策略？`, pay, rows, cols, opts, a: d ?? nm.length, why: d === null ? '对手换一招，最好的应对也跟着换，所以没有占优策略。' : `不管对手选什么，“${nm[d]}”都比别的强。` } } } },
  { id: 'br', name: '接招', about: '对手露了底，你怎么应', make: lv => {
    const m = lv > 2 ? 3 : 2, rows = names(m, RW), cols = names(m, CW), p = [1, 2, 3, 4][R(0, 3)] / 5
    for (;;) { const pay = Array.from({ length: m }, () => Array.from({ length: m }, () => [R(0, 9), R(0, 9)] as P2)); if (lv < 2) { const c = R(0, m - 1), v = pay.map(r => r[c][0]), b = Math.max(...v); if (v.filter(x => x === b).length > 1) continue; return { q: `绿方一定会选“${cols[c]}”。红方该选什么？`, pay, rows, cols, opts: rows, a: v.indexOf(b), why: `只看“${cols[c]}”那一列的红字，最大的是 ${b}。` } }
      const a = 0, b = m - 1, ev = pay.map(r => p * r[a][0] + (1 - p) * r[b][0]), bx = Math.max(...ev); if (ev.filter(x => bx - x < .35).length > 1) continue
      return { q: `绿方有 ${p * 10} 成机会选“${cols[a]}”，其余时候选“${cols[b]}”。红方该选什么？`, pay, rows, cols, opts: rows, a: ev.indexOf(bx), why: `算平均：${ev.map((x, i) => `${rows[i]} ${fmtN(x)}`).join('，')}。` } } } },
  { id: 'mix', name: '掂分量', about: '算出混合均衡的概率', make: () => {
    for (;;) { const pay = [0, 1].map(() => [0, 1].map(() => { const x = R(-4, 6); return [x, -x] as P2 })), mx = mixNE(pay); if (!mx || pureNE(pay).length) continue; const f = frac(mx[0]); if (!f.includes('/')) continue
      const [n, d] = f.split('/').map(Number), o = new Set([f]); for (const c of [`${d - n}/${d}`, '1/2', frac(mx[1]), '1/3', '2/3', '1/4', '3/4', '2/5']) if (o.size < 4 && c.includes('/')) o.add(c); const opts = mix([...o]), [[a, b], [c, e]] = pay
      return { q: '零和博弈，没有纯策略均衡。红方该以多大机会选“上”？', pay, rows: ['上', '下'], cols: ['左', '右'], opts, a: opts.indexOf(f), why: `让绿方选左选右都一样：设红方选上的机会是 p，${fmtN(a[1])}p + ${fmtN(c[1])}(1−p) = ${fmtN(b[1])}p + ${fmtN(e[1])}(1−p)，解出 p = ${f}。`.replace(/\+ −/g, '− ') } } } },
  { id: 'tree', name: '倒着走', about: '从最后一步推回来', make: lv => {
    for (;;) { const v = Array.from({ length: 4 }, () => [R(0, 9), R(0, 9)] as P2); if (v[0][1] === v[1][1] || v[2][1] === v[3][1]) continue; const l = v[0][1] > v[1][1] ? 0 : 1, r = v[2][1] > v[3][1] ? 2 : 3; if (v[l][0] === v[r][0]) continue; if (lv > 2 && Math.max(...v.map(x => x[0])) === Math.max(v[l][0], v[r][0])) continue; const e = v[l][0] > v[r][0] ? l : r, nm = ['左，再左', '左，再右', '右，再左', '右，再右']
      return { q: '红方先走，绿方看见以后再走。最后会停在哪儿？', tree: { v }, opts: nm, a: e, why: `红方走左，绿方会选${l ? '右' : '左'}（${v[l][1]} 更大），红方得 ${v[l][0]}。红方走右，绿方会选${r === 3 ? '右' : '左'}，红方得 ${v[r][0]}。所以红方走${e < 2 ? '左' : '右'}。` } } } },
]
const Tree = ({ v }: { v: P2[] }) => <svg viewBox="0 0 520 230" className="tree" role="img" aria-label={`四个结局，红绿收益依次是 ${v.map(x => x.join('比')).join('，')}`}><path className="way" d="M260,30 L140,100 M260,30 L380,100 M140,100 L70,180 M140,100 L210,180 M380,100 L310,180 M380,100 L450,180" /><g className="node r"><rect x="224" y="10" width="72" height="38" /><text x="260" y="36" textAnchor="middle">红方</text></g>{[140, 380].map(x => <g key={x} className="node g"><rect x={x - 36} y="82" width="72" height="38" /><text x={x} y="108" textAnchor="middle">绿方</text></g>)}<text x="188" y="60" textAnchor="middle">左</text><text x="332" y="60" textAnchor="middle">右</text>{[92, 190, 332, 430].map((x, i) => <text key={x} x={x - 2} y="146" textAnchor="middle">{i % 2 ? '右' : '左'}</text>)}{v.map((c, i) => <g key={i} className="leaf" transform={`translate(${[70, 210, 310, 450][i]},208)`}><text className="r" x="-18" textAnchor="middle">{c[0]}</text><text className="g" x="18" textAnchor="middle">{c[1]}</text></g>)}</svg>

export function Drill() {
  const s = useSave(), [k, sk] = useState(0), K = KINDS[k], [run, sr] = useState(0), [q, sq] = useState<Q>(() => KINDS[0].make(0)), [cells, sc] = useState<P2[]>([]), [ans, sa] = useState<number | null>(null), [st, ss] = useState<null | boolean>(null)
  const deal = useCallback((i: number, r: number) => { sq(KINDS[i].make(Math.floor(r / 3))); sc([]); sa(null); ss(null) }, [])
  const judge = (ok: boolean) => {
    ss(ok); hit(ok ? 'bell' : 'sad', .8)
    if (ok) { const n = run + 1; sr(n); const o = getSave().drill; if (n > (o[K.id] ?? 0)) patch({ drill: { ...o, [K.id]: n } }); if (n % 5 === 0) { gain(5, `${K.name}连对 ${n} 题`); hit('gong') } else gain(1, K.name); check() } else sr(0)
  }
  const go = (i: number) => { sk(i); sr(0); deal(i, 0) }
  return <main className="page" id="main"><header className="phead"><Puppet who={{ human: 'boxer' }} done={4} w={130} h={180} /><div><h1>练功房</h1><p>题目现出现做，没有尽头。连对越多，窗棂越密。</p></div></header>
    <div className="kinds" role="tablist" aria-label="练哪一样">{KINDS.map((x, i) => <button key={x.id} type="button" role="tab" aria-selected={i === k} onClick={() => go(i)}><b>{x.name}</b><span>{x.about}</span><small>最长连对 {s.drill[x.id] ?? 0}</small></button>)}</div>
    <section className="sheet lampbg narrow"><p className="combo" aria-live="polite">连对 <b>{run}</b></p><div className="ask1"><h3>{q.q}</h3>
      {q.tree && <Tree v={q.tree.v} />}{q.pay && <Grid rows={q.rows!} cols={q.cols!} pay={q.pay} sel={cells} ne={st !== null && q.cells ? q.cells : []} onCell={q.cells && st === null ? (r, c) => { hit('rim', .6); sc(cells.some(x => x[0] === r && x[1] === c) ? cells.filter(x => x[0] !== r || x[1] !== c) : [...cells, [r, c]]) } : undefined} />}
      {q.opts && <div className="opts across">{q.opts.map((o, i) => <button key={i} type="button" disabled={st !== null} className={`opt ${st !== null ? (i === q.a ? 'right' : i === ans ? 'wrong' : 'dim') : ''}`} onClick={() => { sa(i); judge(i === q.a) }}>{o}</button>)}</div>}
      {q.cells && st === null && <div className="row"><Btn dye="zhu" disabled={!cells.length} onClick={() => judge(cells.length === q.cells!.length && q.cells!.every(a => cells.some(c => c[0] === a[0] && c[1] === a[1])))}>就是{cells.length > 1 ? '这几格' : '这一格'}</Btn><Btn onClick={() => judge(!q.cells!.length)}>一格也没有</Btn></div>}
      {st !== null && <div className={`why ${st ? 'ok' : 'no'}`} role="status"><b>{st ? '对了。' : '不对。'}</b>{q.why}<div className="row"><Btn dye="zhu" autoFocus onClick={() => deal(k, run)}>下一题</Btn></div></div>}</div></section></main>
}
