'use client'

import dynamic from 'next/dynamic'
import { words } from '../../lib/text'
import Spinner from './Spinner'
import Dashboard from './Dashboard'

const LocalAdmin = dynamic(() => import('./LocalAdmin'), { ssr: false, loading: () => <Spinner t={words('en')}/> })
const Admin = dynamic(() => import('./Admin'), { ssr: false, loading: () => <Spinner t={words('en')}/> })

export default function Studio({ lang, report, local }) {
  const t = words(lang)
  const live = process.env.NEXT_PUBLIC_ARCHIVE_LIVE === 'true'
  if (!live && local) return <LocalAdmin lang={lang} />
  if (live && (process.env.NEXT_PUBLIC_STUDIO_ENABLED === 'true' || process.env.NODE_ENV === 'development')) {
    return <Admin lang={lang} local={local} />
  }
  return <>
    <div className="panel">
      <h2>{t.signIn}</h2>
      <p>{t.locked}</p>
      <button disabled>{t.login}</button>
    </div>
    {!live && <Dashboard report={report} lang={lang} preview />}
  </>
}
