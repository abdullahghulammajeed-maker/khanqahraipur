import QuickActions from './QuickActions'
import Link from 'next/link';
import { localized } from '../../lib/archive.mjs';
import { dir } from '../../lib/text';

export default function EntryList({
  items,
  type,
  t,
  lang,
  href
}) {
  const list = items.filter(item => type === 'home' ? item.type !== 'sources' : item.type === type).slice(0, type === 'home' ? 6 : undefined);
  return <>
    {!list.length && <p>{t.empty}</p>}
    <div className={type === 'home' ? 'list recent' : 'list'}>
      {list.map((i, n) => {
        const a = localized(i, lang);
        return <div className="entry-wrap" key={i.id}>
        <Link className="entry" data-section={i.type} href={href(i.type + '/' + i.id)}>
        <span className="number">{String(n + 1).padStart(2, '0')}</span>
        {/^data:image\/(png|jpeg|webp);base64,/.test(i.imageDataUrl) && <img src={i.imageDataUrl} alt="" loading="lazy" className="entry-cover"/>}
        <div className="entry-copy">
          <small>{i.pinned && t.pinned + " · "}{t[i.type]} {i.date && ' · ' + i.date}</small>
          <h2 lang={a.lang} dir={dir(a.lang)}>{a.title}</h2>
          {(a.excerpt || i.author) && <p lang={a.lang} dir={dir(a.lang)}>{a.excerpt || i.author}</p>}
        </div>
        <span className="arrow" aria-hidden="true">{lang === 'en' ? '↗' : '↖'}</span>
      </Link>
        <QuickActions lang={lang} id={i.id} title={a.title} path={href(i.type + "/" + i.id)} image={i.type === "gallery" ? i.imageDataUrl : undefined}/>
      </div>;
      })}
    </div>
  </>;
}
