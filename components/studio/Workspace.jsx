import { useEffect, useState } from 'react'
import Link from 'next/link'
import { studioPages } from '../../lib/studio-pages.mjs'
import { usePathname, useRouter } from 'next/navigation'
import { summarize } from '../../lib/reports.mjs'
import Inbox from './Inbox'
import Backup from './Backup'
import Dashboard from './Dashboard'
import EntryEditor from './EntryEditor'
import EntryManager from './EntryManager'
import Settings from './Settings'
import Tools from './Tools'

export default function Workspace({ lang, t, initial, api, logout, messages }) {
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
  const tab = usePathname().split('/')[3] || 'dashboard'
  useEffect(() => {
    const current = document.querySelector('.studio-tabs [aria-current=page]')
    if (current && current.parentElement.scrollWidth > current.parentElement.clientWidth) {
      const strip = current.parentElement
      const offset = current.getBoundingClientRect().left - strip.getBoundingClientRect().left
      strip.scrollBy({left: offset + (current.offsetWidth - strip.clientWidth) / 2})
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
        onAdd={type => {
          setEditing({ type });
          setTab('edit');
        }} />
    }
    if (tab === 'messages') return <Inbox api={api} t={t} run={run} onCount={setMessageCount}/>
    if (tab === 'backup') return <Backup {...{lang,items,info,t,api,run,busy,refresh}} say={setStatus}/>
    if (tab === 'settings') return <Settings saveProfile={api.saveProfile} info={info} update={update} run={run} say={setStatus} t={t} busy={busy} />;
    if (tab !== 'edit') return <Tools lang={lang} tab={tab} onEntry={startEntry} switchTab={setTab} />;
    if (edit) return <EntryEditor upload={api.upload} edit={edit} lang={lang} t={t} run={run} say={setStatus} write={write} busy={busy} onCancel={() => setEditing(null)} />;
    return <EntryManager save={item=>run(()=>write(item))} items={items} lang={lang} t={t} busy={busy} onEdit={setEditing} onDelete={id => run(() => write({
      id,
      deleted: true
    }))} />;
  }
  return <div className="studio-layout">
    <nav className="studio-tabs" aria-label={t.studio}>
      {studioPages.map(k => <Link key={k} href={base + '/' + k}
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
      <p role="status">{busy ? t.loading : status}</p>
      {panel()}
    </div>
  </div>
}
