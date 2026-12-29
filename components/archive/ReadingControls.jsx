'use client'

import { useEffect, useRef } from 'react'

export default function ReadingControls({ t, marked, toggle, settings, update, focus, setFocus, children }) {
  const bar = useRef(null)
  useEffect(() => {
    const article = bar.current.closest('article')
    const refresh = () => {
      const box = article.getBoundingClientRect()
      const distance = box.height - window.innerHeight
      const progress = distance > 0 ? Math.max(0, Math.min(1, -box.top / distance)) : 0
      bar.current.style.transform = 'scaleX(' + progress + ')'
    }
    const escape = e => { if (e.key === 'Escape') setFocus(false) }
    const observer = new ResizeObserver(refresh)
    observer.observe(article)
    window.addEventListener('scroll', refresh, { passive: true })
    window.addEventListener('resize', refresh)
    window.addEventListener('keydown', escape)
    refresh()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', refresh)
      window.removeEventListener('resize', refresh)
      window.removeEventListener('keydown', escape)
    }
  }, [setFocus])

  return <div className="reading-controls">
    <div ref={bar} className="reading-progress" aria-hidden="true"/>
    <div className="reader-actions">
    <button aria-label={marked ? t.remove : t.save} title={marked ? t.remove : t.save} aria-pressed={marked} onClick={toggle}>
      <svg aria-hidden="true" width="16" height="19" viewBox="0 0 16 19" fill={marked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5">
        <path d="M2 2h12v15l-6-4-6 4Z"/>
      </svg>
      <span>{marked ? t.remove : t.save}</span>
    </button>
    {children}
    </div>
    <div className="reader-options">
    <div className="size-controls" dir="ltr">
      <button disabled={settings.size <= 80} aria-label={t.smaller} onClick={() => update({ size: settings.size - 10 })}>A−</button>
      <button aria-label={t.resetSize} onClick={() => update({ size: 100 })}>{settings.size}%</button>
      <button disabled={settings.size >= 180} aria-label={t.larger} onClick={() => update({ size: settings.size + 10 })}>A+</button>
    </div>
    <button aria-label={t.tone} title={t.tone} aria-pressed={settings.sepia} onClick={() => update({ sepia: !settings.sepia })}>
      <span className="tone" aria-hidden="true"/>
    </button>
    <button className="focus-toggle" aria-label={focus ? t.leaveFocus : t.focus}
      title={focus ? t.leaveFocus : t.focus} aria-pressed={focus} onClick={() => setFocus(!focus)}>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d={focus ? 'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5' : 'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5'}/>
      </svg>
      <span>{focus ? t.leaveFocus : t.focus}</span>
    </button>
    </div>
  </div>
}
