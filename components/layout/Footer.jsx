import Link from 'next/link'
import { languages } from '../../lib/archive.mjs'
import { names } from '../../lib/text'

export default function Footer({ t, href, contact, lang, path, seal }) {
  return <footer>
    <div className="wrap footer-columns">
      <section>
        <Link className="brand" href={href('home')}>
          <img src={seal==='/seal.jpg'?'/seal-icon.webp':seal} loading="lazy" width="52" height="52" alt=""/>
          {t.brand}
        </Link>
        <p>{t.lead}</p>
        {contact.email && <a dir="ltr" href={'mailto:' + contact.email}>{contact.email}</a>}
        {contact.address && <address dir="auto">{contact.address}</address>}
      </section>
      <section>
        <h2>{t.explore}</h2>
        {['biographies', 'research', 'trees', 'books'].map(key =>
          <Link key={key} href={href(key)}>{t[key]}</Link>)}
      </section>
      <section>
        <h2>{t.quick}</h2>
        {['home', 'gallery', 'sources', 'saved', 'contact'].map(key =>
          <Link key={key} href={href(key)}>{t[key]}</Link>)}
      </section>
      <section>
        <h2>{t.interface}</h2>
        {languages.map(code =>
          <Link key={code} lang={code} href={['', code, ...path].join('/')}
            aria-current={code === lang ? 'page' : undefined}>{names[code]}</Link>)}
      </section>
    </div>
    <div className="wrap bar footer-bottom">
      <span>© {new Date().getFullYear()} {t.brand}</span>
      <Link href={href('studio')}>{t.signIn}</Link>
      <a href="#top">{t.top} ↑</a>
    </div>
  </footer>
}
