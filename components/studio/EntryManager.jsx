import { sections, localized } from '../../lib/archive.mjs';

export default function EntryManager({
  save,
  items,
  lang,
  t,
  busy,
  onEdit,
  onDelete
}) {
  return <>
    <div className="actions">
      {sections.map(type => <button key={type} onClick={() => onEdit({
        type
      })}>+ {t[type]}</button>)}
    </div>
    {items.map(item => <div className="bar panel" key={item.id}>
      <div><small>{t[item.type]} · {item.status === 'draft' ? t.draft : t.published}{item.pinned && ' · ' + t.pinned}</small>
        <div><bdi>{localized(item, lang).title}</bdi></div></div>
      <div className="actions">
        <button className="outline" disabled={busy} onClick={()=>save({...item,pinned:!item.pinned})} aria-pressed={!!item.pinned}>{item.pinned ? '✓ ' : ''}{t.pinned}</button>
        <button className="outline" disabled={busy} onClick={()=>save({...item,status:item.status==='draft'?'published':'draft'})}>{item.status==='draft'?t.publish:t.saveDraft}</button>
        {item.type!=='books' && <button className="outline" onClick={()=>onEdit({...item,id:null,status:'draft',pinned:false})}>{t.duplicate}</button>}
        <button onClick={() => onEdit(item)}>{t.edit}</button>
        <button disabled={busy} className="outline" onClick={() => {
          if (confirm(t.confirm)) onDelete(item.id);
        }}>
          {t.del}
        </button>
      </div>
    </div>)}
  </>;
}
