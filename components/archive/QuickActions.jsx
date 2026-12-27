'use client'

import { useState, useEffect } from 'react'
import { saved } from './bookmarks'
import Share from '../layout/Share'
import { words } from '../../lib/text'

export default function QuickActions({id,lang,title,image,path}) {
  const [marked, setMarked] = useState(false)
  const t = words(lang)
  useEffect(()=>setMarked(saved().includes(id)),[id])
  function toggle() {
    const ids = marked ? saved().filter(key=>key!==id) : [...saved(),id]
    try {localStorage.setItem('kr_bookmarks_v8',JSON.stringify(ids))} catch {}
    setMarked(!marked)
  }
  return <div className="quick-actions">
    <button aria-pressed={marked} onClick={toggle}>{marked ? t.remove : t.save}</button>
    <Share lang={lang} title={title} image={image} path={path}/>
  </div>
}
