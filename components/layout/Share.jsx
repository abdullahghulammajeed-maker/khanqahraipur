'use client'

import { useRef, useState } from 'react'
import { words } from '../../lib/text'

export default function Share({ lang, title, text = '', image, home = false, path }) {
  const t = words(lang)
  const dialog = useRef(null)
  const [url, setUrl] = useState('')
  const [status, setStatus] = useState('')
  const message = [title, text, url].filter(Boolean).join('\n')

  function open() {
    setUrl(path ? location.origin + path : home ? location.origin + '/' + lang : location.origin + location.pathname)
    setStatus('')
    dialog.current.showModal()
  }

  async function copy(value) {
    try {
      await navigator.clipboard.writeText(value)
      setStatus(t.copied)
    } catch { setStatus(t.error) }
  }

  async function share() {
    try {
      if (!navigator.share) return copy(message)
      const options = { title, text, url }
      if (image && navigator.canShare) {
        const blob = await (await fetch(image)).blob()
        const file = new File([blob], 'raipur.' + blob.type.split('/')[1], {type:blob.type})
        if (navigator.canShare({files:[file]})) options.files = [file]
      }
      await navigator.share(options)
    } catch (error) {
      if (error.name !== 'AbortError') setStatus(t.error)
    }
  }

  return <>
    <button className="share-trigger" aria-label={t.share} title={t.share} onClick={open}>
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M9 11l6-5M9 13l6 5"/>
      </svg><span>{t.share}</span>
    </button>
    <dialog ref={dialog} aria-label={t.share} className="share-sheet">
      <div className="panel">
        <div className="bar"><h2>{t.share}</h2><button onClick={() => dialog.current.close()} aria-label={t.close}>×</button></div>
        <p dir="auto">{title}</p>
        <input aria-label={t.copyLink} readOnly value={url} dir="ltr" onFocus={e=>e.target.select()}/>
        <div className="actions">
          <button onClick={share}>{t.share}</button>
          <button onClick={()=>copy(url)}>{t.copyLink}</button>
          {text && <button onClick={()=>copy([title, text].join('\n'))}>{t.copy}</button>}
          <a href={'https://wa.me/?text='+encodeURIComponent(message)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a href={'https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent([title,text].join('\n'))} target="_blank" rel="noopener noreferrer">Telegram</a>
          <a href={'mailto:?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(message)}>{t.email}</a>
          {image && <a href={image} download={'raipur.'+image.split(';')[0].split('/')[1]}>{t.download}</a>}
        </div>
        <p role="status">{status}</p>
      </div>
    </dialog>
  </>
}
