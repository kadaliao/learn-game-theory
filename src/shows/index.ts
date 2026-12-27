import * as a1 from './act1.ts'
import * as a2 from './act2.ts'
import { repeat, evo, pub } from './act3.ts'
import * as a4 from './act4.ts'
import * as a5 from './act5.ts'
import type { Make } from './kit.ts'
/** 十八折戏，键名就是课程 id */
export const SHOWS: Record<string, Make> = { ...a1, ...a2, repeat, evo, public: pub, ...a4, ...a5 }
