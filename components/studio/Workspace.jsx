import { useState } from 'react'
import { useRouter } from 'next/navigation'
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
  const [tab, setTab] = useState('dashboard')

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
    if (tab === 'backup') return <Backup {...{items,info,t,api,run,busy,refresh}} say={setStatus}/>
    if (tab === 'settings') return <Settings saveProfile={api.saveProfile} info={info} update={update} run={run} say={setStatus} t={t} busy={busy} />;
    if (tab !== 'edit') return <Tools lang={lang} tab={tab} onEntry={startEntry} switchTab={setTab} />;
    if (edit) return <EntryEditor upload={api.upload} edit={edit} lang={lang} t={t} run={run} say={setStatus} write={write} busy={busy} onCancel={() => setEditing(null)} />;
    return <EntryManager save={item=>run(()=>write(item))} items={items} lang={lang} t={t} busy={busy} onEdit={setEditing} onDelete={id => run(() => write({
      id,
      deleted: true
    }))} />;
  }
  return <>
    <p role="status">{busy ? t.loading : status}</p>

      <div className="actions toolbar studio-tabs">
        {['dashboard', 'edit', 'messages', 'settings', 'ocr', 'quote', 'backup'].map(k => <button key={k} aria-pressed={tab === k} onClick={() => {
          setTab(k);
          setStatus('');
        }}>
          {t[k]}
        </button>)}
        <button onClick={logout}>{t.logout}</button>
      </div>

    {panel()}
  </>
}
