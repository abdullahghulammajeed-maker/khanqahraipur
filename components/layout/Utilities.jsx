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

  const [opened,setOpened] = useState(false)
  const [failed,setFailed] = useState(false)
  const player = useRef(null)
  const source = audioSource(audio.url)
  useEffect(()=>setTheme(document.documentElement.dataset.theme || 'light'),[])


  function select(value) {
    setTheme(value)
    document.documentElement.dataset.theme = value
    try { localStorage.setItem('kr_theme_v8', value) } catch {}
    close()
  }
  const volume = Math.max(0,Math.min(100,Number(audio.volume ?? 45)))
  useEffect(() => {
    if (!opened || !source?.id) return
    let video
    let cancelled = false
    function initialize() {
      if (cancelled || !player.current) return
      video = new window.YT.Player(player.current, {
        events: {
          onReady: event => {
            event.target.setVolume(volume)
            event.target.playVideo()
          },
          onStateChange: event => {
            setPlaying(event.data === 1)
            if (event.data === 0 && audio.loop === false) setOpened(false)
          },
          onError: () => setFailed(true)
        }
      })
    }
    if (window.YT?.Player) initialize()
    else {
      window.onYouTubeIframeAPIReady = initialize
      if (!document.getElementById('youtube-api')) {
        const script = document.createElement('script')
        script.id = 'youtube-api'
        script.src = 'https://www.youtube.com/iframe_api'
        script.onerror = () => {script.remove(); setFailed(true)}
        document.head.append(script)
      }
    }
    return () => {
      cancelled = true
      if (window.onYouTubeIframeAPIReady === initialize) delete window.onYouTubeIframeAPIReady
      if (video?.getIframe?.()?.isConnected) video.stopVideo?.()
    }
  }, [opened,source?.id,volume,audio.loop])

  function play() {
    close()
    setFailed(false)
    if (source?.id) {
      setPlaying(false)
      setOpened(!opened)

    } else if (source?.url) {
      const element = player.current
      element.volume = volume / 100
      if (element.paused) element.play().catch(()=>setFailed(true))
      else element.pause()
    } else setFailed(true)
  }
  const label = playing || opened ? t.stop : t.play
  return <>
    <button title={label} aria-label={label} aria-pressed={playing} onClick={play}>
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
        <DisplayIcon mode={mode}/>{t[mode]}
      </button>)}
    </div>}
    {source?.url && <audio key={source.url} ref={player} preload="none" loop={audio.loop!==false}
      src={source.url} onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
      onEnded={()=>setPlaying(false)} onError={()=>{setPlaying(false);setFailed(true)}}/>}
    {opened && source?.id && <div className="ambient-audio" aria-hidden="true">
      <iframe tabIndex={-1} ref={player} title={t.play} allow="autoplay; encrypted-media" referrerPolicy="strict-origin-when-cross-origin"
        src={'https://www.youtube-nocookie.com/embed/'+source.id+'?enablejsapi=1&autoplay=1&playsinline=1&origin='+encodeURIComponent(location.origin)+(audio.loop===false?'':'&loop=1&playlist='+source.id)}/>
    </div>}
    {failed && <span role="alert">{t.error}</span>}
  </>
}
