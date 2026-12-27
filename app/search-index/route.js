import { archive } from '../../lib/server';
import { languages, localized, searchable } from '../../lib/archive.mjs';

export const revalidate = 60;

export async function GET() {
  const {
    items
  } = await archive();
  return Response.json(items.map(i => ({
    id: i.id,
    type: i.type,
    text: searchable(i),
    titles: Object.fromEntries(languages.map(l => [l, localized(i, l).title]))
  })));
}
