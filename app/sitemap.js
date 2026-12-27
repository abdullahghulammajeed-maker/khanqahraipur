import { archive, origin } from '../lib/server';
import { languages, sections } from '../lib/archive.mjs';

export const revalidate = 60;

export default async function sitemap() {
  if (!origin) return [];
  const {
    items
  } = await archive();
  return languages.flatMap(l => ['', 'contact', ...sections, ...items.map(i => i.type + '/' + i.id)].map(p => ({
    url: origin + '/' + l + (p ? '/' + p : '')
  })));
}
