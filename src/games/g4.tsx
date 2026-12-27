import { useState } from 'react'
import type { Script } from '../ui/game.tsx'
import { Btn, Slide } from '../ui/kit.tsx'
import { DYE, E, ground, halo, line, plate, range, word, INK, RED, GRN } from '../shows/kit.ts'
import { note } from '../store.ts'
import type { HumanId } from '../engine/cast.ts'
import { rnd, sgn, shuffle, tag } from './g1.tsx'

export const auction: Script = async g => {
  const s = g.s; ground(s)
  halo(s, () => [1130, 560, 260, .8]); s.prop('table', { x: 1130, z: 6, k: 1.1 })
  const jade = s.prop('jade', { x: 1130, y: 590, k: .95, z: 7 }), jar = s.prop('jar', { x: 1130, y: 700, k: .95, z: 7, a: 0 })
  const A: HumanId[] = ['zhu', 'hunter', 'qing'], X = [470, 690, 900], men = A.map((id, i) => s.human(id, { x: X[i], k: .86 })), dl = s.human('dealer', { x: 1450, k: .98, face: -1, voice: 'sheng' })
  const tags = X.map(x => tag(s, x, 300, 46)); let sum = 0, over = 0
  const round = async (i: number, kind: 1 | 2 | 3) => {
    tags.forEach(t => t.hide()); men.forEach(m => m.pose('stand', .3))
    const V = 40 + Math.round(rnd() * 80), v = kind === 3 ? V : 20 + Math.round(rnd() * 80)
    const est = kind === 3 ? Math.max(10, V + Math.round((rnd() - .5) * 70)) : v
    const o = [0, 1].map(() => kind === 3 ? Math.max(5, Math.round((V + (rnd() - .5) * 70) - 14)) : (x => Math.round(kind === 1 ? x * .667 : x))(10 + rnd() * 90))
    g.hud(['第几件', `${i}/8`], ['规矩', kind === 1 ? '付自己写的' : kind === 2 ? '付第二高的' : '付自己写的'], ['你净赚', sgn(sum), 'zhu'])
    g.line('zhu', kind === 3 ? `我估摸着，罐里大概有 ${est} 文。` : `这块玉璧，在我心里值 ${v}。`)
    g.hint(kind === 1 ? '赢了付你写的数。写真心价，赢了也白赢。' : kind === 2 ? '赢了只付第二高的数。' : '罐里多少钱，对谁都一样。每个人估的都有误差，上下差到 35。')
    const b = await g.slide({ label: '你写多少', min: 0, max: 150, value: Math.round(est * (kind === 2 ? .8 : .9)), ok: '封好，投出去', fmt: n => `${n}` })
    if (b > est) over++; note('dare', b > est * (kind === 1 ? .85 : 1.02) ? 1 : .3, .6); if (kind === 2) note('sight', Math.abs(b - v) <= 2 ? 1 : .3, 1)
    const all = [b, ...o], w = all.indexOf(Math.max(...all)); all.forEach((x, j) => tags[j].show(String(x), j === w ? DYE.zhu : DYE.huang, j === w ? DYE.bai : INK)); g.play('drum'); await g.wait(.6)
    const price = kind === 2 ? [...all].sort((x, y) => y - x)[1] : all[w]
    men[w].pose('cheer', .3); dl.pose('offer', .3)
    if (w === 0) { const p = v - price; sum += p; g.play(p >= 0 ? 'coin' : 'sad'); g.hud(['第几件', `${i}/8`], ['规矩', kind === 2 ? '付第二高的' : '付自己写的'], ['你净赚', sgn(sum), 'zhu']); await g.say('lao', kind === 3 ? `你赢了，付 ${price}。罐里其实是 ${V} 文，${p >= 0 ? `赚 ${p}` : `亏 ${-p}`}。` : `你赢了，付 ${price}，${p > 0 ? `净赚 ${p}` : p ? `倒亏 ${-p}` : '不赚不亏'}。`) }
    else await g.say('lao', kind === 3 ? `别人出 ${price} 买走了。罐里其实是 ${V} 文，${price > V ? '他亏了。' : '他赚了。'}` : kind === 2 && v > price ? `被别人 ${price} 买走了。你心里值 ${v}，写真心价本来能赢。` : `被别人拿走了，付 ${price}。`)
  }
  await g.say('lao', '八件东西，你和两位客人写价投标。买贵了会亏，不买不亏。')
  await g.say('sheng', '头三件，价高者得，付自己写的价。', { as: dl }); for (let i = 1; i <= 3; i++) await round(i, 1)
  await g.say('sheng', '接下来三件，还是价高者得，只付第二高的价。', { as: dl }); for (let i = 4; i <= 6; i++) await round(i, 2)
  jade.hide(.3); jar.show(.3); await g.say('sheng', '最后两件，是一罐铜钱。里头多少，我也不说。', { as: dl }); for (let i = 7; i <= 8; i++) await round(i, 3)
  await g.end({ good: sum > 0, best: sum, title: sum >= 60 ? '会买的' : sum > 0 ? '没花冤枉钱' : '赢家的诅咒', score: `净赚 ${sgn(sum)}`, text: `付自己写的价时，三个人竞价，理论上写真心价的三分之二。付第二高的价时，写真心价就是最好的打法，一分也不用猜。买铜钱罐时，要先假设“我赢了，说明我估高了”，再往下压。${over ? `你有 ${over} 次写得比自己的估价还高。` : ''}`, more: [['付自己写的', '写真心价的 2/3'], ['付第二高的', '写真心价'], ['一罐铜钱', '比估计再低一截']] })
}

// ---- 月老 ----
interface Lv { m: [string, HumanId, number[]][]; w: [string, HumanId, number[]][] }
const LV: Lv[] = [
  { m: [['阿朱', 'zhu', [0, 1, 2]], ['苏秀才', 'suqin', [0, 2, 1]], ['小武', 'hunter', [1, 0, 2]]], w: [['小青', 'qing', [1, 0, 2]], ['小红', 'hong', [0, 2, 1]], ['小黄', 'huang', [0, 1, 2]]] },
  { m: [['阿朱', 'zhu', [0, 1, 2]], ['苏秀才', 'suqin', [1, 2, 0]], ['小武', 'hunter', [1, 0, 2]]], w: [['小青', 'qing', [1, 2, 0]], ['小红', 'hong', [2, 0, 1]], ['小黄', 'huang', [0, 1, 2]]] },
  { m: [['阿朱', 'zhu', [0, 1, 2, 3]], ['苏秀才', 'suqin', [0, 2, 1, 3]], ['小武', 'hunter', [1, 0, 3, 2]], ['老南', 'nanguo', [0, 1, 3, 2]]], w: [['小青', 'qing', [2, 3, 1, 0]], ['小红', 'hong', [0, 1, 2, 3]], ['小黄', 'huang', [3, 1, 0, 2]], ['小翠', 'qing', [1, 0, 3, 2]]] },
]
export const blocking = (l: { m: number[][]; w: number[][] }, mt: number[]): [number, number] | null => {
  const wt = mt.reduce<number[]>((a, w, m) => ((a[w] = m), a), [])
  for (let m = 0; m < mt.length; m++) for (const w of l.m[m]) { if (w === mt[m]) break; if (l.w[w].indexOf(m) < l.w[w].indexOf(wt[w])) return [m, w] }
  return null
}
function Pair({ lv, done, onSet }: { lv: Lv; done: (v: number[]) => void; onSet: (v: number[]) => void }) {
  const [mt, set] = useState<number[]>(lv.m.map(() => -1)), [sel, pick] = useState<number | null>(null)
  const tie = (w: number) => { if (sel === null) { const m = mt.indexOf(w); if (m >= 0) { const n = [...mt]; n[m] = -1; set(n); onSet(n) } return } const n = mt.map((x, i) => (i === sel ? w : x === w ? -1 : x)); set(n); onSet(n); const nx = n.indexOf(-1); pick(nx < 0 ? null : nx) }
  return <div className="ask"><div className="pairs"><div><p>公子们心里的次序</p>{lv.m.map(([n, , p], i) => <button key={n} type="button" className={`pcard zhu ${sel === i ? 'on' : ''}`} aria-pressed={sel === i} onClick={() => pick(i)}><b>{n}</b><span>{p.map(x => <i key={x} className={mt[i] === x ? 'got' : ''}>{lv.w[x][0]}</i>)}</span></button>)}</div>
    <div><p>姑娘们心里的次序</p>{lv.w.map(([n, , p], i) => <button key={n} type="button" className={`pcard qing ${mt.includes(i) ? 'tied' : ''}`} onClick={() => tie(i)}><b>{n}</b><span>{p.map(x => <i key={x} className={mt[x] === i ? 'got' : ''}>{lv.m[x][0]}</i>)}</span></button>)}</div></div>
    <Btn big dye="zhu" sfx="gong" disabled={mt.includes(-1)} onClick={() => done(mt)}>{mt.includes(-1) ? '先点公子，再点姑娘，牵上红线' : '系紧红线'}</Btn></div>
}
export const match: Script = async g => {
  const s = g.s; s.tones[0] = { t: 0, from: 'moon', to: 'moon' }; ground(s)
  halo(s, () => [960, 300, 360, .8], '255,255,236'); s.prop('moon', { x: 960, y: 270, k: 1.1, z: 1, a: .7 })
  let fail = 0, lvl = 0
  await g.say('lao', '你来当一回月老。每个人心里都有一份名单，越靠前越喜欢。')
  await g.say('lao', '配完以后，要是有两个人都更想要对方，他俩就会私奔。三关，都得配稳。')
  for (const [i, lv] of LV.entries()) {
    const n = lv.m.length, y = (j: number) => (n === 4 ? 330 + j * 168 : 360 + j * 230), k = n === 4 ? .3 : .4
    const M = lv.m.map(([, id], j) => s.human(id, { x: 620, y: y(j), k, z: 10, rods: false })), W = lv.w.map(([, id], j) => s.human(id, { x: 1300, y: y(j), k, face: -1, z: 10, rods: false }))
    let cur: number[] = lv.m.map(() => -1), bad: [number, number] | null = null
    const ln = s.custom((c, t) => { lv.m.forEach(([nm], j) => word(c, nm, 500, y(j) - 90, 36, RED)); lv.w.forEach(([nm], j) => word(c, nm, 1420, y(j) - 90, 36, GRN)); cur.forEach((w, m) => { if (w < 0) return; const y1 = y(m) - 90, y2 = y(w) - 90; c.strokeStyle = DYE.zhu; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(680, y1); c.bezierCurveTo(850, y1 + 50 + Math.sin(t * 2 + m) * 8, 1070, y2 + 50, 1240, y2); c.stroke() }); if (bad) line(c, [[680, y(bad[0]) - 90], [1240, y(bad[1]) - 90]], INK, 7, 1, [18, 16]) }, { a: 1 }, 8)
    g.hud(['第几关', `${i + 1}/3`], ['私奔', `${fail} 次`, 'zhu'])
    let ok = false
    while (!ok) {
      g.line('lao', bad ? '再配一回。' : `第${['一', '二', '三'][i]}关。`); g.hint(fail > 2 ? '试试“提亲”的办法：公子都先找最喜欢的，姑娘只留最中意的一位，被拒的去找下一位。' : '先点一位公子，再点一位姑娘。')
      const mt = await g.panel<number[]>(done => <Pair lv={lv} done={done} onSet={v => { cur = v; bad = null }} />)
      cur = mt; bad = blocking({ m: lv.m.map(x => x[2]), w: lv.w.map(x => x[2]) }, mt)
      if (!bad) { ok = true; lvl++; g.play('gong'); [...M, ...W].forEach(h => h.pose('cheer', .4)); await g.say('lao', '红线系紧了，谁也不想跑。') }
      else { fail++; g.play('sad'); const [m, w] = bad; M[m].pose('raise', .3); W[w].pose('raise', .3); g.hud(['第几关', `${i + 1}/3`], ['私奔', `${fail} 次`, 'zhu']); await g.say('lao', `坏了！${lv.m[m][0]}和${lv.w[w][0]}，都觉得对方比自己现在这位好。今晚就私奔了。`); M[m].pose('stand'); W[w].pose('stand') }
    }
    ;[...M, ...W, ln].forEach(x => x.hide(.3)); await g.wait(.4)
  }
  note('sight', fail === 0 ? 1 : fail < 3 ? .7 : .3, 3); note('coop', .8, 1)
  await g.end({ good: true, best: lvl, title: fail === 0 ? '一线都没断' : fail < 4 ? '合格的月老' : '跑了几对，总算配稳', score: `三关过，私奔 ${fail} 次`, text: '检查一盘匹配稳不稳，只要挨个问：你更喜欢的那几位，里面有没有人也更喜欢你？没有，就稳。让一方按名单提亲，另一方手里只留最好的，走到没人被拒，自然就稳了。' })
}

function Cut({ names, total, first, ok, alt, done, unit }: { names: string[]; total: number; first: number[]; ok: string; alt?: string; done: (v: number[] | null) => void; unit: string }) {
  const [v, set] = useState(first), rest = total - v[0] - v[1], cap = (x: number, o: number) => Math.min(x, total - o)
  return <div className="ask"><div className="grid2"><Slide label={names[0]} dye="zhu" min={0} max={total} value={v[0]} fmt={n => `${n} ${unit}`} onChange={n => set([cap(n, v[1]), v[1]])} /><Slide label={names[1]} dye="qing" min={0} max={total} value={v[1]} fmt={n => `${n} ${unit}`} onChange={n => set([v[0], cap(n, v[0])])} /></div><p className="rest">{names[2]}拿剩下的 <b>{rest}</b> {unit}</p><div className="sticks"><Btn big dye="zhu" sfx="clap" onClick={() => done([...v, rest])}>{ok}</Btn>{alt && <Btn big dye="ink" sfx="clap" onClick={() => done(null)}>{alt}</Btn>}</div></div>
}
export const shapley: Script = async g => {
  const s = g.s; ground(s)
  const fl = [0, 1, 2].map(i => s.prop(i === 1 ? 'flagQ' : 'flag', { x: 640 + i * 230, z: 3, k: 1.1 })), su = s.human('suqin', { x: 480, k: 1 }), zy = s.human('nanguo', { x: 1900, k: .96, face: -1, voice: 'chou' })
  const nm = ['赵', '魏', '韩'].map((t, i) => s.text(t, { x: 690 + i * 230, y: 548, size: 60, a: 1, color: DYE.bai, z: 9 })); void nm
  const tags = [0, 1, 2].map(i => tag(s, 690 + i * 230, 390, 48)); let ok = 0, tries = 0
  const names = ['赵国', '魏国', '韩国'], v: [number[], number][] = [[[0], 6], [[1], 0], [[2], 0], [[0, 1], 12], [[0, 2], 12], [[1, 2], 6]]
  g.hud(['第几局', '1/3'], ['办成', '0', 'zhu'])
  await g.say('lao', '你是苏秦。三国联手，一共能得二十四座城。分得不好，就有人单飞。')
  g.hint('赵单干得 6，魏、韩单干得 0。赵带上一家得 12，魏韩联手得 6。')
  for (;;) {
    tries++; g.line('lao', '二十四座城，怎么分？'); const x = (await g.panel<number[] | null>(d => <Cut names={names} total={24} first={[8, 8]} unit="城" ok="就这么分" done={d} />))!
    x.forEach((n, i) => tags[i].show(`${n} 城`, i === 1 ? DYE.qing : DYE.zhu, DYE.bai)); const b = v.find(([c, w]) => c.reduce((a, i) => a + x[i], 0) < w); await g.wait(.4)
    if (!b) { ok++; g.play('gong'); su.pose('cheer'); await g.say('lao', `没有哪一伙单干能拿更多。这个分法在“核”里。${x.join() === '12,6,6' ? '而且正好是沙普利值！' : '按贡献平均算的沙普利值，是 12、6、6。'}`); break }
    g.play('sad'); b[0].forEach(i => fl[i].to({ rot: 24 }, .4)); await g.say('jing', `${b[0].map(i => names[i]).join('和')}说：我们自己干能得 ${b[1]} 座，跟着你才 ${b[0].reduce((a, i) => a + x[i], 0)} 座。走了！`); b[0].forEach(i => fl[i].to({ rot: 0 }, .4))
  }
  note('sight', tries === 1 ? 1 : .5, 2); tags.forEach(t => t.hide()); su.pose('stand'); g.hud(['第几局', '2/3'], ['办成', `${ok}`, 'zhu'])
  await g.say('lao', '第二局，拼车。三位顺路回家，单独叫车分别要 6、12、42 文，拼一辆只要 42 文。')
  g.line('lao', '车钱怎么摊，才没人抱怨？'); g.hint('头一段路三个人都坐，中间一段两个人坐，最后一段只有一个人坐。')
  for (;;) {
    const c = await g.pick<number>([{ v: 0, t: '一人 14 文', sub: '平摊' }, { v: 1, t: '4.2、8.4、29.4', sub: '按各自车费的比例' }, { v: 2, t: '2、5、35', sub: '每段路由坐的人平分' }])
    if (c === 2) { ok++; g.play('gong'); await g.say('lao', '头 6 文三人平分，中间 6 文两人平分，最后 30 文归最远的那位。这就是沙普利值。'); break }
    g.play('sad'); await g.say('chou', c === 0 ? '最近的那位不干了：我自己叫车才 6 文，凭什么掏 14？' : '前两位一合计：我俩单独拼一辆只要 12 文，现在要掏 12.6。不拼了。')
  }
  g.hud(['第几局', '3/3'], ['办成', `${ok}`, 'zhu']); zy.walk(1430, 1)
  await g.say('lao', '第三局。三国投票分一百两，两票就算通过。张仪也来了。'); g.hint('任意两国联手，就能把一百两全分掉。')
  let t3 = 0; for (;;) {
    g.line('lao', '你来提个分法，让谁也不想翻脸。'); const x = await g.panel<number[] | null>(d => <Cut names={names} total={100} first={[34, 33]} unit="两" ok="就这么分" alt="怎么分都不稳" done={d} />)
    if (!x) { ok++; note('sight', 1, 2); g.play('gong'); await g.say('lao', '看穿了。任意两家都能联手拿走全部，所以怎么分都有两家想翻脸。这叫“核是空的”。'); break }
    t3++; x.forEach((n, i) => tags[i].show(`${n} 两`, i === 1 ? DYE.qing : DYE.zhu, DYE.bai)); const mx = x.indexOf(Math.max(...x)), [p, q] = [0, 1, 2].filter(i => i !== mx), sp = x[mx]; zy.pose('whisper'); g.play('rim')
    await g.say('chou', `${names[p]}、${names[q]}，甩掉${names[mx]}，他那 ${sp} 两你俩平分，如何？`, { as: zy }); await g.say('lao', '两票通过，你的分法作废。'); if (t3 >= 4) { await g.say('lao', '其实怎么分都会这样。这一局没有稳当的分法。'); break }
  }
  await g.end({ good: ok >= 3 && tries <= 3, title: ok >= 3 ? '六国的账房' : '功劳难算', score: `办成 ${ok}/3`, text: '第一局问的是牢不牢靠，答案是一整片分法，叫核。第二局问的是公不公道，答案只有一个，叫沙普利值。第三局里，公道的分法是各拿三分之一，可它留不住人。公道和牢靠，是两件事。' })
}

export const design: Script = async g => {
  const s = g.s; ground(s)
  const y = s.human('yanzi', { x: 470, k: 1, voice: 'sheng' }); let ok = 0, first = 0
  type Case = { q: string; set: () => { hide: (d?: number) => unknown }[]; o: { t: string; sub: string; r: string; good?: boolean }[]; why: string }
  const cs: Case[] = [
    { q: '两个孩子分一张饼，天天吵谁的大。', set: () => [s.human('child', { x: 860, k: 1 }), s.human('child', { x: 1380, k: 1, face: -1 }), s.prop('cake', { x: 1120, y: 730, k: 1, z: 12 })], o: [{ t: '大人来切', sub: '切完一人一块', r: '两个都说大人偏心，吵得更凶。' }, { t: '一个切，另一个先挑', sub: '切的人拿剩下的', r: '切的那个趴在桌上量了半天，切得一模一样。', good: true }, { t: '谁先抢到归谁', sub: '各凭本事', r: '饼碎了一地。' }], why: '切匀，是为了自己。' },
    { q: '城里闹老鼠，官府要出个告示。', set: () => [s.human('vendor', { x: 960, k: .95 }), s.human('thief', { x: 1330, k: .95, face: -1 })], o: [{ t: '交一条鼠尾，赏一文', sub: '多劳多得', r: '后院里，家家养起了老鼠。剪了尾巴，还放回去接着生。' }, { t: '查到老鼠，整条街受罚', sub: '重罚之下', r: '再也没有人报告老鼠。老鼠倒是更多了。' }, { t: '每月突击查，没有老鼠的街免税', sub: '奖励结果', r: '街坊自己组队堵鼠洞，谁家也不敢养。', good: true }], why: '奖什么，就会长出什么。奖尾巴，长尾巴。' },
    { q: '买军粮。两家粮商，谁也不肯说自己的本钱。', set: () => [s.human('dealer', { x: 930, k: .98 }), s.human('nanguo', { x: 1340, k: .95, face: -1 })], o: [{ t: '各报本钱，加一成付', sub: '按本钱算', r: '两家的本钱，一夜之间都翻了倍。' }, { t: '价低者得，按另一家的报价付', sub: '第二低价', r: '两家一琢磨，照实报最划算。便宜的那家得了生意，还多赚一点。', good: true }, { t: '价低者得，付自己报的', sub: '第一低价', r: '两家都往上抬，抬多少全靠猜，有一回贵的那家反倒中了标。' }], why: '付多少由别人决定，自己就没必要撒谎。' },
    { q: '村塾里，总有家长很晚才来接孩子。', set: () => [s.human('child', { x: 900, k: 1 }), s.human('sunbin', { x: 1300, k: 1, face: -1 })], o: [{ t: '晚来一次，罚两文', sub: '小惩大诫', r: '晚来的更多了。原来只是不好意思，现在成了花两文买半个时辰。' }, { t: '贴出守时榜，最早的先挑节礼', sub: '看得见的名声', r: '家长们互相看着榜，来得一天比一天早。', good: true }, { t: '不管，等着就是', sub: '以和为贵', r: '先生每天等到掌灯。' }], why: '罚得太轻，等于明码标价。真有人在幼儿园试过，迟到翻了倍。' },
  ]
  await g.say('sheng', '四桩麻烦事，请你来定规矩。记住，人人都会替自己打算。', { as: y })
  for (const [i, c] of cs.entries()) {
    const th = c.set(); let n = 0; g.hud(['第几桩', `${i + 1}/4`], ['一次定准', `${first}`, 'zhu']); const opts = shuffle(c.o); const used = new Set<string>()
    for (;;) {
      n++; g.line('sheng', n === 1 ? c.q : '规矩坏了。换一条。'); g.hint('先想一想：最会算计的人，会怎么钻这条规矩？')
      const o = await g.pick(opts.map(x => ({ v: x, t: x.t, sub: x.sub, off: used.has(x.t) }))); used.add(o.t); g.play(o.good ? 'gong' : 'sad'); y.pose(o.good ? 'proud' : 'shock')
      await g.say('lao', o.r); if (o.good) { ok++; if (n === 1) first++; note('sight', n === 1 ? 1 : .4, 1.2); await g.say('sheng', c.why, { as: y }); break } y.pose('think')
    }
    th.forEach(x => x.hide(.3)); y.pose('stand'); await g.wait(.3)
  }
  await g.end({ good: first >= 3, title: first === 4 ? '晏子也点头' : first >= 3 ? '会写戏的人' : '规矩总被钻', score: `一次定准 ${first}/4`, text: '四桩事背后是同一个办法：先写下你想要的结局，再问“一个只为自己打算的人，会不会恰好走到这里”。会，就叫激励相容。不会，换一条，别去怪人。' })
}

const CITY = [['山城', DYE.qing], ['水城', DYE.dian], ['平城', DYE.huang]] as const
export const vote: Script = async g => {
  const s = g.s; ground(s)
  const k = s.human('king', { x: 450, k: .98, voice: 'jing' }); let ok = 0
  let br: { a: number; b: number; w?: number; f?: number } | null = null, tbl = false, mode = 0
  const cell = (c: CanvasRenderingContext2D, i: number, x: number, y: number, w = 130) => { plate(c, x - w / 2, y - 34, w, 68, CITY[i][1], 10); word(c, CITY[i][0], x, y, 40, i === 2 ? INK : DYE.bai) }
  s.custom(c => {
    if (mode === 0) { [['甲', [0, 1, 2]], ['乙', [1, 2, 0]], ['丙', [2, 0, 1]]].forEach(([n, p], i) => { const x = 720 + i * 170; word(c, n as string, x, 216, 42); (p as number[]).forEach((q, j) => cell(c, q, x, 280 + j * 78)) }); if (br) { const y1 = 590, y2 = 700, r = 3 - br.a - br.b; cell(c, br.a, 760, y1); cell(c, br.b, 760, y2); if (br.w !== undefined) { line(c, [[830, y1], [880, y1], [880, 645], [910, 645]]); line(c, [[830, y2], [880, y2], [880, 645]]); cell(c, br.w, 990, 645); cell(c, r, 990, 760); } if (br.f !== undefined) { line(c, [[1060, 645], [1120, 645], [1120, 700], [1150, 700]]); line(c, [[1060, 760], [1120, 760], [1120, 700]]); cell(c, br.f, 1250, 700, 180) } } }
    else if (tbl) { const N = [['8 户', ['舞龙', '唱戏', '赛船']], ['7 户', ['赛船', '唱戏', '舞龙']], ['6 户', ['唱戏', '赛船', '舞龙']]] as const, C: Record<string, string> = { 舞龙: DYE.zhu, 赛船: DYE.dian, 唱戏: DYE.qing }; N.forEach(([n, p], i) => { const x = 780 + i * 240; word(c, n, x, 260, 50); p.forEach((q, j) => { plate(c, x - 90, 310 + j * 104, 180, 86, C[q], 12); word(c, q, x, 353 + j * 104, 50, DYE.bai) }) }); word(c, '从上到下，越靠前越想要', 1020, 660, 34) }
  }, { a: 1 }, 20)
  const beat = (a: number, b: number) => ((b - a + 3) % 3 === 1 ? a : b)
  await g.say('lao', '你是管议程的内侍。三位大臣各有偏好，国王让他们两两表决。谁先谁后，你说了算。')
  for (const [i, t] of shuffle([0, 1, 2]).entries()) {
    br = null; g.hud(['第几道旨意', `${i + 1}/6`], ['办成', `${ok}`, 'zhu']); g.line('jing', `朕想迁到${CITY[t][0]}。你去安排，别让人看出来。`); g.hint('山城胜水城，水城胜平城，平城胜山城，都是二比一。')
    const [a, b] = await g.pick<[number, number]>([[0, 1], [1, 2], [2, 0]].map(([a, b]) => ({ v: [a, b] as [number, number], t: `先比${CITY[a][0]}和${CITY[b][0]}`, sub: `胜者再对${CITY[3 - a - b][0]}` })))
    br = { a, b }; await g.wait(.5); const w = beat(a, b); br.w = w; g.play('drum'); await g.wait(.8); const f = beat(w, 3 - a - b); br.f = f; g.play('gong'); const hit = f === t; if (hit) ok++; note('sight', hit ? 1 : .2); k.pose(hit ? 'proud' : 'refuse')
    await g.say('jing', hit ? `${CITY[f][0]}！众望所归，朕也没办法。` : `怎么是${CITY[f][0]}？！`, { as: k }); if (!hit) await g.say('lao', `想让${CITY[t][0]}赢，就把它留到最后，先让它的克星出局。`); k.pose('stand')
  }
  mode = 1; tbl = true; g.play('whoosh')
  await g.say('lao', '再来一出。二十一户人家选过年的节目，票已经投好了，一张也不能改。')
  const M = [{ t: '只看第一票', sub: '头名最多的赢', w: '舞龙', r: '舞龙八票，赛船七票，唱戏六票。舞龙赢。' }, { t: '两轮投票', sub: '末位出局再对决', w: '赛船', r: '唱戏先出局，那六户转投赛船。赛船十三比八，赢了舞龙。' }, { t: '按名次计分', sub: '第一 2 分，第二 1 分', w: '唱戏', r: '唱戏 27 分，赛船 20 分，舞龙 16 分。唱戏赢。' }]
  for (const [i, t] of shuffle(['舞龙', '赛船', '唱戏']).entries()) {
    g.hud(['第几道旨意', `${i + 4}/6`], ['办成', `${ok}`, 'zhu']); g.line('jing', `朕想看${t}。你挑个计票的办法。`); g.hint('同一叠票，换个数法，赢家就变。')
    const c = await g.pick(M.map(m => ({ v: m, t: m.t, sub: m.sub }))); const hit = c.w === t; if (hit) ok++; note('sight', hit ? 1 : .3); g.play(hit ? 'gong' : 'sad'); k.pose(hit ? 'cheer' : 'refuse'); await g.say('lao', c.r)
  }
  await g.end({ good: ok >= 4, title: ok === 6 ? '翻云覆雨' : ok >= 4 ? '会看议程' : '圣意难测', score: `办成 ${ok}/6`, text: '同样的人，同样的偏好，换个先后，换个数法，就能选出三个不同的赢家。所以下次有人说“大家投票决定吧”，先问一句：怎么投，先投哪个，谁来定？' })
}
void [range, E]
