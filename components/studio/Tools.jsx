'use client';

import Spinner from './Spinner'
import { useState, useEffect, useRef } from 'react';
import { imageData } from './image'
import { drawCard } from './QuoteCanvas';
import { recognizeUrdu } from './ocr';
import { words, names } from '../../lib/text';
import { languages } from '../../lib/archive.mjs';

export default function Tools({
  lang,
  onEntry, switchTab, tab
}) {
  const t = words(lang),
    canvas = useRef();
  const [text, set] = useState(''),
    [source, cite] = useState(''),
    [file, pick] = useState(),
    [status, say] = useState(''),
    [busy, lock] = useState(false);
  const [background,setBackground] = useState('')
  const [language, choose] = useState(lang),
    [size, scale] = useState(54),
    [ready, enable] = useState(false);
  async function recognize() {
    lock(true);
    try {
      say(<Spinner t={t}/>);
      const result = await recognizeUrdu(file, say);
      set(result);
      say(result.trim() ? '' : t.none);
    } catch {
      say(t.error);
    } finally {
      lock(false);
    }
  }
  useEffect(() => {
    enable(false);
    say('');
    if (tab !== 'quote') return;
    let stopped = false;
    drawCard({
      background, canvas,
      size,
      text,
      source,
      language,
      t,
      say,
      enable,
      cancelled: () => stopped
    }).catch(() => say(t.error));
    return () => {
      stopped = true;
    };
  }, [text, size, source, language, tab, background]);
  return <div className="panel">
    <h2>{t[tab]}</h2>
    {tab === 'ocr' && <>
      <label>
        {t.image}
        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => pick(e.target.files[0])} />
      </label>
      <button disabled={!file || busy} onClick={recognize}>{t.extract}</button>
    </>}
    <label>
      {t.content}
      <textarea rows={6} dir="auto" lang={tab === 'ocr' ? 'ur' : language} value={text} onChange={e => set(e.target.value)} />
    </label>
    <p>{text.length} {t.characters}</p>
    <div className="actions">
      <button className="outline" onClick={()=>{set('');cite('');setBackground('');say('')}}>{t.clear}</button>
      {tab==='ocr' && <>
        <button disabled={!text} onClick={()=>onEntry({type:'research',status:'draft',ur:{title:'',content:text}})}>{t.research}</button>
        <button disabled={!text} onClick={()=>{choose('ur');switchTab('quote')}}>{t.quote}</button>
      </>}
    </div>
    <p role="status">{status}</p>
    {tab === 'ocr' ? <button disabled={!text} onClick={() => navigator.clipboard.writeText(text).then(() => say('✓')).catch(() => say(t.error))}>
      {t.copy}
    </button> : <>
      <label>{t.image}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{
        const file=e.target.files[0]
        if(file) imageData(file).then(setBackground).catch(()=>say(t.limit))
      }}/></label>
      <label>
        {t.source}
        <input dir="auto" value={source} onChange={e => cite(e.target.value)} />
      </label>
      <select aria-label={t.quote} value={language} onChange={e => choose(e.target.value)}>
        {languages.map(l => <option value={l} key={l}>{names[l]}</option>)}
      </select>
      <input type="range" aria-label={t.zoom} min="32" max="80" value={size} onChange={e => scale(+e.target.value)} />
      <div><canvas width="1080" height="1350" style={{
          width: 420
        }} ref={canvas} /></div>
      <button disabled={!ready} onClick={() => {
        const a = document.createElement('a');
        a.download = 'raipur.png';
        a.href = canvas.current.toDataURL();
        a.click();
      }}>
        {t.download} PNG</button>
      <div className="actions">
        <button disabled={!ready} onClick={()=>onEntry({type:'gallery',status:'draft',
          imageDataUrl:canvas.current.toDataURL('image/webp',.84),
          [language]:{title:source||text.slice(0,75),content:text}})}>{t.gallery}</button>
        <button disabled={!ready} onClick={()=>canvas.current.toBlob(async blob=>{
          const file=new File([blob],'raipur.png',{type:'image/png'})
          try {
            if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]})
            else {await navigator.clipboard.writeText([text,source].join('\n'));say(t.copied)}
          } catch(error){if(error.name!=='AbortError')say(t.error)}
        })}>{t.share}</button>
      </div>
    </>}
  </div>;
}
