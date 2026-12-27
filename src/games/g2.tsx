import { useState } from 'react'
import type { Script } from '../ui/game.tsx'
import { Btn, Slide } from '../ui/kit.tsx'
import type { Thing } from '../engine/stage.ts'
import { DYE, E, ground, line, plate, range, word, INK } from '../shows/kit.ts'
import { note, getSave } from '../store.ts'
import type { HumanId } from '../engine/cast.ts'
import { rnd, sgn, tag } from './g1.tsx'

const THIEF = ['老大', '老二', '老三', '老四', '老五']
function Split({ done, first }: { done: (v: number[]) => void; first: number[] }) {
  const [v, set] = useState(first); const rest = 100 - v.reduce((a, b) => a + b, 0)
  return <div className="ask"><div className="grid2">{v.map((x, i) => <Slide key={i} label={`给${THIEF[i + 1]}`} dye={i % 2 ? 'gold' : 'qing'} min={0} max={100} value={x} fmt={n => `${n} 两`} onChange={n => set(v.map((o, j) => (j === i ? Math.min(n, o + rest) : o)))} />)}</div><Btn big dye="zhu" sfx="gong" onClick={() => done([rest, ...v])}>我留 {rest} 两，就这么分</Btn></div>
}
export const back: Script = async g => {
  const s = g.s; ground(s)
  const ids: HumanId[] = ['bandit', 'boxer', 'thief', 'hunter', 'vendor'], X = [440, 720, 980, 1230, 1480]
  const men = ids.map((id, i) => s.human(id, { x: X[i], k: .86, face: i ? -1 : 1, voice: 'b' + i }))
  const tags = X.map(x => tag(s, x, 300, 46))
  THIEF.forEach((n, i) => s.text(n, { x: X[i], y: 214, size: 40, a: 1, color: i ? INK : DYE.zhuDeep }))
  const next = [-1, 99, 0, 1, 0]
  let give = [20, 20, 20, 20], got = 0, tries = 0
  await g.say('lao', '你是老大，有一百两金子。你先提个分法，五个人一起投票，你自己也算一票。')
  await g.say('lao', '够一半就照办。不够，你被扔下山崖，换老二来分。人人精明，只看自己拿多少。')
  while (tries < 6) {
    tries++
    g.hud(['第几次', `${tries}`], ['要凑', '3 票', 'zhu'])
    g.line('lao', tries === 1 ? '说吧，怎么分？' : '山崖下走一遭，再来。这回怎么分？')
    g.hint(tries > 2 ? '你要是死了，老二会怎么分？他会给老三零两，老四一两，老五零两。谁的票最便宜？' : tries > 1 ? '想想看：你死了以后，每个人能拿到多少？' : '老大想活命，也想多拿。')
    const v = await g.panel<number[]>(ok => <Split done={ok} first={give} />); give = v.slice(1)
    let yes = 0
    for (let i = 0; i < 5; i++) { const y = i === 0 || v[i] > next[i]; yes += y ? 1 : 0; tags[i].show(`${v[i]} 两 ${y ? '行' : '不行'}`, y ? DYE.qing : DYE.zhu, DYE.bai); men[i].pose(y ? 'raise' : 'refuse', .3); g.play(y ? 'coin' : 'rim', .8); await g.wait(.5) }
    if (yes >= 3) { got = v[0]; men[0].pose('cheer'); g.play('gong'); await g.say('jing', `${yes} 票！通过！`, { as: men[0] }); break }
    const no = [1, 2, 3, 4].find(i => v[i] <= next[i] && v[i] > 0) ?? 2
    await g.say('chou', no === 1 ? '你死了，我来分，能拿九十九两。这点钱？不行。' : `你死了，我能拿 ${next[no]} 两。你给 ${v[no]} 两，我凭什么救你？`, { as: men[no] })
    men[0].to({ y: 1500, rot: 0 } as never, .9, E.in); g.play('sad'); await g.wait(1); men[0].set({ y: s.floor }); men.forEach(m => m.pose('stand', .3)); tags.forEach(t => t.hide()); await g.wait(.4)
  }
  note('sight', got >= 97 ? 1 : got >= 80 ? .7 : .2, 3)
  await g.say('lao', got >= 98 ? '九十八两！你从最后一步看起了。' : got ? `活下来了，留了 ${got} 两。其实最多能留九十八两。` : '六次都没活成。答案是 98、0、1、0、1。')
  // 取石子
  tags.forEach(t => t.hide()); men.forEach((m, i) => m.to({ a: i === 0 || i === 2 ? 1 : 0 }, .3)); men[0].to({ x: 420 }, .5); men[2].to({ x: 1500 }, .5)
  s.things.filter(x => 'text' in x && THIEF.includes((x as unknown as { text: string }).text)).forEach(x => x.hide(.2))
  let n = 21, won = false, clean = true
  const coins = range(21).map(i => s.prop('coin', { x: 660 + (i % 7) * 100, y: 380 + Math.floor(i / 7) * 130, k: 1, a: 0, z: 12 }))
  coins.forEach((c, i) => c.show(.2, i * .03))
  await g.say('lao', '加一场。二十一枚铜钱，轮流拿一到三枚，拿到最后一枚的赢。你先。')
  const take = async (k: number) => { for (let i = 0; i < k; i++) { n--; coins[n].to({ y: 200, a: 0 }, .35, E.in); g.play('coin', .7); await g.wait(.2) } g.hud(['还剩', `${n} 枚`, 'zhu']) }
  while (n > 0) {
    g.hud(['还剩', `${n} 枚`, 'zhu']); g.line('lao', '你拿几枚？'); g.hint('倒着想：留几枚给他，他怎么拿都输？')
    const k = await g.pick<number>([1, 2, 3].map(v => ({ v, t: `拿 ${v} 枚`, off: v > n })))
    note('sight', n % 4 === 0 ? .5 : k === n % 4 ? 1 : 0); if (n % 4 && k !== n % 4) clean = false
    await take(k); if (!n) { won = true; break }
    const o = n % 4 || Math.min(n, 1 + Math.floor(rnd() * 3)); g.line('chou', `我拿 ${o} 枚。`); await g.wait(.6); await take(o)
  }
  await g.end({ good: got >= 98 || won, best: got, title: got >= 98 && won ? '先看结局的人' : won ? '铜钱赢了' : got >= 98 ? '九十八两到手' : '再推一遍', score: `分金 ${got} 两，取钱${won ? '赢' : '输'}`, text: `分金的钥匙是：先弄清“你死了以后”每个人拿多少，再比那多给一两。取铜钱的钥匙是四的倍数：第一手拿一枚，剩二十枚，之后他拿几枚，你就凑成四枚。${won && clean ? '你一步都没走错。' : ''}`, more: [['最优分法', '98 0 1 0 1'], ['必胜第一手', '拿 1 枚']] })
}

export const commit: Script = async g => {
  const s = g.s
  s.prop('waves', { x: 960, y: 920, k: 2, z: 2 }).set({ sx: Math.max(1.6, s.W / 1900) })
  const br = s.prop('bridge', { x: 960, y: 640, k: 1.32, z: 3 }), me = s.beast('goat', { x: 560, y: 604, k: 1.3, z: 8 }), op = s.beast('goat2', { x: 1360, y: 604, k: 1.3, z: 8, face: -1 }); void br
  const gapL = s.custom(c => { plate(c, 372, 588, 150, 40, '#f2ac3d', 4, 0.01); for (const x of [380, 440, 500]) line(c, [[x, 596], [x + 14, 700 + x % 60]], DYE.zong, 12) }, {}, 9)
  const gapR = s.custom(c => { plate(c, 1398, 588, 150, 40, '#f2ac3d', 4, 0.01); for (const x of [1410, 1470, 1530]) line(c, [[x, 596], [x - 10, 700 + x % 60]], DYE.zong, 12) }, {}, 9)
  const fog = range(5).map(i => s.prop('cloud', { x: 520 + i * 220, y: 480 + (i % 2) * 80, k: 1.7, z: 20, a: 0 }))
  const a = tag(s, 600, 330), b = tag(s, 1320, 330)
  let sum = 0, rush = 0
  const rounds: { say: string; hint: string; cut?: boolean; opCut?: boolean; fog?: boolean; op: () => number }[] = [
    { say: '头一回上桥。对面的黑羊，脾气说不准。', hint: '两边都冲：各 −9。你冲他让：+3。你让他冲：−1。都让：0。', op: () => .5 },
    { say: '这回，你可以先当着他的面，抽掉自己身后的桥板。抽板花 1 分。', hint: '抽了板，你就退不回去了。他看得见。', cut: true, op: () => .5 },
    { say: '不好，这回是他先抽了板！他退不回去了。', hint: '他已经没有“让”这个选项了。', opCut: true, op: () => 1 },
    { say: '起大雾了。他看不见你在做什么。', hint: '承诺要让对方看见，才有用。', cut: true, fog: true, op: () => .6 },
    { say: '最后一回。这只羊听说过你的名声。', hint: '你之前冲得越多，他越信你不会让。', cut: true, op: () => Math.max(.15, .75 - rush * .2) },
  ]
  await g.say('lao', '独木桥，只够过一只羊。你是左边的白羊，走五回。')
  for (const [i, r] of rounds.entries()) {
    a.hide(); b.hide(); gapL.hide(.1); gapR.hide(.1); fog.forEach(f => f.to({ a: r.fog ? .85 : 0 }, .6))
    me.set({ y: 604, rot: 0 }); op.set({ y: 604, rot: 0 }); me.to({ x: 560, face: 1 }, .4); op.to({ x: 1360, face: -1 }, .4)
    if (r.opCut) { gapR.show(.2); g.play('drum') }
    g.hud(['第几回', `${i + 1}/5`], ['你的得分', sgn(sum), 'zhu']); g.line('lao', r.say); g.hint(r.hint)
    const c = await g.pick<'cut' | 'go' | 'stay'>([...(r.cut ? [{ v: 'cut' as const, t: '抽板再冲', sub: '花 1 分，断退路', dye: 'zhu' as const }] : []), { v: 'go', t: '冲', dye: 'gold' }, { v: 'stay', t: '让', dye: 'qing' }])
    note('dare', c === 'stay' ? 0 : 1); if (i === 2) note('sight', c === 'stay' ? 1 : 0); if (i === 1) note('sight', c === 'cut' ? 1 : .4)
    if (c === 'cut') { sum -= 1; gapL.show(.2); g.play('drum'); await g.wait(.6) }
    if (c !== 'stay') rush++
    const seen = c === 'cut' && !r.fog, go = r.opCut ? true : seen ? false : rnd() < r.op(), mine = c !== 'stay'
    a.show(mine ? '冲' : '让', mine ? DYE.zhu : DYE.qing, DYE.bai); b.show(go ? '冲' : '让', go ? DYE.zhu : DYE.qing, DYE.bai)
    if (mine && go) { me.walk(880, .7, 0, E.in); op.walk(1040, .7, 0, E.in); await g.wait(.7); g.play('gong'); me.to({ y: 1200, rot: -80 }, .9, E.in); op.to({ y: 1200, rot: 80 }, .9, E.in); sum -= 9 }
    else if (mine) { op.walk(1500, .8); me.walk(1180, 1.4); g.play('bell'); sum += 3 }
    else if (go) { me.walk(400, .8); op.walk(740, 1.4); sum -= 1 }
    g.hud(['第几回', `${i + 1}/5`], ['你的得分', sgn(sum), 'zhu'])
    await g.say('lao', mine && go ? (r.fog && c === 'cut' ? '雾里他没看见你抽板，也冲了上来。扑通，扑通。' : r.opCut ? '他想退也退不了。两只羊一起下水。' : '谁也不让，两只羊一起下水。') : mine ? (seen ? '他看见你没了退路，乖乖让开。' : '他让了，你先过桥。') : go ? '你让了，他昂着头过去了。' : '你让，他也让，两只羊客气了一下午。')
  }
  await g.end({ good: sum >= 1, title: sum >= 4 ? '断得漂亮' : sum >= 1 ? '站着过了桥' : '水有点凉', score: `${sgn(sum)} 分`, text: '抽板那一下，你少了一个选项，却让对方改了主意。它有两个条件：真的不能反悔，而且对方看得见。对面先抽了板，就别硬碰。起了雾，抽了也白抽。', more: [['看得见的承诺', '他必让'], ['看不见的承诺', '等于没有']] })
}

export const bargain: Script = async g => {
  const s = g.s; ground(s)
  const tb = s.prop('table', { x: 960, z: 6, k: 1.35 }); void tb
  const you = s.human('zhu', { x: 560, k: 1.04 }), q = s.human('qing', { x: 1370, k: 1.04, face: -1 })
  // 饼：红是你的，绿是她的，虚线外是化掉的
  const pie = s.custom((c, t, v) => { const R = 150 * v('size'), m = v('mine'); c.save(); c.globalAlpha *= .3; c.fillStyle = '#b06a1c'; c.beginPath(); c.arc(960, 470, 150, 0, 7); c.fill(); c.restore(); const a0 = Math.PI / 2, a1 = a0 + Math.PI * 2 * m; for (const [x, y, col] of [[a0, a1, DYE.zhu], [a1, a0 + Math.PI * 2, DYE.qing]] as const) { if (y - x < .01) continue; c.beginPath(); c.moveTo(960, 470); c.arc(960, 470, R, x, y); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke() } void t }, { a: 1, size: 1, mine: .5 }, 12)
  let tot = 0; const hud = (n: string) => g.hud(['第几场', n], ['吃到的饼', `${Math.round(tot * 10) / 10} 块`, 'zhu'])
  hud('1/3'); await g.say('lao', '第一场。一张饼十块，你来开价，只有一次机会。她点头就分，她摇头，全喂狗。')
  let v = await g.slide({ label: '分给阿青', min: 0, max: 10, value: 5, fmt: n => `${n} 块`, ok: '就这么分', onMove: n => pie.to({ mine: 1 - n / 10 }, .2) })
  note('coop', Math.min(1, v / 5)); note('sight', v === 3 || v === 4 ? 1 : .4)
  const p1 = [0, .12, .45, .85, .97][v] ?? 1
  if (rnd() < p1) { tot += 10 - v; q.pose('offer'); g.play('coin'); hud('1/3'); await g.say('qing', v >= 5 ? '大方！成交。' : v >= 3 ? '行吧，成交。' : '……算了，有总比没有强。', { as: q }) }
  else { q.pose('refuse'); pie.to({ a: 0 }, .4); g.play('sad'); await g.say('qing', v ? `${v} 块？打发谁呢！喂狗！` : '一块都没有？我宁可喂狗！', { as: q }) }
  pie.to({ a: 1, mine: .2 }, .4); q.pose('point'); hud('2/3')
  await g.say('lao', '第二场，换她开价。')
  g.line('qing', '你两块，我八块。爱要不要。'); g.hint('拒绝的话，谁都没得吃。')
  const ac = await g.pick<boolean>([{ v: true, t: '收下两块', dye: 'gold' }, { v: false, t: '不要，喂狗', dye: 'zhu' }])
  note('grit', ac ? 0 : 1, 2); if (ac) tot += 2; g.play(ac ? 'coin' : 'drum'); you.pose(ac ? 'sad' : 'proud'); if (!ac) q.pose('shock'); hud('2/3')
  await g.say('lao', ac ? '算账的话，两块比没有强。可心里那口气，也是收益。' : '你花了两块饼，买了一口气。实验里很多人跟你一样。')
  // 轮流出价
  let left = 1; const d = .85, fair = d / (1 + d); q.pose('stand'); you.pose('stand'); pie.to({ a: 1, mine: .5, size: 1 }, .4); hud('3/3')
  await g.say('lao', '第三场，可以还价。只是每还一轮，饼就化掉一成半。')
  let done = false, conc = .3
  for (let r = 1; r <= 4 && !done; r++) {
    g.line('lao', `饼还剩 ${Math.round(left * 100)}%。你开价。`); g.hint('她也在算：现在点头，还是等下一轮？')
    v = await g.slide({ label: '分给阿青', min: 0, max: 100, step: 5, value: 45, fmt: n => `${n}%`, ok: '开价', onMove: n => pie.to({ mine: 1 - n / 100 }, .15) })
    if (v / 100 >= fair - .06 - rnd() * .04) { tot += (1 - v / 100) * left * 10; done = true; q.pose('offer'); g.play('gong'); await g.say('qing', '成交。再拖下去，都是渣了。', { as: q }); break }
    left *= d; pie.to({ size: Math.sqrt(left) }, .5); q.pose('refuse'); g.play('rim'); await g.say('qing', '不成。', { as: q })
    conc = Math.min(.48, conc + .07); pie.to({ mine: conc }, .3); g.line('qing', `我说，你拿 ${Math.round(conc * 100)}%，我拿 ${100 - Math.round(conc * 100)}%。`); g.hint(`饼还剩 ${Math.round(left * 100)}%。`)
    const ok = await g.pick<boolean>([{ v: true, t: '成交', dye: 'qing' }, { v: false, t: '再还价', sub: '饼再化一成半', dye: 'gold' }])
    note('grit', ok ? .2 : .9, .7); if (ok) { tot += conc * left * 10; done = true; g.play('gong') } else { left *= d; pie.to({ size: Math.sqrt(left) }, .5) }
  }
  if (!done) await g.say('lao', '饼化光了，谁也没吃着。')
  hud('3/3')
  await g.end({ good: tot >= 11, title: tot >= 13.5 ? '谈判老手' : tot >= 11 ? '没白开口' : '饼凉了', score: `一共 ${tot.toFixed(1)} 块`, text: '一锤子买卖里，太小气会被掀桌子，因为公道也是收益。能还价时，两边都怕饼化掉，第一轮就该谈拢。每轮剩八成五，先开口的人按理论能拿到大约五成四。', more: [['第三场的理论价', '你 54%，她 46%'], ['每拖一轮', '少一成半']] })
}

type Mind = (me: ('c' | 'd')[], you: ('c' | 'd')[]) => 'c' | 'd'
const MINDS: Record<string, { name: string; f: Mind; tell: string }> = {
  tft: { name: '以牙还牙', f: (_m, y) => y[y.length - 1] ?? 'c', tell: '你上回怎么做，他这回就怎么做。' },
  grim: { name: '记仇到底', f: (_m, y) => (y.includes('d') ? 'd' : 'c'), tell: '你只要得罪过他一次，他就再也不回头。' },
  bad: { name: '永远背叛', f: () => 'd', tell: '从头到尾，他没安过好心。' },
  good: { name: '老好人', f: () => 'c', tell: '你怎么对他，他都合作。' },
}
export const repeat: Script = async g => {
  const s = g.s; ground(s)
  s.prop('house', { x: 420, z: 2, k: 1.15, a: .8 }); s.prop('house', { x: 1500, z: 2, k: 1.15, a: .8 })
  const you = s.human('zhu', { x: 600, k: .92 })
  const order = ['tft', 'grim', 'bad', 'good'].sort(() => rnd() - .5), who: HumanId[] = ['qing', 'dealer', 'nanguo', 'monk'], nick = ['阿青', '王掌柜', '赵六', '小和尚']
  let sum = 0, right = 0; const T = 7
  let H: [('c' | 'd')[], ('c' | 'd')[]] = [[], []]
  s.custom((c, t) => { void t; word(c, '他', 680, 262, 36, DYE.qingDeep); word(c, '你', 680, 344, 36, DYE.zhuDeep); H[1].forEach((x, i) => { plate(c, 724 + i * 76, 230, 64, 62, x === 'c' ? DYE.qing : INK, 9); word(c, x === 'c' ? '合' : '叛', 756 + i * 76, 262, 36, DYE.bai) }); H[0].forEach((x, i) => { plate(c, 724 + i * 76, 312, 64, 62, x === 'c' ? DYE.zhu : INK, 9); word(c, x === 'c' ? '合' : '叛', 756 + i * 76, 344, 36, DYE.bai) }) }, { a: 1 }, 30)
  await g.say('lao', '四位邻居，每位跟你打七天交道。各人有各人的脾气，看你摸不摸得透。')
  for (const [k, id] of order.entries()) {
    H = [[], []]; const o = s.human(who[k], { x: 1900, k: .92, face: -1 }); o.walk(1320, .9)
    await g.say('lao', `${['头一位', '第二位', '第三位', '最后一位'][k]}，${nick[k]}。`)
    for (let d = 1; d <= T; d++) {
      g.hud(['第几位', `${k + 1}/4`], ['第几天', `${d}/7`], ['总分', `${sum}`, 'zhu']); g.line('lao', '今天怎么待他？'); g.hint('都合作各 3 分，背叛合作的人得 5 分，被背叛 0 分，都背叛各 1 分。')
      const c = await g.pick<'c' | 'd'>([{ v: 'c', t: '合作', dye: 'qing' }, { v: 'd', t: '背叛', dye: 'zhu' }]), r = MINDS[id].f(H[1], H[0])
      note('coop', c === 'c' ? 1 : 0, .5); if (H[1][d - 2] === 'd') note('grit', c === 'd' ? 1 : 0, .7)
      H[0].push(c); H[1].push(r); const p = c === 'c' ? (r === 'c' ? 3 : 0) : r === 'c' ? 5 : 1; sum += p
      g.play(r === 'c' ? 'coin' : 'drum', .6); you.pose(p >= 3 ? 'proud' : 'sad', .25); o.pose(r === 'c' ? 'offer' : 'refuse', .25)
      g.line('lao', `${c === 'c' ? '你合作' : '你背叛'}，他${r === 'c' ? '合作' : '背叛'}，得 ${p} 分。`); await g.wait(.7)
    }
    g.line('lao', `${nick[k]}是哪种脾气？`); g.hint('翻翻上面这七天的账。')
    const gs = await g.pick<string>(Object.entries(MINDS).map(([v, m]) => ({ v, t: m.name })))
    const amb = MINDS[gs].f && H[0].every((_, i) => MINDS[gs].f(H[1].slice(0, i), H[0].slice(0, i)) === H[1][i])
    if (gs === id) { right++; g.play('bell') } else g.play('sad', .6)
    await g.say('lao', gs === id ? `猜对了，是“${MINDS[id].name}”。${MINDS[id].tell}` : amb ? `其实是“${MINDS[id].name}”。不过你这七天没试探过，确实分不出来。` : `不对，是“${MINDS[id].name}”。${MINDS[id].tell}`)
    o.walk(1900, .8); setTimeout(() => s.remove(o as Thing), 900)
  }
  await g.end({ good: sum >= 62, title: sum >= 74 ? '街坊里的明白人' : sum >= 62 ? '会过日子' : '冤家不少', score: `${sum} 分，猜中 ${right} 位`, text: '对以牙还牙和记仇的人，好好合作最划算。对永远背叛的人，早点止损。对老好人，背叛确实占便宜，这也说明一味善良站不住，它会养出占便宜的人。', more: [['对以牙还牙一直合作', '21 分'], ['对永远背叛一直合作', '0 分']] })
}
void getSave
