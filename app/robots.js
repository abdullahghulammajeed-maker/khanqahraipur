import { origin } from '../lib/server';

export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/'
    },
    sitemap: origin ? origin + '/sitemap.xml' : undefined
  };
}
