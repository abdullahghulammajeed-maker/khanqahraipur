'use client'

import Spinner from './Spinner'
import { useEffect, useState } from 'react'
import { words } from '../../lib/text'
import Workspace from './Workspace'

async function request(action, data) {
  const pdf = action === 'upload'
  const response = await fetch('/api/local-studio', {
    method: 'POST',
    headers: { 'Content-Type': pdf ? 'application/pdf' : 'application/json' },
    body: pdf ? data : JSON.stringify({ action, data })
  })
  if (!response.ok) throw Error('Local studio request failed')
  return response.json()
}

const api = {
  messages: async () => (await request('read')).messages,
  removeMessage: id => request('removeMessage',id),
  loadArchive: () => request('read'),
  saveEntry: item => request('entry', item),
  saveProfile: info => request('profile', info),
  upload: async file => (await request('upload', file)).file
}

export default function LocalAdmin({ lang, children }) {
  const t = words(lang)
  const [initial, setInitial] = useState(null)
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(true)

  useEffect(() => {
    request('session').then(session => session.signedIn ? api.loadArchive() : null).then(setInitial).catch(() => {}).finally(() => setBusy(false))
  }, [])

  if (busy && !initial) return <div className="studio-loading"><Spinner t={t}/></div>

  async function signIn(event) {
    event.preventDefault()
    const form = event.currentTarget
    const code = new FormData(form).get('email')
    form.reset()
    setBusy(true)
    setError(false)
    try {
      setInitial(await request('login', code))
      window.dispatchEvent(new Event('studio-session'))
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    await request('logout')
    setInitial(null)
    window.dispatchEvent(new Event('studio-session'))
  }

  return <>

    {initial ? <Workspace lang={lang} initial={initial} messages={initial.messages.length} api={api} logout={signOut}
      t={{ ...t, done: t.localSaved, publish: t.save }}/> :
      <form className="panel local-login" onSubmit={signIn}>
        <h2>{t.signIn}</h2>
        <label>{t.code}
          <input name="email" type="password" dir="ltr" required maxLength={128} autoComplete="off"/>
        </label>
        {error && <p role="alert">{t.invalid}</p>}
        <button disabled={busy}>{busy ? <Spinner t={t}/> : t.signIn}</button>
      </form>}
    {!initial && children}
  </>
}
