import { useEffect, useMemo, useRef, useState } from 'react'
import { Btn, Seg, Slide, Step, fmtN, pct } from '../ui/kit.tsx'
import { dominant, frac, mixNE, pureNE, type P2 } from './solve.ts'

/** DOM 版窗棂矩阵 */
export function Grid({ rows, cols, pay, ne = [], sel, onCell, edit, marks }: { rows: string[]; cols: string[]; pay: P2[][]; ne?: P2[]; sel?: P2[]; onCell?: (r: number, c: number) => void; edit?: (r: number, c: number, w: 0 | 1, v: number) => void; marks?: Record<string, string> }) {
  const on = (a: P2[] | undefined, r: number, c: number) => !!a?.some(x => x[0] === r && x[1] === c)
  return <div className="gridwrap"><table className={`win ${edit ? 'edit' : ''}`}><thead><tr><td />{cols.map(c => <th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={r}><th scope="row">{r}</th>{cols.map((c, j) => {
    const inner = edit ? <><Step label={`${r}、${c}，红方`} dye="zhu" min={-20} max={20} value={pay[i][j][0]} onChange={v => edit(i, j, 0, v)} /><Step label={`${r}、${c}，绿方`} dye="qing" min={-20} max={20} value={pay[i][j][1]} onChange={v => edit(i, j, 1, v)} /></> : <><b className="r">{fmtN(pay[i][j][0])}</b><b className="g">{fmtN(pay[i][j][1])}</b></>
    const cls = `cell ${on(ne, i, j) ? 'ne' : ''} ${on(sel, i, j) ? 'sel' : ''} ${marks?.[`${i}${j}`] ?? ''}`
    return <td key={c}>{onCell ? <button type="button" className={cls} aria-pressed={on(sel, i, j)} aria-label={`${r}，${c}：红方 ${pay[i][j][0]}，绿方 ${pay[i][j][1]}`} onClick={() => onCell(i, j)}>{inner}</button> : <div className={cls}>{inner}{on(ne, i, j) && <i className="seal">稳</i>}</div>}</td>
  })}</tr>)}</tbody></table></div>
}

export const PRESETS: Record<string, { name: string; rows: string[]; cols: string[]; pay: P2[][] }> = {
  pd: { name: '囚徒困境', rows: ['不招', '招'], cols: ['不招', '招'], pay: [[[-1, -1], [-10, 0]], [[0, -10], [-5, -5]]] },
  stag: { name: '围鹿', rows: ['守鹿', '抓兔'], cols: ['守鹿', '抓兔'], pay: [[[5, 5], [0, 2]], [[2, 0], [2, 2]]] },
  chicken: { name: '独木桥', rows: ['冲', '让'], cols: ['冲', '让'], pay: [[[-9, -9], [3, -1]], [[-1, 3], [0, 0]]] },
  penalty: { name: '点球', rows: ['踢左', '踢右'], cols: ['扑左', '扑右'], pay: [[[3, -3], [9, -9]], [[8, -8], [2, -2]]] },
  date: { name: '听戏还是看灯', rows: ['听戏', '看灯'], cols: ['听戏', '看灯'], pay: [[[3, 2], [0, 0]], [[0, 0], [2, 3]]] },
  free: { name: '从零开始', rows: ['上', '下'], cols: ['左', '右'], pay: [[[0, 0], [0, 0]], [[0, 0], [0, 0]]] },
}
export function MatrixLab({ preset = 'pd', full }: { preset?: string; full?: boolean }) {
  const [k, sk] = useState(preset), [pay, set] = useState<P2[][]>(PRESETS[preset].pay)
  const P = PRESETS[k], ne = pureNE(pay), mx = mixNE(pay), d0 = dominant(pay, 0), d1 = dominant(pay, 1)
  const load = (x: string) => { sk(x); set(PRESETS[x].pay) }
  const best = pay.flat().reduce((a, c) => Math.max(a, c[0] + c[1]), -99), low = ne.length > 0 && ne.every(([i, j]) => pay.flat().some(c => c[0] > pay[i][j][0] && c[1] > pay[i][j][1]))
  return <div className="lab">
    {full && <div className="chips">{Object.entries(PRESETS).map(([id, p]) => <button key={id} type="button" aria-pressed={k === id} onClick={() => load(id)}>{p.name}</button>)}</div>}
    <Grid rows={P.rows} cols={P.cols} pay={pay} ne={ne} edit={(r, c, w, v) => set(pay.map((R, i) => R.map((C, j) => (i === r && j === c ? (w ? [C[0], v] : [v, C[1]]) : C) as P2)))} />
    <ul className="find">
      <li><b>纯策略均衡</b>{ne.length ? ne.map(([i, j]) => `（${P.rows[i]}，${P.cols[j]}）`).join(' ') : '没有。总有一方想换。'}</li>
      <li><b>混合均衡</b>{mx ? `红方以 ${frac(mx[0])} 的机会选“${P.rows[0]}”，绿方以 ${frac(mx[1])} 的机会选“${P.cols[0]}”` : '没有完全混合的均衡'}</li>
      <li><b>占优策略</b>{d0 === null && d1 === null ? '双方都没有' : [d0 !== null && `红方“${P.rows[d0]}”`, d1 !== null && `绿方“${P.cols[d1]}”`].filter(Boolean).join('，')}</li>
      {low && <li className="warn"><b>困境</b>有别的格子能让两个人都更好，可是谁也不会单独走过去。</li>}
    </ul>
    {full && <><BR pay={pay} P={P} mx={mx} /><p className="note">总收益最高的一格是 {fmtN(best)}。均衡只保证稳，不保证高。</p></>}
    <Btn onClick={() => load(k)}>还原数字</Btn>
  </div>
}
/** 最优反应图 */
function BR({ pay, P, mx }: { pay: P2[][]; P: { rows: string[]; cols: string[] }; mx: P2 | null }) {
  const S = 260, o = 34, X = (q: number) => o + q * S, Y = (p: number) => o + (1 - p) * S, N = 200
  const red: string[] = [], grn: string[] = []
  const rp = (q: number) => { const a = q * pay[0][0][0] + (1 - q) * pay[0][1][0], b = q * pay[1][0][0] + (1 - q) * pay[1][1][0]; return Math.abs(a - b) < 1e-9 ? -1 : a > b ? 1 : 0 }
  const gq = (p: number) => { const a = p * pay[0][0][1] + (1 - p) * pay[1][0][1], b = p * pay[0][1][1] + (1 - p) * pay[1][1][1]; return Math.abs(a - b) < 1e-9 ? -1 : a > b ? 1 : 0 }
  let l = -2; for (let i = 0; i <= N; i++) { const q = i / N, v = rp(q); if (v < 0) continue; red.push(`${red.length ? 'L' : 'M'}${X(q)},${Y(v)}`); l = v } void l
  for (let i = 0; i <= N; i++) { const p = i / N, v = gq(p); if (v < 0) continue; grn.push(`${grn.length ? 'L' : 'M'}${X(v)},${Y(p)}`) }
  return <figure className="plot"><svg viewBox={`0 0 ${S + o * 2} ${S + o * 2}`} role="img" aria-label="最优反应图：两条线的交点就是均衡"><rect x={o} y={o} width={S} height={S} className="pane" /><path d={red.join('')} className="lr" /><path d={grn.join('')} className="lg" />{pureNE(pay).map(([i, j]) => <circle key={`${i}${j}`} cx={X(j ? 0 : 1)} cy={Y(i ? 0 : 1)} r="8" className="ne" />)}{mx && <circle cx={X(mx[1])} cy={Y(mx[0])} r="8" className="ne" />}<text x={o + S / 2} y={S + o + 24} textAnchor="middle">绿方选“{P.cols[0]}”的机会，往右越大</text><text x={o - 12} y={o + S / 2} textAnchor="middle" transform={`rotate(-90 ${o - 12} ${o + S / 2})`}>红方选“{P.rows[0]}”，往上越大</text></svg><figcaption>红线是红方的最优反应，绿线是绿方的。两条线碰头的地方，谁也不想动，就是均衡。</figcaption></figure>
}

// ---- 博弈树 ----
const TREES = {
  entry: { a: '新店', b: '老店', l: '进场', r: '不进', ll: '打价格战', lr: '各做各的', v: [[-2, -1], [2, 2], [0, 5]] as P2[], fine: false },
  commit: { a: '新店', b: '老店', l: '进场', r: '不进', ll: '打价格战', lr: '忍了', v: [[-2, -1], [2, 2], [0, 5]] as P2[], fine: true },
}
export function TreeLab({ preset = 'entry' }: { preset?: string }) {
  const T = TREES[preset as 'entry'] ?? TREES.entry, [v, set] = useState(T.v), [fine, sf] = useState(0)
  const e: P2[] = [v[0], [v[1][0], v[1][1] - fine], v[2]], b = e[0][1] > e[1][1] ? 0 : 1, a = e[b][0] > e[2][0] ? 0 : 1
  const cls = (on: boolean) => (on ? 'way on' : 'way')
  const up = (i: number, w: 0 | 1) => (n: number) => set(v.map((c, j) => (j === i ? (w ? [c[0], n] : [n, c[1]]) : c) as P2))
  return <div className="lab"><svg viewBox="0 0 560 250" className="tree" role="img" aria-label={`倒推结果：${a ? T.r : `${T.l}，然后${T.b}${b ? T.lr : T.ll}`}`}>
    <path d="M70,120 L250,64" className={cls(a === 0)} /><path d="M70,120 L250,200" className={cls(a === 1)} /><path d="M250,64 L430,30" className={`${cls(b === 0)} ${a ? 'dim' : ''}`} /><path d="M250,64 L430,112" className={`${cls(b === 1)} ${a ? 'dim' : ''}`} />
    <text x="150" y="78" textAnchor="middle">{T.l}</text><text x="150" y="182" textAnchor="middle">{T.r}</text><text x="335" y="32" textAnchor="middle">{T.ll}</text><text x="335" y="110" textAnchor="middle">{T.lr}</text>
    <g className="node r"><rect x="24" y="98" width="92" height="44" /><text x="70" y="126" textAnchor="middle">{T.a}</text></g><g className="node g"><rect x="204" y="42" width="92" height="44" /><text x="250" y="70" textAnchor="middle">{T.b}</text></g>
    {e.map((c, i) => <g key={i} className="leaf" transform={`translate(${i === 2 ? 262 : 442},${[30, 112, 200][i]})`}><text className="r" y="7">{fmtN(c[0])}</text><text className="g" x="44" y="7">{fmtN(c[1])}</text></g>)}</svg>
    {T.fine ? <Slide label="老店跟人签约：谁要是忍了，就赔这么多违约金" dye="zhu" min={0} max={8} value={fine} onChange={sf} fmt={n => `${n}`} /> : <div className="grid2">{[[0, `${T.l}，${T.ll}`], [1, `${T.l}，${T.lr}`], [2, T.r]].map(([i, n]) => <div className="leafed" key={n}><span>{n}</span><Step label={`${n}，${T.a}`} dye="zhu" value={v[i as number][0]} min={-9} max={9} onChange={up(i as number, 0)} /><Step label={`${n}，${T.b}`} dye="qing" value={v[i as number][1]} min={-9} max={9} onChange={up(i as number, 1)} /></div>)}</div>}
    <p className="say">{T.b}走到自己那一步，会选“{b ? T.lr : T.ll}”。{T.a}看见这一点，于是选“{a ? T.r : T.l}”。{fine > 3 && a ? '威胁当真了，新店不敢来，老店一分违约金也不用付。' : T.fine && !a ? '嘴上说要打，可真到那一步，忍更划算。新店看穿了。' : ''}</p></div>
}

export function PatienceLab() {
  const [a, sa] = useState(.8), [b, sb] = useState(.8), x = (1 - b) / (1 - a * b)
  return <div className="lab"><Slide label="先开口的人，每拖一轮还剩" value={a} min={.05} max={.95} step={.05} onChange={sa} fmt={pct} /><Slide label="后开口的人，每拖一轮还剩" dye="qing" value={b} min={.05} max={.95} step={.05} onChange={sb} fmt={pct} />
    <div className="bar2" role="img" aria-label={`先开口的人得 ${pct(x)}`}><i className="r" style={{ width: pct(x) }}>{pct(x)}</i><i className="g" style={{ width: pct(1 - x) }}>{pct(1 - x)}</i></div>
    <p className="say">先开口的人拿 (1−δ₂)/(1−δ₁δ₂)，也就是 {pct(x)}。{Math.abs(a - b) < .01 ? (a > .9 ? '两人都很有耐心，几乎对半分。' : '两人一样有耐心，先开口的占一点便宜。') : a > b ? '先开口的人更等得起，拿得更多。' : '后开口的人更等得起，把便宜拿了回去。'}</p></div>
}

// ---- 擂台 ----
type M = 0 | 1
const BOTS: [string, (me: M[], yo: M[]) => M, string][] = [
  ['以牙还牙', (_m, y) => y[y.length - 1] ?? 0, '#0b7a66'],
  ['宽容还牙', (_m, y) => (y[y.length - 1] ? (Math.random() < .33 ? 0 : 1) : 0), '#1d4f86'],
  ['记仇到底', (_m, y) => (y.includes(1) ? 1 : 0), '#7a3b14'],
  ['赢定输移', (m, y) => { const a = m[m.length - 1], b = y[y.length - 1]; return a === undefined ? 0 : b ? (a ? 0 : 1) : a }, '#eda41c'],
  ['老好人', () => 0, '#ee8a6a'],
  ['永远背叛', () => 1, '#cf2a1b'],
]
const PAY = [[3, 0], [5, 1]]
export function ArenaLab() {
  const [on, so] = useState([true, false, true, false, true, true]), [err, se] = useState(0), [hist, sh] = useState<number[][]>([])
  const run = useMemo(() => () => {
    const n = BOTS.length, T = 60, S = Array.from({ length: n }, () => Array(n).fill(0) as number[])
    for (let i = 0; i < n; i++) for (let j = i; j < n; j++) { let A = 0, B = 0; const R = err || i === 1 || j === 1 ? 8 : 1; for (let r = 0; r < R; r++) { const a: M[] = [], b: M[] = []; for (let t = 0; t < T; t++) { let x = BOTS[i][1](a, b), y = BOTS[j][1](b, a); if (Math.random() < err) x = (1 - x) as M; if (Math.random() < err) y = (1 - y) as M; a.push(x); b.push(y); A += PAY[x][y]; B += PAY[y][x] } } S[i][j] = A / T / R; S[j][i] = B / T / R }
    let p = on.map(o => (o ? 1 : 0)) as number[]; const s0 = p.reduce((a, b) => a + b, 0) || 1; p = p.map(x => x / s0); const H = [p]
    for (let g = 0; g < 40; g++) { const f = S.map(r => r.reduce((a, v, j) => a + v * p[j], 0)), m = f.reduce((a, v, j) => a + v * p[j], 0); p = p.map((x, i) => (m ? (x * (.35 * f[i] / m + .65)) : x)); const q = p.reduce((a, b) => a + b, 0) || 1; p = p.map(x => x / q); H.push(p) } sh(H)
  }, [on, err])
  useEffect(run, [run])
  const W = 520, Hh = 220, last = hist[hist.length - 1], win = last ? last.indexOf(Math.max(...last)) : 0
  const area = BOTS.map((_, i) => { const up = hist.map((p, g) => `${(g / 40) * W},${Hh * p.slice(0, i).reduce((a, b) => a + b, 0)}`), dn = hist.map((p, g) => `${(g / 40) * W},${Hh * p.slice(0, i + 1).reduce((a, b) => a + b, 0)}`).reverse(); return hist.length > 1 ? `M${[...up, ...dn].join('L')}Z` : '' })
  return <div className="lab"><fieldset className="bots"><legend>谁上擂台</legend>{BOTS.map(([n, , c], i) => <label key={n}><input type="checkbox" checked={on[i]} onChange={() => so(on.map((x, j) => (j === i ? !x : x)))} /><i style={{ background: c }} />{n}</label>)}</fieldset>
    <Slide label="手滑的可能" min={0} max={.2} step={.01} value={err} onChange={se} fmt={pct} />
    <svg viewBox={`0 0 ${W} ${Hh}`} className="area" role="img" aria-label={`四十代以后，${BOTS[win][0]}最多`}>{area.map((d, i) => <path key={i} d={d} fill={BOTS[i][2]} />)}</svg><div className="axis"><span>第一代</span><span>第四十代</span></div>
    <p className="say">四十代以后，人数最多的是“{BOTS[win][0]}”，占 {last ? pct(last[win]) : ''}。{err > .04 ? '一有误会，互相还牙的人就会没完没了，肯原谅的占便宜。' : on[5] && on[4] ? '永远背叛先吃老好人，吃光了自己也就饿死了。' : ''}</p><Btn onClick={run}>再打一遍</Btn></div>
}

export function ReplicatorLab() {
  const [V, sV] = useState(4), [C, sC] = useState(6), [h0, s0] = useState(.1), star = V >= C ? 1 : V / C
  const pts = useMemo(() => { let h = h0; const r = [h]; for (let i = 0; i < 120; i++) { const fh = h * (V - C) / 2 + (1 - h) * V, fd = (1 - h) * V / 2; h = Math.min(1, Math.max(0, h + h * (1 - h) * (fh - fd) * .035)); r.push(h) } return r }, [V, C, h0])
  const W = 520, H = 220
  return <div className="lab"><div className="grid2"><Slide label="一份食值多少" dye="gold" min={1} max={12} value={V} onChange={sV} /><Slide label="受伤亏多少" min={1} max={12} value={C} onChange={sC} /><Slide label="一开始有多少鹰" dye="ink" min={.02} max={.98} step={.02} value={h0} onChange={s0} fmt={pct} /></div>
    <svg viewBox={`0 0 ${W} ${H}`} className="area" role="img" aria-label={`鹰的份额走向 ${pct(star)}`}><rect width={W} height={H} fill="#0b7a66" /><path d={`M0,${H} ${pts.map((p, i) => `L${(i / 120) * W},${H - p * H}`).join('')} L${W},${H}Z`} fill="#cf2a1b" /><line x1="0" x2={W} y1={H - star * H} y2={H - star * H} className="star" /></svg><div className="axis"><span>今年</span><span>红：鹰。绿：鸽。虚线：稳定点</span><span>很多年后</span></div>
    <p className="say">{V >= C ? '抢赢的好处盖过了受伤，鹰会占满整片林子。' : `鹰会停在 V/C = ${V}/${C}，也就是 ${pct(star)}。从多少开始，都会回到这里。`}</p></div>
}

export function PublicLab() {
  const [n, sn] = useState(3), [c, sc] = useState(3), [b, sb] = useState(2), self = b - c, all = n * b - c
  return <div className="lab"><div className="grid2"><Slide label="一共几个人" dye="ink" min={2} max={12} value={n} onChange={sn} /><Slide label="出一次力，自己累几分" min={1} max={12} value={c} onChange={sc} /><Slide label="每个人因此得几分" dye="qing" min={1} max={12} value={b} onChange={sb} /></div>
    <dl className="two"><div className={self >= 0 ? 'g' : 'r'}><dt>自己的账</dt><dd>{fmtN(b)} − {fmtN(c)} = {fmtN(self)}</dd></div><div className={all >= 0 ? 'g' : 'r'}><dt>大家的账</dt><dd>{n}×{b} − {c} = {fmtN(all)}</dd></div></dl>
    <p className="say">{self >= 0 ? '自己做也划算，不用谁来催。' : all > 0 ? `大家合起来赚，自己却亏。这就是搭便车的地方。偷懒罚到 ${c - b} 分以上，就又有人干了。` : '对大家也不划算，没人做是对的。'}</p></div>
}

export function StreetLab() {
  const [p, sp] = useState([25, 75, 50]), [n, sn] = useState<'2' | '3'>('2'), q = p.slice(0, +n), ref = useRef(null)
  const N = 200, cnt = q.map(() => 0); let walk = 0
  for (let i = 0; i < N; i++) { const x = (i + .5) * 100 / N, d = q.map(v => Math.abs(v - x)), m = Math.min(...d), w = d.flatMap((v, j) => (Math.abs(v - m) < 1e-9 ? [j] : [])); w.forEach(j => (cnt[j] += 1 / w.length)); walk += m / N }
  const nm = ['红摊', '绿摊', '蓝摊'], dy = ['zhu', 'qing', 'ink'] as const
  return <div className="lab" ref={ref}><Seg label="几家摊子" value={n} opts={[['2', '两家'], ['3', '三家']]} onChange={sn} />{q.map((v, i) => <Slide key={i} label={nm[i]} dye={dy[i]} min={0} max={100} value={v} fmt={x => `离街头 ${x} 步`} onChange={x => sp(p.map((o, j) => (j === i ? x : o)))} />)}
    <div className="bar2" role="img" aria-label={cnt.map((c, i) => `${nm[i]} ${Math.round(c / 2)}%`).join('，')}>{cnt.map((c, i) => c > 0 && <i key={i} className={['r', 'g', 'b'][i]} style={{ width: `${c / 2}%` }}>{Math.round(c / 2)}%</i>)}</div>
    <p className="say">客人平均要走 {walk.toFixed(1)} 步。{n === '2' && Math.abs(q[0] - 50) < 3 && Math.abs(q[1] - 50) < 3 ? '两家都在街心，谁也不想动，客人却走得最累。' : n === '2' && Math.abs(Math.min(...q) - 25) < 3 && Math.abs(Math.max(...q) - 75) < 3 ? '这样客人最省脚力。可惜两家都忍不住想往中间挪。' : '试试把两家都放到 50，再试试 25 和 75。'}</p></div>
}
