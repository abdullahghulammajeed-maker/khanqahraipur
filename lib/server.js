import { cache } from 'react';
import { unstable_cache } from 'next/cache';

import { enabled } from './database';
import { localEnabled, localArchive } from './local-archive.mjs'
import { merge } from './archive.mjs';

const cachedArchive = unstable_cache(async () => {
  if (!enabled && !localEnabled()) return {
    items: merge(),
    settings: {},
    contact: {}
  };
  const {loadArchive} = await import('./firebase/archive');
  return loadArchive();
}, ['archive-v3', enabled || localEnabled() ? 'firebase' : 'seed'], {
  revalidate: 60
});

export async function previewArchive(studio = false) {
  const base = await cachedArchive().catch(() => null)
  return localArchive(studio, base)
}

export const archive = cache(async () => !enabled && localEnabled() ? previewArchive() : cachedArchive())

export const origin = process.env.SITE_URL?.replace(/\/$/, '');
