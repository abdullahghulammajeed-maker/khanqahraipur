import { sections, languages, localized } from './archive.mjs'

// Count each publication once, even if several translated titles are present.
function totals(items) {
  const counts = { total: items.length }
  for (const lang of languages) {
    counts[lang] = items.filter(item => {
      const text = localized(item, lang)
      return text.lang === lang && text.title?.trim()
    }).length
  }
  return counts
}

export function summarize(items) {
  const rows = sections.map(type => ({
    type,
    ...totals(items.filter(item => item.type === type))
  }))
  return { rows, ...totals(items) }
}

export function reportCsv(report, t, names) {
  const fields = ['total', ...languages]
  const row = (name, data) => [name, ...fields.map(key => data[key])]
  return '\uFEFF' + [
    [t.section, t.total, ...languages.map(lang => names[lang])],
    ...report.rows.map(data => row(t[data.type], data)),
    row(t.total, report)
  ].map(cells => cells.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')).join('\r\n')
}
