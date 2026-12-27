import { initializeApp, getApps } from 'firebase/app';
import config from './config.json';

export const app = getApps().find(a => a.name === 'archive') || initializeApp(config, 'archive');

export const legacy = 'khanqah_raipur_main';

export const enabled = process.env.NEXT_PUBLIC_ARCHIVE_LIVE === 'true';

export const editable = enabled && process.env.NEXT_PUBLIC_STUDIO_ENABLED === 'true';
