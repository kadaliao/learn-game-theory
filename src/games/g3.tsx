import { useState } from 'react'
import type { Script } from '../ui/game.tsx'
import { Btn, Slide } from '../ui/kit.tsx'
import { DYE, E, ground, halo, line, person, plate, range, word, INK, GRN, RED } from '../shows/kit.ts'
import { note } from '../store.ts'
import { rnd, sgn, tag, shuffle } from './g1.tsx'

export const evo: Script = async g => {
  const s = g.s; ground(s)
  s.prop('pine', { x: 470, z: 1, k: 1.5, a: .55 }); s.prop('pine', { x: 1450, z: 1, k: 1.6, a: .55 })
  let h = .3, V = 4, sum = 0, good = 0; const C = 6, N = 18
  const birds = range(N).map(i => { const x = 480 + (i % 6) * 190 + (Math.floor(i / 6) % 2) * 50, y = 380 + Math.floor(i / 6) * 150; return { hawk: s.beast('hawk', { x, y, k: .42, a: 0, z: 5, face: i % 2 ? -1 : 1 }), dove: s.beast('dove', { x, y, k: .42, a: 0, z: 5, face: i % 2 ? -1 : 1 }) } })
  const seat = shuffle(range(N)), paint = () => { const n = Math.round(h * N); seat.forEach((i, r) => { birds[i].hawk.to({ a: r < n ? 1 : 0 }, .5); birds[i].dove.to({ a: r < n ? 0 : 1 }, .5) }) }
  const T = (y: number) => g.hud(['第几年', `${y}/10`], ['林子里的鹰', `${Math.round(h * 100)}%`, 'zhu'], ['你的收成', sgn(sum), 'gold'])
  paint(); T(1)
  await g.say('lao', '每年你投胎一次，做鹰还是做鸽？林子里随便碰上一只，抢一份食。')
  await g.say('lao', '鹰碰鸽，鹰全拿。鸽碰鸽，平分。鹰碰鹰，一半可能抢到，一半可能受伤，伤一次亏 6。')
  for (let y = 1; y <= 10; y++) {
    if (y === 6) { V = 2; s.tone('dusk', 1); g.play('whoosh'); await g.say('lao', '荒年来了，一份食只值 2。受伤还是亏 6。') }
    const fh = h * (V - C) / 2 + (1 - h) * V, fd = (1 - h) * V / 2, best = fh > fd
    T(y); g.line('lao', `一份食值 ${V}。今年投胎做什么？`); g.hint('鹰多的时候，做鹰容易撞上鹰。')
    const c = await g.pick<boolean>([{ v: true, t: '做鹰', sub: '硬抢', dye: 'zhu' }, { v: false, t: '做鸽', sub: '不打架', dye: 'qing' }])
    note('dare', c ? 1 : 0); note('sight', c === best ? 1 : 0, .7); if (c === best) good++
    const o = rnd() < h, win = rnd() < .5, p = c ? (o ? (win ? V : -C) : V) : o ? 0 : V / 2; sum += p
    g.play(p < 0 ? 'drum' : p ? 'coin' : 'rim'); T(y)
    await g.say('lao', c ? (o ? (win ? `碰上另一只鹰，打赢了，+${V}。` : '碰上另一只鹰，受了伤，−6。') : `碰上鸽子，它让了，+${V}。`) : o ? '碰上鹰，你让了，0。' : `碰上鸽子，一人一半，+${V / 2}。`)
    const avg = h * fh + (1 - h) * fd; h = Math.min(.96, Math.max(.04, h + h * (fh - avg) * .28)); paint(); T(y)
  }
  await g.end({ good: good >= 7, title: good >= 9 ? '看得懂林子' : good >= 7 ? '活得不错' : '投错了几回胎', score: `${sgn(sum)} 分，选对 ${good}/10`, text: `该做什么，要看林子里别人在做什么。鹰的份额低于 V/C 时做鹰划算，高于它就该做鸽。丰年 V/C 是三分之二，荒年只剩三分之一，所以荒年一来，满林子的鹰就慢慢少了。运气有好有坏，看的是选对几回。`, more: [['丰年稳定点', '67% 是鹰'], ['荒年稳定点', '33% 是鹰']] })
}

export const pub: Script = async g => {
  const s = g.s; ground(s)
  s.prop('mountain', { x: 960, y: 850, k: 1.5, z: 1, a: .3 }); s.prop('well', { x: 1490, z: 2, k: 1 })
  const me = s.human('monk', { x: 520, k: .84, voice: 'zhu' }), a = s.human('fatmonk', { x: 760, k: .9 }), b = s.human('monk', { x: 1290, k: 1, face: -1, voice: 'chou' })
  const jar = s.prop('jar', { x: 1020, k: 1.35, z: 8 })
  const water = s.custom((c, t, v) => { const l = v('lv'); if (l < .02) return; c.save(); c.beginPath(); c.ellipse(1020, 742, 104, 92, 0, 0, 7); c.clip(); c.fillStyle = 'rgba(29,79,134,.62)'; const y = 834 - l * 170; c.beginPath(); c.moveTo(900, 840); c.lineTo(900, y); for (let x = 900; x <= 1140; x += 12) c.lineTo(x, y + Math.sin(x / 22 + t * 2) * 4); c.lineTo(1140, 840); c.fill(); c.restore() }, { a: 1, lv: .6 }, 9)
  void jar
  let last = 2, sum = 0, sign = false; const tags = [tag(s, 520, 330, 40), tag(s, 760, 290, 40), tag(s, 1290, 270, 40)]
  const T = (d: number) => g.hud(['第几天', `${d}/10`], ['你的舒坦', sgn(sum), 'zhu'], ['规矩', sign ? '有牌子' : '没有'])
  await g.say('lao', '你是小师弟。挑一担水，自己累 3 分，庙里三个人各得 2 分。')
  await g.say('lao', '两位师兄看你怎么做，再决定自己怎么做。')
  for (let d = 1; d <= 10; d++) {
    T(d); tags.forEach(t => t.hide())
    if (d === 5) {
      g.line('lao', '小和尚翻出一块木板。要不要立个牌子：轮流挑水，偷懒罚 3 分？'); g.hint('立牌子要花你 2 分力气。以后偷懒的人，都要受罚。')
      sign = await g.pick<boolean>([{ v: true, t: '立牌子', sub: '花 2 分', dye: 'zhu' }, { v: false, t: '算了', dye: 'gold' }]); note('sight', sign ? 1 : .2, 2)
      if (sign) { sum -= 2; s.custom(c => { line(c, [[1130, 846], [1130, 520]], DYE.zong, 14); plate(c, 1030, 400, 200, 130, DYE.huang, 12); word(c, '轮流挑水\n偷懒罚三分', 1130, 465, 34) }, { a: 1 }, 7); g.play('gong'); await g.say('lao', '牌子立起来了。') } else await g.say('lao', '木板又塞回了柴房。')
      T(d)
    }
    g.line('lao', `今天你去挑水吗？昨天一共挑了 ${last} 担。`); g.hint(sign ? '挑：−3。不挑：罚 −3，还少了一担水。' : '挑：−3。不挑：0。每担水，三个人各 +2。')
    const c = await g.pick<boolean>([{ v: true, t: '挑', dye: 'qing' }, { v: false, t: '不挑', dye: 'zhu' }]); note('coop', c ? 1 : 0)
    const pr = sign ? .97 : [.06, .34, .72, .92][last], oa = rnd() < pr, ob = rnd() < pr, n = +c + +oa + +ob, p = n * 2 - (c ? 3 : sign ? 3 : 0); last = n; sum += p
    ;[c, oa, ob].forEach((x, i) => { tags[i].show(x ? '挑' : '不挑', x ? DYE.qing : DYE.zhu, DYE.bai); [me, a, b][i].pose(x ? 'raise' : 'refuse', .3) })
    water.to({ lv: [.03, .35, .7, 1][n] }, .8); g.play(n > 1 ? 'coin' : 'sad', .7); T(d)
    await g.say('lao', `今天 ${n} 担水。你${p >= 0 ? '得' : '亏'} ${Math.abs(p)} 分。${n === 0 ? '缸见了底。' : n === 3 ? '缸满得要溢出来。' : ''}`)
  }
  await g.end({ good: sum >= 14, title: sign ? '立规矩的人' : sum >= 14 ? '缸里有水' : '缸空了', score: `${sgn(sum)} 分`, text: sign ? '牌子没有让谁变得更善良。它只是把“不挑”的代价还给了不挑的人，于是挑水成了对自己也划算的事。' : '没有规矩时，你挑一天，白搭进去 1 分。你不挑，师兄们也慢慢收手。少了那块牌子，缸就只能靠人心撑着。', more: [['三人天天挑', '每人每天 +3'], ['谁都不挑', '每人每天 0']] })
}

export const bluff: Script = async g => {
  const s = g.s; ground(s)
  s.prop('tower', { x: 640, z: 3, k: 1.22 }); s.human('zhuge', { x: 640, y: 555, k: .62, z: 5, pose: 'hold', voice: 'sheng' }).hold('fan', .55, 14)
  const sm = s.human('sima', { x: 1370, k: .98, face: -1, voice: 'jing' })
  const men = range(5).map(i => s.custom(c => person(c, 480 + i * 80, 810, DYE.zhuDeep, 2), {}, 9))
  const gate = tag(s, 640, 250, 46)
  let open = 0, empty = 0, sum = 0
  const track: string[] = []
  s.custom(c => { word(c, '司马懿的账本', 1150, 214, 32); track.slice(-9).forEach((x, i) => { plate(c, 1028 + (i % 3) * 84, 240 + Math.floor(i / 3) * 56, 76, 48, x === '空' ? DYE.huang : DYE.zhu, 7); word(c, x, 1066 + (i % 3) * 84, 265 + Math.floor(i / 3) * 56, 30, x === '空' ? INK : DYE.bai) }) }, { a: 1 }, 30)
  await g.say('lao', '你是诸葛亮，守十夜。城里有没有伏兵，只有你知道。大约三夜里只有一夜有兵。')
  await g.say('lao', '城门一开，司马懿就得猜：攻，还是退。天亮后他会知道真相，记进账本。')
  for (let d = 1; d <= 10; d++) {
    const strong = rnd() < .36, belief = (empty + 1.1) / (open + 3)
    men.forEach(m => m.to({ a: strong ? 1 : 0 }, .4)); gate.hide(); sm.pose('think'); sm.to({ x: 1370 }, .5)
    g.hud(['第几夜', `${d}/10`], ['你的功劳', sgn(sum), 'zhu'], ['他觉得开门是空城', `${Math.round(belief * 100)}%`, 'qing'])
    g.line('lao', strong ? '今夜城里有伏兵。' : '今夜，是一座空城。')
    g.hint(strong ? '开门：他攻 +6，他退 +1。关门：0。' : '开门：他退 +3，他攻 −6。悄悄撤走：−1。')
    const c = await g.pick<boolean>([{ v: true, t: '大开城门', sub: strong ? '等他进来' : '弹琴吓他', dye: 'zhu' }, { v: false, t: strong ? '关门守着' : '悄悄撤走', dye: 'gold' }])
    if (!strong) note('bluff', c ? 1 : 0, 1.2)
    if (!c) { sum += strong ? 0 : -1; await g.say('lao', strong ? '一夜无事。他不知道你有兵。' : '你带人连夜撤走，丢了几车粮草。'); continue }
    gate.show('城门大开', DYE.huang); g.play('pluck'); open++; await g.wait(.7)
    const atk = belief + (rnd() - .5) * .16 > .6
    if (atk) { sm.pose('raise', .3); sm.walk(1060, .9); g.play('roll'); await g.say('jing', '又是空城！给我冲！', { as: sm }) } else { sm.pose('refuse', .3); sm.walk(1520, .9); await g.say('jing', '城里必有埋伏，退！', { as: sm }) }
    const p = strong ? (atk ? 6 : 1) : atk ? -6 : 3; sum += p; if (!strong) empty++; track.push(strong ? '兵' : '空'); sm.face(-1); g.play(p > 0 ? 'coin' : 'sad')
    await g.say('lao', strong ? (atk ? '他一头撞进埋伏，+6。' : '他退了，有兵也没用上，+1。') : atk ? '他冲进来，真是空城。−6。' : '琴声退敌，+3。')
  }
  await g.end({ good: sum >= 8, title: sum >= 14 ? '虚虚实实' : sum >= 8 ? '守住了西城' : '琴弦断了', score: `${sgn(sum)} 分`, text: `你开了 ${open} 次城门，其中 ${empty} 次是空的。他只在觉得“开门多半是空城”时才攻，那条线大约在六成。所以要先用真兵攒名声，再把名声花在空城上。花得太快，他就不信了。从来不花，也白白浪费了。`, more: [['空城从不开门', '每夜稳亏 1'], ['空城夜夜开门', '他迟早冲进来']] })
}

function Pay({ done, max }: { done: (v: [number, number]) => void; max: number }) {
  const [w, sw] = useState(6), [d, sd] = useState(0)
  return <div className="ask"><div className="grid2"><Slide label="每月俸禄" dye="gold" min={1} max={14} step={.5} value={w} fmt={n => `${n} 两`} onChange={sw} /><Slide label="独奏的难度" dye="zhu" min={0} max={max} step={.5} value={d} fmt={n => (n ? `${n}` : '不考')} onChange={sd} /></div><Btn big dye="zhu" sfx="gong" onClick={() => done([w, d])}>贴出告示</Btn></div>
}
export const signal: Script = async g => {
  const s = g.s; ground(s)
  const k = s.human('king', { x: 1420, k: 1, face: -1, voice: 'jing' })
  let who = shuffle([...Array(4).fill(1), ...Array(6).fill(0)]) as number[], come: boolean[] = Array(10).fill(false), show = false
  const row = s.custom((c, t, v) => who.forEach((r, i) => { const x = 420 + i * 84, y = 800 - (come[i] ? 150 * v('p') : 0); person(c, x, y + Math.sin(t * 2 + i) * 2, show ? (r ? DYE.qing : DYE.zhu) : '#5b2413', 2.3); if (show && come[i]) word(c, r ? '会吹' : '不会', x, y + 34, 28, r ? GRN : RED) }), { a: 1 }, 9)
  let sum = 0
  const R = [{ c: 3, say: '头一批人。会吹的，难度每加一分，自己累一分。不会吹的，要累三分。', best: 22 }, { c: 2, say: '第二批。南郭先生们下了功夫，难度每加一分，他们只累两分。', best: 16 }, { c: 1.4, say: '第三批。混子们越来越像了，难度每加一分，只累一分四。', best: 10 }]
  await g.say('lao', '你是齐王，要招乐师。门外十个人，四个会吹，六个不会，个个都说自己会。')
  await g.say('lao', '会吹的，每人给你挣 10 两。不会的，一文不挣。俸禄照付。')
  for (const [i, r] of R.entries()) {
    who = shuffle(who); come = Array(10).fill(false); show = false; row.set({ p: 0 }); k.pose('stand')
    g.hud(['第几批', `${i + 1}/3`], ['国库', sgn(sum), 'gold']); g.line('lao', r.say); g.hint('会吹的人在别处也能挣 3 两，不划算他就不来。不会吹的，只要俸禄比辛苦多就来混。')
    const [w, d] = await g.panel<[number, number]>(ok => <Pay done={ok} max={8} />)
    come = who.map(x => (x ? w - d >= 3 - 1e-9 : w - r.c * d > 1e-9)); g.play('whoosh'); row.to({ p: 1 }, .8, E.back); await g.wait(1)
    const re = who.filter((x, j) => x && come[j]).length, fk = who.filter((x, j) => !x && come[j]).length, p = Math.round((re * 10 - (re + fk) * w) * 10) / 10; sum = Math.round((sum + p) * 10) / 10
    g.line('lao', `来了 ${re + fk} 个。让他们一个个吹……`); await g.wait(1); show = true; g.play(fk ? 'sad' : 'bell'); k.pose(p > 0 ? 'proud' : 'refuse'); g.hud(['第几批', `${i + 1}/3`], ['国库', sgn(sum), 'gold'])
    note('sight', Math.max(0, Math.min(1, p / r.best)), 2)
    await g.say('lao', re + fk === 0 ? '告示贴出去，一个人也没来。' : fk === 0 ? `来的 ${re} 个全会吹！这一批赚 ${p} 两。` : re === 0 ? `会吹的嫌不划算，全走了。来的都是混子，亏 ${-p} 两。` : `${re} 个会吹，${fk} 个混子。这一批${p >= 0 ? '赚' : '亏'} ${Math.abs(p)} 两。`)
    if (i === 2) await g.say('lao', p >= 9 ? '你看出来了：真假差得太少，考试反而更贵，不如不考。' : '这一批，真假的代价差得太少。最划算的办法反而是不考，只给三两。')
  }
  await g.end({ good: sum >= 34, title: sum >= 46 ? '耳朵最灵的王' : sum >= 34 ? '国库有余' : '满院子南郭先生', score: `国库 ${sgn(sum)} 两`, text: '考试要让会吹的人觉得值，让不会的人觉得亏：俸禄要大于“难度加三”，又不能超过混子的辛苦。前两批都能找到这样一段。第三批两种人的代价太接近，把人分开的花费超过了好处，这时候混同反而更好。', more: [['第一批', '俸禄 4.5，难度 1.5'], ['第二批', '俸禄 6，难度 3'], ['第三批', '俸禄 3，不考']] })
}

export const cascade: Script = async g => {
  const s = g.s; ground(s)
  for (const [x, k] of [[520, 1.7], [1400, 1.7], [120, 1.35], [1800, 1.35], [-240, 1.6], [2160, 1.6]]) s.prop('house', { x, k, a: .5, z: 1 })
  const tg = s.beast('tiger', { x: 960, k: .82, a: 0, z: 3 }), cat = s.beast('tiger', { x: 960, k: .3, a: 0, z: 3 })
  let line0: { say: boolean; info: boolean }[] = [], n = 0, mine: boolean | null = null, me = 0, show = false
  s.custom((c, t) => { for (let i = 0; i <= me; i++) { const x = 960 + (i - me / 2) * 130, y = 806 + Math.sin(t * 2 + i) * 2, l = i < me ? line0[i] : null, v = l ? l.say : mine; person(c, x, y, i === me ? DYE.zhu : '#5b2413', 2.9); if (l && i < n || (i === me && mine !== null)) { plate(c, x - 52, 616, 104, 58, v ? DYE.zhu : DYE.qing, 9); word(c, v ? '有虎' : '没虎', x, 646, 32, DYE.bai) } if (i === me) word(c, '你', x, 858, 34, DYE.bai); if (show && l) word(c, l.info ? '看了眼睛' : '只看前人', x, 590, 26, l.info ? GRN : RED) } }, { a: 1 }, 12)
  let ok = 0, own = 0
  await g.say('lao', '八条街，每条街有没有老虎，各一半可能。每人瞄一眼，十次里有七次看得准。')
  await g.say('lao', '大家排队开口，你能听见前面人的话，听不见他们看见了什么。')
  for (let r = 1; r <= 8; r++) {
    const tiger = rnd() < .5, hint = () => (rnd() < .7 ? tiger : !tiger)
    me = r === 1 ? 0 : 1 + Math.floor(rnd() * 5); line0 = []; let net = 0
    for (let i = 0; i < me; i++) { const h = hint(); if (Math.abs(net) >= 2) line0.push({ say: net > 0, info: false }); else { const t = net + (h ? 1 : -1), say = t === 0 ? h : t > 0; line0.push({ say, info: true }); net += say ? 1 : -1 } }
    n = 0; mine = null; show = false; tg.hide(.2); cat.hide(.2); g.hud(['第几条街', `${r}/8`], ['说对了', `${ok}`, 'zhu'])
    if (me) g.line('lao', '前面的人依次开口……'); for (let i = 0; i < me; i++) { await g.wait(.45); n++; g.play('rim', .6) }
    const h = hint(); g.line('zhu', `你自己瞄了一眼：${h ? '好像有虎。' : '好像没有。'}`); g.hint(me ? '前面的人越多，不代表消息越多。' : '你是头一个，只能信自己。')
    const c = await g.pick<boolean>([{ v: true, t: '有虎', dye: 'zhu' }, { v: false, t: '没虎', dye: 'qing' }]); mine = c
    if (me && (net > 0) !== h && net !== 0) note('trust', c === h ? 0 : 1, 1.2); if (c === h) own++
    show = true; g.play('drum'); await g.wait(.5); const hit = c === tiger; if (hit) ok++
    if (tiger) tg.set({ x: 1900 }).to({ x: 960, a: 1 }, .8, E.out); else cat.set({ x: 960 }).show(.3)
    g.hud(['第几条街', `${r}/8`], ['说对了', `${ok}`, 'zhu']); const k = line0.filter(x => x.info).length
    await g.say('lao', `${tiger ? '真有老虎' : '只是只大橘猫'}，你说${hit ? '对' : '错'}了。${me > 1 ? `前面 ${me} 个人，真正带来消息的只有 ${k} 个。` : ''}`)
  }
  await g.end({ good: ok >= 6, title: ok >= 7 ? '火眼金睛' : ok >= 5 ? '没被带跑' : '跟着喊了', score: `说对 ${ok}/8`, text: `前面两个人说法一致以后，第三个人就算看见相反的，也该跟着说，而从这里开始，后面的话就不再带新消息。所以数人头没用，要数“有几个人是真看了眼睛才说的”。你有 ${own} 次照自己看见的说。`, more: [['只信自己', '平均对 7 成'], ['会看队伍', '平均对近 8 成']] })
}
void halo
