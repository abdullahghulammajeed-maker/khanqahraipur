'use client'

import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useEffect, useState, useRef} from 'react'
import {names, words} from '../../lib/text'
import {Search} from '../archive/Search'
import Share from './Share'
import { browserSession } from '../../lib/browser-studio'
import Utilities from './Utilities'

export default function Header({local, lang, brand, seal, audio}) {
  const pathname = usePathname()
  const section = pathname.split('/')[2] || 'home'
  const t = words(lang)
  const [menu, open] = useState('')
  const [browserActive, setBrowserActive] = useState(false)
  useEffect(() => {
    const sync = () => setBrowserActive(browserSession())
    sync()
    window.addEventListener('browser-studio', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('browser-studio', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  const [signedIn, setSignedIn] = useState(false)
  useEffect(() => {
    let disposed = false
    let unsubscribe
    let localUser = false
    let googleUser = false
    async function check() {
      if (local) {
        const res = await fetch('/api/local-studio', {
          method: 'POST', headers: {'Content-Type':'application/json'},
          body: JSON.stringify({action:'session'})
        })
        localUser = res.ok && (await res.json()).signedIn
        if (!disposed) setSignedIn(localUser || googleUser)
      }
      if (!disposed && !unsubscribe && process.env.NEXT_PUBLIC_ARCHIVE_LIVE === 'true' && (process.env.NEXT_PUBLIC_STUDIO_ENABLED === 'true' || process.env.NODE_ENV === 'development')) {
        const {getAuth, onAuthStateChanged} = await import('firebase/auth')
        const {app} = await import('../../lib/database')
        if (!disposed) unsubscribe = onAuthStateChanged(getAuth(app), user => {
          googleUser = !!user
          setSignedIn(localUser || googleUser)
        })
      }
    }
    const refresh = () => check().catch(() => setSignedIn(false))
    refresh()
    if (local) window.addEventListener('studio-session', refresh)
    return () => {
      disposed = true
      unsubscribe?.()
      window.removeEventListener('studio-session', refresh)
    }
  }, [local])
  const area = useRef(null)
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      document.documentElement.style.setProperty('--mast-height', area.current.offsetHeight + 'px')
    })
    observer.observe(area.current)
    return () => observer.disconnect()
  }, [])
  const href = key => '/' + lang + (key === 'home' ? '' : '/' + key)
  const toggle = key => open(current => current === key ? '' : key)
  useEffect(() => { open('') }, [pathname])
  useEffect(() => {
    function close(event) {
      if (event.key === 'Escape' || !area.current?.contains(event.target)) open('')
    }
    document.addEventListener('pointerdown',close)
    document.addEventListener('keydown',close)
    return () => {
      document.removeEventListener('pointerdown',close)
      document.removeEventListener('keydown',close)
    }
  }, [])
  const link = key => <Link key={key} prefetch={false} href={href(key)} onClick={()=>open('')}
    aria-current={key===section?'page':undefined}>{t[key]}</Link>
  const primary = ['biographies','research','trees','books']
  const more = ['gallery','sources','saved','contact']
  const languages = Object.entries(names).map(([code,name]) =>
    <Link key={code} lang={code} href={'/'+code+pathname.slice(3)} prefetch={false}
      aria-current={lang===code?'page':undefined}>{name}</Link>)

  return <header className="masthead" ref={area}>
    <div className="wrap mast-row">
      <Link href={href('home')} className="wordmark">
        <img width="48" height="48" src={seal==='/seal.jpg'?'/seal-icon.webp':seal} alt=""/><span>{brand}</span>
      </Link>
      <nav aria-label={t.explore}>{primary.map(link)}</nav>
      <div className="mast-actions">
        <Search lang={lang}/>
        <Utilities lang={lang} audio={audio} menu={menu} toggle={toggle} close={()=>open('')}/>
        <button className="language-toggle" aria-expanded={menu==='language'} onClick={()=>toggle('language')}>
          {names[lang]} <svg width="12" height="8" viewBox="0 0 12 8"><path d="M1 1l5 5 5-5" stroke="currentColor" strokeWidth="1.5" fill="none"/></svg>
        </button>
        <Link className="session-link" href={href('studio')} prefetch={false}>{signedIn || browserActive ? t.studio : t.signIn}</Link>
        <button aria-label={t.menu} title={t.menu} aria-expanded={menu==='links'} onClick={()=>toggle('links')}>
          <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.8" strokeLinecap="round">
            <path d={menu==='links'?'M5 5l14 14M19 5L5 19':'M3 5h18M3 12h18M3 19h18'}/>
          </svg>
        </button>
      </div>
      {menu==='language' && <div className="float-panel lang-panel">{languages}</div>}
      {menu==='links' && <div className="float-panel site-menu">
        <div className="menu-languages">{languages}</div>
        <div className="menu-primary">{primary.map(link)}</div>
        {more.map(link)}
        <Share lang={lang} title={brand} home/>
        <Link className="session-link" href={href('studio')}>{signedIn || browserActive ? t.studio : t.signIn}</Link>
      </div>}
    </div>
  </header>
}
