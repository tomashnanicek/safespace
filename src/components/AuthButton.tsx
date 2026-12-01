import { useAuth } from '../contexts/AuthContext'
import { LogIn, LogOut } from 'lucide-react'

export function AuthButton() {
  const { user, loading, isFirebaseReady, signInWithGoogle, signOut } = useAuth()

  if (loading) return null

  if (!isFirebaseReady) {
    return (
      <div className="px-3 py-2 text-[10px] text-zinc-600">
        Firebase vypnuto
      </div>
    )
  }

  if (user) {
    return (
      <div className="px-3 py-3 border-t border-[#27272A] space-y-2">
        <div className="text-xs text-zinc-400 truncate" title={user.email || ''}>
          {user.displayName || user.email}
        </div>
        <button
          onClick={() => signOut()}
          className="flex items-center gap-2 text-xs text-zinc-400 hover:text-white w-full"
        >
          <LogOut size={14} /> Odhlásit
        </button>
      </div>
    )
  }

  return (
    <div className="px-3 py-3 border-t border-[#27272A]">
      <button
        onClick={() => signInWithGoogle()}
        className="flex items-center gap-2 w-full px-3 py-2 rounded-lg bg-white text-black text-sm font-medium hover:bg-zinc-200"
      >
        <LogIn size={16} />
        Přihlásit Google
      </button>
    </div>
  )
}
