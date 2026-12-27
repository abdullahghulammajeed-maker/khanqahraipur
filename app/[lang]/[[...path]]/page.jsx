import Link from 'next/link';
import { notFound } from 'next/navigation';
import { archive, origin } from '../../../lib/server';
import { languages, sections, localized } from '../../../lib/archive.mjs';
import { words } from '../../../lib/text';
import { localEnabled } from '../../../lib/local-archive.mjs'
import DailyHighlight from '../../../components/archive/DailyHighlight'
import Contact from '../../../components/archive/Contact'
import { enabled } from '../../../lib/database'
import Shortcuts from '../../../components/archive/Shortcuts';
import ContinueReading from '../../../components/archive/ContinueReading';
import Methodology from '../../../components/archive/Methodology';
import { summarize } from '../../../lib/reports.mjs';

import Footer from '../../../components/layout/Footer';
import Hero from '../../../components/archive/Hero';
import EntryList from '../../../components/archive/EntryList';
import { Saved } from '../../../components/archive/Search';
import Reader from '../../../components/archive/Reader';
import { studioPages } from '../../../lib/studio-pages.mjs'
import Studio from '../../../components/studio/Studio';

export const revalidate = 60;
const pages = [...sections, 'saved', 'studio', 'contact'];

export async function generateStaticParams() {
  const {
    items
  } = await archive();
  return [[], ...pages.map(p => [p]), ...items.map(i => [i.type, i.id])].map(path => ({
    path
  }));
}

async function context(params) {
  const {
    lang,
    path = []
  } = await params;
  if (!languages.includes(lang)) notFound()
  const [type = 'home', id] = path;
  const {
    items,
    settings,
    contact,
    logo
  } = await archive();
  const item = items.find(i => i.id === id && i.type === type);
  if (path.length > 2 || path.length && !pages.includes(type) || id && !item && !(type === 'studio' && studioPages.includes(id))) notFound();
  const t = words(lang);
  t.brand = settings[{
    ur: 'brandUr',
    ar: 'brandAr',
    en: 'brandEn'
  }[lang]] || t.brand;
  const title = item ? localized(item, lang).title : t[type];
  return {
    lang,
    path,
    type,
    item,
    items,
    t,
    title,
    contact,
    logo,
    settings
  };
}

export async function generateMetadata({
  params
}) {
  const {
    t,
    type,
    item,
    title,
    lang,
    path
  } = await context(params);
  const url = l => [origin, l, ...path].join('/');
  const description = item && localized(item, lang).excerpt || t.lead;
  return {
    title: (type === 'home' ? t.intro : title) + ' · ' + t.brand,
    description,
    robots: ['studio', 'saved'].includes(type) ? {
      index: false
    } : undefined,
    alternates: origin ? {
      canonical: url(lang),
      languages: Object.fromEntries(languages.map(l => [l, url(l)]))
    } : undefined
  };
}

export default async function Page({
  params
}) {
  const {
    t,
    type,
    item,
    items,
    title,
    lang,
    path,
    settings,
    contact,
    logo
  } = await context(params);
  const home = type === 'home'
  const entries = home ? items.filter(entry => entry.type !== 'sources') : []
  const featured = entries.find(entry=>entry.pinned) || entries.find(entry=>['research','biographies'].includes(entry.type)) || entries[0]
  const latest = entries.filter(entry=>entry.id!==featured?.id)
  const href = p => '/' + lang + (p === 'home' ? '' : '/' + p);
  const displayLogo = settings.logo ?? logo
  const seal = /^data:image\/(png|jpeg|webp);base64,/.test(displayLogo) ? displayLogo : '/seal.jpg';
  function content() {
    if (item) return <Reader lang={lang} item={item} />;
    if (type === 'contact') return <Contact lang={lang} contact={contact} live={enabled && process.env.NEXT_PUBLIC_STUDIO_ENABLED === 'true'} local={!enabled && localEnabled()}/>;
    if (type === 'studio') return <Studio local={localEnabled()} lang={lang} report={summarize(items)} />;
    if (type === 'saved') return <Saved lang={lang} />;
    return <EntryList items={items} type={type} lang={lang} t={t} href={href} />;
  }
  return <>
    <main className="wrap">
      {home ? <>
        <Hero lang={lang} brand={t.brand} slides={[featured, ...latest].filter(Boolean).slice(0, 4).map(entry => {
          const text = localized(entry, lang)
          return {
            title: text.title, language: text.lang, excerpt: text.excerpt || entry.author || t.lead,
            category: t[entry.type], date: entry.date || '', url: href(entry.type + '/' + entry.id)
          }
        })}/>
        <div className="journal">
          {latest.length > 0 && <section>
            <h2 className="heading">{t.latest}</h2>
            <EntryList items={latest} type="home" t={t} lang={lang} href={href}/>
          </section>}
          <DailyHighlight t={t} href={href} lang={lang} settings={settings}/>
        </div>
        <Shortcuts items={items} lang={lang} t={t} href={href}/>
        <Methodology t={t} href={href}/>
      </> : <>
        {type !== 'studio' && <div className="crumb"><Link href={href('home')}>{t.home}</Link> / <Link href={href(type)}>{t[type]}</Link></div>}
        {!item && type !== 'studio' && <h1 className="heading">{title}</h1>}
        {content()}
        {item && <ContinueReading item={item} items={items} lang={lang} t={t}/>}
      </>}
    </main>
    <Footer path={path} lang={lang} seal={seal} t={t} contact={contact} href={href} />
  </>;
}
