import { Show, E, DYE, INK, RED, GRN, ground, arrow, line, plate, word, plaque, appear, range, halo, type Make } from './kit.ts'

export const back: Make = dur => {
  const s = new Show('back', '五盗分金', '逆向归纳', dur)
  s.prop('mountain', { x: 700, y: 846, k: 1.6, z: 0, a: .45 })
  ground(s)
  const xs = [250, 480, 710, 940, 1170]
  const ids = ['bandit', 'boxer', 'thief', 'hunter', 'vendor'] as const
  const ms = ids.map((id, i) => s.human(id, { x: xs[i], k: i ? .92 : 1.06, z: 10 - i, pose: i % 2 ? 'proud' : 'stand', voice: i ? id : 'jing' }))
  const pile = range(5).map(i => s.prop('gold', { x: 560 + i * 70, y: 850 - (i % 2) * 8, k: 1, z: 16 }))
  s.open([])
  s.at(-.5, () => ms.forEach((m, i) => { m.to({ x: 260 + i * 350 }, .9); m.to({ k: .98 }, .9) }))
  s.chapter('山寨规矩')
  const names = s.custom((g, _t, v) => range(5).forEach(i => { word(g, '老' + '大二三四五'[i], 260 + i * 350, 190, 56, i ? INK : RED); void v }), {}, 30)
  s.say('lao', '五个山贼，抢了一百两金子。规矩是：从老大开始，一个个提方案。', d => { names.show(.4, .3); ms[0].pose('point', .4, d * .6); s.hit('coin', .5); s.hit('coin', .8) })
  s.say('lao', '赞成的够一半，就照办。不够，提方案的人扔下山崖，换下一个来提。', d => { ms.slice(1).forEach((m, i) => m.pose('raise', .3, d * .12 + i * .08)); ms.slice(1).forEach((m, i) => m.pose('point', .3, d * .5 + i * .06)); ms.slice(1).forEach(m => m.face(-1, .2, d * .48)); ms[0].pose('shock', .3, d * .6); s.hit('drum', d * .6) })
  s.say('jing', '我该给弟兄们多少，才保得住这条命？', d => { ms[0].pose('think', .4); ms.slice(1).forEach(m => m.pose('stand', .5, d * .4)) }, { as: 'jing' })
  s.say('lao', '直觉说，得多分点。可这些贼个个精明，而且，只认钱。', () => { ms.forEach((m, i) => m.pose(i % 2 ? 'proud' : 'think', .5, .3 + i * .1)) })
  s.chapter('从最后想起')
  // 分金表：每行一个阶段
  const T = [[0, 0, 0, 100, 0], [0, 0, 99, 0, 1], [0, 99, 0, 1, 0], [98, 0, 1, 0, 1]], st = [3, 2, 1, 0]
  const tab = s.custom((g, _t, v) => {
    const p = v('p')
    range(4).forEach(r => { const on = Math.max(0, Math.min(1, p - r)); if (on <= 0) return; g.save(); g.globalAlpha *= on; const y = 262 + r * 94
      range(5).forEach(c => { const x = 260 + c * 350; if (c < st[r]) { g.save(); g.globalAlpha *= .35; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 26, y - 22); g.lineTo(x + 26, y + 22); g.moveTo(x + 26, y - 22); g.lineTo(x - 26, y + 22); g.stroke(); g.restore(); return } const n = T[r][c], yes = c === st[r] || n > 0; plate(g, x - 78, y - 40, 156, 80, c === st[r] ? DYE.huang : yes ? DYE.qing : DYE.raw, 12, 4); word(g, String(n), x, y + 3, 56, yes && c !== st[r] ? DYE.bai : INK) }); g.restore() })
  }, {}, 32)
  s.at(0, () => { ms.forEach(m => m.to({ k: .42, y: 846 }, .7)); pile.forEach(p => p.hide(.4)); names.to({ y: -60 }, .6) })
  s.say('lao', '别从头想，从最后想。只剩老四老五时，老四自己一票就够一半，他全拿走，老五一两没有。', d => { tab.to({ a: 1 }, .1); ms.forEach((m, i) => { if (i < 3) m.to({ a: .25 }, .4, E.io, d * .2) }); tab.to({ p: 1 }, .5, E.io, d * .55); s.hit('rim', d * .55); ms[3].pose('cheer', .4, d * .6); ms[4].pose('sad', .4, d * .8) })
  s.say('lao', '老三看透了这一步：只要给老五一两，老五就会点头。', d => { ms[2].to({ a: 1 }, .3); ms[3].pose('stand'); tab.to({ p: 2 }, .5, E.io, d * .5); s.hit('rim', d * .5); ms[2].pose('proud', .4, d * .5); ms[4].pose('bow', .4, d * .75) })
  s.say('lao', '老二看透了老三：四个人，要两票，收买老四，一两就够。', d => { ms[1].to({ a: 1 }, .3); ms[2].pose('stand', .3, .3); tab.to({ p: 3 }, .5, E.io, d * .6); s.hit('rim', d * .6); ms[1].pose('proud', .4, d * .6); ms[3].pose('bow', .4, d * .8); ms[4].pose('sad', .4, d * .8) })
  s.say('lao', '轮到老大，他要三票。给老三一两，给老五一两。剩下的，全是自己的。', d => { ms[0].to({ a: 1 }, .3); tab.to({ p: 4 }, .5, E.io, d * .55); s.hit('gong', d * .6, .7); ms[2].pose('bow', .4, d * .6); ms[4].pose('bow', .4, d * .65); ms[1].pose('shock', .4, d * .8); ms[3].pose('shock', .4, d * .8) })
  s.at(0, () => s.blackout(() => { tab.hide(0); names.hide(0); ms.forEach((m, i) => { m.set({ k: i ? .98 : 1.3, x: i ? 760 + i * 250 : 400, a: 1, face: i ? -1 : 1 }); m.pose(i ? 'sad' : 'proud', .1) }); pile.forEach((p, i) => p.set({ a: 1, x: 560 + i * 78, k: 1.2 })) }, .7))
  s.wait(.6)
  s.say('jing', '九十八两归我。谁反对？', d => { ms[0].pose('raise', .3, .1); s.hit('drum', d * .6) }, { as: 'jing' })
  s.chapter('逆向归纳')
  const pl = plaque(s, '逆向归纳', { x: 1130, y: 165, size: 96 })
  s.say('lao', '从终点往回推，一步一步推到眼前。这，叫做逆向归纳。', d => { pl.pop(d * .7); s.hit('gong', d * .7) })
  s.say('lao', '下棋、谈判、安排期限，高手都是先看见结局，再走第一步。', () => { ms[0].pose('think', .5) })
  s.say('lao', '只是别忘了，真人会生气。真把一两金子拍在桌上，你猜老三，会不会掀桌子？', d => { ms[3].pose('sad'); ms[2].walk(780, .8, d * .6); ms[2].pose('raise', .3, d * .8); s.hit('drum', d * .82, 1); pile.forEach((p, i) => { p.to({ y: 700 - i * 30, rot: 40 * (i - 2) }, .25, E.out, d * .85); p.to({ y: 850, rot: 90 * (i - 2), x: 420 + i * 130 }, .4, E.in, d * .85 + .25) }); ms[0].pose('shock', .3, d * .85) })
  s.close('')
  return s
}

export const commit: Make = dur => {
  const s = new Show('commit', '破釜沉舟', '可信承诺', dur)
  const g0 = ground(s)
  const boat = s.prop('boat', { x: 960, y: 800, k: 1.25, z: 4 }), wv = s.prop('waves', { x: 960, y: 886, k: 2.15, z: 6 })
  g0.set({ a: 0 })
  const xy = s.human('xiangyu', { x: 600, y: 846, z: 10, k: 1.24, pose: 'point', voice: 'jing' })
  boat.to({ sway: 1.4 }, 0)
  wv.to({ x: 860 }, 6, E.lin); wv.to({ x: 1000 }, 8, E.io, 6)
  s.open([])
  s.chapter('过河')
  s.say('lao', '秦朝末年，项羽带兵渡过漳河，去救巨鹿。', d => { xy.pose('raise', .5, .2); boat.to({ x: 1080 }, d); xy.tr.x.to(s.now, 700, d) })
  const pot = s.prop('cauldron', { x: 1500, y: 850, k: 1.3, z: 9, a: 0 }), fire = s.prop('fire', { x: 1000, y: 780, k: 1.5, z: 5, a: 0 })
  s.say('lao', '过了河，他下了一道怪命令：把船凿沉，把锅砸烂，只留三天干粮。', d => { pot.show(.4, d * .3); xy.pose('proud', .4) })
  s.say('jing', '沉船！砸锅！', d => { xy.pose('point', .25); boat.to({ y: 1500, rot: 24 }, 2.2, E.in, .3); s.hit('whoosh', .3); s.hit('gong', d * .6); pot.to({ rot: 96, y: 832 }, .5, E.in, d * .6); fire.show(.3, d * .7); fire.to({ sway: 4 }, .1) })
  const q = s.text('少一条路\n怎么反而更强', { x: 1360, y: 330, size: 78 })
  s.say('lao', '少一条路，怎么反而更强？', d => { q.pop(d * .3); s.hit('clap', d * .3) })
  s.chapter('秦军的算盘')
  s.at(0, () => s.blackout(() => { s.clear(); g0.show(0); s.tone('dusk', .1) }, .8))
  // 小博弈树：秦军 冲/不冲 → 楚军 退/死战
  const tree = s.custom((g, _t, v) => {
    const p = v('p'), cutt = v('cut')
    const N = { a: [420, 420], b: [860, 270], c: [860, 640], d: [1360, 170], e: [1360, 400] } as Record<string, [number, number]>
    const seg = (a: string, b: string, k: number, c = INK, w = 9) => { const u = Math.max(0, Math.min(1, p * 4 - k)); if (u > 0) line(g, [N[a], N[b]], c, w, u) }
    const best = v('best')
    seg('a', 'b', 0); seg('a', 'c', 0); seg('b', 'd', 1.2, cutt > .5 ? '#b98a4a' : INK); seg('b', 'e', 1.2)
    if (cutt > 0) { g.save(); g.globalAlpha *= cutt; g.strokeStyle = DYE.zhu; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(1070, 180); g.lineTo(1150, 262); g.moveTo(1150, 180); g.lineTo(1070, 262); g.stroke(); g.restore() }
    const node = (k: string, t: string, col: string, c2: string, on: number) => { if (p * 4 < on) return; const [x, y] = N[k]; const w = 62 + t.length * 44; plate(g, x - w / 2, y - 46, w, 92, col, 14, 4); word(g, t, x, y + 3, 52, c2) }
    node('a', '秦军', DYE.qing, DYE.bai, 0); node('b', '楚军', DYE.zhu, DYE.bai, 1); node('c', '不冲', DYE.raw, INK, 1); node('d', '楚军退', cutt > .5 ? '#d9b178' : DYE.raw, INK, 2.2); node('e', '死战', DYE.raw, INK, 2.2)
    if (p > .5) { word(g, '猛冲', 610, 298, 46); word(g, '守着', 610, 582, 46) }
    if (p > .95) { word(g, '秦军大胜', 1610, 173, 50, GRN); word(g, '两败俱伤', 1610, 403, 50, RED); word(g, '相持', 1080, 643, 50) }
    if (best > 0) { g.save(); g.globalAlpha *= best; if (cutt < .5) { line(g, [N.a, N.b, N.d], DYE.qing, 20, best) } else { line(g, [N.a, N.c], DYE.qing, 20, best) } g.restore(); node('a', '秦军', DYE.qing, DYE.bai, 0); node('b', '楚军', DYE.zhu, DYE.bai, 0); node('c', '不冲', DYE.raw, INK, 0); node('d', '楚军退', cutt > .5 ? '#d9b178' : DYE.raw, INK, 0) }
  }, { cut: 0, best: 0 }, 20)
  s.wait(.7)
  s.say('lao', '先看秦军怎么想。船还在，楚军打不过就会退。那我们拼命一冲，他们就散了。', d => { tree.to({ a: 1 }, .1); tree.to({ p: 1 }, d * .55, E.lin); tree.to({ best: 1 }, .6, E.io, d * .72); s.hit('drum', d * .74) })
  s.say('lao', '船没了，退也是死。秦军再冲，就是跟一群不要命的人拼命。', d => { tree.to({ best: 0 }, .2); tree.to({ cut: 1 }, .3, E.out, d * .12); s.hit('clap', d * .12); tree.to({ best: 1 }, .6, E.io, d * .7); s.hit('gong', d * .72, .7) })
  s.chapter('可信承诺')
  s.at(0, () => s.blackout(() => { tree.hide(0); xy.set({ a: 1, x: 520, face: 1 }); xy.pose('stand', 0); s.tone('lamp', .1) }, .8))
  s.wait(.7)
  s.say('lao', '有退路的时候，“我绝不后退”只是一句话。没有退路，它才是真的。', d => { xy.pose('raise', .4, d * .2); xy.pose('proud', .4, d * .65) })
  const pl = plaque(s, '可信承诺', { x: 1200, y: 330, size: 108 })
  s.say('lao', '博弈论管这叫可信承诺：砍掉自己的选项，来改变对手的打算。', d => { pl.pop(d * .3); s.hit('gong', d * .3) })
  const kid = s.human('child', { x: 1180, k: 1.2, a: 0, z: 12, voice: 'wa', face: -1 }), haw = s.prop('haws', { x: 860, k: 1.35, z: 8, a: 0 })
  s.at(0, () => s.blackout(() => { xy.hide(0); pl.hide(0); kid.show(0); haw.show(0) }, .7))
  s.wait(.6)
  s.say('wa', '不给我买糖葫芦，我就一辈子不吃饭！', d => { kid.pose('raise', .3, .1); kid.to({ hop: 40 }, .15, E.out, d * .5); kid.to({ hop: 0 }, .15, E.in, d * .5 + .15); kid.to({ hop: 40 }, .15, E.out, d * .7); kid.to({ hop: 0 }, .15, E.in, d * .7 + .15) })
  const emp = plaque(s, '空头威胁', { x: 1440, y: 240, size: 72, color: DYE.raw })
  s.say('lao', '反过来，有些威胁一听就是空的。真到那一步，他自己先受不了。', d => { emp.pop(d * .35); s.hit('rim', d * .35); kid.pose('sad', .5, d * .7) })
  const br = s.prop('bridge', { x: 960, y: 640, k: 1.9, z: 3, a: 0 }), a = s.beast('goat', { x: 500, y: 588, k: 1.5, z: 8, a: 0 }), b = s.beast('goat2', { x: 1420, y: 588, k: 1.5, z: 8, a: 0, face: -1 })
  s.at(0, () => s.blackout(() => { s.clear(); br.show(0); a.show(0); b.show(0) }, .7))
  s.wait(.6)
  s.say('lao', '两只羊过独木桥，谁先让对方相信“我退不了”，谁就先过。', d => { a.walk(800, d * .45, 0); b.walk(1120, d * .45, 0); s.hit('drum', d * .46); a.to({ head: 20 }, .2, E.out, d * .5); b.to({ head: 20 }, .2, E.out, d * .5); b.to({ x: 1560 }, d * .3, E.io, d * .68); b.to({ gait: 30 }, d * .3, E.io, d * .68); a.walk(1240, d * .3, d * .7) })
  s.at(0, () => s.blackout(() => { s.clear(); g0.show(0); xy.set({ a: 1, x: 960, k: 1.3 }); xy.pose('proud', 0); boat.set({ a: 1, x: 1520, y: 846, rot: 6, k: .9 }); fire.set({ a: 1, x: 1520, y: 760, k: 1.6 }); s.tone('dusk', .1) }, .7))
  halo(s, t => [1520, 660, 380, .5 * fire.v('a', t) * (0.9 + Math.sin(t * 13) * .1)], '255,226,150')
  s.wait(.6)
  s.say('lao', '定金、合同、当众立下的目标，都是你亲手烧掉的，那条船。', d => { xy.pose('point', .5, d * .5) })
  s.close('')
  return s
}

export const bargain: Make = dur => {
  const s = new Show('bargain', '分饼', '讨价还价', dur)
  ground(s)
  // 会缺角的饼
  const pie = s.custom((g, _t, v) => { const r = 190 * v('r'), cut = v('cut'), gap = v('gap'); const seg = (a0: number, a1: number, dx: number, dy: number, c: string) => { g.save(); g.translate(dx, dy); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, a0, a1); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.beginPath(); g.arc(0, 0, r * .82, a0 + .04, a1 - .04); g.lineWidth = 3; g.stroke(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 26; i++) { const a = i * 2.4, q = r * .74 * Math.sqrt(i / 26); const an = ((a % 6.283) + 6.283) % 6.283; const lo = (a0 + 6.283) % 6.283, hi = lo + (a1 - a0); if ((an > lo + .12 && an < hi - .12) || (an + 6.283 > lo + .12 && an + 6.283 < hi - .12)) { g.beginPath(); g.arc(Math.cos(a) * q, Math.sin(a) * q, r * .035, 0, 7); g.fill() } } g.restore() }; const m = Math.PI; const w = cut * m * 2; seg(-w / 2, w / 2, gap, 0, DYE.qing); seg(w / 2, m * 2 - w / 2, -gap, 0, DYE.huang) }, { x: 860, y: 500, r: 1, cut: .1, gap: 0, a: 1 }, 14)
  const zhu = s.human('zhu', { x: 420, z: 12, pose: 'offer' }), qing = s.human('qing', { x: 1220, z: 12, face: -1, pose: 'refuse' })
  s.open([])
  s.chapter('一口价')
  s.say('lao', '阿朱捡到一张大饼。规矩只有一条：阿朱提怎么分。阿青点头，就照分。阿青摇头，饼就喂狗。', d => { pie.to({ x: 960, y: 440 }, .8); qing.walk(1540, .9); qing.face(-1, .2, .9); zhu.walk(400, .5); qing.pose('stand', .5, .5); qing.to({ head: 12 }, .2, E.io, d * .55); qing.to({ head: 0 }, .2, E.io, d * .62); qing.pose('refuse', .3, d * .78) })
  s.say('zhu', '我九，你一。有，总比没有强吧？', d => { zhu.pose('point', .3); pie.to({ gap: 44 }, .5, E.back, d * .3); s.hit('clap', d * .3); qing.pose('stand', .4) })
  s.say('lao', '按书上的算法，阿青应该点头。一块，总比零块多。', () => { qing.pose('think', .5) })
  s.say('qing', '我宁可，喂狗。', d => { qing.pose('refuse', .25, .1); s.hit('gong', d * .7, .8); pie.to({ y: 1200, gap: 200 }, .9, E.in, d * .8); zhu.pose('shock', .3, d * .8) })
  s.chapter('真人怎么分')
  const ch = s.custom((g, _t, v) => { const D = [1, 3, 6, 16, 30, 34, 6, 2], X0 = 560, W = 100; line(g, [[X0 - 30, 700], [X0 + 830, 700]], INK, 6); D.forEach((h, i) => { const u = Math.max(0, Math.min(1, v('p') * 10 - i)); g.fillStyle = i < 2 ? DYE.zhu : DYE.qing; g.fillRect(X0 + i * W, 700 - h * 11 * u, 78, h * 11 * u); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(X0 + i * W, 700 - h * 11 * u, 78, h * 11 * u); word(g, ['零', '一成', '两成', '三成', '四成', '五成', '六成', '七成'][i], X0 + i * W + 39, 742, 34) }); if (v('q') > 0) { g.save(); g.globalAlpha *= v('q'); word(g, '一半被拒', X0 + 90, 560, 46, RED); word(g, '多数人的出价', X0 + 490, 300, 46, GRN); g.restore() } word(g, '示意', X0 + 800, 660, 26) }, { q: 0 }, 20)
  s.say('lao', '从一九八二年起，研究者在几十个国家做过这个实验。低于两成的出价，大约一半会被拒绝。', d => { zhu.pose('sad'); qing.pose('proud'); zhu.to({ x: 260 }, .6); qing.to({ x: 1690 }, .6); appear(ch, d * .5, .4); ch.to({ q: 1 }, .4, E.out, d * .8); s.hit('rim', d * .8) })
  s.say('lao', '人算的不光是饼，还有脸面和公道。所以多数人开口，就给到四成五成。', d => { zhu.pose('think', .5, d * .3); qing.pose('stand', .5, d * .5) })
  s.chapter('能还价呢')
  s.at(0, () => s.blackout(() => { ch.hide(0); pie.set({ x: 960, y: 520, r: 1.05, cut: .4, gap: 0 }); zhu.set({ x: 440 }); qing.set({ x: 1500 }); s.tone('dusk', .1) }, .7))
  s.wait(.6)
  s.say('lao', '那要是能还价呢？每谈一轮，饼就凉一点，小一圈。', d => { pie.to({ r: .92 }, .5, E.io, d * .7); s.hit('whoosh', d * .7) })
  s.say('zhu', '六四！', () => { zhu.pose('point', .2); pie.to({ cut: .4, gap: 20 }, .3) }, { gap: .1 })
  s.say('qing', '五五！', () => { qing.pose('point', .2); pie.to({ cut: .5, r: .78, gap: 20 }, .3); s.hit('whoosh') }, { gap: .1 })
  s.say('zhu', '五五……五四五！', d => { zhu.pose('raise', .2); pie.to({ cut: .455, r: .66 }, .3, E.io, d * .4); s.hit('whoosh', d * .4) }, { gap: .3 })
  s.say('lao', '鲁宾斯坦算过这笔账：谁更耗得起，谁就分得多。', d => { zhu.pose('think'); qing.pose('think'); const pl = plaque(s, '耐心就是筹码', { y: 170, size: 86 }); pl.pop(d * .6); s.hit('gong', d * .6, .7) })
  s.say('lao', '饼凉得越慢，先开口的便宜就越小。两个人一样有耐心，分法就越接近对半。', d => { pie.to({ r: 1.05, cut: .5, gap: 0 }, .8, E.io, .4); pie.to({ gap: 34 }, .5, E.back, d * .75); zhu.pose('offer', .5, d * .7); qing.pose('offer', .5, d * .7) })
  s.say('lao', '所以谈判桌上，真正的底牌不是嗓门。是你走得开，也等得起。', d => { zhu.pose('proud', .5, d * .5); qing.pose('proud', .5, d * .6) })
  s.close('')
  return s
}
void arrow
