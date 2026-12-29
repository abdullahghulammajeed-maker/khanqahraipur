import Spinner from './Spinner'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { studioPages } from '../../lib/studio-pages.mjs'
import { usePathname, useRouter } from 'next/navigation'
import { summarize } from '../../lib/reports.mjs'
import Inbox from './Inbox'
import Backup from './Backup'
import Dashboard from './Dashboard'
import AddEntry from './AddEntry'
import EntryManager from './EntryManager'
import Settings from './Settings'
import Tools from './Tools'

export default function Workspace({ readOnly = false, lang, t, initial, api, logout, messages }) {
  const router = useRouter()
  const [messageCount,setMessageCount] = useState(messages)
  async function refresh() {
    const {items,settings,contact} = await api.loadArchive()
    setItems(items)
    update({settings,contact})
  }
  function startEntry(entry) {
    setEditing(entry)
    setTab('edit')
  }
  const [items, setItems] = useState(initial.items)
  const [info, update] = useState({settings: initial.settings, contact: initial.contact})
  const [edit, setEditing] = useState(null)
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const base = '/' + lang + '/studio'
  const pages = readOnly ? ['dashboard', 'edit', 'messages'] : studioPages.filter(page => !api.browserOnly || page !== 'messages')
  const requested = usePathname().split('/')[3]
  const tab = pages.includes(requested) ? requested : 'dashboard'
  const navigation = useRef(null)
  useEffect(() => {
    const strip = navigation.current
    const current = strip.querySelector('[aria-current=page]')
    function updateEdges() {
      const limit = strip.scrollWidth - strip.clientWidth
      const left = getComputedStyle(strip).direction === 'rtl' ? limit + strip.scrollLeft : strip.scrollLeft
      strip.style.setProperty('--fade-left', left > 1 ? '20px' : '0px')
      strip.style.setProperty('--fade-right', limit - left > 1 ? '20px' : '0px')
    }
    function reveal() {
      if (current && strip.scrollWidth > strip.clientWidth) {
        const offset = current.getBoundingClientRect().left - strip.getBoundingClientRect().left
        strip.scrollBy({left: offset + (current.offsetWidth - strip.clientWidth) / 2})
      }
      updateEdges()
    }
    const observer = new ResizeObserver(reveal)
    observer.observe(strip)
    if (current) observer.observe(current)
    strip.addEventListener('scroll', updateEdges, {passive:true})
    return () => {
      observer.disconnect()
      strip.removeEventListener('scroll', updateEdges)
    }
  }, [tab])

  function setTab(next) {
    if (next !== tab) window.history.pushState(null, '', base + '/' + next)
  }

  async function run(fn) {
    setBusy(true)
    setStatus('')
    try {
      await fn()
      router.refresh()
    } catch {
      setStatus(t.error)
    } finally {
      setBusy(false)
    }
  }

  async function write(item) {
    await api.saveEntry(item)
    setItems((await api.loadArchive()).items)
    setEditing(null)
    setStatus(t.done)
  }

  function panel() {
    if (tab === 'dashboard') {
      return <Dashboard lang={lang} report={summarize(items.filter(item=>item.status!=='draft'))} messages={messageCount}
        drafts={items.filter(i=>i.status==='draft').length} pinned={items.filter(i=>i.pinned).length}
        />
    }
    if (tab === 'messages') return <Inbox readOnly={readOnly} api={api} t={t} run={run} onCount={setMessageCount}/>
    if (tab === 'backup') return <Backup {...{lang,items,info,t,api,run,busy,refresh}} say={setStatus}/>
    if (tab === 'settings') return <Settings saveProfile={api.saveProfile} info={info} update={update} run={run} say={setStatus} t={t} busy={busy} />;
    if (tab !== 'edit') return <Tools lang={lang} tab={tab} onEntry={startEntry} switchTab={setTab} />;
    return <EntryManager readOnly={readOnly} save={item=>run(()=>write(item))} items={items} lang={lang} t={t} busy={busy} onEdit={setEditing} onDelete={id => run(() => write({
      id,
      deleted: true
    }))} />;
  }
  return <>
    <div className="bar studio-heading">
      <h1>{t.studio}</h1>
      {readOnly ? <small>Firebase · {t.readOnly}</small> : <button disabled={busy} onClick={() => {setStatus(''); setEditing({})}}>+ {t.new}</button>}
    </div>
    {edit && <AddEntry edit={edit} lang={lang} t={t} upload={api.upload} run={run}
      say={setStatus} write={write} busy={busy} status={status} onCancel={() => setEditing(null)}/>}
    <div className="studio-layout">
    <nav ref={navigation} className="studio-tabs" aria-label={t.studio}>
      {pages.map(k => <Link key={k} href={base + '/' + k}
        aria-current={tab === k ? 'page' : undefined} onClick={event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
          event.preventDefault()
          setStatus('')
          setTab(k)
        }} prefetch={false}>
        {t[k]}
      </Link>)}
      <button onClick={logout}>{t.logout}</button>
    </nav>
    <div className="studio-body" key={tab === 'quote' ? 'ocr' : tab}>
      <p role="status">{edit ? null : busy ? <Spinner t={t}/> : status}</p>
      {panel()}
    </div>
    </div>
  </>
}
