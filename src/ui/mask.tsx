import { TRAITS, traitN, traitOf, type Save, type Trait } from '../store.ts'

/** 京剧脸谱的底色各有说法，这里拿来写棋风 */
const DYE: Record<Trait, [string, string, string]> = {
  coop: ['#6d2348', '紫脸', '稳重厚道，肯替别人留一份'],
  trust: ['#c4281a', '红脸', '忠义，先信别人三分'],
  dare: ['#1d4f86', '蓝脸', '桀骜，桥上绝不先让'],
  bluff: ['#f4ead2', '白脸', '多谋善诈，话只说一半'],
  grit: ['#1f1412', '黑脸', '刚直，谁欺负我我都记着'],
  sight: ['#e0a019', '黄脸', '深沉，落子之前先看终局'],
}
export function read(s: Save) {
  const v = Object.fromEntries(TRAITS.map(t => [t.id, traitOf(s, t.id)])) as Record<Trait, number>
  const top = TRAITS.map(t => t.id).sort((a, b) => v[b] - v[a])
  return { v, top: top[0], second: top[1], n: traitN(s), dye: DYE[top[0]], dye2: DYE[top[1]] }
}
export function Mask({ s, size = 260 }: { s: Save; size?: number }) {
  const { v, n, dye, dye2 } = read(s), plain = n < 8
  const base = plain ? '#f1d9a8' : dye[0], ink = '#1f0f0d', light = '#fbf0d6', hot = base === '#c4281a' ? '#e0a019' : '#c4281a', sec = plain ? '#e0a019' : dye2[0] === base ? hot : dye2[0]
  // 眉梢随“刚”上挑，眼窝随“诈”变长，额纹随“勇”升高，颊纹随“仁”变圆
  const up = 14 + v.grit * 34, long = 10 + v.bluff * 26, fl = 26 + v.dare * 44, round = 14 + v.coop * 20, eye = 7 + v.sight * 6
  const half = (k: number) => <g transform={k < 0 ? 'translate(300 0) scale(-1 1)' : undefined}>
    <path d={`M158,176 C176,${150 - v.dare * 8} 214,${146 - long * .3} ${240 + long * .3},${168 - long} C${244 + long * .2},196 226,222 196,226 C172,226 156,206 158,176Z`} fill={light} />
    <path d={`M164,178 C178,158 212,152 ${236 + long * .2},${174 - long * .7} C236,196 220,212 196,214 C176,214 164,200 164,178Z`} fill={ink} />
    <path d="M178,186 C188,174 208,172 222,182 C212,196 190,200 178,186Z" fill={light} /><circle cx="200" cy="185" r={eye} fill={ink} /><circle cx="203" cy="182" r="2.4" fill={light} />
    <path d={`M156,148 C176,${132 - up * .2} 206,${128 - up * .5} ${250},${146 - up * 1.3} C${240},${150 - up * .5} 206,${148 - up * .15} 160,164Z`} fill={ink} />
    <path d={`M152,${132} C166,${118 - v.dare * 6} 178,${104 - fl * .3} 176,${96 - fl * .5} C192,${100 - fl * .2} 196,122 176,134Z`} fill={sec} />
    <path d={`M170,250 C${190 + round},238 ${214 + round * .6},252 ${212 + round * .5},${270 + round * .3} C${208},${288 + round * .3} 184,${286 + round * .2} 184,272 C186,262 200,262 202,270`} fill="none" stroke={base === ink || base === '#1f1412' ? light : ink} strokeWidth="6" strokeLinecap="round" />
    <path d={`M250,176 C262,214 254,262 226,300 C240,262 242,220 236,196Z`} fill={sec} opacity=".95" />
    <path d="M150,300 C160,292 176,292 190,300 C178,312 162,314 150,312Z" fill="#b01f16" />
  </g>
  return <svg viewBox="0 0 300 380" width={size} height={size * 380 / 300} className="mask" role="img" aria-label={plain ? '一张还没开脸的素面' : `${dye[1]}，${dye2[1]}的花纹`}>
    <path d="M22,120 C6,52 70,8 150,8 C230,8 294,52 278,120 L262,132 C240,92 196,78 150,78 C104,78 60,92 38,132Z" fill={ink} /><path d="M40,112 C66,76 106,62 150,62 C194,62 234,76 260,112" fill="none" stroke="#e8a63a" strokeWidth="5" />{[70, 110, 150, 190, 230].map((x, i) => <circle key={x} cx={x} cy={[56, 38, 32, 38, 56][i]} r="9" fill={i % 2 ? '#0b7a66' : '#c4281a'} stroke="#e8a63a" strokeWidth="3" />)}
    <path d="M42,128 C52,86 104,72 150,72 C196,72 248,86 258,128 C268,190 256,268 214,322 C190,350 168,360 150,360 C132,360 110,350 86,322 C44,268 32,190 42,128Z" fill={base} stroke={ink} strokeWidth="5" />
    {!plain && <path d={`M150,${142} C138,126 ${138 - v.dare * 6},108 150,${100 - fl * .3} C${162 + v.dare * 6},108 162,126 150,142Z`} fill={hot} />}
    {v.sight > .55 && !plain && <path d="M150,92 a14,14 0 1 0 10,24 a11,11 0 1 1 -10,-24Z" fill="#fbf0d6" />}
    <path d="M150,150 C142,180 142,216 128,240 C124,256 138,262 150,262 C162,262 176,256 172,240 C158,216 158,180 150,150Z" fill={light} opacity={plain ? .6 : .96} />
    {half(1)}{half(-1)}<path d="M136,250 q6,6 12,2 M164,250 q-6,6 -12,2" stroke={ink} strokeWidth="3.6" fill="none" strokeLinecap="round" /><path d="M122,303 C140,307 160,307 178,303" stroke={ink} strokeWidth="3.4" fill="none" />
    {!plain && v.grit > .5 && <path d="M118,330 C138,320 162,320 182,330 C172,346 162,350 150,350 C138,350 128,346 118,330Z" fill={ink} />}
  </svg>
}
