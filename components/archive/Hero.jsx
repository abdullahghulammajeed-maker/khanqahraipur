'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { dir, words } from '../../lib/text'

export default function Hero({ slides, lang, brand }) {
  const t = words(lang)
  const entries = slides.length ? slides : [{
    title: brand, language: lang, category: t.intro, excerpt: t.lead, url: '/' + lang + '/sources'
  }]
  const [index, select] = useState(0)
  const [paused, pause] = useState(false)
  const [hover, setHover] = useState(false)
  const count = entries.length
  const current = index % count

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const check = () => { if (motion.matches) pause(true) }
    check()
    motion.addEventListener('change', check)
    return () => motion.removeEventListener('change', check)
  }, [])

  useEffect(() => {
    if (count < 2 || paused || hover) return
    const timer = setInterval(() => {
      if (!document.hidden) select(n => (n + 1) % count)
    }, 5000)
    return () => clearInterval(timer)
  }, [count, paused, hover])

  return <section className="feature" data-slide={current} aria-label={t.explore}
    onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
    onFocus={event => { if (event.target.matches(':focus-visible')) pause(true) }}>
    <div className="feature-copy">
      <div className="slide-stack" aria-live={paused ? 'polite' : 'off'}>
        {entries.map((item, i) => {
          const active = i === current
          const Title = active ? 'h1' : 'div'
          return <div className="feature-slide" key={item.url} aria-hidden={!active}>
            <div className="eyebrow">{item.category}{item.date && <span> · {item.date}</span>}</div>
            <Title className="feature-title" lang={item.language} dir={dir(item.language)}>{item.title}</Title>
            <p lang={item.language} dir={dir(item.language)}>{item.excerpt}</p>
          </div>
        })}
      </div>
      <div className="feature-actions">
        <Link className="read-feature" href={entries[current].url} prefetch={false}>
          {slides.length ? t.read : t.sources}
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" width="20" height="20" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 12h17m-7-7 7 7-7 7"/>
          </svg>
        </Link>
        {count > 1 && <div className="slide-controls">
          {entries.map((item,i) => <button key={item.url} aria-label={item.title}
            aria-current={current === i ? 'true' : undefined}
            onClick={() => { select(i); pause(true) }}><span/></button>)}
          <button aria-label={paused ? t.resumeSlides : t.pauseSlides} title={paused ? t.resumeSlides : t.pauseSlides}
            onClick={() => { pause(!paused); setHover(false) }}>
            <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
              <path d={paused ? 'M4 2L14 8L4 14Z' : 'M3 2h3v12H3zM10 2h3v12h-3z'}/>
            </svg>
          </button>
        </div>}
      </div>
    </div>
  </section>
}
