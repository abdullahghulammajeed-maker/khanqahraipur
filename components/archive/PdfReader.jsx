'use client';

import Spinner from '../studio/Spinner'
import { useEffect, useState, useRef } from 'react';
import { words } from '../../lib/text';
import config from '../../lib/config.json';
import {cachedPdf, lastPage, savePage, pdfEngine} from './pdfCache'

async function download(item) {
  if (item.file) {
    if (process.env.NEXT_PUBLIC_ARCHIVE_LIVE !== 'true' && /^\/local-books\/[a-f0-9-]{36}\.pdf$/.test(item.file)) return item.file;
    const url = new URL(item.file);
    if (url.origin !== 'https://firebasestorage.googleapis.com' || !url.pathname.startsWith('/v0/b/' + config.storageBucket + '/o/books%2F')) throw Error();
    return url.href;
  }
  if (!Number.isInteger(item.chunks) || item.chunks < 1 || item.chunks > 100) throw Error();
  const cached = await cachedPdf(item.id)
  if (cached instanceof Blob) return URL.createObjectURL(cached)
  const {
    getFirestore,
    getDoc,
    doc
  } = await import('firebase/firestore/lite');
  const {
    app
  } = await import('../../lib/database');
  const db = getFirestore(app);
  const chunks = [];
  for (let n = 0; n < item.chunks; n += 5) {
    const parts = await Promise.all(Array.from({
      length: Math.min(5, item.chunks - n)
    }, (_, i) => getDoc(doc(db, 'pdf_chunks', item.id + '_' + (n + i)))));
    chunks.push(...parts.map(p => p.data().data));
  }
  const bytes = Uint8Array.from(atob(chunks.join('')), x => x.charCodeAt(0));
  const blob = new Blob([bytes], {type:'application/pdf'})
  cachedPdf(item.id, blob)
  return URL.createObjectURL(blob)
}

export default function Pdf({
  item,
  lang
}) {
  const t = words(lang),
    canvas = useRef(),
    box = useRef();
  const [src, setSrc] = useState(''),
    [pdf, setPdf] = useState(null),
    [page, go] = useState(1),
    [zoom, setZoom] = useState(1),
    [error, fail] = useState(false);
  async function save() {
    try {
      const response = await fetch(src);
      if (!response.ok) throw Error();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(await response.blob());
      a.download = item.filename || 'book.pdf';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    } catch {
      fail(true);
    }
  }
  useEffect(() => {
    let closed = false,
      url,
      task;
    async function load() {
      url = await download(item);
      if (closed) {
        URL.revokeObjectURL(url);
        return;
      }
      setSrc(url);
      const lib = await pdfEngine()
      if (closed) return;
      task = lib.getDocument({
        url,
        isEvalSupported: false
      });
      const doc = await task.promise;
      if (!closed) {
        go(lastPage(item.id,doc.numPages))
        setPdf(doc)
      }
    }
    load().catch(() => {
      if (!closed) fail(true);
    });
    return () => {
      closed = true;
      task?.destroy();
      if (url) URL.revokeObjectURL(url);
    };
  }, [item]);
  useEffect(() => {
    if (!pdf) return;
    let task,
      stopped = false;
    async function render() {
      const p = await pdf.getPage(page);
      if (stopped) return;
      const width = Math.min(box.current.clientWidth, 1000) * zoom;
      const scale = width / p.getViewport({
        scale: 1
      }).width;
      const viewport = p.getViewport({
        scale: scale * Math.min(devicePixelRatio, 2)
      });
      const c = canvas.current;
      c.width = viewport.width;
      c.height = viewport.height;
      c.style.width = width + 'px';
      task = p.render({
        canvasContext: c.getContext('2d'),
        viewport
      });
      await task.promise;
      if (stopped) return
      savePage(item.id,page)
      box.current.scrollTop = 0;
    }
    render().catch(() => {
      if (!stopped) fail(true);
    });
    return () => {
      stopped = true;
      task?.cancel();
    };
  }, [pdf, page, zoom]);
  return <section>
    <div className="toolbar actions">
      {src && <>
        <a href={src} target="_blank" rel="noopener">{t.open}</a>
        <button onClick={save}>{t.download}</button>
      </>}
      {pdf && <>
        <button disabled={page === 1} onClick={() => go(page - 1)}>{t.prev}</button>
        <input key={page} aria-label={t.page} type="number" min="1" max={pdf.numPages} defaultValue={page} onKeyDown={e => {
          if (e.key === 'Enter') e.target.blur();
        }} onBlur={e => {
          const n = Math.trunc(+e.target.value);
          if (n >= 1 && n <= pdf.numPages) go(n);else e.target.value = page;
        }} /> / {pdf.numPages}
        <button disabled={page === pdf.numPages} onClick={() => go(page + 1)}>{t.next}</button>
        <button disabled={zoom <= .75} onClick={() => setZoom(zoom - .25)}>−</button>
        {zoom * 100}%<button disabled={zoom >= 2.5} onClick={() => setZoom(zoom + .25)}>+</button>
      </>}
    </div>
    {error ? <p role="alert">{t.error}</p> : !pdf && <p>{<Spinner t={t}/>}</p>}
    <div ref={box} className="pdf" dir="ltr">
      <canvas ref={canvas} aria-label={t.page + ' ' + page} />
    </div>
  </section>;
}
