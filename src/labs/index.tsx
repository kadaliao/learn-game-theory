import type { LabId } from '../lessons/types.ts'
import * as A from './a.tsx'
import * as B from './b.tsx'
export const LABS: Record<LabId, { name: string; about: string; C: (p: { preset?: string; full?: boolean }) => React.ReactNode }> = {
  matrix: { name: '窗棂矩阵', about: '改任意数字，立刻看见均衡在哪', C: A.MatrixLab },
  tree: { name: '博弈树', about: '从树叶往回推，看会走哪条路', C: A.TreeLab },
  arena: { name: '擂台', about: '六种脾气混在一起，看谁的子孙多', C: A.ArenaLab },
  replicator: { name: '鹰鸽林', about: '调食物和伤势，看份额停在哪', C: A.ReplicatorLab },
  street: { name: '长街', about: '挪摊子，看客人怎么分', C: A.StreetLab },
  patience: { name: '分饼', about: '谁更等得起，谁拿得多', C: A.PatienceLab },
  public: { name: '一缸水', about: '个人的账和大家的账，从哪里分家', C: A.PublicLab },
  bayes: { name: '一千个人', about: '看见一条线索，该信几分', C: B.BayesLab },
  signal: { name: '考场', about: '多难的考试，能分出真假', C: B.SignalLab },
  auction: { name: '拍一千次', about: '两种规矩，谁收的钱多', C: B.AuctionLab },
  match: { name: '牵红线', about: '一步步看提亲，换一边先开口', C: B.MatchLab },
  shapley: { name: '功劳簿', about: '按六种进门次序，平均算贡献', C: B.ShapleyLab },
  cutcake: { name: '切饼', about: '口味不同，怎么切最划算', C: B.CutLab },
  vote: { name: '数票', about: '同一叠票，四种数法', C: B.VoteLab },
}
