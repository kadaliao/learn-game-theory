import { useEffect, useRef, useState } from 'react'
import { ACTS, LESSONS, type Lesson } from '../lessons/index.ts'
import { GAMES } from '../games/index.ts'
import { LABS } from '../labs/index.tsx'
import { Stage } from '../engine/stage.ts'
import { STEPS, check, doneSteps, finish, setBest, useSave, type Step } from '../store.ts'
import { hit } from '../audio.ts'
import { Btn, Go, Puppet } from './kit.tsx'
import { Playhouse } from './game.tsx'
import { Player } from './player.tsx'
import { Round } from './quiz.tsx'
import { mount } from './mount.ts'
import { ground, E } from '../shows/kit.ts'

export function LessonPage({ l, step }: { l: Lesson; step: Step }) {
  const s = useSave(), i = LESSONS.indexOf(l), next = LESSONS[i + 1], n = doneSteps(s, l.id)
  return <main className="lesson" id="main">
    <header className={`lhead ${step === 'play' ? 'slim' : ''}`}><Puppet who={l.puppet} done={n} w={84} h={118} label={`${l.puppetName}，做到第 ${n} 道工序`} /><div><p className="where"><a href="#">戏单</a> {ACTS[l.act].n} {ACTS[l.act].name}</p><h1>{l.title}</h1><p className="concept">{l.concept}</p></div>
      <nav className="steps" aria-label="这一折的四步">{STEPS.map(x => <a key={x.id} href={`#${l.id}${x.id === 'watch' ? '' : '-' + x.id}`} aria-current={x.id === step ? 'step' : undefined} className={s.steps[l.id]?.[x.id] ? 'done' : ''}><b>{x.name}</b><small>{x.craft}</small></a>)}</nav></header>
    {step === 'watch' && <section className="pane"><Player key={l.id} id={l.id} title={l.title} onSeen={() => finish(l.id, 'watch', l.title)} /><div className="after"><p className="moral">{l.moral}</p><Go to={`${l.id}-play`} dye="zhu" big>入戏：{GAMES[l.id].name}</Go></div></section>}
    {step === 'play' && <section className="pane"><div className="intro"><h2>{GAMES[l.id].name}</h2><p>{GAMES[l.id].intro}</p></div><Playhouse key={l.id} script={GAMES[l.id].script} name={GAMES[l.id].name} onEnd={e => { if (e.best !== undefined) setBest(l.id, e.best); finish(l.id, 'play', l.title); check() }} after={<Go to={`${l.id}-dissect`} dye="zhu">去拆戏</Go>} /></section>}
    {step === 'dissect' && <Dissect l={l} />}
    {step === 'test' && <Test key={l.id} l={l} next={next} />}
  </main>
}

function Dissect({ l }: { l: Lesson }) {
  const s = useSave(), L = LABS[l.lab.id], done = !!s.steps[l.id]?.dissect
  return <article className="sheet lampbg"><div className="cols"><div className="prose">{l.dissect.map(d => <section key={d.h}><h2>{d.h}</h2>{d.p.map((p, i) => <p key={i}>{p}</p>)}</section>)}</div>
    <aside className="labbox"><h2>动手试：{L.name}</h2><p>{l.lab.say}</p><L.C preset={l.lab.preset} /></aside></div>
    <div className="cols b"><section className="real"><h2>台下也在演</h2><dl>{l.real.map(r => <div key={r.t}><dt>{r.t}</dt><dd>{r.d}</dd></div>)}</dl></section>
      <section className="mixup"><h2>常见的误会</h2><p className="bad">{l.mix.wrong}</p><p className="good">{l.mix.right}</p></section></div>
    <section className="terms"><h2>记住这几个词</h2><dl>{l.terms.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></section>
    <div className="after"><p className="moral">{l.moral}</p>{done ? <Go to={`${l.id}-test`} dye="zhu" big>去验戏</Go> : <Btn big dye="zhu" sfx="drum" onClick={() => { finish(l.id, 'dissect', l.title); location.hash = `${l.id}-test` }}>拆明白了，去验戏</Btn>}</div></article>
}

function Test({ l, next }: { l: Lesson; next?: Lesson }) {
  const s = useSave(), [res, set] = useState<[number, number] | null>(null), [run, sr] = useState(0), pass = !!res && res[0] >= res[1] - 1, whole = doneSteps(s, l.id) === 4
  const miss = STEPS.filter(x => x.id !== 'test' && !s.steps[l.id]?.[x.id])
  return <section className="sheet lampbg narrow">{!res ? <><h2>四道题，对三道就算过关</h2><Round key={run} keys={l.quiz.map((_, i) => `${l.id}:${i}`)} onDone={(r, t) => { set([r, t]); setBest('t:' + l.id, Math.round(r / t * 100)); if (r >= t - 1) finish(l.id, 'test', l.title); check() }} /></>
    : <div className="result">{pass && whole ? <Ceremony l={l} /> : <Puppet who={l.puppet} done={doneSteps(s, l.id)} w={180} h={250} />}
      <h2>{pass ? (whole ? `${l.puppetName}，做成了` : '验过了') : '还差一口气'}</h2><p>答对 {res[0]}/{res[1]}。{res[0] < res[1] ? '答错的题已经放进后台的“温戏”，过一阵会再来找你。' : '一字不差。'}{pass && !whole ? `还差${miss.map(m => `“${m.name}”`).join('和')}，影人就能缀起来了。` : ''}</p>
      <div className="row">{!pass && <Btn dye="zhu" onClick={() => { set(null); sr(run + 1) }}>再验一次</Btn>}{pass && miss[0] && <Go to={`${l.id}${miss[0].id === 'watch' ? '' : '-' + miss[0].id}`} dye="zhu">去{miss[0].name}</Go>}{next ? <Go to={next.id} dye={pass && whole ? 'zhu' : 'gold'}>下一折：{next.title}</Go> : <Go to="backstage" dye="zhu">去后台看看</Go>}</div></div>}</section>
}

/** 缀结：散开的皮件合成一个影人，站起来 */
function Ceremony({ l }: { l: Lesson }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const s = new Stage(); s.live = true; ground(s); s.light({ power: .5 }, 0)
    const off = mount(ref.current!, s)
    const id = setTimeout(() => {
      if ('human' in l.puppet) { const h = s.human(l.puppet.human, { x: 960, k: 1.22, a: 0 }); h.set({ explode: 1.3 }); h.show(.4); h.to({ explode: 0 }, 1.5, E.back, .7); h.pose('cheer', .5, 2.2); h.pose('proud', .5, 3.2) }
      else { const b = s.beast(l.puppet.beast, { x: 1900, k: 1.15 }); b.walk(960, 1.8); b.to({ hop: 30 }, .2, E.out, 2.1); b.to({ hop: 0 }, .3, E.in, 2.3) }
      s.light({ power: 1.05 }, 1.2, .6); setTimeout(() => hit('gong'), 1900); hit('roll')
    }, 350)
    return () => { clearTimeout(id); off() }
  }, [l])
  return <canvas ref={ref} className="ceremony" role="img" aria-label={`${l.puppetName}的皮件合到一起，站了起来`} />
}
