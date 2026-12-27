import { merge, liveBase, validId, sections, localized } from '../../lib/archive.mjs'

export default function Backup({lang, items, info, t, api, run, busy, refresh, say}) {
  function download() {
    const published = items.filter(item => item.status !== 'draft')
    const backup = {
      items,
      ...info,
      articles: published.filter(item => ['biographies','research','gallery'].includes(item.type))
        .map(item => ({...item, ...localized(item,lang), category:item.type})),
      trees: published.filter(item => item.type === 'trees').map(item => ({...item,...localized(item,lang)})),
      books: published.filter(item => item.type === 'books').map(item => ({...item,...localized(item,lang)})),
      sources: published.filter(item => item.type === 'sources')
        .map(item => item.ar?.title || item.ur?.title || item.en?.title || item.title || ''),
      audio: info.settings.audio || {}
    }
    const file = new Blob([JSON.stringify(backup, null, 2)], {type:'application/json'})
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
      if (!data || !['items','articles','books','trees','sources'].some(key => Array.isArray(data[key]))) throw Error()
      const rows = data.items ?? merge(liveBase(data))
      if (!Array.isArray(rows) || (!data.items && !rows.length) || rows.some(row=>!validId(row.id) || !sections.includes(row.type) || row.deleted)) throw Error()
      for (const row of rows) await api.saveEntry(row)
      const settings = {...info.settings,...data.settings}
      if (data.audio || data.bgAudio) settings.audio = data.audio || data.bgAudio
      await api.saveProfile({settings,contact:{...info.contact,...data.contact}})
      await refresh()
      say(t.done)
    })
  }

  return <section className="panel">
    <h2>{t.backup}</h2>
    <p>{t.backupNote}</p>
    <button onClick={download}>{t.download} JSON</button>
    <form onSubmit={restore}>
      <label>{t.restore}<input type="file" name="backup" accept="application/json" required/></label>
      <button disabled={busy}>{t.restore} JSON</button>
    </form>
  </section>
}
