import Spinner from './Spinner'
import { useState } from 'react'
import { imageData } from './image'
import { firstPage } from '../archive/pdfCache'
import { languages, localized, sections } from '../../lib/archive.mjs';
import { dir, names } from '../../lib/text';


export default function EntryEditor({
  edit,
  lang,
  t,
  run,
  say,
  write,
  upload,
  busy,
  status,
  onCancel
}) {
  const [type, setType] = useState(edit.type || sections[0])
  const [preview,show] = useState(null)
  function previewEntry(event) {
    const form = new FormData(event.currentTarget.form)
    show(languages.map(l=>({lang:l,title:form.get(l+'title'),content:form.get(l+'content'),excerpt:form.get(l+'excerpt')})))
  }
  function publish(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    run(async () => {
      const item = {
        ...edit,
        type,
        id: edit.id || crypto.randomUUID(),
        pinned: f.has('pinned'),
        status: f.get('status'),
        date: f.get('date'),
        author: f.get('author')
      };
      for (const l of languages) item[l] = Object.fromEntries(['tag', 'title', 'excerpt', 'content'].map(k => [k, f.get(l + k).trim()]));
      if (!languages.some(l => item[l].title)) return say(t.required);
      if (item.type === 'trees') {
        item.root = f.get('root');
        item.paths = f.get('paths').split('\n').map(r => r.split('/').map(s => s.trim()).filter(Boolean)).filter(r => r.length);
        item.layers = f.get('layers').split('\n').map(r => r.split(/[,،]/).map(s => s.trim()).filter(Boolean)).filter(r => r.length);
      }
      if (f.has('clearImage')) item.imageDataUrl = ''
      if (f.get('cover')?.size) item.imageDataUrl = await imageData(f.get('cover'))
      const file = f.get('file');
      if (file?.size) {
        if (item.type === 'books') {
          if (file.size > 100 * 1024 * 1024 || (await file.slice(0, 5).text()) !== '%PDF-') return say(t.limit);
          item.file = await upload(file);
          if (!f.get('cover')?.size) item.imageDataUrl = await firstPage(file).catch(()=>'')
          item.filename = file.name;
          delete item.chunks;
        } else {
          if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 600000) return say(t.limit);
          item.imageDataUrl = await new Promise((yes, no) => {
            const r = new FileReader();
            r.onload = () => yes(r.result);
            r.onerror = no;
            r.readAsDataURL(file);
          });
        }
      }
      await write(item);
    });
  }
  return <form className="panel" key={edit.id || edit.type} onSubmit={publish}>
    <div className="bar editor-header">
      <h2 id="editor-title">{edit.id ? t.edit : t.new}</h2>
      <button type="button" className="outline" aria-label={t.close} disabled={busy} onClick={onCancel}>×</button>
    </div>
    <div className="editor-options">
    <label>{t.section}
      <select value={type} disabled={!!edit.id} onChange={event => setType(event.target.value)}>
        {sections.map(key => <option key={key} value={key}>{t[key]}</option>)}
      </select>
    </label>
    <label>{t.status}
      <select name="status" defaultValue={edit.status || 'published'}>
        <option value="published">{t.published}</option><option value="draft">{t.draft}</option>
      </select>
    </label>
    </div>
    <label><input name="pinned" type="checkbox" defaultChecked={edit.pinned}/> {t.pinned}</label>
    {edit.imageDataUrl && <label><img src={edit.imageDataUrl} width="100" alt=""/> <input name="clearImage" type="checkbox"/> {t.clear}</label>}
    {type==='books' && <label>{t.cover}<input name="cover" type="file" accept="image/png,image/jpeg,image/webp"/></label>}
    {[lang, ...languages.filter(code => code !== lang)].map(l => {
      const data = edit[l] || (!languages.some(k => edit[k]?.title) && l === localized(edit, lang).lang ? localized(edit, lang) : {});
      return <details key={l} open={l === lang} dir={dir(l)}>
      <summary>{names[l]}</summary>
      {['title', 'content', 'excerpt', 'tag'].map(k => <label key={k}>
        {t[k]}
        <textarea name={l + k} lang={l} rows={k === 'content' ? 6 : k === 'excerpt' ? 2 : 1} defaultValue={data[k]} />
      </label>)}
    </details>;
    })}
    {['author', 'date'].map(k => <label key={k}>{t[k]}<input dir="auto" name={k} defaultValue={edit[k]} /></label>)}
    {type === 'trees' && <>
      <label>{t.root}<input name="root" required dir="auto" defaultValue={edit.root} /></label>
      <label>
        {t.paths}
        <textarea name="paths" dir="auto" rows={4} defaultValue={edit.paths?.map(l => l.join(' / ')).join('\n')} />
      </label>
      <label>
        {t.layers}
        <textarea name="layers" dir="auto" rows={5} defaultValue={edit.layers?.map(l => l.join(', ')).join('\n')} />
      </label>
    </>}
    {(upload || type !== 'books') && <label>
      {type === 'books' ? 'PDF · 100 MB' : t.image + ' · 600 KB'}
      <input key={type} name="file" type="file" required={type === 'books' && !edit.chunks && !edit.file} accept={type === 'books' ? 'application/pdf' : 'image/jpeg,image/webp,image/png'} />
    </label>}
    {preview && <div className="panel entry-preview">
      {preview.filter(p=>p.title).map(p=><div key={p.lang} lang={p.lang} dir={dir(p.lang)}>
        <h2>{p.title}</h2><p>{p.excerpt}</p><p>{p.content}</p><small>{p.content.length} {t.characters}</small>
      </div>)}
      <button type="button" onClick={()=>show(null)}>{t.close}</button>
    </div>}
    <div className="actions editor-actions">
      <span role="status">{busy ? <Spinner t={t}/> : status}</span>
      <button type="button" className="outline" onClick={previewEntry}>{t.previewEntry}</button>
      <button disabled={busy}>{t.save}</button>

    </div>
  </form>;
}
