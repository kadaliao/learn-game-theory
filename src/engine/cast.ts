import { DYE } from './carve.ts'
import type { HumanSpec } from './human.ts'

const H = (s: Omit<HumanSpec, 'kind'>): HumanSpec => ({ kind: 'human', ...s })

/** 全部人形影人 */
export const HUMANS = {
  // 两位常驻主角：红方、青方
  zhu: H({ face: 'sheng', hat: 'luomao', robe: DYE.zhu, trim: DYE.qing, hatTrim: DYE.huang, pattern: 'snow', cut: 'short', sleeve: 'tight', belt: DYE.huang }),
  qing: H({ face: 'dan', hat: 'flower', robe: DYE.qing, trim: DYE.huang, hatDye: DYE.fen, hatTrim: DYE.zhu, pattern: 'plum', cut: 'long', sleeve: 'water', belt: DYE.zhu, hem: 'wave' }),
  // 班主：说书人
  lao: H({ face: 'lao', hat: 'topknot', beard: 'white', robe: DYE.zong, trim: DYE.huang, hatTrim: DYE.qing, pattern: 'coin', cut: 'long', sleeve: 'wide', belt: DYE.qing, hem: 'cloud' }),

  thief: H({ face: 'chou', hat: 'turban', beard: 'stub', robe: DYE.dian, trim: DYE.zhu, hatDye: DYE.dian, pattern: 'lattice', cut: 'short', sleeve: 'tight', belt: DYE.huang, scale: 0.92 }),
  judge: H({ face: 'jing', faceDye: DYE.ink, mark: DYE.bai, hat: 'wusha', beard: 'full', robe: DYE.ink, hatDye: DYE.huang, trim: DYE.huang, pattern: 'cloud', cut: 'long', sleeve: 'wide', belt: DYE.zhu }),
  vendor: H({ face: 'chou', hat: 'straw', hatDye: DYE.huang, robe: DYE.fen, trim: DYE.zong, pattern: 'stripe', cut: 'short', sleeve: 'tight', belt: DYE.qing, scale: 0.94 }),
  hunter: H({ face: 'sheng', hat: 'straw', hatDye: DYE.raw, beard: 'stub', robe: DYE.zong, trim: DYE.qing, pattern: 'scale', cut: 'short', sleeve: 'tight', belt: DYE.zhu }),
  sunbin: H({ face: 'sheng', hat: 'scholar', beard: 'san', robe: DYE.dian, trim: DYE.huang, pattern: 'cloud', cut: 'long', sleeve: 'wide', belt: DYE.zhu, hem: 'scale' }),
  bandit: H({ face: 'jing', faceDye: DYE.dian, mark: DYE.zhu, hat: 'turban', hatDye: DYE.zhu, beard: 'full', robe: DYE.zhu, trim: DYE.huang, pattern: 'lattice', cut: 'bare', sleeve: 'tight', belt: DYE.qing, fat: 1.18 }),
  xiangyu: H({ face: 'jing', faceDye: DYE.bai, mark: DYE.ink, hat: 'general', beard: 'full', robe: DYE.ink, hatDye: DYE.ink, trim: DYE.huang, hatTrim: DYE.huang, pattern: 'scale', cut: 'armor', belt: DYE.zhu, flags: true, scale: 1.04 }),
  child: H({ face: 'wa', hat: 'bun', robe: DYE.zhu, trim: DYE.huang, pattern: 'plum', cut: 'short', sleeve: 'tight', belt: DYE.qing, scale: 0.72, fat: 1.12 }),
  boxer: H({ face: 'jing', faceDye: DYE.zhu, mark: DYE.ink, hat: 'luomao', hatDye: DYE.qing, hatTrim: DYE.huang, robe: DYE.qing, trim: DYE.huang, pattern: 'snow', cut: 'bare', sleeve: 'tight', belt: DYE.zhu, fat: 1.05 }),
  monk: H({ face: 'sheng', hat: 'monk', robe: DYE.huang, trim: DYE.zhu, pattern: 'lattice', cut: 'long', sleeve: 'wide', belt: DYE.zong, hem: 'cloud' }),
  fatmonk: H({ face: 'chou', hat: 'monk', robe: DYE.zhu, trim: DYE.huang, pattern: 'coin', cut: 'long', sleeve: 'wide', belt: DYE.zong, fat: 1.42, scale: 0.92 }),
  zhuge: H({ face: 'sheng', hat: 'guanjin', beard: 'san', robe: DYE.bai, hatDye: DYE.qing, trim: DYE.qing, pattern: 'cloud', cut: 'long', sleeve: 'wide', belt: DYE.huang, hem: 'cloud' }),
  sima: H({ face: 'jing', faceDye: DYE.bai, mark: DYE.zhu, hat: 'general', beard: 'full', robe: DYE.dian, hatDye: DYE.dian, hatTrim: DYE.huang, trim: DYE.huang, pattern: 'scale', cut: 'armor', belt: DYE.zhu, flags: true }),
  nanguo: H({ face: 'chou', hat: 'scholar', hatDye: DYE.zhu, beard: 'stub', robe: DYE.fen, trim: DYE.qing, pattern: 'plum', cut: 'long', sleeve: 'wide', belt: DYE.huang }),
  dealer: H({ face: 'lao', hat: 'scholar', hatDye: DYE.zong, beard: 'san', robe: DYE.huang, trim: DYE.zhu, pattern: 'coin', cut: 'long', sleeve: 'wide', belt: DYE.qing, hem: 'coin' }),
  yuelao: H({ face: 'lao', hat: 'topknot', beard: 'white', robe: DYE.zhu, trim: DYE.huang, hatTrim: DYE.zong, pattern: 'plum', cut: 'long', sleeve: 'wide', belt: DYE.qing, hem: 'cloud', scale: 0.96 }),
  suqin: H({ face: 'sheng', hat: 'wusha', hatDye: DYE.qing, beard: 'san', robe: DYE.qing, trim: DYE.zhu, pattern: 'snow', cut: 'long', sleeve: 'wide', belt: DYE.huang }),
  yanzi: H({ face: 'lao', hat: 'wusha', hatDye: DYE.zhu, beard: 'san', robe: DYE.zhu, trim: DYE.ink, pattern: 'cloud', cut: 'long', sleeve: 'wide', belt: DYE.huang, scale: 0.74, fat: 1.1 }),
  king: H({ face: 'lao', hat: 'crown', hatDye: DYE.huang, beard: 'san', robe: DYE.huang, trim: DYE.zhu, pattern: 'cloud', cut: 'long', sleeve: 'wide', belt: DYE.qing, hem: 'wave', fat: 1.08 }),
  // 月老折里的另外两位姑娘
  hong: H({ face: 'dan', hat: 'flower', robe: DYE.fen, trim: DYE.qing, hatDye: DYE.huang, hatTrim: DYE.zhu, pattern: 'snow', cut: 'long', sleeve: 'water', belt: DYE.zhu, hem: 'cloud' }),
  huang: H({ face: 'dan', hat: 'flower', robe: DYE.huang, trim: DYE.zhu, hatDye: DYE.zhu, hatTrim: DYE.qing, pattern: 'coin', cut: 'long', sleeve: 'water', belt: DYE.qing, hem: 'wave' }),
} satisfies Record<string, HumanSpec>
export type HumanId = keyof typeof HUMANS
