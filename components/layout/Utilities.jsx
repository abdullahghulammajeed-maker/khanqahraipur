'use client'

import {useState, useEffect, useRef} from 'react'
import {words} from '../../lib/text'
import {audioSource} from '../../lib/media.mjs'

function DisplayIcon({mode}) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
    {mode==='dark' ? <path d="M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z"/> :
      mode==='sepia' ? <><path d="M2 12q10-14 20 0-10 14-20 0Z"/><circle cx="12" cy="12" r="3"/></> :
      <><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>}
  </svg>
}

export default function Utilities({lang, audio, menu, toggle, close}) {
  const t = words(lang)
  const [theme,setTheme] = useState('light')
  const [playing,setPlaying] = useState(false)
  const [local,setLocal] = useState('')
  const [failed,setFailed] = useState(false)
  const player = useRef(null)
  const source = local ? {url:local} : audioSource(audio.url)
  useEffect(()=>setTheme(document.documentElement.dataset.theme || 'light'),[])
  useEffect(()=>()=>{ if(local) URL.revokeObjectURL(local) },[local])

  function select(value) {
    setTheme(value)
    document.documentElement.dataset.theme = value
    try { localStorage.setItem('kr_theme_v8', value) } catch {}
    close()
  }
  const label = playing ? t.stop : t.play
  return <>
    <button title={label} aria-label={label} aria-pressed={playing} onClick={()=>{
      setPlaying(!playing)
      setFailed(false)
      if (playing) close()
      else toggle('audio')
    }}>
      <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {playing ? <path d="M4 10v4m4-8v12m4-15v18m4-15v12m4-8v4"/> :
        <path d="M3 15v-3a9 9 0 1 1 18 0v3M3 13h3q2 0 2 2v4q0 2-2 2H5q-2 0-2-2ZM21 13h-3q-2 0-2 2v4q0 2 2 2h1q2 0 2-2Z"/>}
      </svg>
    </button>
    <button aria-label={t.theme} title={t.theme} aria-expanded={menu==='theme'} onClick={()=>toggle('theme')}>
      <DisplayIcon mode={theme}/>
    </button>
    {menu==='theme' && <div className="float-panel mode-list">
      {['light','sepia','dark'].map(mode=><button key={mode} onClick={()=>select(mode)} aria-pressed={theme===mode}>
        <DisplayIcon mode={mode}/>{t[mode]}{mode===theme && <span>✓</span>}
      </button>)}
    </div>}
    {playing && <div className="float-panel player-panel" hidden={menu!=='audio'}>
      {source?.id && <iframe title={t.play} src={'https://www.youtube-nocookie.com/embed/'+source.id+'?autoplay=1&playsinline=1'+(audio.loop===false?'':'&loop=1&playlist='+source.id)} allow="autoplay; encrypted-media" referrerPolicy="strict-origin-when-cross-origin"/>}
      {source?.url && <audio key={source.url} controls autoPlay ref={player} loop={audio.loop!==false} src={source.url}
        onLoadedMetadata={()=>{player.current.volume=Math.max(0,Math.min(1,Number(audio.volume ?? 45)/100))}}
        onError={()=>setFailed(true)}/>}
      {(!source || failed) && <p role="alert">{t.error}</p>}
      {source?.id && <a href={'https://youtu.be/'+source.id} target="_blank" rel="noopener noreferrer">{t.open} ↗</a>}
      <label>{t.localAudio}<input type="file" accept="audio/*" onChange={e=>{
        const file = e.target.files[0]
        if(file){setLocal(URL.createObjectURL(file));setFailed(false)}
      }}/></label>
      {local && <button onClick={()=>{setLocal('');setFailed(false)}}>{t.resetAudio}</button>}
    </div>}
  </>
}
