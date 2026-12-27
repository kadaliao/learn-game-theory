import { A } from './a.ts'
import { B } from './b.ts'
import { C } from './c.ts'
import { D } from './d.ts'
import type { Lesson } from './types.ts'
export * from './types.ts'
export const LESSONS: Lesson[] = [...A, ...B, ...C, ...D]
export const byId = (id: string) => LESSONS.find(l => l.id === id)
