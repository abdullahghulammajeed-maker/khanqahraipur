import Spinner from './Spinner'
import { useEffect, useState } from 'react'

export default function Inbox({ readOnly, api, t, run, onCount }) {
  const [rows, setRows] = useState(null)
  useEffect(() => {
    api.messages().then(setRows).catch(()=>setRows(false))
  }, [api])
  if (!rows) return <p>{rows === null ? <Spinner t={t}/> : t.error}</p>
  if (!rows.length) return <p>{t.none}</p>
  return rows.map(row=><section className="panel" key={row.id}>
    <small>{row.createdAt}</small>
    <h3 dir="auto">{row.subject}</h3>
    <bdi>{row.name}</bdi> · <bdi>{row.contact}</bdi>
    <p dir="auto" style={{whiteSpace:'pre-wrap'}}>{row.body}</p>
    {!readOnly && <button className="outline" onClick={()=>{
      if (confirm(t.deleteMessage)) run(async()=>{
        await api.removeMessage(row.id)
        setRows(rows.filter(m=>m.id!==row.id))
        onCount(n=>Math.max(0,n-1))
      })
    }}>{t.del}</button>}
  </section>)
}
