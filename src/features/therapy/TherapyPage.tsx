import { useMemo } from 'react'
import { Card } from '../../components/ui/Card'
import { useSyncedStorage } from '../../hooks/useSyncedStorage'
import type { EveningReport, MorningReport, BrainDumpEntry, CurrentStatus } from '../../types'
import { FileText, Copy, Check } from 'lucide-react'
import { useState } from 'react'

export function TherapyPage() {
  const [evening] = useSyncedStorage<EveningReport[]>('safespace-evening', [])
  const [morning] = useSyncedStorage<MorningReport[]>('safespace-morning', [])
  const [dumps] = useSyncedStorage<BrainDumpEntry[]>('safespace-braindumps', [])
  const [statuses] = useSyncedStorage<CurrentStatus[]>('safespace-status', [])
  const [copied, setCopied] = useState(false)

  const last14 = useMemo(() => {
    const cut = new Date()
    cut.setDate(cut.getDate() - 14)
    const cutStr = cut.toISOString().slice(0, 10)
    return {
      evening: evening.filter(r => r.date >= cutStr),
      morning: morning.filter(r => r.date >= cutStr),
      dumps: dumps.filter(d => d.createdAt.slice(0, 10) >= cutStr),
      statuses: statuses.filter(s => s.date >= cutStr),
    }
  }, [evening, morning, dumps, statuses])

  const avg = (nums: number[]) => nums.length ? Math.round((nums.reduce((a,b)=>a+b,0)/nums.length)*10)/10 : null

  const stats = useMemo(() => {
    const e = last14.evening
    const m = last14.morning
    const selfFirstCounts = { yes: 0, partial: 0, no: 0 }
    e.forEach(r => { if (r.selfFirst) selfFirstCounts[r.selfFirst]++ })

    const catCount: Record<string, number> = {}
    last14.dumps.forEach(d => {
      if (d.category) catCount[d.category] = (catCount[d.category] || 0) + 1
    })

    return {
      days: Math.max(e.length, m.length),
      avgEnergyEve: avg(e.map(r => r.energy)),
      avgFocusEve: avg(e.map(r => r.focus)),
      avgEmotionalEve: avg(e.map(r => r.emotional)),
      avgSleep: avg(m.map(r => r.sleepQuality)),
      selfFirst: selfFirstCounts,
      topCategories: Object.entries(catCount).sort((a,b)=>b[1]-a[1]).slice(0,5),
      wins: e.map(r => r.oneWin).filter(Boolean).slice(0, 8),
      stucks: e.map(r => r.stuckWhere).filter(Boolean).slice(0, 8),
    }
  }, [last14])

  const catLabels: Record<string, string> = {
    'prace-klienti': 'Práce / Klienti',
    'vztahy-lidi': 'Vztahy / Lidi',
    'budoucnost-nejistota': 'Budoucnost',
    'minulost-vyčitky': 'Minulost / Výčitky',
    'zdravi': 'Zdraví',
    'jine': 'Jiné',
  }

  const generateText = () => {
    const lines = [
      `Podklady pro terapii – posledních 14 dní`,
      `========================================`,
      ``,
      `Počet dní s reporty: ${stats.days}`,
      ``,
      `Průměry (večer):`,
      `- Energie: ${stats.avgEnergyEve ?? '—'}`,
      `- Fokus: ${stats.avgFocusEve ?? '—'}`,
      `- Emoční regulace: ${stats.avgEmotionalEve ?? '—'}`,
      `- Kvalita spánku (ráno): ${stats.avgSleep ?? '—'}`,
      ``,
      `Sebe na 1. místě:`,
      `- Ano: ${stats.selfFirst.yes}× · Částečně: ${stats.selfFirst.partial}× · Ne: ${stats.selfFirst.no}×`,
      ``,
      `Nejčastější témata overthinkingu:`,
      ...(stats.topCategories.length
        ? stats.topCategories.map(([c, n]) => `- ${catLabels[c] || c}: ${n}×`)
        : ['- zatím žádná data']),
      ``,
      `Výhry (ukázka):`,
      ...stats.wins.map(w => `- ${w}`),
      ``,
      `Záseky (ukázka):`,
      ...stats.stucks.map(s => `- ${s}`),
    ]
    return lines.join('\n')
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(generateText())
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      alert(generateText())
    }
  }

  return (
    <div className="space-y-6 pb-24 md:pb-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-teal-500/20 flex items-center justify-center">
          <FileText size={20} className="text-teal-400" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Pro terapeutku</h1>
          <p className="text-sm text-zinc-500">Souhrn za posledních 14 dní</p>
        </div>
      </div>

      <button
        onClick={copy}
        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-black text-sm font-medium"
      >
        {copied ? <Check size={16} /> : <Copy size={16} />}
        {copied ? 'Zkopírováno' : 'Kopírovat souhrn'}
      </button>

      <div className="grid sm:grid-cols-2 gap-4">
        <Card>
          <div className="text-sm text-zinc-400 mb-2">Průměry (večer)</div>
          <ul className="text-sm space-y-1">
            <li>Energie: <strong>{stats.avgEnergyEve ?? '—'}</strong></li>
            <li>Fokus: <strong>{stats.avgFocusEve ?? '—'}</strong></li>
            <li>Emoce: <strong>{stats.avgEmotionalEve ?? '—'}</strong></li>
            <li>Spánek: <strong>{stats.avgSleep ?? '—'}</strong></li>
          </ul>
        </Card>
        <Card>
          <div className="text-sm text-zinc-400 mb-2">Sebe na 1. místě</div>
          <ul className="text-sm space-y-1">
            <li>Ano: {stats.selfFirst.yes}×</li>
            <li>Částečně: {stats.selfFirst.partial}×</li>
            <li>Ne: {stats.selfFirst.no}×</li>
          </ul>
        </Card>
      </div>

      <Card>
        <div className="text-sm text-zinc-400 mb-2">Témata overthinkingu</div>
        {stats.topCategories.length === 0 ? (
          <p className="text-sm text-zinc-500">Zatím žádná data</p>
        ) : (
          <ul className="text-sm space-y-1">
            {stats.topCategories.map(([c, n]) => (
              <li key={c}>{catLabels[c] || c}: {n}×</li>
            ))}
          </ul>
        )}
      </Card>

      {stats.wins.length > 0 && (
        <Card>
          <div className="text-sm text-emerald-400/90 mb-2">Výhry</div>
          <ul className="text-sm space-y-1 text-zinc-300">
            {stats.wins.map((w, i) => <li key={i}>• {w}</li>)}
          </ul>
        </Card>
      )}

      {stats.stucks.length > 0 && (
        <Card>
          <div className="text-sm text-red-400/90 mb-2">Záseky</div>
          <ul className="text-sm space-y-1 text-zinc-300">
            {stats.stucks.map((s, i) => <li key={i}>• {s}</li>)}
          </ul>
        </Card>
      )}
    </div>
  )
}
