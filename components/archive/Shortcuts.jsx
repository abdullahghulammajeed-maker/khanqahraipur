import Link from 'next/link'
import { summarize } from '../../lib/reports.mjs'

const icons = {
  biographies: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0',
  research: 'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h4',
  trees: 'M10 3h4v4h-4zM12 7v5M5 16v-4h14v4M3 16h4v5H3zM17 16h4v5h-4z',
  books: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  gallery: 'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M16 8h.5',
  sources: 'M4 6h6v6q0 5-6 6l3-6H4zM14 6h6v6q0 5-6 6l3-6h-3z'
}

export default function Shortcuts({ items, t, lang, href }) {
  const report = summarize(items)
  const format = new Intl.NumberFormat(lang)
  return <section className="shortcuts" aria-label={t.explore}>
    <div className="bar">
      <h2>{t.explore}</h2>
      <span>{t.total} · {format.format(report.total)}</span>
    </div>
    {process.env.NEXT_PUBLIC_ARCHIVE_LIVE !== 'true' && <small>{t.preview}</small>}
    <div className="shortcut-grid">
      {report.rows.map(({ type, total }) => (
        <Link key={type} href={href(type)}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
            <path d={icons[type]} />
          </svg>
          <strong>{format.format(total)}</strong>
          <span>{t[type]}</span>
        </Link>
      ))}
    </div>
  </section>
}
