import { useState, useMemo } from 'react'
import { Card } from '../../components/ui/Card'
import { useSyncedStorage } from '../../hooks/useSyncedStorage'
import type { TodoItem, TodoPriority, TodoCategory, NoteItem } from '../../types'
import { uid, todayISO } from '../../lib/utils'
import { Plus, Trash2, Check, Pin, StickyNote, ListTodo } from 'lucide-react'

const PRIORITIES: { id: TodoPriority; label: string; color: string }[] = [
  { id: 'urgent', label: 'Urgentní', color: 'text-red-400' },
  { id: 'high', label: 'Vysoká', color: 'text-orange-400' },
  { id: 'medium', label: 'Střední', color: 'text-amber-400' },
  { id: 'low', label: 'Nízká', color: 'text-zinc-400' },
]

const CATEGORIES: { id: TodoCategory; label: string }[] = [
  { id: 'osobni', label: 'Osobní' },
  { id: 'prace', label: 'Práce' },
  { id: 'klient', label: 'Klient' },
  { id: 'zdravi', label: 'Zdraví' },
  { id: 'domacnost', label: 'Domácnost' },
  { id: 'jine', label: 'Jiné' },
]

type Tab = 'todos' | 'notes'

export function TodosPage() {
  const [todos, setTodos] = useSyncedStorage<TodoItem[]>('safespace-todos', [])
  const [notes, setNotes] = useSyncedStorage<NoteItem[]>('safespace-notes', [])
  const [tab, setTab] = useState<Tab>('todos')
  const [filter, setFilter] = useState<'all' | 'today' | 'open'>('open')

  // todo form
  const [showTodoForm, setShowTodoForm] = useState(false)
  const [editingTodo, setEditingTodo] = useState<TodoItem | null>(null)
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<TodoPriority>('medium')
  const [category, setCategory] = useState<TodoCategory>('osobni')
  const [dueDate, setDueDate] = useState('')
  const [note, setNote] = useState('')
  const [clientName, setClientName] = useState('')

  // note form
  const [showNoteForm, setShowNoteForm] = useState(false)
  const [editingNote, setEditingNote] = useState<NoteItem | null>(null)
  const [noteTitle, setNoteTitle] = useState('')
  const [noteBody, setNoteBody] = useState('')

  const today = todayISO()

  const filteredTodos = useMemo(() => {
    let list = [...todos]
    if (filter === 'today') list = list.filter(t => t.dueDate === today || (!t.dueDate && !t.done))
    if (filter === 'open') list = list.filter(t => !t.done)
    return list.sort((a, b) => {
      const pOrder = { urgent: 0, high: 1, medium: 2, low: 3 }
      if (a.done !== b.done) return a.done ? 1 : -1
      return pOrder[a.priority] - pOrder[b.priority]
    })
  }, [todos, filter, today])

  const resetTodoForm = () => {
    setTitle(''); setPriority('medium'); setCategory('osobni')
    setDueDate(''); setNote(''); setClientName('')
    setEditingTodo(null); setShowTodoForm(false)
  }

  const openEditTodo = (t: TodoItem) => {
    setEditingTodo(t)
    setTitle(t.title)
    setPriority(t.priority)
    setCategory(t.category)
    setDueDate(t.dueDate || '')
    setNote(t.note || '')
    setClientName(t.clientName || '')
    setShowTodoForm(true)
  }

  const saveTodo = () => {
    if (!title.trim()) return
    if (editingTodo) {
      setTodos(prev => prev.map(t => t.id === editingTodo.id ? {
        ...t, title: title.trim(), priority, category,
        dueDate: dueDate || undefined, note: note.trim() || undefined,
        clientName: clientName.trim() || undefined,
      } : t))
    } else {
      const item: TodoItem = {
        id: uid(),
        title: title.trim(),
        done: false,
        priority,
        category,
        dueDate: dueDate || undefined,
        note: note.trim() || undefined,
        clientName: clientName.trim() || undefined,
        createdAt: new Date().toISOString(),
      }
      setTodos(prev => [item, ...prev])
    }
    resetTodoForm()
  }

  const toggleTodo = (id: string) => {
    setTodos(prev => prev.map(t => {
      if (t.id !== id) return t
      const done = !t.done
      return { ...t, done, completedAt: done ? new Date().toISOString() : undefined }
    }))
  }

  const removeTodo = (id: string) => {
    if (!confirm('Smazat úkol?')) return
    setTodos(prev => prev.filter(t => t.id !== id))
  }

  // Notes
  const resetNoteForm = () => {
    setNoteTitle(''); setNoteBody('')
    setEditingNote(null); setShowNoteForm(false)
  }

  const openEditNote = (n: NoteItem) => {
    setEditingNote(n)
    setNoteTitle(n.title)
    setNoteBody(n.body)
    setShowNoteForm(true)
  }

  const saveNote = () => {
    if (!noteTitle.trim() && !noteBody.trim()) return
    const now = new Date().toISOString()
    if (editingNote) {
      setNotes(prev => prev.map(n => n.id === editingNote.id ? {
        ...n, title: noteTitle.trim() || 'Bez názvu', body: noteBody, updatedAt: now,
      } : n))
    } else {
      const item: NoteItem = {
        id: uid(),
        title: noteTitle.trim() || 'Bez názvu',
        body: noteBody,
        createdAt: now,
        updatedAt: now,
      }
      setNotes(prev => [item, ...prev])
    }
    resetNoteForm()
  }

  const togglePin = (id: string) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, pinned: !n.pinned } : n))
  }

  const removeNote = (id: string) => {
    if (!confirm('Smazat poznámku?')) return
    setNotes(prev => prev.filter(n => n.id !== id))
  }

  const sortedNotes = useMemo(() => {
    return [...notes].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
      return b.updatedAt.localeCompare(a.updatedAt)
    })
  }, [notes])

  const priorityLabel = (p: TodoPriority) => PRIORITIES.find(x => x.id === p)?.label || p
  const priorityColor = (p: TodoPriority) => PRIORITIES.find(x => x.id === p)?.color || ''
  const catLabel = (c: TodoCategory) => CATEGORIES.find(x => x.id === c)?.label || c

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="text-2xl font-semibold tracking-tight">Úkoly & Poznámky</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setTab('todos')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm ${tab === 'todos' ? 'bg-white text-black' : 'bg-[#27272A] text-zinc-400'}`}
          >
            <ListTodo size={14} /> Úkoly
          </button>
          <button
            onClick={() => setTab('notes')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm ${tab === 'notes' ? 'bg-white text-black' : 'bg-[#27272A] text-zinc-400'}`}
          >
            <StickyNote size={14} /> Poznámky
          </button>
        </div>
      </div>

      {tab === 'todos' && (
        <>
          <div className="flex gap-2 flex-wrap">
            {(['open', 'today', 'all'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`text-xs px-3 py-1.5 rounded-full border ${
                  filter === f ? 'bg-white text-black border-white' : 'border-[#27272A] text-zinc-400'
                }`}
              >
                {f === 'open' ? 'Otevřené' : f === 'today' ? 'Dnes' : 'Vše'}
              </button>
            ))}
            <button
              onClick={() => { resetTodoForm(); setShowTodoForm(true) }}
              className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-black text-sm font-medium"
            >
              <Plus size={14} /> Přidat
            </button>
          </div>

          {showTodoForm && (
            <Card className="space-y-3">
              <div className="font-medium">{editingTodo ? 'Upravit úkol' : 'Nový úkol'}</div>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Co je potřeba udělat?"
                className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm"
                autoFocus
              />
              <div className="flex flex-wrap gap-3">
                <div>
                  <label className="text-xs text-zinc-500">Priorita</label>
                  <select value={priority} onChange={e => setPriority(e.target.value as TodoPriority)}
                    className="bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm block">
                    {PRIORITIES.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-zinc-500">Kategorie</label>
                  <select value={category} onChange={e => setCategory(e.target.value as TodoCategory)}
                    className="bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm block">
                    {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-zinc-500">Termín</label>
                  <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)}
                    className="bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm block" />
                </div>
              </div>
              {category === 'klient' && (
                <input
                  value={clientName}
                  onChange={e => setClientName(e.target.value)}
                  placeholder="Jméno klienta"
                  className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm"
                />
              )}
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                rows={2}
                placeholder="Poznámka (volitelné)"
                className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <button onClick={saveTodo} className="px-4 py-2 rounded-lg bg-white text-black text-sm font-medium">Uložit</button>
                <button onClick={resetTodoForm} className="px-4 py-2 rounded-lg bg-[#27272A] text-sm">Zrušit</button>
              </div>
            </Card>
          )}

          <div className="space-y-2">
            {filteredTodos.length === 0 && (
              <p className="text-sm text-zinc-500">Žádné úkoly. Přidej první.</p>
            )}
            {filteredTodos.map(t => (
              <Card key={t.id} className={`flex items-start gap-3 ${t.done ? 'opacity-50' : ''}`}>
                <button
                  onClick={() => toggleTodo(t.id)}
                  className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${
                    t.done ? 'bg-emerald-500 border-emerald-500 text-black' : 'border-[#3f3f46]'
                  }`}
                >
                  {t.done && <Check size={14} />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className={`font-medium ${t.done ? 'line-through' : ''}`}>{t.title}</div>
                  <div className="text-xs text-zinc-500 mt-0.5 flex flex-wrap gap-x-2 gap-y-0.5">
                    <span className={priorityColor(t.priority)}>{priorityLabel(t.priority)}</span>
                    <span>· {catLabel(t.category)}</span>
                    {t.clientName && <span>· {t.clientName}</span>}
                    {t.dueDate && <span>· {new Date(t.dueDate + 'T12:00:00').toLocaleDateString('cs-CZ')}</span>}
                  </div>
                  {t.note && <div className="text-xs text-zinc-400 mt-1">{t.note}</div>}
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => openEditTodo(t)} className="text-xs px-2 py-1 rounded bg-[#27272A] hover:bg-[#3f3f46]">Upravit</button>
                  <button onClick={() => removeTodo(t.id)} className="text-xs px-2 py-1 rounded bg-[#27272A] hover:bg-red-900/50 text-red-400">
                    <Trash2 size={14} />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {tab === 'notes' && (
        <>
          <div className="flex justify-end">
            <button
              onClick={() => { resetNoteForm(); setShowNoteForm(true) }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-black text-sm font-medium"
            >
              <Plus size={14} /> Nová poznámka
            </button>
          </div>

          {showNoteForm && (
            <Card className="space-y-3">
              <input
                value={noteTitle}
                onChange={e => setNoteTitle(e.target.value)}
                placeholder="Název"
                className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm font-medium"
                autoFocus
              />
              <textarea
                value={noteBody}
                onChange={e => setNoteBody(e.target.value)}
                rows={6}
                placeholder="Text poznámky..."
                className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <button onClick={saveNote} className="px-4 py-2 rounded-lg bg-white text-black text-sm font-medium">Uložit</button>
                <button onClick={resetNoteForm} className="px-4 py-2 rounded-lg bg-[#27272A] text-sm">Zrušit</button>
              </div>
            </Card>
          )}

          <div className="space-y-2">
            {sortedNotes.length === 0 && (
              <p className="text-sm text-zinc-500">Žádné poznámky.</p>
            )}
            {sortedNotes.map(n => (
              <Card key={n.id}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {n.pinned && <Pin size={12} className="text-amber-400" />}
                    <div className="font-medium">{n.title}</div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => togglePin(n.id)} className="text-xs px-2 py-1 rounded bg-[#27272A] hover:bg-[#3f3f46]" title="Připnout">
                      <Pin size={12} />
                    </button>
                    <button onClick={() => openEditNote(n)} className="text-xs px-2 py-1 rounded bg-[#27272A] hover:bg-[#3f3f46]">Upravit</button>
                    <button onClick={() => removeNote(n.id)} className="text-xs px-2 py-1 rounded bg-[#27272A] hover:bg-red-900/50 text-red-400">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                {n.body && (
                  <div className="text-sm text-zinc-400 mt-2 whitespace-pre-wrap line-clamp-4">{n.body}</div>
                )}
                <div className="text-[10px] text-zinc-600 mt-2">
                  {new Date(n.updatedAt).toLocaleString('cs-CZ')}
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
