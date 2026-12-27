import { merge, liveBase, validId, sections } from '../../lib/archive.mjs'

export default function Backup({items, info, t, api, run, busy, refresh, say}) {
  function download() {
    const file = new Blob([JSON.stringify({items, ...info}, null, 2)], {type:'application/json'})
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file)
    link.download = 'raipur-'+new Date().toISOString().slice(0,10)+'.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }

  function restore(event) {
    event.preventDefault()
    const file = new FormData(event.currentTarget).get('backup')
    if (!file?.size || !confirm(t.confirmRestore)) return
    run(async()=>{
      const data = JSON.parse(await file.text())
      const rows = data.items || merge(liveBase(data))
      if (!Array.isArray(rows) || rows.some(row=>!validId(row.id) || !sections.includes(row.type) || row.deleted)) throw Error()
      for (const row of rows) await api.saveEntry(row)
      const settings = {...info.settings,...data.settings}
      if (data.audio) settings.audio = data.audio
      await api.saveProfile({settings,contact:{...info.contact,...data.contact}})
      await refresh()
      say(t.done)
    })
  }

  return <section className="panel">
    <p>{t.backupNote}</p>
    <button onClick={download}>{t.download} JSON</button>
    <form onSubmit={restore}>
      <label>{t.restore}<input type="file" name="backup" accept="application/json" required/></label>
      <button disabled={busy}>{t.restore}</button>
    </form>
  </section>
}
