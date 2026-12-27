import Link from 'next/link'

export default function Methodology({ t, href }) {
  return <section className="methodology">
    <small>{t.aboutBadge}</small>
    <h2>{t.aboutTitle}</h2>
    <p>{t.aboutDesc}</p>
    <Link href={href('sources')}>{t.sources}</Link>
  </section>
}
