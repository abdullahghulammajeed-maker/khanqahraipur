import { doc, setDoc, getCount, collection, getDocs, deleteDoc, orderBy, query, writeBatch } from 'firebase/firestore/lite';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from '../database';
import { db, profile } from './archive';

export function saveEntry(item) {
  const batch = writeBatch(db)
  const draft = doc(db,'drafts',item.id)
  const entry = doc(db,'entries',item.id)
  const updated = Date.now()
  if (item.status === 'draft' && !item.deleted) {
    batch.set(draft,{...item,updated})
    batch.set(entry,{id:item.id,deleted:true,updated})
  } else {
    batch.delete(draft)
    batch.set(entry,{...item,updated})
  }
  return batch.commit()
}

export async function messages() {
  const rows = await getDocs(query(collection(db,'messages'), orderBy('createdAt','desc')))
  return rows.docs.map(row=>({...row.data(),id:row.id}))
}
export const removeMessage = id => deleteDoc(doc(db,'messages',id))

export function saveProfile(data) {
  return setDoc(profile, data, {
    merge: true
  });
}

export async function upload(file) {
  const target = ref(getStorage(app), 'books/' + crypto.randomUUID() + '.pdf');
  await uploadBytes(target, file, {
    contentType: 'application/pdf',
    contentDisposition: 'inline'
  });
  return getDownloadURL(target);
}

export async function countMessages() {
  const snapshot = await getCount(collection(db, 'messages'))
  return snapshot.data().count
}
