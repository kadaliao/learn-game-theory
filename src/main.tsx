import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { byId } from './lessons/index.ts'
import { STEPS, RANKS, patch, rankOf, useSave, useToasts, dueCards, type Step } from './store.ts'
import { hit, setMusic } from './audio.ts'
import { Home } from './ui/home.tsx'
import { LessonPage } from './ui/lesson.tsx'
import { Drill } from './ui/drill.tsx'
import { Backstage, Book, Sandbox } from './ui/pages.tsx'
import './styles/base.css'
import './styles/pages.css'

const useHash = () => { const [h, s] = useState(() => location.hash.slice(1)); useEffect(() => { const f = () => s(location.hash.slice(1)); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, []); return h }
const NAV = [['', '戏单'], ['drill', '练功房'], ['lab', '沙盘'], ['book', '戏文簿'], ['backstage', '后台']] as const

function App() {
  const h = useHash(), s = useSave(), ts = useToasts(), [id, st] = h.split('-'), l = byId(id), step = (STEPS.some(x => x.id === st) ? st : 'watch') as Step, due = dueCards(s).length
  useEffect(() => { scrollTo(0, 0); document.title = `${l ? `${l.title}：${l.concept}` : NAV.find(n => n[0] === h && h)?.[1] ?? '博弈论影戏园'}｜对影` }, [h, l])
  return <>
    <a className="skip" href="#main" onClick={e => { e.preventDefault(); const m = document.getElementById('main'); if (m) { m.tabIndex = -1; m.focus() } }}>跳到正文</a>
    <header className="top"><a href="#" className="brand">对影</a><nav aria-label="全站">{NAV.map(([k, n]) => <a key={k} href={`#${k}`} aria-current={(k === h || (k === '' && l)) ? 'page' : undefined}>{n}{k === 'backstage' && due > 0 && <i className="due" aria-label={`${due} 道题该温了`}>{due}</i>}</a>)}</nav>
      <a href="#backstage" className="badge"><b>{RANKS[rankOf(s.fire)].name}</b><span>火候 {s.fire}</span></a>
      <button type="button" className="snd" aria-pressed={s.music} onClick={() => { if (!s.music && s.mute) patch({ mute: false }); setMusic(!s.music) }}>{s.music ? '停弦' : '起弦'}</button>
      <button type="button" className="snd" aria-pressed={!s.mute} onClick={() => { patch({ mute: !s.mute }); if (s.mute) hit('clap'); else setMusic(false) }}>{s.mute ? '开声' : '静音'}</button></header>
    {l ? <LessonPage l={l} step={step} /> : h === 'drill' ? <Drill /> : h === 'lab' ? <Sandbox /> : h === 'book' ? <Book /> : h === 'backstage' ? <Backstage /> : <Home />}
    <footer className="foot"><p className="brand">对影</p><p>戏里的数字都是为了讲清道理而设的。典故取自《战国策》《史记》《韩非子》《晏子春秋》《三国演义》，情节有删改。</p></footer>
    <div className="toasts" role="status">{ts.map(t => <div key={t.id} className={`toast ${t.kind}`}><b>{t.title}</b>{t.sub && <span>{t.sub}</span>}</div>)}</div>
  </>
}
patch({ music: false })
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
