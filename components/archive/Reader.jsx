'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { words, dir } from '../../lib/text'
import { localized } from '../../lib/archive.mjs'
import Share from '../layout/Share'
import Lineage from './Lineage'
import ReadingControls from './ReadingControls'
import { saved } from './bookmarks'

const PDF = dynamic(() => import('./PdfReader'), { ssr: false })
const preferenceKey = 'raipur.reading'

export default function Reader({ item, lang }) {
  const text = localized(item, lang)
  const t = words(lang)
  const [settings, setSettings] = useState({size: 100, sepia: false})
  const [marked, mark] = useState(false)
  const [focus, setFocus] = useState(false)

  useEffect(() => {
    mark(saved().includes(item.id))
    try {
      const stored = JSON.parse(localStorage.getItem(preferenceKey))
      if (stored && stored.size >= 80 && stored.size <= 180) {
        setSettings({size: Number(stored.size), sepia: !!stored.sepia})
      }
    } catch { /* Private browsing may disable preferences. */ }
  }, [item.id])

  function update(values) {
    const next = { ...settings, ...values }
    setSettings(next)
    try { localStorage.setItem(preferenceKey, JSON.stringify(next)) } catch {}
  }

  function toggle() {
    const ids = marked ? saved().filter(id => id !== item.id) : [...saved(), item.id]
    try { localStorage.setItem('kr_bookmarks_v8', JSON.stringify(ids)) } catch {}
    mark(!marked)
  }

  return <article id="reading" className={item.type === 'books' ? 'wide' : ''}
    data-focus={focus} data-sepia={settings.sepia}>
    <div className="article-intro">
      <small>{text.tag || t[item.type]} {item.date && ' · ' + item.date}</small>
      <h1 lang={text.lang} dir={dir(text.lang)}>{text.title}</h1>
      {item.author && <p dir="auto">{item.author}</p>}
    </div>
    <ReadingControls {...{t, marked, toggle, settings, update, focus, setFocus}}>
      <Share lang={lang} title={text.title} text={text.content || text.excerpt} image={item.imageDataUrl}/>
    </ReadingControls>
    <div className="prose" lang={text.lang} dir={dir(text.lang)} style={{'--scale': settings.size / 100}}>
      {item.imageDataUrl && /^data:image\/(png|jpeg|webp);base64,/.test(item.imageDataUrl) &&
        <img alt={text.title} src={item.imageDataUrl}/>}
      {text.excerpt && <p className="lead">{text.excerpt}</p>}
      {text.content?.split(/\n\s*\n/).map((p, i) => <p dir="auto" key={i}>{p}</p>)}
      {item.root && <Lineage item={item} lang={lang} t={t}/>}
    </div>
    {item.type === 'books' && <PDF item={item} lang={lang}/>}
    <div className="article-end"><a href="#reading">{t.top} ↑</a></div>
  </article>
}
