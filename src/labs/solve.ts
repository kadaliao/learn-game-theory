export type P2 = [number, number]
/** 纯策略均衡 */
export function pureNE(p: P2[][]): P2[] {
  const r: P2[] = []
  p.forEach((row, i) => row.forEach((c, j) => { if (p.every(x => x[j][0] <= c[0]) && row.every(x => x[1] <= c[1])) r.push([i, j]) }))
  return r
}
/** 2×2 的完全混合均衡：返回 [红方选第一行的概率, 绿方选第一列的概率] */
export function mixNE(p: P2[][]): P2 | null {
  const [[a, b], [c, d]] = p
  const dq = a[0] - b[0] - c[0] + d[0], dp = a[1] - b[1] - c[1] + d[1]
  if (!dq || !dp) return null
  const q = (d[0] - b[0]) / dq, x = (d[1] - c[1]) / dp
  return q > 1e-9 && q < 1 - 1e-9 && x > 1e-9 && x < 1 - 1e-9 ? [x, q] : null
}
/** 某一方的占优策略（严格） */
export function dominant(p: P2[][], who: 0 | 1): number | null {
  const n = who ? p[0].length : p.length, m = who ? p.length : p[0].length
  const v = (i: number, j: number) => (who ? p[j][i][1] : p[i][j][0])
  for (let i = 0; i < n; i++) if ([...Array(n).keys()].every(k => k === i || [...Array(m).keys()].every(j => v(i, j) > v(k, j)))) return i
  return null
}
export const frac = (x: number) => { for (const d of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12]) { const n = Math.round(x * d); if (Math.abs(n / d - x) < 1e-6) return d === 1 ? String(n) : `${n}/${d}` } return x.toFixed(2) }
export function shapley3(v: Record<string, number>): number[] {
  const f = (s: number[]) => (s.length ? v[[...s].sort().join('')] : 0), r = [0, 0, 0]
  for (const p of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) p.forEach((x, i) => (r[x] += (f(p.slice(0, i + 1)) - f(p.slice(0, i))) / 6))
  return r
}
