import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { useSyncedStorage } from '../../hooks/useSyncedStorage'
import { initialDeadlines } from '../../data/mock'
import type { Deadline } from '../../types'
import { daysUntil, formatDays, uid } from '../../lib/utils'
import { Plus, Trash2, Calendar } from 'lucide-react'

export function DeadlinesPage() {
  const [deadlines, setDeadlines] = useSyncedStorage<Deadline[]>('safespace-deadlines', initialDeadlines)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Deadline | null>(null)

  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')
  const [note, setNote] = useState('')

  const sorted = [...deadlines]
    .filter(d => !d.completed)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())

  const resetForm = () => {
    setTitle('')
    setDueDate('')
    setPriority('medium')
    setNote('')
    setEditing(null)
    setShowForm(false)
  }

  const openEdit = (d: Deadline) => {
    setEditing(d)
    setTitle(d.title)
    setDueDate(d.dueDate.slice(0, 10))
    setPriority(d.priority)
    setNote(d.note || '')
    setShowForm(true)
  }

  const save = () => {
    if (!title.trim() || !dueDate) return
    const iso = new Date(dueDate + 'T12:00:00').toISOString()
    if (editing) {
      setDeadlines(prev => prev.map(d => d.id === editing.id ? {
        ...d,
        title: title.trim(),
        dueDate: iso,
        priority,
        note: note.trim() || undefined,
      } : d))
    } else {
      const newItem: Deadline = {
        id: uid(),
        title: title.trim(),
        dueDate: iso,
        priority,
        note: note.trim() || undefined,
        source: 'manual',
        createdAt: new Date().toISOString(),
      }
      setDeadlines(prev => [newItem, ...prev])
    }
    resetForm()
  }

  const remove = (id: string) => {
    if (!confirm('Opravdu smazat termín?')) return
    setDeadlines(prev => prev.filter(d => d.id !== id))
  }

  const toggleComplete = (id: string) => {
    setDeadlines(prev => prev.map(d => d.id === id ? { ...d, completed: !d.completed } : d))
  }

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="text-2xl font-semibold tracking-tight">Deadlines</h1>
        <div className="flex gap-2">
          <button
            onClick={() => alert('Google Calendar napojení přijde v další verzi (OAuth). Zatím přidávej ručně.')}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#27272A] text-sm hover:bg-[#3f3f46]"
          >
            <Calendar size={16} />
            Google Calendar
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

      {showForm && (
        <Card className="space-y-3">
          <div className="font-medium">{editing ? 'Upravit termín' : 'Nový termín'}</div>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Název"
            className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm"
          />
          <div className="flex gap-3 flex-wrap">
            <div>
              <label className="text-xs text-zinc-500">Datum</label>
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className="bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm block"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">Priorita</label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value as any)}
                className="bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm block"
              >
                <option value="low">Nízká</option>
                <option value="medium">Střední</option>
                <option value="high">Vysoká</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs text-zinc-500">Poznámka</label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              rows={2}
              className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button onClick={save} className="px-4 py-2 rounded-lg bg-white text-black text-sm font-medium">Uložit</button>
            <button onClick={resetForm} className="px-4 py-2 rounded-lg bg-[#27272A] text-sm">Zrušit</button>
          </div>
        </Card>
      )}

      <div className="grid gap-3">
        {sorted.map((d) => {
          const days = daysUntil(d.dueDate)
          const color =
            days <= 2 ? 'text-red-400' :
            days <= 7 ? 'text-orange-400' : 'text-emerald-400'
          const bg =
            days <= 2 ? 'bg-red-500/10 border-red-500/20' :
            days <= 7 ? 'bg-orange-500/10 border-orange-500/20' : 'bg-emerald-500/10 border-emerald-500/20'
          const priorityLabel = { low: 'nízká', medium: 'střední', high: 'vysoká' }[d.priority]

          return (
            <Card key={d.id} className={bg}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="font-medium">{d.title}</div>
                  <div className="text-sm text-zinc-400 mt-0.5">
                    {new Date(d.dueDate).toLocaleDateString('cs-CZ')} · priorita: {priorityLabel}
                  </div>
                  {d.note && <div className="text-sm text-zinc-500 mt-1">{d.note}</div>}
                </div>
                <div className={`text-lg font-semibold ${color} shrink-0`}>
                  {formatDays(days)}
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => toggleComplete(d.id)} className="text-xs px-2 py-1 rounded bg-[#27272A] hover:bg-[#3f3f46]">
                  Hotovo
                </button>
                <button onClick={() => openEdit(d)} className="text-xs px-2 py-1 rounded bg-[#27272A] hover:bg-[#3f3f46]">
                  Upravit
                </button>
                <button onClick={() => remove(d.id)} className="text-xs px-2 py-1 rounded bg-[#27272A] hover:bg-red-900/50 text-red-400">
                  <Trash2 size={14} />
                </button>
              </div>
            </Card>
          )
        })}
        {sorted.length === 0 && (
          <div className="text-zinc-500 text-sm">Žádné aktivní termíny</div>
        )}
      </div>
    </div>
  )
}
