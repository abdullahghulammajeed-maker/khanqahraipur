'use client';

import Spinner from '../studio/Spinner'
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { words } from '../../lib/text';
import { normalize } from '../../lib/archive.mjs';
import { saved } from './bookmarks';

function Results({
  lang,
  bookmarks = false
}) {
  const t = words(lang);
  const [query, set] = useState(''),
    [items, load] = useState(null);
  useEffect(() => {
    fetch('/search-index').then(r => r.json()).then(load).catch(() => load(false));
  }, []);
  const ids = bookmarks ? saved() : [];
  const results = items && items.filter(i => bookmarks ? ids.includes(i.id) : normalize(query).split(/\s+/).every(q => i.text.includes(q)));
  return <>
    {!bookmarks && <input type="search" autoFocus aria-label={t.search} dir="auto" placeholder={t.placeholder} value={query} onChange={e => set(e.target.value)} />}
    {!results ? <p>{items === false ? t.error : <Spinner t={t}/>}</p> : results.length ? results.map(i => <Link key={i.id} className="result" href={'/' + lang + '/' + i.type + '/' + i.id}>
      <small>{t[i.type]}</small> <bdi>{i.titles[lang]}</bdi>
    </Link>) : <p>{t.none}</p>}
  </>;
}

export function Saved({
  lang
}) {
  return <Results lang={lang} bookmarks />;
}

export function Search({
  lang
}) {
  const dialog = useRef(),
    [open, set] = useState(false),
    t = words(lang);
  return <>
    <button className="search" aria-label={t.search} onClick={() => {
      set(true);
      dialog.current.showModal();
    }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="10" cy="10" r="7" />
        <path d="m15 15 7 7" />
      </svg>
      <span>{t.search}</span>
    </button>
    <dialog aria-label={t.search} ref={dialog} onClose={() => set(false)} onClick={e => {
      if (e.target === dialog.current || e.target.closest('a')) dialog.current.close();
    }}>
      <div className="panel">
        <div className="bar">
          <h2>{t.search}</h2>
          <button aria-label={t.close} onClick={() => dialog.current.close()}>×</button>
        </div>
        {open && <Results lang={lang} />}
      </div>
    </dialog>
  </>;
}
