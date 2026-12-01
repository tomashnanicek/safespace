import { useState, useEffect, useRef } from 'react'
import { Card } from '../../components/ui/Card'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import type { BrainDumpEntry, OverthinkCategory } from '../../types'
import { uid } from '../../lib/utils'
import { Brain, Timer, Trash2, Shield, Zap, Archive } from 'lucide-react'

const CATEGORIES: { id: OverthinkCategory; label: string }[] = [
  { id: 'prace-klienti', label: 'Práce / Klienti' },
  { id: 'vztahy-lidi', label: 'Vztahy / Lidi' },
  { id: 'budoucnost-nejistota', label: 'Budoucnost / Nejistota' },
  { id: 'minulost-vyčitky', label: 'Minulost / Výčitky' },
  { id: 'zdravi', label: 'Zdraví' },
  { id: 'jine', label: 'Jiné' },
]

type Mode = 'menu' | 'dump' | 'filter' | 'shred'

export function OverthinkingPage() {
  const [entries, setEntries] = useLocalStorage<BrainDumpEntry[]>('safespace-braindumps', [])
  const [mode, setMode] = useState<Mode>('menu')

  // Brain dump state
  const [text, setText] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(180)
  const [running, setRunning] = useState(false)
  const [category, setCategory] = useState<OverthinkCategory | undefined>()
  const timerRef = useRef<number | null>(null)

  // Reality filter state
  const [filterText, setFilterText] = useState('')
  const [isFact, setIsFact] = useState<boolean | null>(null)
  const [canAct, setCanAct] = useState<boolean | null>(null)
  const [matters, setMatters] = useState<'yes' | 'no' | 'not-at-all' | null>(null)
  const [actionStep, setActionStep] = useState('')

  // Shredder
  const [shredText, setShredText] = useState('')
  const [shredding, setShredding] = useState(false)

  useEffect(() => {
    if (!running) return
    timerRef.current = window.setInterval(() => {
      setSecondsLeft(s => {
        if (s <= 1) {
          setRunning(false)
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [running])

  const startDump = () => {
    setText('')
    setSecondsLeft(180)
    setRunning(true)
    setCategory(undefined)
    setMode('dump')
  }

  const finishDump = (save: boolean) => {
    setRunning(false)
    if (save && text.trim()) {
      const entry: BrainDumpEntry = {
        id: uid(),
        text: text.trim(),
        category,
        createdAt: new Date().toISOString(),
      }
      setEntries(prev => [entry, ...prev])
    }
    setText('')
    setMode('menu')
  }

  const doShred = () => {
    if (!shredText.trim()) return
    setShredding(true)
    setTimeout(() => {
      setShredText('')
      setShredding(false)
      setMode('menu')
    }, 800)
  }

  const saveFilter = () => {
    if (!filterText.trim()) return
    const entry: BrainDumpEntry = {
      id: uid(),
      text: filterText.trim(),
      category,
      createdAt: new Date().toISOString(),
      isFact: isFact ?? undefined,
      canAct24h: canAct ?? undefined,
      mattersInYear: matters ?? undefined,
      actionStep: actionStep.trim() || undefined,
    }
    setEntries(prev => [entry, ...prev])
    // reset
    setFilterText('')
    setIsFact(null)
    setCanAct(null)
    setMatters(null)
    setActionStep('')
    setCategory(undefined)
    setMode('menu')
  }

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  // === MENU ===
  if (mode === 'menu') {
    return (
      <div className="space-y-6 pb-24 md:pb-6 max-w-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-500/20 flex items-center justify-center">
            <Brain size={20} className="text-rose-400" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Pára z hlavy</h1>
            <p className="text-sm text-zinc-500">Záchranná brzda pro overthinking</p>
          </div>
        </div>

        <div className="grid gap-3">
          <button onClick={startDump} className="text-left">
            <Card className="hover:border-zinc-600 transition flex items-start gap-4">
              <Timer size={22} className="text-amber-400 mt-0.5 shrink-0" />
              <div>
                <div className="font-medium">Brain Dump · 3 minuty</div>
                <div className="text-sm text-zinc-500 mt-0.5">
                  Vypiš všechno bez cenzury. Časovač běží. Pak to zmizí z očí.
                </div>
              </div>
            </Card>
          </button>

          <button onClick={() => setMode('filter')} className="text-left">
            <Card className="hover:border-zinc-600 transition flex items-start gap-4">
              <Shield size={22} className="text-sky-400 mt-0.5 shrink-0" />
              <div>
                <div className="font-medium">Filtr reality</div>
                <div className="text-sm text-zinc-500 mt-0.5">
                  Fakt vs. příběh · Můžu něco udělat? · Bude na tom záležet?
                </div>
              </div>
            </Card>
          </button>

          <button onClick={() => { setShredText(''); setMode('shred') }} className="text-left">
            <Card className="hover:border-zinc-600 transition flex items-start gap-4">
              <Trash2 size={22} className="text-zinc-400 mt-0.5 shrink-0" />
              <div>
                <div className="font-medium">Skartovačka</div>
                <div className="text-sm text-zinc-500 mt-0.5">
                  Napiš a spál. Neuloží se nikam. Čistý ventil.
                </div>
              </div>
            </Card>
          </button>
        </div>

        {entries.length > 0 && (
          <div>
            <div className="flex items-center gap-2 text-sm text-zinc-500 mb-3">
              <Archive size={14} />
              Archiv ({entries.length})
            </div>
            <div className="space-y-2">
              {entries.slice(0, 8).map(e => (
                <Card key={e.id} className="text-sm">
                  <div className="text-zinc-400 text-xs mb-1">
                    {new Date(e.createdAt).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    {e.category && ` · ${CATEGORIES.find(c => c.id === e.category)?.label}`}
                  </div>
                  <div className="text-zinc-300 line-clamp-2">{e.text}</div>
                  {e.actionStep && (
                    <div className="text-xs text-emerald-400 mt-1">→ {e.actionStep}</div>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  // === BRAIN DUMP ===
  if (mode === 'dump') {
    return (
      <div className="space-y-4 pb-24 md:pb-6 max-w-lg">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Brain Dump</h1>
          <div className={`text-2xl font-mono font-semibold ${secondsLeft <= 30 ? 'text-red-400' : 'text-zinc-300'}`}>
            {formatTime(secondsLeft)}
          </div>
        </div>

        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Piš všechno, co se ti honí hlavou. Bez cenzury, bez oprav..."
          className="w-full h-64 bg-[#09090B] border border-[#27272A] rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:border-zinc-600"
          autoFocus
        />

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(c => (
            <button
              key={c.id}
              onClick={() => setCategory(category === c.id ? undefined : c.id)}
              className={`text-xs px-2.5 py-1 rounded-full border ${
                category === c.id ? 'bg-white text-black border-white' : 'border-[#27272A] text-zinc-400'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => finishDump(true)}
            className="flex-1 py-3 rounded-xl bg-white text-black font-medium text-sm"
          >
            Hotovo, je to venku
          </button>
          <button
            onClick={() => finishDump(false)}
            className="px-4 py-3 rounded-xl bg-[#27272A] text-sm"
          >
            Zrušit
          </button>
        </div>
      </div>
    )
  }

  // === REALITY FILTER ===
  if (mode === 'filter') {
    return (
      <div className="space-y-5 pb-24 md:pb-6 max-w-lg">
        <h1 className="text-xl font-semibold">Filtr reality</h1>

        <div>
          <label className="text-sm text-zinc-400 mb-1.5 block">Co se ti točí v hlavě?</label>
          <textarea
            value={filterText}
            onChange={e => setFilterText(e.target.value)}
            rows={3}
            placeholder="např. co když klient řekne ne / proč jsem to tak zpackal..."
            className="w-full bg-[#09090B] border border-[#27272A] rounded-xl px-3 py-2.5 text-sm"
            autoFocus
          />
        </div>

        <div>
          <div className="text-sm font-medium mb-2">Je to fakt, nebo příběh v mojí hlavě?</div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsFact(true)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium border ${
                isFact === true ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' : 'border-[#27272A]'
              }`}
            >
              Fakt
            </button>
            <button
              onClick={() => setIsFact(false)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium border ${
                isFact === false ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' : 'border-[#27272A]'
              }`}
            >
              Příběh v hlavě
            </button>
          </div>
        </div>

        <div>
          <div className="text-sm font-medium mb-2">Můžu s tím udělat něco konkrétního v příštích 24 hodinách?</div>
          <div className="flex gap-2">
            <button
              onClick={() => setCanAct(true)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium border ${
                canAct === true ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' : 'border-[#27272A]'
              }`}
            >
              Ano
            </button>
            <button
              onClick={() => setCanAct(false)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium border ${
                canAct === false ? 'bg-zinc-500/20 border-zinc-500/40 text-zinc-300' : 'border-[#27272A]'
              }`}
            >
              Ne
            </button>
          </div>
          {canAct === false && (
            <div className="mt-2 text-sm text-zinc-400 bg-[#18181B] rounded-lg px-3 py-2">
              Mimo moji kontrolu – zaparkováno. Nemusíš to teď řešit.
            </div>
          )}
          {canAct === true && (
            <div className="mt-3">
              <label className="text-sm text-zinc-400 mb-1 block">Jediný nejmenší fyzický krok:</label>
              <input
                value={actionStep}
                onChange={e => setActionStep(e.target.value)}
                placeholder="např. poslat jednu větu na Slacku"
                className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm"
              />
            </div>
          )}
        </div>

        <div>
          <div className="text-sm font-medium mb-2">Bude na tomhle záležet za rok?</div>
          <div className="flex gap-2">
            {(['yes', 'no', 'not-at-all'] as const).map(v => (
              <button
                key={v}
                onClick={() => setMatters(v)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium border ${
                  matters === v ? 'bg-white text-black border-white' : 'border-[#27272A]'
                }`}
              >
                {v === 'yes' ? 'Ano' : v === 'no' ? 'Ne' : 'Vůbec'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(c => (
            <button
              key={c.id}
              onClick={() => setCategory(category === c.id ? undefined : c.id)}
              className={`text-xs px-2.5 py-1 rounded-full border ${
                category === c.id ? 'bg-white text-black border-white' : 'border-[#27272A] text-zinc-400'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button onClick={saveFilter} className="flex-1 py-3 rounded-xl bg-white text-black font-medium text-sm">
            Uložit a pustit
          </button>
          <button onClick={() => setMode('menu')} className="px-4 py-3 rounded-xl bg-[#27272A] text-sm">
            Zrušit
          </button>
        </div>
      </div>
    )
  }

  // === SHREDDER ===
  if (mode === 'shred') {
    return (
      <div className="space-y-4 pb-24 md:pb-6 max-w-lg">
        <h1 className="text-xl font-semibold">Skartovačka</h1>
        <p className="text-sm text-zinc-500">Napiš cokoliv. Pak to spálíš. Neuloží se nikam.</p>

        <textarea
          value={shredText}
          onChange={e => setShredText(e.target.value)}
          placeholder="Vyventiluj se..."
          className={`w-full h-56 bg-[#09090B] border border-[#27272A] rounded-xl px-4 py-3 text-sm resize-none transition-all ${
            shredding ? 'opacity-0 scale-95' : ''
          }`}
          autoFocus
          disabled={shredding}
        />

        <div className="flex gap-2">
          <button
            onClick={doShred}
            disabled={!shredText.trim() || shredding}
            className="flex-1 py-3 rounded-xl bg-red-500/20 text-red-300 border border-red-500/30 font-medium text-sm disabled:opacity-40"
          >
            {shredding ? 'Skartuju...' : 'Spálit'}
          </button>
          <button onClick={() => setMode('menu')} className="px-4 py-3 rounded-xl bg-[#27272A] text-sm">
            Zrušit
          </button>
        </div>
      </div>
    )
  }

  return null
}
