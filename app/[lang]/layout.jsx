import '../../styles/base.css';
import '../../styles/layout.css';
import '../../styles/archive.css';
import '../../styles/reader.css';
import '../../styles/forms.css';
import '../../styles/mobile.css';
import '../../styles/hero.css';
import '../../styles/reading.css';
import '../../styles/footer.css';
import '../../styles/dashboard.css';
import '../../styles/features.css'
import '../../styles/masthead.css'
import { localEnabled } from '../../lib/local-archive.mjs'
import Header from '../../components/layout/Header'
import { archive } from '../../lib/server'
import { words } from '../../lib/text'
import { languages } from '../../lib/archive.mjs';
import { dir } from '../../lib/text';
import { notFound } from 'next/navigation';

export function generateStaticParams() {
  return languages.map(lang => ({
    lang
  }));
}

export default async function Layout({
  children,
  params
}) {
  const {
    lang
  } = await params;
  if (!languages.includes(lang)) notFound();
  const {settings,logo} = await archive()
  const displayLogo = settings.logo ?? logo
  const seal = /^data:image\/(png|jpeg|webp);base64,/.test(displayLogo) ? displayLogo : '/seal.jpg'
  const brand = settings[{ar:'brandAr',ur:'brandUr',en:'brandEn'}[lang]] || words(lang).brand
  const bootstrap = "try{var m=localStorage.getItem('kr_theme_v8');if(['dark','sepia','light'].includes(m))document.documentElement.dataset.theme=m}catch{}"
  return <html lang={lang} dir={dir(lang)} suppressHydrationWarning>
    <head>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
      <link rel="preconnect" href="https://fonts.googleapis.com"/>
      <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Noto+Nastaliq+Urdu:wght@400;600&display=swap" id="archive-fonts"/>
      <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Noto+Nastaliq+Urdu:wght@400;600&display=swap"/></noscript>
      <link rel="icon" href="/seal-icon.webp"/>
      <script dangerouslySetInnerHTML={{__html:bootstrap}}/></head>
    <body id="top" suppressHydrationWarning>
      <Header local={localEnabled()} seal={seal} lang={lang} audio={settings.audio || {}} brand={brand}/>
      {children}
    </body>
  </html>
}
