'use client'

import { names, words } from '../../lib/text'
import { languages } from '../../lib/archive.mjs'
import { reportCsv } from '../../lib/reports.mjs'

export default function Dashboard({ report, lang, onAdd, messages, drafts, pinned, preview = false }) {
  const t = words(lang)
  const format = new Intl.NumberFormat(lang)
  const fields = ['total', ...languages]

  function downloadReport() {
    const csv = new Blob([reportCsv(report, t, names)], {type: 'text/csv;charset=utf-8'})
    const link = document.createElement('a')
    link.href = URL.createObjectURL(csv)
    link.download = 'khanqah-' + (preview ? 'preview-' : '') + new Date().toISOString().slice(0, 10) + '.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  return <section className="dashboard">
    <div className="bar">
      <h2>{t.dashboard}</h2>
      <button className="outline" onClick={downloadReport}>{t.reports} · CSV</button>
    </div>
    {preview && <p>{t.preview}</p>}
    <div className="metrics">
      <div>{t.total}<strong>{format.format(report.total)}</strong></div>
      {report.rows.map(row => <div key={row.type}>{t[row.type]}<strong>{format.format(row.total)}</strong></div>)}
      {messages != null && <div>{t.messages}<strong>{format.format(messages)}</strong></div>}
      {drafts != null && <div>{t.draft}<strong>{format.format(drafts)}</strong></div>}
      {pinned != null && <div>{t.pinned}<strong>{format.format(pinned)}</strong></div>}
    </div>
    <h3>{t.languages}</h3>
    <p>{t.coverage}</p>
    <table>
      <thead><tr>
        <th scope="col">{t.section}</th>
        {fields.map(key => <th key={key} scope="col" lang={names[key] ? key : lang}>{names[key] || t[key]}</th>)}
      </tr></thead>
      <tbody>{report.rows.map(row => <tr key={row.type}>
        <th scope="row">{t[row.type]}</th>
        {fields.map(key => <td key={key}>{format.format(row[key])}</td>)}
      </tr>)}</tbody>
      <tfoot><tr>
        <th scope="row">{t.total}</th>
        {fields.map(key => <td key={key}>{format.format(report[key])}</td>)}
      </tr></tfoot>
    </table>
    {onAdd && <>
      <h3>{t.new}</h3>
      <div className="actions">
        {report.rows.map(({type}) => <button key={type} onClick={() => onAdd(type)}>+ {t[type]}</button>)}
      </div>
    </>}
  </section>
}
