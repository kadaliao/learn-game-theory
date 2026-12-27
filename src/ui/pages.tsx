import { useState } from 'react'
import { ACTS, LESSONS } from '../lessons/index.ts'
import { LABS } from '../labs/index.tsx'
import type { LabId } from '../lessons/types.ts'
import { BADGES, RANKS, STEPS, TRAITS, doneSteps, dueCards, exportSave, gain, importSave, rankOf, reset, streak, today, useSave } from '../store.ts'
import { Btn, Go, Puppet } from './kit.tsx'
import { Mask, read } from './mask.tsx'
import { Round } from './quiz.tsx'

export function Sandbox() {
  const [id, set] = useState<LabId>('matrix'), L = LABS[id]
  return <main className="page" id="main"><header className="phead"><Puppet who={{ human: 'zhuge' }} done={4} w={130} h={180} /><div><h1>沙盘</h1><p>十四张推演桌。数字随便改，看看世界会怎么变。</p></div></header>
    <div className="desk"><nav className="labs" aria-label="选一张推演桌">{(Object.keys(LABS) as LabId[]).map(k => <button key={k} type="button" aria-current={k === id ? 'true' : undefined} onClick={() => set(k)}><b>{LABS[k].name}</b><span>{LABS[k].about}</span></button>)}</nav>
      <section className="sheet lampbg" aria-label={L.name}><h2>{L.name}</h2><p className="about">{L.about}。</p><L.C key={id} full /><p className="note">相关的戏：{LESSONS.filter(l => l.lab.id === id).map(l => <a key={l.id} href={`#${l.id}`}>《{l.title}》</a>)}</p></section></div></main>
}

export function Book() {
  const [q, sq] = useState(''), all = LESSONS.flatMap(l => l.terms.map(([a, b]) => ({ a, b, l }))), t = q.trim(), hit = all.filter(x => !t || x.a.includes(t) || x.b.includes(t))
  return <main className="page" id="main"><header className="phead"><Puppet who={{ human: 'lao' }} done={4} w={130} h={180} /><div><h1>戏文簿</h1><p>{all.length} 个词，都是戏里用过的。</p><label className="find1">找一个词<input id="find" type="search" value={q} onChange={e => sq(e.target.value)} placeholder="比如：均衡" autoComplete="off" /></label></div></header>
    <section className="sheet lampbg">{ACTS.map((A, i) => { const g = hit.filter(x => x.l.act === i); return g.length > 0 && <section key={A.n} className="bookact"><h2>{A.name}</h2><dl>{g.map(x => <div key={x.a + x.l.id}><dt>{x.a}</dt><dd>{x.b} <a href={`#${x.l.id}`}>《{x.l.title}》</a></dd></div>)}</dl></section> })}{!hit.length && <p>没有找到“{t}”。换个短一点的词试试。</p>}</section></main>
}

export function Backstage() {
  const s = useSave(), r = rankOf(s.fire), nx = RANKS[r + 1], f = read(s), due = dueCards(s), st = streak(s), made = LESSONS.filter(l => doneSteps(s, l.id) === 4).length
  const [rev, sv] = useState<string[] | null>(null), [res, sr] = useState<[number, number] | null>(null), [code, sc] = useState(''), [msg, sm] = useState(''), [sure, ss] = useState(false)
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return { k: today(d), n: d.getDate() } })
  return <main className="page back" id="main">
    <section className="me"><div className="mirror"><Mask s={s} size={230} /></div><div className="who"><p className="rank"><span>{RANKS[r].name}</span></p><p className="quote">{RANKS[r].say}</p>
      <div className="fire"><div className="tube" role="progressbar" aria-label="火候" aria-valuemin={RANKS[r].at} aria-valuemax={nx?.at ?? s.fire} aria-valuenow={s.fire}><i style={{ width: `${nx ? ((s.fire - RANKS[r].at) / (nx.at - RANKS[r].at)) * 100 : 100}%` }} /></div><p>火候 {s.fire}{nx ? `，再有 ${nx.at - s.fire} 就升为${nx.name}` : '，到顶了'}</p></div>
      <div className="lamps" role="img" aria-label={`长明灯连着亮了 ${st} 天`}>{days.map(d => <span key={d.k} className={s.days.includes(d.k) ? 'lit' : ''}><i />{d.n}</span>)}</div><p>{st ? `长明灯连着亮了 ${st} 天。` : '今天还没点灯。看一折，或者练一题，灯就亮了。'}</p></div>
      <div className="face"><h2>{f.n < 8 ? '还是一张素脸' : f.dye[1]}</h2><p>{f.n < 8 ? '多做几场对局。你怎么出招，脸谱就怎么开。' : `${f.dye[2]}。花纹里又带着${f.dye2[1]}的样子：${f.dye2[2]}。`}</p><dl className="traits">{TRAITS.map(t => <div key={t.id}><dt>{t.name}</dt><dd><span>{t.lo}</span><i style={{ '--v': `${f.v[t.id] * 100}%` } as React.CSSProperties} /><span>{t.hi}</span></dd></div>)}</dl></div></section>
    <section className="review sheet lampbg narrow"><h2>温戏</h2>{rev ? (res ? <><p>温了 {res[1]} 题，对了 {res[0]}。对的过几天再来，错的一会儿就来。</p><Btn onClick={() => { sv(null); sr(null) }}>收起</Btn></> : <Round keys={rev} onDone={(a, b) => { sr([a, b]); gain(a * 3, '温戏') }} />) : due.length ? <><p>有 {due.length} 道题该温一温了。验戏时做过的题，会隔一天、三天、七天、半个月地回来找你。</p><Btn big dye="zhu" onClick={() => sv(due.slice(0, 8))}>温 {Math.min(8, due.length)} 道</Btn></> : <p>{Object.keys(s.cards).length ? '眼下没有该温的题。记得牢的，过几天才会回来。' : '验过戏以后，题目会按记忆的快慢回到这里。'}</p>}</section>
    <section className="chest"><h2>戏箱</h2><p>十八个影人，做成了 {made} 个。每走一步，多一道工序。</p><ul>{LESSONS.map(l => { const n = doneSteps(s, l.id); return <li key={l.id}><a href={`#${l.id}`} className={n === 4 ? 'made' : ''}><Puppet who={l.puppet} done={n} w={104} h={148} /><b>{n ? l.puppetName : '？'}</b><small>{n === 4 ? '做成了' : n ? `到${STEPS[n - 1].craft}` : l.title}</small></a></li> })}</ul></section>
    <section className="plaques"><h2>匾额</h2><ul>{BADGES.map(b => <li key={b.id} className={s.badges[b.id] ? 'got' : ''}><b>{b.name}</b><span>{b.how}</span></li>)}</ul></section>
    <section className="keep"><h2>带走进度</h2><p>进度只存在这个浏览器里。换设备时，把下面这串抄过去。</p><div className="row"><Btn onClick={() => { const t = exportSave(); sc(t); navigator.clipboard?.writeText(t).then(() => sm('抄好了，去新设备粘贴。'), () => sm('没能自动抄写，请手动选中下面的字。')) }}>抄一份进度</Btn><Btn disabled={!code.trim()} onClick={() => { try { importSave(code); sm('进度搬过来了。') } catch { sm('这串不完整，再抄一次试试。') } }}>用这串恢复</Btn><Btn dye="ink" onClick={() => { if (sure) { reset(); ss(false); sm('重新开始了。') } else ss(true) }}>{sure ? '确定清空？再点一次' : '从头学起'}</Btn></div><label htmlFor="code">进度串</label><textarea id="code" rows={3} value={code} onChange={e => sc(e.target.value)} spellCheck={false} /><p role="status">{msg}</p></section>
  </main>
}
void Go
