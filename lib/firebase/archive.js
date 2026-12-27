import { getFirestore, getDoc, doc, getDocs, collection } from 'firebase/firestore/lite';
import { app, legacy } from '../database';
import { merge, liveBase } from '../archive.mjs';

export const db = getFirestore(app);

export const profile = doc(db, 'publication', 'profile');

export async function loadArchive(studio = false) {
  const [base, changes, publication] = await Promise.all([getDoc(doc(db, 'site_data', legacy)), getDocs(collection(db, 'entries')), getDoc(profile)]);
  const data = liveBase(base.data());
  const overrides = changes.docs.map(entry => ({
    ...entry.data(),
    id: entry.id
  }));
  const info = publication.data() || data;
  if (studio) {
    const drafts = await getDocs(collection(db, 'drafts'))
    overrides.push(...drafts.docs.map(d=>({...d.data(),id:d.id})))
  }
  return {
    items: merge(data, overrides).filter(item=>studio || item.status !== 'draft'),
    settings: {audio: data.bgAudio || {}, ...info.settings},
    contact: info.contact || {},
    logo: info.logo || data.logo || ''
  };
}
