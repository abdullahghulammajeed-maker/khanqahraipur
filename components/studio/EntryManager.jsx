import { useState } from 'react'
import { localized, normalize, searchable } from '../../lib/archive.mjs';


export default function EntryManager({
  readOnly,
  save,
  items,
  lang,
  t,
  busy,
  onEdit,
  onDelete
}) {
  const [query, setQuery] = useState('')
  const term = normalize(query)
  const results = term ? items.filter(item => searchable(item).includes(term)) : items
  return <section className="entry-manager">
    <input type="search" dir="auto" aria-label={t.search} placeholder={t.search}
      value={query} onChange={event => setQuery(event.target.value)}/>
    <div role="status">{!results.length && t.none}</div>
    {results.map(item => <article className="panel" aria-labelledby={"title-"+item.id} key={item.id}>
      <div><small>{t[item.type]} · {item.status === 'draft' ? t.draft : t.published}{item.pinned && ' · ' + t.pinned}</small>
        <h3 id={"title-"+item.id}><bdi>{localized(item, lang).title}</bdi></h3></div>
      {!readOnly && <div className="actions">
        <button disabled={busy} aria-label={t.edit + '  -  ' + localized(item, lang).title} onClick={() => onEdit(item)}>{t.edit}</button>
        <button className="outline" disabled={busy} onClick={()=>save({...item,pinned:!item.pinned})} aria-pressed={!!item.pinned}>{item.pinned ? '✓ ' : ''}{t.pinned}</button>
        <button className="outline" disabled={busy} onClick={()=>save({...item,status:item.status==='draft'?'published':'draft'})}>{item.status==='draft'?t.publish:t.saveDraft}</button>
        {item.type!=='books' && <button className="outline" onClick={()=>onEdit({...item,id:null,status:'draft',pinned:false})}>{t.duplicate}</button>}

        <button disabled={busy} className="outline" onClick={() => {
          if (confirm(t.confirm)) onDelete(item.id);
        }}>
          {t.del}
        </button>
      </div>}
    </article>)}
  </section>;
}
