'use client'

import {browserSession, setBrowserSession, browserCode, browserWorkspace} from '../../lib/browser-studio'
import Spinner from './Spinner'
import {useEffect, useState} from 'react'
import {getAuth, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, signOut, onAuthStateChanged, browserSessionPersistence, setPersistence} from 'firebase/auth'
import {app} from '../../lib/database'
import {loadArchive} from '../../lib/firebase/archive'
import {saveEntry, saveProfile, countMessages, upload, messages, removeMessage} from '../../lib/firebase/studio'
import {words} from '../../lib/text'
import LocalAdmin from './LocalAdmin'
import Workspace from './Workspace'

const auth = getAuth(app)
const api = {loadArchive:()=>loadArchive(true), saveEntry, saveProfile, upload, messages, removeMessage}

export default function Admin({lang, local}) {
  const t = words(lang)
  const [data, setData] = useState(undefined)
  const [status, setStatus] = useState('')

  const [browser, setBrowser] = useState(null)
  async function openBrowser() {
    const workspace = browserWorkspace(await loadArchive(false))
    const initial = workspace.loadArchive()
    setBrowserSession(true)
    setBrowser({api:workspace, initial})
    setStatus('')
  }

  useEffect(() => onAuthStateChanged(auth, async user => {
    if (!user) {
      if (browserSession()) {
        try { await openBrowser() } catch { setStatus(t.error) }
      }
      setData(null)
      return
    }
    setData(undefined)
    try {
      const token = await user.getIdTokenResult(true)
      if (token.claims.admin !== true || !user.emailVerified || !['google.com', 'password'].includes(token.signInProvider)) {
        await signOut(auth)
        setStatus(t.locked)
        return
      }
      const [initial, messages] = await Promise.all([api.loadArchive(), countMessages().catch(() => null)])
      if (auth.currentUser === user) setData({initial, messages})
    } catch {
      setData(null)
      setStatus(t.error)
    }
  }), [lang])

  const adminEmail = process.env.NEXT_PUBLIC_STUDIO_EMAIL?.trim()
  const [pending, setPending] = useState(false)

  async function login(credentials) {
    if (pending) return
    setPending(true)
    try {
      setStatus(<Spinner t={t}/>)
      if (credentials && await browserCode(credentials.code)) {
        await openBrowser()
        return
      }
      await setPersistence(auth, browserSessionPersistence)
      if (credentials) {
        await signInWithEmailAndPassword(auth, credentials.email, credentials.code)
      } else {
        await signInWithPopup(auth, new GoogleAuthProvider())
      }
    } catch (error) {
      const credentialErrors = ['auth/invalid-credential','auth/invalid-email','auth/wrong-password','auth/user-not-found']
      if (credentials && credentialErrors.includes(error.code)) setStatus(t.firebasePassword)
      else if (error.code === 'auth/operation-not-allowed') setStatus(t.providerDisabled)
      else setStatus(error.code?.startsWith('auth/') ? t.error + ' (' + error.code + ')' : t.error)
    } finally {
      setPending(false)
    }
  }
  if (data === undefined) return <div className="studio-loading"><Spinner t={t}/></div>
  if (data) return <Workspace readOnly={process.env.NEXT_PUBLIC_STUDIO_ENABLED !== 'true'} {...data} lang={lang} t={t} api={api} logout={() => {setStatus(''); signOut(auth)}}/>
  if (browser) return <>
    <p role="status">{t.browserOnly}</p>
    <Workspace {...browser} lang={lang} t={{...t, done:t.localSaved, publish:t.save}}
      logout={() => {setBrowserSession(false); setBrowser(null)}}/>
  </>
  const signIn = <div className="panel local-login">
    <form onSubmit={event => {
      event.preventDefault()
      const fields = new FormData(event.currentTarget)
      login({email: adminEmail || fields.get('email').trim(), code: fields.get('code')})
    }}>
      <h2>{t.signIn}</h2>
      {adminEmail ? <input type="hidden" name="email" value={adminEmail} autoComplete="username"/> :
        <label>{t.adminEmail}<input name="email" type="email" dir="ltr" autoComplete="username"/></label>}
      <label>{t.accessCode}<input type="password" name="code" required dir="ltr" autoComplete="current-password"/></label>
      <div className="actions">
        <button disabled={pending}>{t.signIn}</button>
        <button type="button" className="outline" disabled={pending} onClick={() => login()}>{t.login}</button>
      </div>
      <p role="status">{status}</p>
    </form>
  </div>
  return local ? <LocalAdmin lang={lang}>{signIn}</LocalAdmin> : signIn
}