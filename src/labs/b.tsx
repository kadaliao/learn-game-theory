import { useMemo, useState } from 'react'
import { Btn, Seg, Slide, Step, fmtN, pct } from '../ui/kit.tsx'
import { shapley3 } from './solve.ts'

export function BayesLab({ preset }: { preset?: string }) {
  const cas = preset === 'cascade', [p, sp] = useState(cas ? .5 : .01), [hit, sh] = useState(cas ? .67 : .99), [fa, sf] = useState(cas ? .33 : .05), [n, sn] = useState(cas ? 2 : 1)
  const t = p * hit ** n, f = (1 - p) * fa ** n, post = t / (t + f), W = 40, H = 25, N = W * H
  const sick = Math.round(p * N), tp = Math.round(p * hit ** n * N), fp = Math.round((1 - p) * fa ** n * N)
  return <div className="lab"><Slide label={cas ? '开口之前，你觉得有虎的可能' : '一千人里，真得病的可能'} dye="ink" min={.005} max={.9} step={.005} value={p} onChange={sp} fmt={v => `${(v * 100).toFixed(1)}%`} /><Slide label={cas ? '真有虎时，有人喊有虎的可能' : '真有病，查得出来的可能'} dye="zhu" min={.5} max={1} step={.01} value={hit} onChange={sh} fmt={pct} /><Slide label={cas ? '没有虎时，有人误喊的可能' : '没有病，误报的可能'} dye="gold" min={0} max={.5} step={.01} value={fa} onChange={sf} fmt={pct} /><Slide label={cas ? '有几个人各自看过、都说有虎' : '独立查了几次，次次阳性'} dye="qing" min={1} max={4} value={n} onChange={sn} fmt={v => `${v}`} />
    <svg viewBox={`0 0 ${W * 10} ${H * 10}`} className="crowd" role="img" aria-label={`一千人里，${tp} 个真，${fp} 个假`}>{Array.from({ length: N }, (_, i) => { const real = i < sick, pos = real ? i < tp : i - sick < fp; return <circle key={i} cx={(i % W) * 10 + 5} cy={Math.floor(i / W) * 10 + 5} r={pos ? 4 : 2.4} fill={pos ? (real ? '#cf2a1b' : '#eda41c') : real ? '#7a3b14' : 'rgba(34,16,15,.22)'} stroke={pos ? '#22100f' : 'none'} /> })}</svg>
    <p className="say">{cas ? '喊有虎' : '查出阳性'}的一共 {tp + fp} 份，其中真的（红点）{tp} 份。所以真有的可能是 <b className="big">{pct(post)}</b>。</p></div>
}

export function SignalLab() {
  const [w, sw] = useState(6), [d, sd] = useState(1), hi = w - d, lo = w - 3 * d, H = hi > 0, L = lo > 0
  return <div className="lab"><Slide label="考过的奖励" dye="gold" min={1} max={12} step={.5} value={w} onChange={sw} fmt={String} /><Slide label="考试难度" min={0} max={8} step={.5} value={d} onChange={sd} fmt={String} />
    <dl className="two"><div className={H ? 'g' : 'r'}><dt>高手，每分难度累 1</dt><dd>{fmtN(w)} − {fmtN(d)} = {fmtN(hi)}</dd><dd>{H ? '去考' : '不考'}</dd></div><div className={L ? 'g' : 'r'}><dt>混子，每分难度累 3</dt><dd>{fmtN(w)} − {fmtN(3 * d)} = {fmtN(lo)}</dd><dd>{L ? '也去考' : '不考'}</dd></div></dl>
    <p className="say">{H && !L ? '分开了。看谁来考，就知道谁有本事。' : H && L ? '两种人都来，这张证书什么也说明不了。把难度加上去。' : '难度太高，连高手也不来了。'} 能分开的难度，在 {fmtN(w / 3)} 和 {fmtN(w)} 之间。</p></div>
}

export function AuctionLab() {
  const [n, sn] = useState(3), [k, again] = useState(0)
  const r = useMemo(() => { void k; let a = 0, b = 0; const A: number[] = [], B: number[] = [], N = 1000; for (let i = 0; i < N; i++) { const v = Array.from({ length: n }, () => Math.random() * 100).sort((x, y) => y - x), f = v[0] * (n - 1) / n; a += f; b += v[1]; A[Math.floor(f / 5)] = (A[Math.floor(f / 5)] ?? 0) + 1; B[Math.floor(v[1] / 5)] = (B[Math.floor(v[1] / 5)] ?? 0) + 1 } return { a: a / N, b: b / N, A, B, m: Math.max(...A.filter(Boolean), ...B.filter(Boolean)) } }, [n, k])
  const bars = (x: number[], c: string) => <svg viewBox="0 0 200 70" className="hist" aria-hidden="true">{Array.from({ length: 20 }, (_, i) => <rect key={i} x={i * 10 + 1} width="8" y={70 - ((x[i] ?? 0) / r.m) * 66} height={((x[i] ?? 0) / r.m) * 66} className={c} />)}</svg>
  return <div className="lab"><Slide label="几个人竞价" dye="ink" min={2} max={10} value={n} onChange={sn} fmt={v => `${v} 个`} /><div className="grid2 cmp"><figure>{bars(r.A, 'r')}<figcaption>付自己写的：平均收到 <b className="big">{r.a.toFixed(1)}</b></figcaption></figure><figure>{bars(r.B, 'g')}<figcaption>付第二高的：平均收到 <b className="big">{r.b.toFixed(1)}</b></figcaption></figure></div><div className="axis"><span>成交价 0</span><span>100</span></div>
    <p className="say">心理价在 0 到 100 之间随意分布，人人按最好的打法写。单看一场，两种规矩收的钱不一样，一千场平均下来几乎相同，理论值都是 {(100 * (n - 1) / (n + 1)).toFixed(1)}。</p><Btn onClick={() => again(k + 1)}>再拍一千场</Btn></div>
}

const MEN = ['阿朱', '苏秀才', '小武'], WOM = ['小青', '小红', '小黄'], MP = [[0, 1, 2], [1, 2, 0], [2, 0, 1]], WP = [[1, 2, 0], [2, 0, 1], [0, 1, 2]]
export function MatchLab() {
  const [side, ss] = useState<'m' | 'w'>('m'), [st, step] = useState(0)
  const [A, B, P, Q] = side === 'm' ? [MEN, WOM, MP, WP] : [WOM, MEN, WP, MP]
  const log = useMemo(() => { const hold: (number | null)[] = [null, null, null], nx = [0, 0, 0], L: { t: string; h: (number | null)[] }[] = [{ t: `${side === 'm' ? '公子' : '姑娘'}们拿着名单，准备开口。`, h: [...hold] }]; for (;;) { const f = [0, 1, 2].find(i => !hold.includes(i) && nx[i] < 3); if (f === undefined) break; const w = P[f][nx[f]++], c = hold[w]; if (c === null) { hold[w] = f; L.push({ t: `${A[f]}向${B[w]}提亲。${B[w]}说：你，等等。`, h: [...hold] }) } else if (Q[w].indexOf(f) < Q[w].indexOf(c)) { hold[w] = f; L.push({ t: `${A[f]}向${B[w]}提亲。${B[w]}更喜欢他，换下了${A[c]}。`.replace('他', side === 'm' ? '他' : '她'), h: [...hold] }) } else L.push({ t: `${A[f]}向${B[w]}提亲，被回绝了。`, h: [...hold] }) } L.push({ t: '没有人再被拒绝，红线一起系紧。', h: [...hold] }); return L }, [side])
  const cur = log[Math.min(st, log.length - 1)], y = (i: number) => 40 + i * 70, end = st >= log.length - 1
  const rank = (i: number, p: number[][], o: number) => ['第一', '第二', '第三'][p[i].indexOf(o)]
  return <div className="lab"><Seg label="谁先开口" value={side} opts={[['m', '公子提亲'], ['w', '姑娘提亲']]} onChange={v => { ss(v); step(0) }} />
    <svg viewBox="0 0 520 220" className="wed" role="img" aria-label={cur.t}>{cur.h.map((f, w) => f !== null && <path key={w} d={`M150,${y(f)} C240,${y(f) + 26} 280,${y(w) + 26} 370,${y(w)}`} className={end ? 'knot' : 'thread'} />)}{A.map((n, i) => <g key={n} transform={`translate(20,${y(i) - 20})`}><rect width="130" height="40" className={side === 'm' ? 'r' : 'g'} /><text x="65" y="27" textAnchor="middle">{n}</text><text className="tiny" x="65" y="56" textAnchor="middle">{P[i].map(x => B[x]).join(' ＞ ')}</text></g>)}{B.map((n, i) => <g key={n} transform={`translate(370,${y(i) - 20})`}><rect width="130" height="40" className={side === 'm' ? 'g' : 'r'} /><text x="65" y="27" textAnchor="middle">{n}</text><text className="tiny" x="65" y="56" textAnchor="middle">{Q[i].map(x => A[x]).join(' ＞ ')}</text></g>)}</svg>
    <p className="say">{cur.t}{end && ` 结果：${cur.h.map((f, w) => `${A[f!]}得了${rank(f!, P, w)}志愿`).join('，')}；${cur.h.map((f, w) => `${B[w]}得了${rank(w, Q, f!)}志愿`).join('，')}。`}</p>
    <div className="row"><Btn dye="zhu" disabled={end} onClick={() => step(st + 1)}>走一步</Btn><Btn disabled={!st} onClick={() => step(0)}>从头来</Btn></div></div>
}

export function ShapleyLab() {
  const nm = ['赵', '魏', '韩'], K: [string, string][] = [['0', '赵'], ['1', '魏'], ['2', '韩'], ['01', '赵魏'], ['02', '赵韩'], ['12', '魏韩'], ['012', '三家']]
  const [v, set] = useState<Record<string, number>>({ 0: 6, 1: 0, 2: 0, '01': 12, '02': 12, '12': 6, '012': 24 }), s = shapley3(v)
  const bad = K.slice(0, 6).filter(([k]) => [...k].reduce((a, i) => a + s[+i], 0) < v[k] - 1e-9), tot = s.reduce((a, b) => a + b, 0) || 1
  return <div className="lab"><div className="grid3">{K.map(([k, n]) => <div className="leafed" key={k}><span>{n}</span><Step label={`${n}能得`} min={0} max={60} by={k.length === 3 ? 2 : 1} value={v[k]} onChange={x => set({ ...v, [k]: x })} /></div>)}</div>
    <div className="bar2" role="img" aria-label={s.map((x, i) => `${nm[i]} ${fmtN(x)}`).join('，')}>{s.map((x, i) => x > 0 && <i key={i} className={['r', 'g', 'o'][i]} style={{ width: `${(x / tot) * 100}%` }}>{nm[i]} {fmtN(x)}</i>)}</div>
    <p className="say">{bad.length ? `这个分法不在核里：${bad.map(b => b[1]).join('、')}单干能拿更多，会走。` : '这个分法在核里，没有哪一伙想单飞。'}</p>
    <Btn onClick={() => set({ 0: 0, 1: 0, 2: 0, '01': 24, '02': 24, '12': 24, '012': 24 })}>换成“两票就算过半”</Btn></div>
}

export function CutLab() {
  const [x, sx] = useState(50)
  // 左半边是芝麻，右半边是豆沙。她爱豆沙 3:1，你爱芝麻 3:1
  const val = (a: number, b: number, s: number, r: number) => { const L = Math.max(0, Math.min(50, b) - Math.min(50, a)) / 50, R = Math.max(0, Math.max(50, b) - Math.max(50, a)) / 50; return (L * s + R * r) / (s + r) }
  const her = [val(0, x, 1, 3), val(x, 100, 1, 3)], me = [val(0, x, 3, 1), val(x, 100, 3, 1)], pick = her[0] > her[1] + 1e-9 ? 0 : 1, mine = me[1 - pick]
  return <div className="lab"><div className="cakebar"><i className="ses" /><i className="bean" /><b style={{ left: `${x}%` }} /><span className={pick === 0 ? 'her' : 'me'} style={{ left: 0, width: `${x}%` }}>{x > 12 && (pick === 0 ? '她挑走' : '归你')}</span><span className={pick === 1 ? 'her' : 'me'} style={{ left: `${x}%`, width: `${100 - x}%` }}>{x < 88 && (pick === 1 ? '她挑走' : '归你')}</span></div><div className="axis"><span>芝麻馅</span><span>豆沙馅</span></div>
    <Slide label="你从哪儿切" min={2} max={98} value={x} onChange={sx} fmt={v => `${v}%`} /><p className="say">她爱豆沙，挑走了{pick ? '右' : '左'}边，在她心里值 {pct(her[pick])}。剩下的归你，在你心里值 <b className="big">{pct(mine)}</b>。{mine > .8 ? '几乎切到了最好：她觉得刚好一半，你却拿到了八成多。口味不同，两个人都能觉得自己多拿。' : mine < .5 ? '切偏了，她把好的都拿走了。' : '再往右试一点。让她觉得两边差不多，剩下的那块对你最值钱。'}</p></div>
}

export function VoteLab() {
  const O = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], nm = ['甲', '乙', '丙'], [g, set] = useState([{ n: 8, o: 1 }, { n: 7, o: 3 }, { n: 6, o: 5 }])
  const top = [0, 1, 2].map(c => g.reduce((a, x) => a + (O[x.o][0] === c ? x.n : 0), 0)), bor = [0, 1, 2].map(c => g.reduce((a, x) => a + (2 - O[x.o].indexOf(c)) * x.n, 0)), T = g.reduce((a, x) => a + x.n, 0)
  const vs = (a: number, b: number) => g.reduce((s, x) => s + (O[x.o].indexOf(a) < O[x.o].indexOf(b) ? x.n : 0), 0), W = (v: number[]) => { const m = Math.max(...v), i = v.flatMap((x, j) => (x === m ? [j] : [])); return i.length > 1 ? i.map(j => nm[j]).join('、') + '打平' : nm[i[0]] }
  const con = [0, 1, 2].find(a => [0, 1, 2].every(b => a === b || vs(a, b) > T / 2)), out = top.indexOf(Math.min(...top)), [p, q] = [0, 1, 2].filter(i => i !== out), run = vs(p, q) === vs(q, p) ? '打平' : nm[vs(p, q) > vs(q, p) ? p : q]
  return <div className="lab"><div className="grid3">{g.map((x, i) => <div className="leafed" key={i}><Step label={`第${i + 1}群人数`} min={0} max={20} value={x.n} onChange={n => set(g.map((y, j) => (j === i ? { ...y, n } : y)))} /><button type="button" className="ord" aria-label={`第${i + 1}群的偏好，点一下换`} onClick={() => set(g.map((y, j) => (j === i ? { ...y, o: (y.o + 1) % 6 } : y)))}>{O[x.o].map(c => <i key={c} className={['r', 'g', 'o'][c]}>{nm[c]}</i>)}</button></div>)}</div>
    <dl className="res"><div><dt>只看第一票</dt><dd>{W(top)}</dd><small>{top.map((x, i) => `${nm[i]}${x}`).join(' ')}</small></div><div><dt>两轮投票</dt><dd>{run}</dd><small>{nm[out]}先出局</small></div><div><dt>名次计分</dt><dd>{W(bor)}</dd><small>{bor.map((x, i) => `${nm[i]}${x}`).join(' ')}</small></div><div><dt>两两都能赢</dt><dd>{con === undefined ? '没有' : nm[con]}</dd><small>{con === undefined ? '转圈了' : '孔多塞赢家'}</small></div></dl>
    <p className="say">{new Set([W(top), run, W(bor)]).size === 3 ? '同一叠票，三种数法，三个不同的赢家。' : '点竖排的字，换一群人的偏好。试着让四个答案全不一样，或者让“两两都能赢”消失。'}</p><Btn onClick={() => set([{ n: 5, o: 0 }, { n: 5, o: 3 }, { n: 5, o: 4 }])}>摆出转圈的票</Btn></div>
}
