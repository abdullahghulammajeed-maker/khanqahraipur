import { cache } from 'react';
import { unstable_cache } from 'next/cache';

import { enabled } from './database';
import { localEnabled, localArchive } from './local-archive.mjs'
import { merge } from './archive.mjs';

const cachedArchive = unstable_cache(async () => {
  if (!enabled) return {
    items: merge(),
    settings: {},
    contact: {}
  };
  const {loadArchive} = await import('./firebase/archive');
  return loadArchive();
}, ['archive-v2'], {
  revalidate: 60
});

export const archive = cache(async () => localEnabled() ? localArchive() : cachedArchive())

export const origin = process.env.SITE_URL?.replace(/\/$/, '');
