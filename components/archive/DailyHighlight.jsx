import Link from 'next/link'
import Share from '../layout/Share'

export default function DailyHighlight({t,lang,settings,href}) {
  const quote = settings.dailyQuote || t.highlight
  const source = settings.dailyQuote ? settings.dailySrc : t.highlightSource
  return <aside className="highlight">
    <div className="quote-panel">
      <h2>{t.dailyTag}</h2>
      <p dir="auto">{quote}</p>
      {source && <cite dir="auto">{source}</cite>}
      <div className="highlight-actions">
        <Link href={href('gallery')}>{t.browseCards}</Link>
        <Share lang={lang} title={t.dailyTag} text={[quote,source].filter(Boolean).join('\n')}/>
      </div>
    </div>
    <Link className="library-link" href={href('books')}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>
      </svg>{t.books}<span>↗</span>
    </Link>
  </aside>
}
