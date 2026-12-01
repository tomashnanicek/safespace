import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db, isFirebaseReady } from './firebase'

/** Uloží data uživatele do Firestore: users/{uid}/{collection} */
export async function saveUserData(uid: string, collection: string, data: unknown) {
  if (!isFirebaseReady || !db) return false
  try {
    await setDoc(doc(db, 'users', uid, 'data', collection), {
      payload: data,
      updatedAt: new Date().toISOString(),
    })
    return true
  } catch (e) {
    console.error('saveUserData', e)
    return false
  }
}

export async function loadUserData<T>(uid: string, collection: string): Promise<T | null> {
  if (!isFirebaseReady || !db) return null
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'data', collection))
    if (!snap.exists()) return null
    return (snap.data().payload as T) ?? null
  } catch (e) {
    console.error('loadUserData', e)
    return null
  }
}
