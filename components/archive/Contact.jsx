'use client'

import Spinner from '../studio/Spinner'
import { useState } from 'react'
import { words } from '../../lib/text'
import { contactLinks } from '../../lib/media.mjs'

export default function Contact({lang, contact, local, live}) {
  const t = words(lang)
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const message = Object.fromEntries(['name','contact','subject','body'].map(k=>[k,data.get(k).trim()]))
    if (Object.values(message).some(v=>!v)) return setStatus(t.fill)
    setBusy(true)
    try {
      if (live) {
        const { addDoc, collection } = await import('firebase/firestore/lite')
        const { db } = await import('../../lib/firebase/archive')
        await addDoc(collection(db,'messages'),{ ...message, createdAt:new Date().toISOString() })
      } else if (local) {
        const res = await fetch('/api/local-studio', { method:'POST', headers:{'Content-Type':'application/json'},
          body:JSON.stringify({action:'contact',data:message}) })
        if (!res.ok) throw Error()
      } else throw Error()
      form.reset()
      setStatus(live ? t.sent : t.localSaved)
    } catch { setStatus(t.error) } finally { setBusy(false) }
  }
  return <div className="contact-layout">
    <aside>
      <p dir="auto">{contact.welcome || t.contactIntro}</p>
      <div className="actions">
        {contactLinks(contact).map(([label,url])=><a className="button outline" key={label} dir="auto" href={url}>{label}</a>)}
      </div>
      {contact.address && <address dir="auto">{contact.address}</address>}
      {!live && <p>{local ? t.localMessage : t.preview}</p>}
    </aside>
    <form onSubmit={submit} className="panel">
      <label>{t.name}<input dir="auto" required name="name" maxLength="100" autoComplete="name"/></label>
      <label>{t.reply}<input dir="auto" required name="contact" maxLength="200"/></label>
      <label>{t.subject}<input dir="auto" required name="subject" maxLength="200"/></label>
      <label>{t.message}<textarea dir="auto" required name="body" maxLength="4000" rows="5"/></label>
      <button disabled={busy || (!local && !live)}>{busy ? <Spinner t={t}/> : t.send}</button>
      <p role="status">{status}</p>
    </form>
  </div>
}
