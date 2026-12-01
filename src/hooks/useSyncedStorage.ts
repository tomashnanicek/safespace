import { useState, useEffect, useCallback, useRef } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { saveUserData, loadUserData } from '../lib/firestoreSync'

/**
 * localStorage + volitelný sync do Firestore (když jsi přihlášený).
 * Offline-first: vždy čte/píše localStorage, cloud je záloha a multi-device.
 */
export function useSyncedStorage<T>(key: string, initialValue: T) {
  const { user, isFirebaseReady } = useAuth()
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? (JSON.parse(item) as T) : initialValue
    } catch {
      return initialValue
    }
  })
  const [syncing, setSyncing] = useState(false)
  const hydratedFromCloud = useRef(false)

  // Zápis do localStorage při změně
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue))
    } catch (e) {
      console.error(e)
    }
  }, [key, storedValue])

  // Po přihlášení: načti z cloudu (pokud je co)
  useEffect(() => {
    if (!user || !isFirebaseReady || hydratedFromCloud.current) return
    let cancelled = false
    ;(async () => {
      setSyncing(true)
      try {
        const cloud = await loadUserData<T>(user.uid, key)
        if (cancelled) return
        if (cloud !== null && cloud !== undefined) {
          // Cloud má data → použij je (přepíšou lokální pro tento key)
          setStoredValue(cloud)
          try {
            window.localStorage.setItem(key, JSON.stringify(cloud))
          } catch { /* ignore */ }
        } else {
          // Cloud prázdný → nahraj lokální data nahoru
          await saveUserData(user.uid, key, storedValue)
        }
        hydratedFromCloud.current = true
      } finally {
        if (!cancelled) setSyncing(false)
      }
    })()
    return () => { cancelled = true }
    // jen při změně user
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, isFirebaseReady, key])

  // Reset flagu při odhlášení
  useEffect(() => {
    if (!user) hydratedFromCloud.current = false
  }, [user])

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    setStoredValue(prev => {
      const next = typeof value === 'function' ? (value as (p: T) => T)(prev) : value
      // async cloud write (neblokuje UI)
      if (user && isFirebaseReady) {
        saveUserData(user.uid, key, next).catch(console.error)
      }
      return next
    })
  }, [user, isFirebaseReady, key])

  return [storedValue, setValue, { syncing }] as const
}
