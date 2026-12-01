import { useState, useMemo } from 'react'
import { Card } from '../../components/ui/Card'
import { useSyncedStorage } from '../../hooks/useSyncedStorage'
import { initialMovies } from '../../data/mock'
import type { Movie } from '../../types'
import { Shuffle, Plus, Trash2, ExternalLink, Eye, EyeOff } from 'lucide-react'
import { uid } from '../../lib/utils'

const GENRES = ['akční', 'komedie', 'drama', 'thriller', 'sci-fi', 'romantický', 'horror', 'dokument', 'animovaný', 'historický', 'dobrodružný']
const MOODS = ['epické', 'relaxační', 'intenzivní', 'zábavné', 'melancholické', 'napínavé', 'mysl', 'absurdní']

export function MoviesPage() {
  const [movies, setMovies] = useSyncedStorage<Movie[]>('safespace-movies', initialMovies)
  const [maxRuntime, setMaxRuntime] = useState(180)
  const [moodFilter, setMoodFilter] = useState('')
  const [genreFilter, setGenreFilter] = useState('')
  const [showWatched, setShowWatched] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Movie | null>(null)

  const [title, setTitle] = useState('')
  const [type, setType] = useState<'film' | 'serial'>('film')
  const [runtimeMin, setRuntimeMin] = useState(90)
  const [moods, setMoods] = useState<string[]>([])
  const [genres, setGenres] = useState<string[]>([])
  const [notes, setNotes] = useState('')

  const filtered = useMemo(() => {
    return movies.filter((m) => {
      if (!showWatched && m.watched) return false
      if (m.runtimeMin > maxRuntime) return false
      if (moodFilter && !m.mood.some((x) => x.toLowerCase().includes(moodFilter.toLowerCase()))) return false
      if (genreFilter && !(m.genres || []).some((x) => x.toLowerCase().includes(genreFilter.toLowerCase()))) return false
      return true
    })
  }, [movies, maxRuntime, moodFilter, genreFilter, showWatched])

  const resetForm = () => {
    setTitle('')
    setType('film')
    setRuntimeMin(90)
    setMoods([])
    setGenres([])
    setNotes('')
    setEditing(null)
    setShowForm(false)
  }

  const openEdit = (m: Movie) => {
    setEditing(m)
    setTitle(m.title)
    setType(m.type)
    setRuntimeMin(m.runtimeMin)
    setMoods(m.mood)
    setGenres(m.genres || [])
    setNotes(m.notes || '')
    setShowForm(true)
  }

  const save = () => {
    if (!title.trim()) return
    if (editing) {
      setMovies(prev => prev.map(m => m.id === editing.id ? {
        ...m,
        title: title.trim(),
        type,
        runtimeMin,
        mood: moods,
        genres,
        notes: notes.trim() || undefined,
      } : m))
    } else {
      const newItem: Movie = {
        id: uid(),
        title: title.trim(),
        type,
        runtimeMin,
        mood: moods,
        genres,
        notes: notes.trim() || undefined,
        createdAt: new Date().toISOString(),
      }
      setMovies(prev => [newItem, ...prev])
    }
    resetForm()
  }

  const remove = (id: string) => {
    if (!confirm('Opravdu smazat?')) return
    setMovies(prev => prev.filter(m => m.id !== id))
  }

  const toggleWatched = (id: string) => {
    setMovies(prev => prev.map(m => {
      if (m.id !== id) return m
      const watched = !m.watched
      return { ...m, watched, watchedAt: watched ? new Date().toISOString() : undefined }
    }))
  }

  const toggleList = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter(x => x !== item) : [...list, item])
  }

  const random = () => {
    if (!filtered.length) return
    const pick = filtered[Math.floor(Math.random() * filtered.length)]
    alert(`${pick.title} (${pick.runtimeMin} min)`)
  }

  const openExternal = (title: string, site: 'csfd' | 'imdb' | 'letterboxd') => {
    const q = encodeURIComponent(title)
    const urls = {
      csfd: `https://www.csfd.cz/hledat/?q=${q}`,
      imdb: `https://www.imdb.com/find/?q=${q}`,
      letterboxd: `https://letterboxd.com/search/${q}/`,
    }
    window.open(urls[site], '_blank')
  }

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="text-2xl font-semibold tracking-tight">Filmy & Seriály</h1>
        <div className="flex gap-2">
          <button onClick={random} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#27272A] text-sm hover:bg-[#3f3f46]">
            <Shuffle size={16} /> Tip na večer
          </button>
          <button onClick={() => { resetForm(); setShowForm(true) }} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white text-black text-sm font-medium">
            <Plus size={16} /> Přidat
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          value={maxRuntime}
          onChange={(e) => setMaxRuntime(Number(e.target.value))}
          className="bg-[#18181B] border border-[#27272A] rounded-lg px-3 py-2 text-sm"
        >
          <option value={45}>do 45 min</option>
          <option value={90}>do 90 min</option>
          <option value={120}>do 120 min</option>
          <option value={180}>do 180 min</option>
          <option value={999}>jakákoliv délka</option>
        </select>
        <input
          placeholder="Filtr nálady"
          value={moodFilter}
          onChange={(e) => setMoodFilter(e.target.value)}
          className="bg-[#18181B] border border-[#27272A] rounded-lg px-3 py-2 text-sm w-36"
        />
        <input
          placeholder="Filtr žánru"
          value={genreFilter}
          onChange={(e) => setGenreFilter(e.target.value)}
          className="bg-[#18181B] border border-[#27272A] rounded-lg px-3 py-2 text-sm w-36"
        />
        <label className="flex items-center gap-2 text-sm text-zinc-400 cursor-pointer">
          <input type="checkbox" checked={showWatched} onChange={e => setShowWatched(e.target.checked)} />
          Zobrazit zhlédnuté
        </label>
      </div>

      {showForm && (
        <Card className="space-y-3">
          <div className="font-medium">{editing ? 'Upravit' : 'Přidat film/seriál'}</div>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Název"
            className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm"
          />
          <div className="flex gap-3 flex-wrap">
            <select value={type} onChange={e => setType(e.target.value as any)} className="bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm">
              <option value="film">Film</option>
              <option value="serial">Seriál</option>
            </select>
            <div>
              <label className="text-xs text-zinc-500">Délka (min)</label>
              <input type="number" value={runtimeMin} onChange={e => setRuntimeMin(Number(e.target.value))} className="w-24 bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm block" />
            </div>
          </div>
          <div>
            <label className="text-xs text-zinc-500 mb-1 block">Nálady</label>
            <div className="flex flex-wrap gap-1.5">
              {MOODS.map(m => (
                <button key={m} type="button" onClick={() => toggleList(moods, setMoods, m)}
                  className={`text-xs px-2 py-0.5 rounded-full border ${moods.includes(m) ? 'bg-white text-black' : 'border-[#27272A] text-zinc-400'}`}>
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-zinc-500 mb-1 block">Žánry</label>
            <div className="flex flex-wrap gap-1.5">
              {GENRES.map(g => (
                <button key={g} type="button" onClick={() => toggleList(genres, setGenres, g)}
                  className={`text-xs px-2 py-0.5 rounded-full border ${genres.includes(g) ? 'bg-white text-black' : 'border-[#27272A] text-zinc-400'}`}>
                  {g}
                </button>
              ))}
            </div>
          </div>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} placeholder="Poznámka" className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm" />
          <div className="flex gap-2">
            <button onClick={save} className="px-4 py-2 rounded-lg bg-white text-black text-sm font-medium">Uložit</button>
            <button onClick={resetForm} className="px-4 py-2 rounded-lg bg-[#27272A] text-sm">Zrušit</button>
          </div>
        </Card>
      )}

      <div className="grid gap-3">
        {filtered.map((m) => (
          <Card key={m.id} className={m.watched ? 'opacity-60' : ''}>
            <div className="flex justify-between items-start gap-3">
              <div>
                <div className={`font-medium ${m.watched ? 'line-through' : ''}`}>{m.title}</div>
                <div className="text-sm text-zinc-500 mt-0.5">
                  {m.type === 'film' ? 'Film' : 'Seriál'} · {m.runtimeMin} min
                </div>
                <div className="flex gap-1.5 flex-wrap mt-1.5">
                  {(m.genres || []).map(tag => (
                    <span key={tag} className="text-[11px] px-2 py-0.5 rounded-full bg-[#27272A]">{tag}</span>
                  ))}
                  {m.mood.map(tag => (
                    <span key={tag} className="text-[11px] px-2 py-0.5 rounded-full bg-[#27272A]/60 text-zinc-400">{tag}</span>
                  ))}
                </div>
              </div>
              <button onClick={() => toggleWatched(m.id)} className="shrink-0 p-1.5 rounded-lg bg-[#27272A] hover:bg-[#3f3f46]" title={m.watched ? 'Označit jako neviděno' : 'Označit jako viděno'}>
                {m.watched ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => openExternal(m.title, 'csfd')} className="text-xs px-2 py-1 rounded bg-[#27272A] hover:bg-[#3f3f46] flex items-center gap-1">
                ČSFD <ExternalLink size={12} />
              </button>
              <button onClick={() => openExternal(m.title, 'imdb')} className="text-xs px-2 py-1 rounded bg-[#27272A] hover:bg-[#3f3f46] flex items-center gap-1">
                IMDb <ExternalLink size={12} />
              </button>
              <button onClick={() => openExternal(m.title, 'letterboxd')} className="text-xs px-2 py-1 rounded bg-[#27272A] hover:bg-[#3f3f46] flex items-center gap-1">
                Letterboxd <ExternalLink size={12} />
              </button>
              <button onClick={() => openEdit(m)} className="text-xs px-2 py-1 rounded bg-[#27272A] hover:bg-[#3f3f46]">Upravit</button>
              <button onClick={() => remove(m.id)} className="text-xs px-2 py-1 rounded bg-[#27272A] hover:bg-red-900/50 text-red-400">
                <Trash2 size={14} />
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
