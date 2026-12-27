'use client'

import Spinner from './Spinner'
import {useEffect, useState} from 'react'
import {getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, browserSessionPersistence, setPersistence} from 'firebase/auth'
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

  useEffect(() => onAuthStateChanged(auth, async user => {
    if (!user) {
      setData(null)
      return
    }
    setData(undefined)
    try {
      const token = await user.getIdTokenResult(true)
      if (token.claims.admin !== true || !user.emailVerified || token.signInProvider !== 'google.com') {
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

  async function login() {
    try {
      setStatus(<Spinner t={t}/>)
      await setPersistence(auth, browserSessionPersistence)
      await signInWithPopup(auth, new GoogleAuthProvider())
    } catch {
      setStatus(t.error)
    }
  }
  if (data === undefined) return <p role="status">{<Spinner t={t}/>}</p>
  if (data) return <Workspace readOnly={process.env.NEXT_PUBLIC_STUDIO_ENABLED !== 'true'} {...data} lang={lang} t={t} api={api} logout={() => {setStatus(''); signOut(auth)}}/>
  const google = <div className="panel"><button onClick={login}>{t.login}</button><p role="status">{status}</p></div>
  return local ? <LocalAdmin lang={lang}>{google}</LocalAdmin> : google
}