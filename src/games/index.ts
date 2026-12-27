import type { Script } from '../ui/game.tsx'
import * as a from './g1.tsx'
import * as b from './g2.tsx'
import * as c from './g3.tsx'
import * as d from './g4.tsx'
export const GAMES: Record<string, { script: Script; name: string; intro: string }> = {
  pd: { script: a.pd, name: '五回过堂', intro: '五个同伙，五次选择，看你一共要关几年。' },
  nash: { script: a.nash, name: '抢街心', intro: '拖着你的摊子跟阿青抢客人，再迎来第三家。' },
  stag: { script: a.stag, name: '八天围猎', intro: '守鹿还是抓兔？信任会一天天涨，也会一天天掉。' },
  mixed: { script: a.mixed, name: '别让孙膑猜中', intro: '二十把猜拳。他会记住你的每一个习惯。' },
  back: { script: b.back, name: '老大的一百两', intro: '分得好留九十八两，分不好下山崖。' },
  commit: { script: b.commit, name: '独木桥', intro: '抽掉自己身后的桥板，对面的羊会怎么想？' },
  bargain: { script: b.bargain, name: '三场分饼', intro: '开价、受气、还价，饼一直在化。' },
  repeat: { script: b.repeat, name: '四位邻居', intro: '每人打七天交道，猜出他们的脾气。' },
  evo: { script: c.evo, name: '投胎十年', intro: '做鹰还是做鸽，要看林子里都是谁。' },
  public: { script: c.pub, name: '谁去挑水', intro: '十天，三个和尚，一块可以立也可以不立的牌子。' },
  bluff: { script: c.bluff, name: '守城十夜', intro: '有兵没兵，只有你知道。城门开不开？' },
  signal: { script: c.signal, name: '招乐师', intro: '定俸禄，定难度，让混子自己走开。' },
  cascade: { script: c.cascade, name: '八条街', intro: '信自己的眼睛，还是信前面的人？' },
  auction: { script: d.auction, name: '八件拍品', intro: '三种规矩，三种写价的办法。' },
  match: { script: d.match, name: '三关红线', intro: '配得不稳，今晚就有人私奔。' },
  shapley: { script: d.shapley, name: '三本糊涂账', intro: '分城，拼车，分银子，看谁先翻脸。' },
  design: { script: d.design, name: '四桩麻烦事', intro: '你来写规矩，看人们怎么钻。' },
  vote: { script: d.vote, name: '六道旨意', intro: '票一张不改，让国王次次如愿。' },
}
