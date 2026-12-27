import { ACTS, LESSONS } from '../lessons/index.ts'
import { STEPS, doneSteps, note, patch, useSave } from '../store.ts'
import { Playhouse, type Script } from './game.tsx'
import { Go, Puppet } from './kit.tsx'
import { Mask } from './mask.tsx'
import { DYE, ground, halo, range } from '../shows/kit.ts'
import { tag } from '../games/g1.tsx'

/** 开场戏：五锭金子，看看你是哪种人 */
const opening: Script = async g => {
  const s = g.s; ground(s); s.prop('table', { x: 900, z: 6, k: 1.15 })
  const a = s.human('zhu', { x: 600, k: 1.06 }), b = s.human('qing', { x: 1200, k: 1.06, face: -1 })
  const gold = range(5).map(i => s.prop('gold', { x: 800 + i * 50, y: 676 - (i % 2) * 14, k: .55, z: 7 + i % 2 }))
  halo(s, () => [900, 600, 300, .5]); s.light({ power: .35 }, 0); s.light({ power: 1.04 }, 1.4, .3)
  const cv = g.cv, move = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); s.light({ x: .5 + ((e.clientX - r.left) / r.width - .5) * .3, y: .42 + ((e.clientY - r.top) / r.height - .5) * .2 }, .5) }
  cv.addEventListener('pointermove', move)
  const ta = tag(s, 600, 220, 46), tb = tag(s, 1200, 220, 46); let me = 0, she = 0, last: boolean | null = null; const H: boolean[] = []
  g.line('lao', '桌上有五锭金子。你和阿青，同时决定。')
  g.hint('一起分，各得三两。你独吞、她肯分，你得五两，她一两没有。都想独吞，各得一两。')
  for (let i = 0; i < 5; i++) {
    const c = await g.pick<boolean>([{ v: true, t: '一起分', dye: 'qing' }, { v: false, t: '独吞', dye: 'zhu' }]), o = last === null ? true : last
    H.push(c); note('coop', c ? 1 : 0); if (i && !H[i - 1]) note('trust', c ? 1 : .2, .5); last = c
    ta.show(c ? '一起分' : '独吞', c ? DYE.qing : DYE.zhu, DYE.bai); tb.show(o ? '一起分' : '独吞', o ? DYE.qing : DYE.zhu, DYE.bai)
    const p = c ? (o ? 3 : 0) : o ? 5 : 1, q = c ? (o ? 3 : 5) : o ? 0 : 1; me += p; she += q; g.play(p ? 'coin' : 'sad'); gold[4 - i].to({ y: 420, a: 0 }, .6)
    a.pose(p >= 5 ? 'cheer' : p >= 3 ? 'offer' : 'sad', .3); b.pose(q >= 5 ? 'proud' : q >= 3 ? 'offer' : q ? 'refuse' : 'shock', .3)
    g.hud(['第几锭', `${i + 1}/5`], ['你', `${me} 两`, 'zhu'], ['阿青', `${she} 两`, 'qing'])
    g.hint(i === 4 ? '' : '她好像会看你上回怎么做。')
    await g.say(o ? 'qing' : 'qing', !c && o ? '我好心跟你分，你全拿走了？' : c && !o ? '上回你独吞，这回轮到我。' : c ? ['一人一半，痛快。', '跟你打交道，省心。', '还是老规矩。'][i % 3] : '好啊，那谁也别想好过。', { as: b })
    ta.hide(); tb.hide(); a.pose('stand'); b.pose('stand')
  }
  const n = H.filter(Boolean).length; a.pose('bow'); b.pose('bow'); patch({ met: true })
  await g.end({ good: me >= 12, title: n === 5 ? '你是能长久打交道的人' : n === 0 ? '你算得很快，也很孤单' : H[4] ? '你试探过，又回了头' : n === 4 ? '最后一锭，你没忍住' : '你走一步，看一步', score: `你 ${me} 两，阿青 ${she} 两`, text: n === 4 && !H[4] ? '以后不再见面，最后一回就容易变脸。这叫“最后一轮效应”，第二幕会讲到。阿青的办法只有两条：先跟你分，然后你上回怎么做，她这回就怎么做。' : '阿青的办法只有两条：头一回先跟你分，之后你上回怎么做，她这回就怎么做。它叫“以牙还牙”，第三幕里你会再遇见它。' })
}

export function Home() {
  const s = useSave(), nx = LESSONS.find(l => doneSteps(s, l.id) < 4) ?? LESSONS[0], begun = Object.keys(s.steps).length > 0, st = STEPS.find(x => !s.steps[nx.id]?.[x.id]) ?? STEPS[0], to = `${nx.id}${st.id === 'watch' ? '' : '-' + st.id}`
  return <main id="main">
    <section className="hero"><div className="title"><h1>对影</h1><p>一座博弈论影戏园</p></div><Playhouse fit="hero" name="开场戏：五锭金子" script={opening} after={<Go to={to} dye="zhu">{begun ? '接着演' : '看第一折'}《{nx.title}》</Go>} /></section>
    <section className="bill" id="bill"><header><h2>戏单</h2><p>十八折戏，讲完整个博弈论。每一折先看戏，再上台，再拆开看门道，最后验一验。</p><Go to={to} dye="zhu" big>{begun ? `接着演：《${nx.title}》${st.name}` : `从头开始：《${nx.title}》`}</Go></header>
      <div className="acts">{ACTS.map((A, i) => <section key={A.n} className={`act a${i}`}><h3><small>{A.n}</small>{A.name}</h3><p>{A.say}</p><ul>{LESSONS.filter(l => l.act === i).map(l => { const n = doneSteps(s, l.id); return <li key={l.id}><a className={`tablet ${n === 4 ? 'made' : n ? 'half' : ''}`} href={`#${l.id}`} aria-label={`${l.title}，${l.concept}。${l.hook}。做了 ${n} 道工序`}><span className="win1"><Puppet who={l.puppet} done={n} w={112} h={140} /></span><span className="names"><b>{l.title}</b><i>{l.concept}</i></span><span className="notch4">{STEPS.map(x => <u key={x.id} className={s.steps[l.id]?.[x.id] ? 'on' : ''} />)}</span><span className="hook">{l.hook}</span></a></li> })}</ul></section>)}</div></section>
    <section className="crafts"><h2>学一折，做一个影人</h2><p>皮影要过四道手：选皮，镂刻，敷彩，缀结。这里的每一步学习，都对应一道工序。</p><ol>{STEPS.map((x, i) => <li key={x.id}><Puppet who={{ human: 'zhu' }} done={i + 1} w={170} h={230} live={i === 3} /><b>{x.name}</b><span>{x.craft}</span><small>{['看一段一分多钟的影戏', '亲自上台，跟影人过招', '把道理拆开，动手改数字', '四道题，对三道'][i]}</small></li>)}</ol></section>
    <section className="rooms"><a href="#drill" className="room dr"><Puppet who={{ human: 'boxer' }} done={4} w={190} h={260} /><span><b>练功房</b>题目现出现做：找均衡，倒推博弈树，算混合概率。比一比能连对几题。</span></a><a href="#lab" className="room lb"><Puppet who={{ human: 'zhuge' }} done={4} w={190} h={260} /><span><b>沙盘</b>十四张推演桌。改收益，办擂台，拍一千次，看结果怎么变。</span></a><a href="#backstage" className="room bk"><Mask s={s} size={170} /><span><b>后台</b>你的脸谱，会随着你在台上的选择慢慢画出来。</span></a></section>
  </main>
}
