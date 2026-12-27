import Link from 'next/link'
import { localized } from '../../lib/archive.mjs'
import { dir } from '../../lib/text'

export default function ContinueReading({ item, items, lang, t }) {
  const others = items.filter(entry => entry.id !== item.id && entry.type !== 'sources')
    .sort((a, b) => Number(b.type === item.type) - Number(a.type === item.type))
    .slice(0, 2)

  if (!others.length || item.type === 'sources') return null
  return <section className="continue-reading">
    <h2 className="heading">{t.related}</h2>
    <div className="recent list">
      {others.map(entry => {
        const text = localized(entry, lang)
        return <Link key={entry.id} className="entry" href={'/' + lang + '/' + entry.type + '/' + entry.id}>
          <div><small>{t[entry.type]}</small><h3 dir={dir(text.lang)} lang={text.lang}>{text.title}</h3></div>
        </Link>
      })}
    </div>
  </section>
}
