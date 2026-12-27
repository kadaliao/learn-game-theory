import type { HumanId } from '../engine/cast.ts'
import type { BeastId } from '../engine/beast.ts'

export type LabId = 'matrix' | 'tree' | 'patience' | 'arena' | 'replicator' | 'public' | 'bayes' | 'signal' | 'auction' | 'match' | 'shapley' | 'cutcake' | 'vote' | 'street'
export type Pay = [number, number][][]
export type Quiz =
  | { kind: 'one'; q: string; opts: string[]; a: number; why: string }
  | { kind: 'cell'; q: string; rows: string[]; cols: string[]; pay: Pay; a: [number, number][]; why: string }
export interface Lesson {
  id: string
  act: number
  title: string
  concept: string
  hook: string
  puppet: { human: HumanId } | { beast: BeastId }
  puppetName: string
  moral: string
  dissect: { h: string; p: string[] }[]
  lab: { id: LabId; say: string; preset?: string }
  real: { t: string; d: string }[]
  mix: { wrong: string; right: string }
  terms: [string, string][]
  quiz: Quiz[]
}
export const ACTS = [
  { n: '第一幕', name: '照面', say: '两边同时出招，谁也看不见谁' },
  { n: '第二幕', name: '你来我往', say: '一人一步，先看见结局的人赢' },
  { n: '第三幕', name: '来日方长', say: '日子一长，规矩自己长出来' },
  { n: '第四幕', name: '人心隔肚皮', say: '有人知道，有人不知道' },
  { n: '第五幕', name: '定规矩的人', say: '从演戏的，变成写戏的' },
]
