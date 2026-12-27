// 听验：列出某折每句的文件，交给 listen.py
import { SHOWS } from '../src/shows/index.ts'
import { voiceFile } from './voice.ts'
for (const l of SHOWS[process.argv[2]]().lines) console.log([l.who, voiceFile(l.who, l.text), l.text].join('\t'))
