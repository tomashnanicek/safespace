import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { initialActivities } from '../../data/mock'
import type { Activity } from '../../types'
import { Shuffle, Plus, Trash2, Check, X, Timer, StickyNote } from 'lucide-react'
import { uid } from '../../lib/utils'

const ALL_TAGS = ['pohyb', 'relax', 'venku', 'social', 'kreativita'] as const

export function ActivitiesPage() {
  const [activities, setActivities] = useLocalStorage<Activity[]>('safespace-activities', initialActivities)
  const [suggestion, setSuggestion] = useState<Activity | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Activity | null>(null)

  // form state
  const [title, setTitle] = useState('')
  const [durationMin, setDurationMin] = useState(30)
  const [tags, setTags] = useState<Activity['tags']>([])
  const [energyRequired, setEnergyRequired] = useState<1|2|3|4|5>(2)
  const [note, setNote] = useState('')
  const [timerMinutes, setTimerMinutes] = useState<number | ''>('')

  const resetForm = () => {
    setTitle('')
    setDurationMin(30)
    setTags([])
    setEnergyRequired(2)
    setNote('')
    setTimerMinutes('')
    setEditing(null)
    setShowForm(false)
  }

  const openEdit = (a: Activity) => {
    setEditing(a)
    setTitle(a.title)
    setDurationMin(a.durationMin)
    setTags(a.tags)
    setEnergyRequired(a.energyRequired)
    setNote(a.note || '')
    setTimerMinutes(a.timerMinutes ?? '')
    setShowForm(true)
  }

  const save = () => {
    if (!title.trim()) return
    if (editing) {
      setActivities(prev => prev.map(a => a.id === editing.id ? {
        ...a,
        title: title.trim(),
        durationMin,
        tags,
        energyRequired,
        note: note.trim() || undefined,
        timerMinutes: timerMinutes === '' ? undefined : Number(timerMinutes),
      } : a))
    } else {
      const newItem: Activity = {
        id: uid(),
        title: title.trim(),
        durationMin,
        tags,
        energyRequired,
        note: note.trim() || undefined,
        timerMinutes: timerMinutes === '' ? undefined : Number(timerMinutes),
        createdAt: new Date().toISOString(),
      }
      setActivities(prev => [newItem, ...prev])
    }
    resetForm()
  }

  const remove = (id: string) => {
    if (!confirm('Opravdu smazat aktivitu?')) return
    setActivities(prev => prev.filter(a => a.id !== id))
  }

  const toggleComplete = (id: string) => {
    setActivities(prev => prev.map(a => {
      if (a.id !== id) return a
      const completed = !a.completed
      return {
        ...a,
        completed,
        completedAt: completed ? new Date().toISOString() : undefined,
      }
    }))
  }

  const toggleTag = (tag: typeof ALL_TAGS[number]) => {
    setTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])
  }

  const pick = () => {
    const available = activities.filter(a => !a.completed && a.energyRequired <= 4)
    if (!available.length) {
      alert('Žádné nesplněné aktivity')
      return
    }
    const chosen = available[Math.floor(Math.random() * available.length)]
    setSuggestion(chosen)
  }

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="text-2xl font-semibold tracking-tight">Aktivity</h1>
        <div className="flex gap-2">
          <button
            onClick={pick}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#27272A] text-sm font-medium hover:bg-[#3f3f46]"
          >
            <Shuffle size={16} />
            Vyber aktivitu
          </button>
          <button
            onClick={() => { resetForm(); setShowForm(true) }}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white text-black text-sm font-medium"
          >
            <Plus size={16} />
            Přidat
          </button>
        </div>
      </div>

      {suggestion && (
        <Card className="border-emerald-500/30 bg-emerald-500/5">
          <div className="text-sm text-emerald-400 mb-1">Doporučení</div>
          <div className="font-medium text-lg">{suggestion.title}</div>
          <div className="text-sm text-zinc-400 mt-1">
            {suggestion.durationMin} min · {suggestion.tags.join(', ')}
            {suggestion.note && ` · ${suggestion.note}`}
          </div>
          <button
            onClick={() => toggleComplete(suggestion.id)}
            className="mt-3 text-sm text-emerald-400 hover:underline"
          >
            Označit jako splněné
          </button>
        </Card>
      )}

      {showForm && (
        <Card className="space-y-4">
          <div className="font-medium">{editing ? 'Upravit aktivitu' : 'Nová aktivita'}</div>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Název aktivity"
            className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm"
          />
          <div className="flex gap-3 flex-wrap">
            <div>
              <label className="text-xs text-zinc-500">Délka (min)</label>
              <input
                type="number"
                value={durationMin}
                onChange={e => setDurationMin(Number(e.target.value))}
                className="w-24 bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm block"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">Energie 1–5</label>
              <select
                value={energyRequired}
                onChange={e => setEnergyRequired(Number(e.target.value) as 1|2|3|4|5)}
                className="bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm block"
              >
                {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500">Časovač (min, volitelné)</label>
              <input
                type="number"
                value={timerMinutes}
                onChange={e => setTimerMinutes(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="—"
                className="w-24 bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm block"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-zinc-500 mb-1 block">Tagy</label>
            <div className="flex flex-wrap gap-2">
              {ALL_TAGS.map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`text-xs px-2.5 py-1 rounded-full border ${
                    tags.includes(tag) ? 'bg-white text-black border-white' : 'border-[#27272A] text-zinc-400'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-zinc-500">Poznámka</label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              rows={2}
              className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm"
              placeholder="Volitelná poznámka..."
            />
          </div>
          <div className="flex gap-2">
            <button onClick={save} className="px-4 py-2 rounded-lg bg-white text-black text-sm font-medium">
              Uložit
            </button>
            <button onClick={resetForm} className="px-4 py-2 rounded-lg bg-[#27272A] text-sm">
              Zrušit
            </button>
          </div>
        </Card>
      )}

      <div className="grid gap-3">
        {activities.map((a) => (
          <Card key={a.id} className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${a.completed ? 'opacity-60' : ''}`}>
            <div className="flex items-start gap-3 flex-1">
              <button
                onClick={() => toggleComplete(a.id)}
                className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${
                  a.completed ? 'bg-emerald-500 border-emerald-500 text-black' : 'border-[#3f3f46]'
                }`}
              >
                {a.completed && <Check size={14} />}
              </button>
              <div>
                <div className={`font-medium ${a.completed ? 'line-through' : ''}`}>{a.title}</div>
                <div className="text-sm text-zinc-500 mt-0.5 flex flex-wrap gap-x-2 gap-y-0.5">
                  <span>{a.durationMin} min</span>
                  <span>· energie {a.energyRequired}/5</span>
                  {a.timerMinutes && (
                    <span className="flex items-center gap-1"><Timer size={12} /> {a.timerMinutes} min</span>
                  )}
                  {a.note && (
                    <span className="flex items-center gap-1"><StickyNote size={12} /> {a.note}</span>
                  )}
                </div>
                <div className="flex gap-1.5 mt-1.5">
                  {a.tags.map((t) => (
                    <span key={t} className="text-[11px] px-2 py-0.5 rounded-full bg-[#27272A] text-zinc-300">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <button onClick={() => openEdit(a)} className="text-xs px-2 py-1 rounded bg-[#27272A] hover:bg-[#3f3f46]">
                Upravit
              </button>
              <button onClick={() => remove(a.id)} className="text-xs px-2 py-1 rounded bg-[#27272A] hover:bg-red-900/50 text-red-400">
                <Trash2 size={14} />
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
