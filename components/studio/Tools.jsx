'use client';
import Spinner from './Spinner';
import { useState, useEffect, useRef } from 'react';
import { imageData } from './image';
import { drawCard } from './QuoteCanvas';
import { recognizeUrdu } from './ocr';
import { words, names } from '../../lib/text';
import { languages } from '../../lib/archive.mjs';

const TEMPLATES = [
  { id: 'manuscript', label: 'مخطوطة أندلسية' },
  { id: 'emerald',    label: 'زمردي مذهّب' },
  { id: 'midnight',   label: 'كحلي ملكي' },
  { id: 'ivory',      label: 'رقّ عاجي فاخر' },
  { id: 'burgundy',   label: 'عنابي عثماني' },
  { id: 'desert',     label: 'رملي دافئ' },
];

export default function Tools({ lang, onEntry, switchTab, tab }) {
  const t = words(lang);
  const canvas = useRef();

  const [text, set] = useState('');
  const [title, setTitle] = useState(words(lang).brand);
  const [source, cite] = useState('');
  const [file, pick] = useState();
  const [status, say] = useState('');
  const [busy, lock] = useState(false);

  const [background, setBackground] = useState('');
  const [template, setTemplate] = useState('manuscript');
  const [sizeMode, setSizeMode] = useState('square');
  const [opacity, setOpacity] = useState(22);
  const [showLogo, setShowLogo] = useState(true);
  const [language, choose] = useState(lang);
  const [size, scale] = useState(46);
  const [ready, enable] = useState(false);

  async function recognize() {
    lock(true);
    try {
      say(<Spinner t={t} />);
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
      background,
      canvas,
      size,
      text,
      source,
      title,
      template,
      sizeMode,
      opacity: opacity / 100,
      showLogo,
      language,
      t,
      say,
      enable,
      cancelled: () => stopped,
    }).catch(() => say(t.error));
    return () => {
      stopped = true;
    };
  }, [text, size, source, title, template, sizeMode, opacity, showLogo, language, tab, background]);

  return (
    <div className="panel">
      <h2>{t[tab]}</h2>

      {tab === 'ocr' && (
        <>
          <label>
            {t.image}
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => pick(e.target.files[0])} />
          </label>
          <button disabled={!file || busy} onClick={recognize}>{t.extract}</button>
        </>
      )}

      {tab === 'quote' && (
        <div className="editor-options">
          <label>
            القالب
            <select value={template} onChange={e => setTemplate(e.target.value)}>
              {TEMPLATES.map(tpl => (
                <option value={tpl.id} key={tpl.id}>{tpl.label}</option>
              ))}
            </select>
          </label>
          <label>
            المقاس
            <select value={sizeMode} onChange={e => setSizeMode(e.target.value)}>
              <option value="square">مربع 1080×1080</option>
              <option value="story">ستوري 1080×1920</option>
            </select>
          </label>
          <label>
            {t.interface}
            <select aria-label={t.quote} value={language} onChange={e => choose(e.target.value)}>
              {languages.map(l => (
                <option value={l} key={l}>{names[l]}</option>
              ))}
            </select>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input type="checkbox" checked={showLogo} onChange={e => setShowLogo(e.target.checked)} />
            <span>إظهار الشعار</span>
          </label>
        </div>
      )}

      {tab === 'quote' && (
        <label>
          {t.title}
          <input dir="auto" value={title} onChange={e => setTitle(e.target.value)} />
        </label>
      )}

      <label>
        {t.content}
        <textarea
          rows={6}
          dir="auto"
          lang={tab === 'ocr' ? 'ur' : language}
          value={text}
          onChange={e => set(e.target.value)}
        />
      </label>
      <p>{text.length} {t.characters}</p>

      <div className="actions">
        <button
          className="outline"
          onClick={() => {
            set('');
            cite('');
            setBackground('');
            say('');
          }}
        >
          {t.clear}
        </button>
        {tab === 'ocr' && (
          <>
            <button disabled={!text} onClick={() => onEntry({ type: 'research', status: 'draft', ur: { title: '', content: text } })}>
              {t.research}
            </button>
            <button disabled={!text} onClick={() => { choose('ur'); switchTab('quote'); }}>
              {t.quote}
            </button>
          </>
        )}
      </div>

      <p role="status">{status}</p>

      {tab === 'ocr' ? (
        <button
          disabled={!text}
          onClick={() => navigator.clipboard.writeText(text).then(() => say('✓')).catch(() => say(t.error))}
        >
          {t.copy}
        </button>
      ) : (
        <>
          <label>
            {t.source}
            <input dir="auto" value={source} onChange={e => cite(e.target.value)} />
          </label>

          <div className="editor-options">
            <label>
              حجم النص: {size}px
              <input type="range" min="28" max="68" value={size} onChange={e => scale(+e.target.value)} />
            </label>
            <label>
              شفافية الخلفية: {opacity}%
              <input type="range" min="0" max="85" value={opacity} onChange={e => setOpacity(+e.target.value)} />
            </label>
          </div>

          <label>
            {t.image}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={e => {
                const f = e.target.files[0];
                if (f) imageData(f).then(setBackground).catch(() => say(t.limit));
              }}
            />
          </label>

          <div style={{ display: 'flex', justifyContent: 'center', marginBlock: '1rem' }}>
            <canvas
              width={1080}
              height={sizeMode === 'story' ? 1920 : 1080}
              style={{ width: '100%', maxWidth: 420, height: 'auto', borderRadius: 16 }}
              ref={canvas}
            />
          </div>

          <div className="actions">
            <button
              disabled={!ready}
              onClick={() => {
                const a = document.createElement('a');
                a.download = 'khanqah-raipur-card.png';
                a.href = canvas.current.toDataURL('image/png');
                a.click();
              }}
            >
              {t.download} PNG
            </button>

            <button
              disabled={!ready}
              onClick={() =>
                onEntry({
                  type: 'gallery',
                  status: 'draft',
                  imageDataUrl: canvas.current.toDataURL('image/webp', 0.84),
                  [language]: { title: title || source || text.slice(0, 75), content: text },
                })
              }
            >
              {t.gallery}
            </button>

            <button
              disabled={!ready}
              onClick={() =>
                canvas.current.toBlob(async blob => {
                  const f = new File([blob], 'khanqah-raipur-card.png', { type: 'image/png' });
                  try {
                    if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] });
                    else {
                      await navigator.clipboard.writeText([text, source].join('\n'));
                      say(t.copied);
                    }
                  } catch (error) {
                    if (error.name !== 'AbortError') say(t.error);
                  }
                })
              }
            >
              {t.share}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
