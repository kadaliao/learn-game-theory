import { useSyncExternalStore } from 'react'

export type Step = 'watch' | 'play' | 'dissect' | 'test'
export const STEPS: { id: Step; name: string; craft: string; fire: number }[] = [
  { id: 'watch', name: '看戏', craft: '选皮', fire: 15 },
  { id: 'play', name: '入戏', craft: '镂刻', fire: 20 },
  { id: 'dissect', name: '拆戏', craft: '敷彩', fire: 15 },
  { id: 'test', name: '验戏', craft: '缀结', fire: 30 },
]
/** 棋风的六个面：由你在对局里真实的选择累出来 */
export type Trait = 'coop' | 'trust' | 'dare' | 'bluff' | 'grit' | 'sight'
export const TRAITS: { id: Trait; name: string; lo: string; hi: string }[] = [
  { id: 'coop', name: '仁', lo: '先顾自己', hi: '愿意合作' },
  { id: 'trust', name: '信', lo: '处处提防', hi: '肯信别人' },
  { id: 'dare', name: '勇', lo: '稳字当头', hi: '敢冒风险' },
  { id: 'bluff', name: '诈', lo: '有啥说啥', hi: '虚虚实实' },
  { id: 'grit', name: '刚', lo: '息事宁人', hi: '有仇必报' },
  { id: 'sight', name: '谋', lo: '走一步看一步', hi: '先看终局' },
]
export interface Save {
  v: 1
  fire: number
  steps: Record<string, Partial<Record<Step, number>>>
  best: Record<string, number>
  days: string[]
  moves: Record<Trait, [number, number]>
  badges: Record<string, number>
  cards: Record<string, { box: number; due: number }>
  /** 视频看到第几秒，看完就清掉 */
  at: Record<string, number>
  drill: Record<string, number>
  mute: boolean
  music: boolean
  met: boolean
}
const KEY = 'duiying.v1'
const blank = (): Save => ({ v: 1, fire: 0, steps: {}, best: {}, days: [], moves: { coop: [0, 0], trust: [0, 0], dare: [0, 0], bluff: [0, 0], grit: [0, 0], sight: [0, 0] }, badges: {}, cards: {}, at: {}, drill: {}, mute: false, music: false, met: false })

const merge = (s: Partial<Save>): Save => { const b = blank(); return { ...b, ...s, moves: { ...b.moves, ...(s.moves ?? {}) } } }
let raw: string | null = null, stuck = false // raw：上次读到或写下的原文；stuck：这个浏览器不让存
const read = (): Save | null => { try { const t = localStorage.getItem(KEY); if (!t || t === raw) return null; const s = merge(JSON.parse(t)); raw = t; return s } catch { return null } }
let save: Save = read() ?? blank()
const subs = new Set<() => void>()
const put = (n: Save) => { save = n; try { const t = JSON.stringify(n); localStorage.setItem(KEY, t); raw = t; stuck = false } catch { stuck = true /* 存不了也能玩 */ } subs.forEach(f => f()) }
/** 别的标签页可能刚存过。改之前先取最新的，免得拿旧的盖掉新的 */
const fresh = () => { const s = stuck ? null : read(); if (s) { save = { ...s, music: save.music }; subs.forEach(f => f()) } } // 配乐各页归各页
if (typeof window !== 'undefined') { addEventListener('storage', e => { if (e.key === KEY) fresh() }); addEventListener('pageshow', fresh); document.addEventListener('visibilitychange', () => { if (!document.hidden) fresh() }) }
export const useSave = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => save)
export const getSave = () => save

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const RANKS = [
  { at: 0, name: '看客', say: '台下坐着，瓜子嗑着。' },
  { at: 80, name: '票友', say: '会跟着哼两句了。' },
  { at: 200, name: '学徒', say: '师父准你摸签子了。' },
  { at: 400, name: '签手', say: '影人在你手里会走路了。' },
  { at: 680, name: '角儿', say: '有人专门来看你这一折。' },
  { at: 1000, name: '名角', say: '戏还没开，座儿先满了。' },
  { at: 1350, name: '班主', say: '台上怎么演，你说了算。' },
  { at: 1750, name: '祖师爷', say: '后来的人，照你写的规矩演。' },
]
export const rankOf = (fire: number) => { let i = 0; while (i + 1 < RANKS.length && fire >= RANKS[i + 1].at) i++; return i }

// ---------- 提示：得火候、升级、得匾 ----------
export interface Toast { id: number; kind: 'fire' | 'rank' | 'badge' | 'craft'; title: string; sub?: string; key?: string }
let toasts: Toast[] = [], tid = 0
const tsubs = new Set<() => void>()
export const useToasts = () => useSyncExternalStore(f => (tsubs.add(f), () => tsubs.delete(f)), () => toasts)
export const toast = (t: Omit<Toast, 'id'>) => { const id = ++tid; toasts = [...toasts, { ...t, id }]; tsubs.forEach(f => f()); setTimeout(() => { toasts = toasts.filter(x => x.id !== id); tsubs.forEach(f => f()) }, t.kind === 'fire' ? 2200 : 4600) }

const touch = (s: Save): Save => { const d = today(); return s.days.includes(d) ? s : { ...s, days: [...s.days, d].slice(-400) } }

export function gain(n: number, why: string) {
  if (n <= 0) return
  fresh()
  const a = rankOf(save.fire)
  put(touch({ ...save, fire: save.fire + n }))
  toast({ kind: 'fire', title: `火候 +${n}`, sub: why })
  const b = rankOf(save.fire)
  if (b > a) toast({ kind: 'rank', title: `升为${RANKS[b].name}`, sub: RANKS[b].say })
  check()
}
export const doneSteps = (s: Save, id: string) => STEPS.filter(x => s.steps[id]?.[x.id]).length
export function finish(id: string, step: Step, title: string) {
  fresh()
  if (save.steps[id]?.[step]) { put(touch(save)); return false }
  put(touch({ ...save, steps: { ...save.steps, [id]: { ...save.steps[id], [step]: Date.now() } } }))
  const st = STEPS.find(s => s.id === step)!
  const n = doneSteps(save, id)
  toast({ kind: 'craft', title: n === 4 ? `《${title}》的影人做成了` : `${st.craft}完成`, sub: n === 4 ? '去后台的戏箱里看看' : `《${title}》${st.name}`, key: id })
  gain(st.fire, st.name)
  return true
}
export const setBest = (id: string, v: number) => { fresh(); if (v > (save.best[id] ?? -1)) put({ ...save, best: { ...save.best, [id]: v } }) }
/** 记一笔棋风：v 在 0..1 */
export function note(t: Trait, v: number, w = 1) {
  fresh()
  const [n, s] = save.moves[t]
  // 旧选择慢慢淡出，脸谱跟着人变
  const k = n > 60 ? 60 / n : 1
  put(touch({ ...save, moves: { ...save.moves, [t]: [n * k + w, s * k + v * w] } }))
}
export const traitOf = (s: Save, t: Trait) => { const [n, x] = s.moves[t]; return (x + 1.5) / (n + 3) }
export const traitN = (s: Save) => Math.round(TRAITS.reduce((a, t) => a + s.moves[t.id][0], 0))
export const patch = (p: Partial<Save>) => { fresh(); put({ ...save, ...p }) }
export function markAt(id: string, t: number) {
  fresh()
  if ((save.at[id] ?? 0) === t) return
  const { [id]: _, ...at } = save.at
  put({ ...save, at: t ? { ...at, [id]: t } : at })
}
export const reset = () => put(blank())
export const exportSave = () => (fresh(), btoa(unescape(encodeURIComponent(JSON.stringify(save)))))
export const importSave = (t: string) => { const o = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); if (o?.v !== 1 || typeof o.fire !== 'number') throw new Error('bad'); put(merge(o)) }

// ---------- 长明灯：连续天数 ----------
export function streak(s: Save) {
  const has = new Set(s.days)
  const d = new Date()
  if (!has.has(today(d))) d.setDate(d.getDate() - 1)
  let n = 0
  while (has.has(today(d))) { n++; d.setDate(d.getDate() - 1) }
  return n
}

// ---------- 温戏：间隔复习 ----------
const GAP = [0, 1, 3, 7, 16, 35]
const DAY = 864e5
export function seeCard(key: string, right: boolean) {
  fresh()
  const c = save.cards[key] ?? { box: 0, due: 0 }
  const box = right ? Math.min(5, c.box + 1) : 0
  put(touch({ ...save, cards: { ...save.cards, [key]: { box, due: Date.now() + (right ? GAP[box] * DAY - DAY / 4 : 6e5) } } }))
}
export const dueCards = (s: Save) => Object.entries(s.cards).filter(([, c]) => c.due <= Date.now()).sort((a, b) => a[1].due - b[1].due).map(([k]) => k)

// ---------- 匾额 ----------
export const BADGES: { id: string; name: string; how: string; ok: (s: Save) => boolean }[] = [
  { id: 'first', name: '开锣', how: '看完第一折戏', ok: s => Object.values(s.steps).some(x => x.watch) },
  { id: 'puppet', name: '头一个影人', how: '走完任意一折的四道工序', ok: s => Object.keys(s.steps).some(k => doneSteps(s, k) === 4) },
  { id: 'half', name: '半箱行头', how: '做成九个影人', ok: s => Object.keys(s.steps).filter(k => doneSteps(s, k) === 4).length >= 9 },
  { id: 'full', name: '满堂彩', how: '十八折全部做成', ok: s => Object.keys(s.steps).filter(k => doneSteps(s, k) === 4).length >= 18 },
  { id: 'gold98', name: '九十八两', how: '在《五盗分金》里拿走九十八两', ok: s => (s.best.back ?? 0) >= 98 },
  { id: 'reader', name: '读不透的人', how: '在《田忌赛马》里没让孙膑占到便宜', ok: s => (s.best.mixed ?? -99) >= 0 },
  { id: 'jade', name: '不受诅咒', how: '在《千金买璧》里最后有得赚', ok: s => (s.best.auction ?? -1) > 0 },
  { id: 'knot', name: '红线不断', how: '在《月老牵线》里三关都配稳', ok: s => (s.best.match ?? 0) >= 3 },
  { id: 'perfect', name: '一字不差', how: '任意一折验戏全对', ok: s => Object.entries(s.best).some(([k, v]) => k.startsWith('t:') && v >= 100) },
  { id: 'drill10', name: '十连对', how: '练功房里连对十题', ok: s => Object.values(s.drill).some(v => v >= 10) },
  { id: 'lamp3', name: '灯火三夜', how: '连着三天来看戏', ok: s => streak(s) >= 3 },
  { id: 'lamp7', name: '长明灯', how: '连着七天来看戏', ok: s => streak(s) >= 7 },
  { id: 'recall', name: '温故知新', how: '温戏攒够二十张熟牌', ok: s => Object.values(s.cards).filter(c => c.box >= 3).length >= 20 },
  { id: 'face', name: '开脸', how: '在对局里做过六十次选择', ok: s => traitN(s) >= 60 },
]
export function check() {
  for (const b of BADGES) if (!save.badges[b.id] && b.ok(save)) { put({ ...save, badges: { ...save.badges, [b.id]: Date.now() } }); toast({ kind: 'badge', title: `得匾「${b.name}」`, sub: b.how }) }
}
