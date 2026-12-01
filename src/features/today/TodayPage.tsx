import { useMemo, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { useSyncedStorage } from '../../hooks/useSyncedStorage'
import { initialDeadlines, initialMovies, initialRecipes } from '../../data/mock'
import { daysUntil, formatDays, todayISO } from '../../lib/utils'
import { evaluateStatus, statusShareText } from '../../lib/status'
import type { Deadline, Movie, Recipe, MorningReport, EveningReport, CurrentStatus, Score } from '../../types'
import { Utensils, Shuffle, Sun, Moon, ArrowRight, Brain, Share2, Check } from 'lucide-react'

export function TodayPage() {
  const [deadlines] = useSyncedStorage<Deadline[]>('safespace-deadlines', initialDeadlines)
  const [movies] = useSyncedStorage<Movie[]>('safespace-movies', initialMovies)
  const [recipes] = useSyncedStorage<Recipe[]>('safespace-recipes', initialRecipes)
  const [morning] = useSyncedStorage<MorningReport[]>('safespace-morning', [])
  const [evening] = useSyncedStorage<EveningReport[]>('safespace-evening', [])
  const [statuses, setStatuses] = useSyncedStorage<CurrentStatus[]>('safespace-status', [])

  const today = todayISO()
  const hasMorning = morning.some(r => r.date === today)
  const hasEvening = evening.some(r => r.date === today)
  const todayStatus = statuses.find(s => s.date === today)

  const [social, setSocial] = useState<Score>(todayStatus?.social ?? 3)
  const [head, setHead] = useState<Score>(todayStatus?.head ?? 3)
  const [physical, setPhysical] = useState<Score>(todayStatus?.physical ?? 3)
  const [emotional, setEmotional] = useState<Score>(todayStatus?.emotional ?? 3)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (todayStatus) {
      setSocial(todayStatus.social)
      setHead(todayStatus.head)
      setPhysical(todayStatus.physical)
      setEmotional(todayStatus.emotional)
    }
  }, [todayStatus])

  const evalResult = evaluateStatus({ social, head, physical, emotional })

  const saveStatus = (key: keyof Pick<CurrentStatus, 'social' | 'head' | 'physical' | 'emotional'>, value: Score) => {
    const next = {
      social: key === 'social' ? value : social,
      head: key === 'head' ? value : head,
      physical: key === 'physical' ? value : physical,
      emotional: key === 'emotional' ? value : emotional,
    }
    if (key === 'social') setSocial(value)
    if (key === 'head') setHead(value)
    if (key === 'physical') setPhysical(value)
    if (key === 'emotional') setEmotional(value)

    const entry: CurrentStatus = {
      date: today,
      ...next,
      updatedAt: new Date().toISOString(),
    }
    setStatuses(prev => {
      const others = prev.filter(s => s.date !== today)
      return [...others, entry]
    })
  }

  const share = async () => {
    const text = statusShareText(
      { date: today, social, head, physical, emotional, updatedAt: new Date().toISOString() },
      evalResult
    )
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      alert(text)
    }
  }

  const nearest = useMemo(() => {
    return [...deadlines]
      .filter(d => !d.completed)
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())[0]
  }, [deadlines])

  const days = nearest ? daysUntil(nearest.dueDate) : null
  const color =
    days === null ? 'text-zinc-400' :
    days <= 2 ? 'text-red-400' :
    days <= 7 ? 'text-orange-400' : 'text-emerald-400'

  const randomMovie = () => {
    const pick = movies[Math.floor(Math.random() * movies.length)]
    alert(`Tip na večer: ${pick.title} (${pick.runtimeMin} min)`)
  }

  const ScaleRow = ({
    label, hint, value, onChange
  }: { label: string; hint: string; value: Score; onChange: (v: Score) => void }) => (
    <div>
      <div className="flex justify-between text-xs mb-1.5">
        <span className="text-zinc-300">{label}</span>
        <span className="text-zinc-500">{hint}</span>
      </div>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(v => (
          <button
            key={v}
            onClick={() => onChange(v as Score)}
            className={`flex-1 h-9 rounded-lg text-xs font-semibold transition ${
              value === v ? 'bg-white text-black' : 'bg-[#27272A] text-zinc-400 hover:bg-[#3f3f46]'
            }`}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Dnes</h1>

      {/* === AKTUÁLNÍ STAV === */}
      <Card className={`${evalResult.color} space-y-4`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Aktuální stav</div>
            <div className="text-lg font-semibold">
              {evalResult.emoji} {evalResult.title}
            </div>
            <p className="text-sm text-zinc-400 mt-1">{evalResult.description}</p>
          </div>
          <button
            onClick={share}
            className="shrink-0 flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg bg-[#27272A]/80 hover:bg-[#3f3f46]"
          >
            {copied ? <Check size={14} /> : <Share2 size={14} />}
            {copied ? 'Zkopírováno' : 'Sdílet'}
          </button>
        </div>

        <div className="space-y-3 pt-1">
          <ScaleRow label="Sociální baterka" hint="1=ticho · 5=lidi" value={social} onChange={v => saveStatus('social', v)} />
          <ScaleRow label="Kapacita hlavy" hint="1=zavařeno · 5=čistá" value={head} onChange={v => saveStatus('head', v)} />
          <ScaleRow label="Fyzická energie" hint="1=nula · 5=nabito" value={physical} onChange={v => saveStatus('physical', v)} />
          <ScaleRow label="Emoční stabilita" hint="1=křehký · 5=odolný" value={emotional} onChange={v => saveStatus('emotional', v)} />
        </div>
      </Card>

      {/* Quick actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <Link to="/morning">
          <Card className={`hover:border-zinc-600 transition p-3 ${hasMorning ? 'border-emerald-500/30' : ''}`}>
            <Sun size={16} className="text-amber-400 mb-1" />
            <div className="text-xs font-medium">Ráno</div>
            <div className="text-[10px] text-zinc-500">{hasMorning ? '✓' : '2 min'}</div>
          </Card>
        </Link>
        <Link to="/evening">
          <Card className={`hover:border-zinc-600 transition p-3 ${hasEvening ? 'border-emerald-500/30' : ''}`}>
            <Moon size={16} className="text-indigo-400 mb-1" />
            <div className="text-xs font-medium">Večer</div>
            <div className="text-[10px] text-zinc-500">{hasEvening ? '✓' : '3 min'}</div>
          </Card>
        </Link>
        <Link to="/overthinking">
          <Card className="hover:border-zinc-600 transition p-3">
            <Brain size={16} className="text-rose-400 mb-1" />
            <div className="text-xs font-medium">Pára z hlavy</div>
            <div className="text-[10px] text-zinc-500">záchrana</div>
          </Card>
        </Link>
        <Link to="/reports">
          <Card className="hover:border-zinc-600 transition p-3">
            <ArrowRight size={16} className="text-violet-400 mb-1" />
            <div className="text-xs font-medium">Reporty</div>
            <div className="text-[10px] text-zinc-500">přehled</div>
          </Card>
        </Link>
      </div>

      {/* Bento */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <div className="text-sm text-zinc-400 mb-1">Nejbližší deadline</div>
          {nearest ? (
            <>
              <div className="font-medium">{nearest.title}</div>
              <div className={`mt-2 text-2xl font-semibold ${color}`}>{formatDays(days!)}</div>
            </>
          ) : (
            <div className="text-zinc-500">Žádné termíny</div>
          )}
        </Card>

        <Card>
          <div className="flex items-center gap-2 text-sm text-zinc-400 mb-2">
            <Utensils size={16} /> Dnešní krabička
          </div>
          <div className="font-medium">{recipes[0]?.title ?? '—'}</div>
          <div className="text-sm text-zinc-500 mt-1">{recipes[0]?.portions} porce</div>
        </Card>

        <Card className="sm:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-zinc-400">Tip na večer</div>
              <div className="font-medium mt-1">Náhodný film / seriál</div>
            </div>
            <button
              onClick={randomMovie}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-black text-sm font-medium hover:bg-zinc-200"
            >
              <Shuffle size={16} />
              Vygenerovat
            </button>
          </div>
        </Card>
      </div>
    </div>
  )
}
