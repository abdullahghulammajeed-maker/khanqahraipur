import { useState } from 'react'
import { imageData } from './image'
import { firstPage } from '../archive/pdfCache'
import { languages, localized } from '../../lib/archive.mjs';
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
  onCancel
}) {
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
    <h2>{t[edit.type]}</h2>
    <label>{t.status}
      <select name="status" defaultValue={edit.status || 'published'}>
        <option value="published">{t.published}</option><option value="draft">{t.draft}</option>
      </select>
    </label>
    <label><input name="pinned" type="checkbox" defaultChecked={edit.pinned}/> {t.pinned}</label>
    {edit.imageDataUrl && <label><img src={edit.imageDataUrl} width="100" alt=""/> <input name="clearImage" type="checkbox"/> {t.clear}</label>}
    {edit.type==='books' && <label>{t.cover}<input name="cover" type="file" accept="image/png,image/jpeg,image/webp"/></label>}
    {languages.map(l => {
      const data = edit[l] || (!languages.some(k => edit[k]?.title) && l === localized(edit, lang).lang ? localized(edit, lang) : {});
      return <fieldset key={l} dir={dir(l)}>
      <legend>{names[l]}</legend>
      {['tag', 'title', 'excerpt', 'content'].map(k => <label key={k}>
        {t[k]}
        <textarea name={l + k} lang={l} rows={k === 'content' ? 6 : 1} defaultValue={data[k]} />
      </label>)}
    </fieldset>;
    })}
    {['author', 'date'].map(k => <label key={k}>{t[k]}<input dir="auto" name={k} defaultValue={edit[k]} /></label>)}
    {edit.type === 'trees' && <>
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
    <label>
      {edit.type === 'books' ? 'PDF · 100 MB' : t.image + ' · 600 KB'}
      <input name="file" type="file" required={edit.type === 'books' && !edit.chunks && !edit.file} accept={edit.type === 'books' ? 'application/pdf' : 'image/jpeg,image/webp,image/png'} />
    </label>
    {preview && <div className="panel entry-preview">
      {preview.filter(p=>p.title).map(p=><div key={p.lang} lang={p.lang} dir={dir(p.lang)}>
        <h2>{p.title}</h2><p>{p.excerpt}</p><p>{p.content}</p><small>{p.content.length} {t.characters}</small>
      </div>)}
      <button type="button" onClick={()=>show(null)}>{t.close}</button>
    </div>}
    <div className="actions">
      <button type="button" className="outline" onClick={previewEntry}>{t.previewEntry}</button>
      <button disabled={busy}>{t.save}</button>
      <button type="button" onClick={onCancel}>{t.cancel}</button>
    </div>
  </form>;
}
