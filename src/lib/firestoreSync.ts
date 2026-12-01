import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db, isFirebaseReady } from './firebase'

/** Firestore nepovolí / v ID – klíče typu safespace-todos jsou OK */
function docId(key: string) {
  return key.replace(/\//g, '_')
}

/** Uloží data uživatele: users/{uid}/data/{key} */
export async function saveUserData(uid: string, collection: string, data: unknown) {
  if (!isFirebaseReady || !db) return false
  try {
    await setDoc(doc(db, 'users', uid, 'data', docId(collection)), {
      payload: data,
      updatedAt: new Date().toISOString(),
    }, { merge: true })
    return true
  } catch (e) {
    console.error('saveUserData', collection, e)
    return false
  }
}

export async function loadUserData<T>(uid: string, collection: string): Promise<T | null> {
  if (!isFirebaseReady || !db) return null
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'data', docId(collection)))
    if (!snap.exists()) return null
    const d = snap.data()
    return (d?.payload as T) ?? null
  } catch (e) {
    console.error('loadUserData', collection, e)
    return null
  }
}
