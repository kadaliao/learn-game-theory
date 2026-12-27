import type { Script } from '../ui/game.tsx'
import type { Human, Stage } from '../engine/stage.ts'
import { DYE, E, ground, halo, line, person, plate, range, word, INK, RED, GRN } from '../shows/kit.ts'
import { note } from '../store.ts'
import type { HumanId } from '../engine/cast.ts'

export const rnd = Math.random
export const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
export const sgn = (n: number) => (n > 0 ? `+${n}` : String(n).replace('-', '−'))
/** 影人头顶亮出的牌子 */
export const tag = (s: Stage, x: number, y: number, size = 52) => {
  const t = s.text('', { x, y, size, plate: DYE.huang, z: 60 })
  return { show(text: string, color: string = DYE.huang, ink: string = INK) { t.text = text; t.o.plate = color; t.o.color = ink; t.pop() }, hide() { t.hide(.2) }, t }
}
const swap = (s: Stage, old: Human | null, id: HumanId, x: number, o: { k?: number; face?: 1 | -1 } = {}) => {
  if (old) { old.walk(1900, .8); setTimeout(() => s.remove(old), 900) }
  const h = s.human(id, { x: 1900, face: -1, k: o.k ?? 1, voice: 'mate' }); h.walk(x, 1); h.face(o.face ?? -1, .2, 1); return h
}

export const pd: Script = async g => {
  const s = g.s; ground(s)
  const you = s.human('zhu', { x: 462, k: 1, z: 10 })
  const m = s.matrix({ x: 950, y: 420, w: 430, h: 290, rows: ['不招', '招'], cols: ['不招', '招'], pay: [[[-1, -1], [-10, 0]], [[0, -10], [-5, -5]]], z: 8 })
  const a = tag(s, 500, 250), b = tag(s, 1400, 250)
  let mate: Human | null = null, years = 0
  const seen: string[] = []
  await g.say('lao', '你是阿朱，被请进衙门喝茶。五回，每回同伙不一样。刑期越短越好。')
  m.show(.5); g.line('lao', '红字是你的刑期，绿字是同伙的。')
  await g.wait(1.6)
  const cast: [HumanId, string, string, 'c' | 'd' | 'me'][] = [
    ['hunter', '讲义气的张三', '打死我也不说！', 'c'],
    ['vendor', '胆小的李四', '我、我怕……', 'd'],
    ['nanguo', '满口答应的赵六', '说好了啊，谁招谁是狗！', 'd'],
    ['dealer', '精明的王掌柜', '买卖归买卖，交情归交情。', 'd'],
    ['zhu', '另一个你', '我跟你，想的一模一样。', 'me'],
  ]
  for (const [i, [id, name, says, how]] of cast.entries()) {
    a.hide(); b.hide(); m.none()
    g.hud(['第几回', `${i + 1}/5`], ['你的刑期', `${years} 年`, 'zhu'])
    mate = swap(s, mate, id, 1400); you.pose('stand')
    g.line('lao', `这回的同伙，是${name}。`); await g.wait(1.3)
    await g.say('chou', says, { as: mate })
    g.hint('两边同时开口，谁也看不见谁。')
    const c = await g.pick<'c' | 'd'>([{ v: 'c', t: '不招', sub: '守口如瓶', dye: 'qing' }, { v: 'd', t: '招', sub: '把他供出来', dye: 'zhu' }])
    note('coop', c === 'c' ? 1 : 0); if (how === 'c') note('trust', c === 'c' ? 1 : .3, .5)
    const o = how === 'me' ? c : how
    g.play('drum'); a.show(c === 'c' ? '不招' : '招', c === 'c' ? DYE.qing : DYE.zhu, DYE.bai); b.show(o === 'c' ? '不招' : '招', o === 'c' ? DYE.qing : DYE.zhu, DYE.bai)
    m.only(c === 'c' ? 0 : 1, o === 'c' ? 0 : 1)
    const y = c === 'c' ? (o === 'c' ? 1 : 10) : o === 'c' ? 0 : 5; years += y
    seen.push(`${name.replace(/的|满口答应|讲义气|胆小|精明/g, '')} ${y}`)
    you.pose(y > 5 ? 'shock' : y ? 'sad' : 'proud'); mate.pose(o === 'c' && c === 'd' ? 'shock' : y > 5 ? 'proud' : 'sad')
    g.hud(['第几回', `${i + 1}/5`], ['你的刑期', `${years} 年`, 'zhu'])
    if (y > 5) g.play('sad')
    await g.say('lao', how === 'me' ? (c === 'c' ? '他真的跟你一样，也没招。各关一年。' : '他真的跟你一样，也招了。各关五年。') : y === 10 ? '他招了，你没招。十年。' : y === 5 ? '两边都招，各关五年。' : y === 1 ? '两边都没招，各关一年。' : '你招了，他没招。你当场回家，他要关十年。')
  }
  await g.end({
    good: years <= 20, title: years <= 16 ? '一步都没算错' : years <= 20 ? '会算账的人' : '讲义气，可是贵', score: `合计 ${years} 年`,
    text: '前四回，不管同伙是谁，招都让你少关几年，这就是占优策略。第五回不同：他想的跟你一模一样，你选什么，他就选什么，于是只剩“各关一年”和“各关五年”。现实里没有这面镜子。能把人推向它的，是重复见面、合同和惩罚。',
    more: [['回回都招', '20 年'], ['回回不招', '32 年'], ['最少可以', '16 年']],
  })
}

export const nash: Script = async g => {
  const s = g.s; ground(s)
  const X0 = 440, X1 = 1480, X = (p: number) => X0 + (p / 100) * (X1 - X0)
  const N = 26, folk = range(N).map(i => (i + .5) * 100 / N)
  let pos = [20, 78], three = false
  const owner = (p: number) => { let b = 0; pos.forEach((q, i) => { if (Math.abs(q - p) < Math.abs(pos[b] - p) - 1e-6) b = i }); return b }
  const share = (ps: number[], i: number) => {
    const my = ps[i], same = ps.filter(p => p === my).length
    const lo = Math.max(-1, ...ps.filter(p => p < my)), hi = Math.min(101, ...ps.filter(p => p > my))
    return ((hi > 100 ? 100 : (my + hi) / 2) - (lo < 0 ? 0 : (my + lo) / 2)) / same
  }
  const best = (i: number) => { let bp = pos[i], bv = share(pos, i); for (let p = 1; p < 100; p++) { if (pos.some((q, j) => j !== i && Math.abs(q - p) < 2)) continue; const t = [...pos]; t[i] = p; const v = share(t, i); if (v > bv + .4) { bv = v; bp = p } } return bp }
  const st = [s.prop('stall', { x: X(20), y: 700, z: 8, k: .95 }), s.prop('stallQ', { x: X(78), y: 700, z: 8, k: .95 }), s.prop('stall', { x: 1800, y: 700, z: 7, k: .95, a: 0 })]
  const col = [DYE.zhuDeep, DYE.qingDeep, DYE.dian]
  s.custom((c, t) => { line(c, [[X0 - 30, 716], [X1 + 30, 716]], INK, 7); for (const p of [0, 50, 100]) line(c, [[X(p), 706], [X(p), 728]], INK, 6); folk.forEach((f, i) => person(c, X(f), 836 + (i % 3) * 10 + Math.sin(t * 2.4 + i) * 2, col[owner(f)], 1.35)); word(c, '街头', X0, 762, 30); word(c, '街尾', X1, 762, 30); word(c, '街心', X(50), 762, 30) }, { a: 1 }, 6)
  const drag = (on: boolean) => { g.onDrag = on ? (x, _y, ph) => { if (ph === 'up') { g.play('rim', .5); return } pos[0] = Math.max(1, Math.min(99, Math.round(((x - X0) / (X1 - X0)) * 100))); for (const q of pos.slice(1)) if (Math.abs(q - pos[0]) < 2) pos[0] = q + (pos[0] >= q ? 2 : -2); st[0].set({ x: X(pos[0]) }); hud() } : null }
  let day = 1, sum = 0
  const hud = () => g.hud(['第几天', `${day}`], ['你的客人', `${Math.round(share(pos, 0))}%`, 'zhu'], [three ? '阿青' : '阿青', `${Math.round(share(pos, 1))}%`, 'qing'])
  hud()
  await g.say('lao', '长街上客人站得很匀，都只去最近的摊子。红摊是你的。')
  let still = 0
  for (day = 1; day <= 5; day++) {
    hud(); g.line('lao', day === 1 ? '按住街面左右拖，挑个好位置。' : '你可以再挪一挪。'); g.hint('在画面上拖动，或者用下面的滑杆。')
    drag(true)
    const old = pos[0]
    const v = await g.slide({ label: '你的位置', min: 1, max: 99, value: pos[0], ok: '就摆这儿', fmt: n => (n === 50 ? '街心' : n < 50 ? `街心偏左 ${50 - n}` : `街心偏右 ${n - 50}`), onMove: x => { if (pos.slice(1).some(q => Math.abs(q - x) < 2)) return; pos[0] = x; st[0].set({ x: X(x) }); hud() } })
    void v; drag(false)
    const b = best(1), moved = Math.abs(b - pos[1]) > 0
    g.line('qing', moved ? '那我挪到这儿。' : '我不动。这儿就是最好的位置。')
    pos[1] = b; st[1].to({ x: X(b) }, .8); g.play(moved ? 'whoosh' : 'bell', .6); await g.wait(1.3); hud()
    const my = share(pos, 0); sum += my
    g.play('coin'); await g.say('lao', `今天你做了 ${Math.round(my)} 成里的生意。`.replace(/(\d+) 成里的/, '$1% 的'))
    if (Math.abs(old - pos[0]) < 2 && !moved) { still++; if (still) break }
  }
  const avg = Math.round(sum / Math.min(day, 5)), mid = Math.abs(pos[0] - 50) <= 3 && Math.abs(pos[1] - 50) <= 3
  await g.say('lao', mid ? '两家都贴在街心，谁也不想再动。这就是纳什均衡。' : '你留出的那一大段街，她总会贴着你，拿走大的那边。')
  // 第三家
  three = true; pos = [pos[0], pos[1], 90]; st[2].set({ x: 1800, a: 1 }); st[2].to({ x: X(90) }, 1); g.play('gong'); await g.wait(1); hud()
  await g.say('chou', '劳驾让让，我也来卖！')
  let moves = 0
  for (let r = 0; r < 6; r++) for (const i of [1, 2, 0]) { const b = best(i); if (Math.abs(b - pos[i]) > 1) { moves++; pos[i] = b; st[i].to({ x: X(b) }, .3); g.play('rim', .5); g.line('lao', '三家轮流挪，谁都想占到大的那边……'); hud(); await g.wait(.42) } }
  await g.end({ good: avg >= 44, title: avg >= 47 ? '街心就是你的' : avg >= 40 ? '摸到门道了' : '让出去半条街', score: `平均 ${avg}% 的客人`, text: `两家时，街心是唯一谁都不想再动的位置。来了第三家，刚才六轮里他们又挪了 ${moves} 次，还是停不下来：夹在中间的总想跳到外面，外面的又想往里挤。这条街上，三家没有固定位置的均衡。`, more: [['两家都在街心', '各 50%'], ['一家先站到四分之一处', '只剩 25% 左右']] })
}

export const stag: Script = async g => {
  const s = g.s; ground(s)
  s.prop('mountain', { x: 960, y: 850, k: 1.6, z: 1, a: .35 }); s.prop('pine', { x: 1500, z: 2, k: 1 }); s.prop('pine', { x: 420, z: 2, k: .8 })
  const you = s.human('zhu', { x: 560, k: .94 }), q = s.human('qing', { x: 1360, k: .94, face: -1 })
  const deer = s.beast('deer', { x: 960, k: .95, a: 0 }), hare = s.beast('hare', { x: 740, k: .6, a: 0, z: 11 }), hare2 = s.beast('hare', { x: 1180, k: .6, a: 0, z: 11, face: -1 })
  let t = .5, kg = 0
  const hud = (d: number) => g.hud(['第几天', `${d}/8`], ['你的收成', `${kg} 斤`, 'zhu'], ['她会来的可能', `约 ${Math.round(t * 10)} 成`, 'qing'])
  await g.say('lao', '两人合围，能打到一头鹿，各分五斤。自己去抓兔子，稳稳两斤。')
  await g.say('lao', '守着鹿口，对方却没来，就空手回家。')
  for (let d = 1; d <= 8; d++) {
    hud(d); deer.hide(.2); hare.hide(.2); hare2.hide(.2); you.pose('stand'); q.pose('stand')
    g.line('qing', t > .85 ? '老地方见，我一准到！' : t > .6 ? '明天我去守鹿口，你可得来啊。' : t > .38 ? '我……尽量去吧。' : '谁知道你来不来。兔子也挺好的。')
    g.hint('想想看：她来的可能超过几成，守鹿才划算？')
    const c = await g.pick<boolean>([{ v: true, t: '守鹿口', sub: '一起 5 斤，落单 0', dye: 'zhu' }, { v: false, t: '抓兔子', sub: '稳得 2 斤', dye: 'gold' }])
    note('trust', c ? 1 : 0); note('dare', c && t < .5 ? 1 : c ? .6 : .2, .6)
    const h = rnd() < t
    g.play('drum')
    if (c && h) { deer.set({ x: 1900, a: 1 }); deer.walk(960, 1.1); you.pose('cheer', .4, 1); q.pose('cheer', .4, 1); await g.wait(1.2); g.play('gong'); kg += 5; t = Math.min(1, t + .16); hud(d); await g.say('lao', '两边都在！一头大鹿，各分五斤。') }
    else if (c) { hare2.set({ a: 1, x: 1260 }); q.pose('bow'); deer.set({ x: 960, a: 1 }); deer.walk(200, 1); deer.hide(.3, .8); you.pose('sad', .4, .8); await g.wait(1); g.play('sad'); t = Math.min(1, t + .1); hud(d); await g.say('qing', '我怕你不来，就去抓兔子了。对不住……') }
    else { hare.set({ a: 1, x: 760 }); you.pose('bow'); if (h) q.pose('sad'); else { hare2.set({ a: 1, x: 1180 }); q.pose('bow') } kg += 2; t = Math.max(.08, t - (h ? .24 : .1)); g.play('coin'); hud(d); await g.say(h ? 'qing' : 'lao', h ? '我在鹿口等了你一天。' : '各抓各的兔子，各回各的家。') }
  }
  await g.end({ good: kg >= 24, title: kg >= 32 ? '一箭双雕' : kg >= 24 ? '守出了交情' : '兔子也是肉', score: `八天 ${kg} 斤`, text: `她来的可能超过四成（2 除以 5），守鹿就比抓兔划算。更要紧的是，你守一次，她下回就更敢来。信任是一天天攒的，丢起来比攒起来快。`, more: [['天天抓兔', '16 斤'], ['天天合围', '40 斤'], ['划算的门槛', '四成']] })
}

const RPS = ['石头', '剪刀', '布']
export const mixed: Script = async g => {
  const s = g.s; ground(s)
  const you = s.human('zhu', { x: 520, k: 1.06 }), sb = s.human('sunbin', { x: 1400, k: 1.06, face: -1 })
  const a = tag(s, 800, 420, 84), b = tag(s, 1130, 420, 84)
  const H: number[] = []; let w = 0, l = 0, hit = 0, dice = 0
  const guess = () => {
    if (H.length < 2) return Math.floor(rnd() * 3)
    const c = [0, 0, 0]
    for (let i = 0; i < H.length; i++) { c[H[i]] += .25; if (i > 0 && H[i - 1] === H[H.length - 1]) c[H[i]] += 1; if (i > 1 && H[i - 1] === H[H.length - 1] && H[i - 2] === H[H.length - 2]) c[H[i]] += 1.6 }
    return c.indexOf(Math.max(...c.map(x => x + rnd() * .01).map((x, i) => (x >= Math.max(...c) - .02 ? c[i] : -1))))
  }
  await g.say('lao', '孙膑看人看得准。你们猜二十把拳，他会边玩边记你的习惯。')
  await g.say('sheng', '请。你越有章法，我越省力。', { as: sb })
  for (let i = 1; i <= 20; i++) {
    const p = guess(); let rolled = false
    g.hud(['第几把', `${i}/20`], ['你赢', `${w}`, 'zhu'], ['他赢', `${l}`, 'qing'])
    g.hint(i > 6 ? `他已经猜中了你 ${hit} 次。` : '出什么都行。实在拿不准，就让骰子替你选。')
    let c = await g.pick<number>([{ v: 0, t: '石头' }, { v: 1, t: '剪刀' }, { v: 2, t: '布' }, { v: 3, t: '掷骰子', sub: '三样各三分之一', dye: 'zhu' }])
    if (c === 3) { rolled = true; dice++; c = Math.floor(rnd() * 3) }
    const o = (p + 2) % 3 // 布克石头：0 石头被 2 布克，1 剪刀被 0 石头克，2 布被 1 剪刀克
    H.push(c); if (p === c) hit++
    const r = (o - c + 3) % 3 // 1 我赢（石头对剪刀），2 我输
    if (r === 1) w++; else if (r === 2) l++
    g.play('drum', .7); a.show(RPS[c], DYE.zhu, DYE.bai); b.show(RPS[o], DYE.qing, DYE.bai)
    you.pose(r === 1 ? 'cheer' : r === 2 ? 'sad' : 'stand', .25); sb.pose(r === 2 ? 'proud' : r === 1 ? 'shock' : 'think', .25)
    g.line(r === 2 ? 'sheng' : 'lao', r === 1 ? (rolled ? '骰子赢了一把。' : '你赢了这一把。') : r === 2 ? ['果然。', '我猜你就要出这个。', '又被我等到了。'][i % 3] : '平手，再来。')
    await g.wait(.75)
  }
  const net = w - l, cnt = [0, 1, 2].map(x => H.filter(h => h === x).length), rep = H.filter((h, i) => i && h === H[i - 1]).length
  note('bluff', Math.min(1, Math.max(0, .5 + net / 14)), 3); note('sight', dice > 5 ? 1 : .4, 1)
  await g.end({ good: net >= 0, best: net, title: net > 3 ? '孙膑也读不透你' : net >= 0 ? '没让他占到便宜' : hit > 8 ? '被看穿了' : '手气差了一点', score: `${w} 胜 ${l} 负`, text: `他猜中你 ${hit} 次，纯靠蒙大约是 7 次。${rep < 5 ? `你连出同一招只有 ${rep} 次，真随机大约会有 6 次，人总觉得“刚出过，该换了”，这恰好是破绽。` : ''}要让他无从下手，就得每次独立地三选一。骰子从不看上一把。`, more: [['石头／剪刀／布', cnt.join('／')], ['用了骰子', `${dice} 次`]] })
}

export { swap, halo, plate, word, line, E, RED, GRN }
