import { useMemo } from 'react'
import { Card } from '../../components/ui/Card'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import type { MorningReport, EveningReport } from '../../types'
import { Link } from 'react-router-dom'
import { BarChart3, Sun, Moon } from 'lucide-react'

function avg(nums: number[]) {
  if (!nums.length) return null
  return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10
}

function Bar({ value, max = 5, color = 'bg-white' }: { value: number; max?: number; color?: string }) {
  const pct = Math.min(100, (value / max) * 100)
  return (
    <div className="h-2 bg-[#27272A] rounded-full overflow-hidden flex-1">
      <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
    </div>
  )
}

export function ReportsPage() {
  const [morning] = useLocalStorage<MorningReport[]>('safespace-morning', [])
  const [evening] = useLocalStorage<EveningReport[]>('safespace-evening', [])

  const sortedEvening = useMemo(
    () => [...evening].sort((a, b) => b.date.localeCompare(a.date)),
    [evening]
  )
  const sortedMorning = useMemo(
    () => [...morning].sort((a, b) => b.date.localeCompare(a.date)),
    [morning]
  )

  // Averages last 7 days
  const last7 = useMemo(() => {
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - 7)
    const cut = cutoff.toISOString().slice(0, 10)

    const e = evening.filter(r => r.date >= cut)
    const m = morning.filter(r => r.date >= cut)

    return {
      energyEve: avg(e.map(r => r.energy)),
      focusEve: avg(e.map(r => r.focus)),
      emotionalEve: avg(e.map(r => r.emotional)),
      energyMor: avg(m.map(r => r.energy)),
      focusMor: avg(m.map(r => r.focus)),
      sleepQ: avg(m.map(r => r.sleepQuality)),
      count: Math.max(e.length, m.length),
    }
  }, [evening, morning])

  // Most common triggers / helpers
  const tagStats = useMemo(() => {
    const tCount: Record<string, number> = {}
    const hCount: Record<string, number> = {}
    evening.forEach(r => {
      r.triggers.forEach(t => { tCount[t] = (tCount[t] || 0) + 1 })
      r.helpers.forEach(h => { hCount[h] = (hCount[h] || 0) + 1 })
    })
    const topTriggers = Object.entries(tCount).sort((a, b) => b[1] - a[1]).slice(0, 5)
    const topHelpers = Object.entries(hCount).sort((a, b) => b[1] - a[1]).slice(0, 5)
    return { topTriggers, topHelpers }
  }, [evening])

  const labelMap: Record<string, string> = {
    'rozhodovaci-paralýza': 'Rozhodovací paralýza',
    'prokrastinace': 'Prokrastinace',
    'prestimulovani': 'Přestimulování',
    'zapomenute-jidlo': 'Zapomenuté jídlo',
    'moc-kofeinu': 'Moc kofeinu',
    'doomscrolling': 'Doomscrolling',
    'spatny-spanek': 'Špatný spánek',
    'prilis-ukolu': 'Příliš úkolů',
    'konflikt': 'Konflikt',
    'jine-negativni': 'Jiné (neg.)',
    'pohyb-venku': 'Pohyb / venku',
    'krabickove-jidlo': 'Krabičky včas',
    'pauza-bez-obrazovky': 'Pauza bez obrazovky',
    'dokonceny-ukol': 'Dokončený úkol',
    'dobry-pokec': 'Dobrý pokec',
    'meditace': 'Meditace',
    'dost-vody': 'Dost vody',
    'rano-rutina': 'Ranní rutina',
    'jine-pozitivni': 'Jiné (poz.)',
  }

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center">
          <BarChart3 size={20} className="text-violet-400" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Reporty</h1>
          <p className="text-sm text-zinc-500">Přehled, průměry a vzorce</p>
        </div>
      </div>

      {/* Rychlé odkazy */}
      <div className="grid grid-cols-2 gap-3">
        <Link to="/morning" className="block">
          <Card className="hover:border-zinc-600 transition flex items-center gap-3">
            <Sun size={18} className="text-amber-400" />
            <div>
              <div className="font-medium text-sm">Ranní report</div>
              <div className="text-xs text-zinc-500">Dnes</div>
            </div>
          </Card>
        </Link>
        <Link to="/evening" className="block">
          <Card className="hover:border-zinc-600 transition flex items-center gap-3">
            <Moon size={18} className="text-indigo-400" />
            <div>
              <div className="font-medium text-sm">Večerní report</div>
              <div className="text-xs text-zinc-500">Dnes</div>
            </div>
          </Card>
        </Link>
      </div>

      {/* Průměry 7 dní */}
      <Card>
        <div className="text-sm font-medium mb-4">Průměry za posledních 7 dní {last7.count > 0 && <span className="text-zinc-500 font-normal">({last7.count} dní)</span>}</div>
        {last7.count === 0 ? (
          <p className="text-sm text-zinc-500">Zatím žádná data. Vyplň ranní a večerní report.</p>
        ) : (
          <div className="space-y-3">
            {[
              { label: 'Energie ráno', val: last7.energyMor, color: 'bg-amber-400' },
              { label: 'Energie večer', val: last7.energyEve, color: 'bg-indigo-400' },
              { label: 'Focus ráno', val: last7.focusMor, color: 'bg-amber-400/70' },
              { label: 'Focus večer', val: last7.focusEve, color: 'bg-indigo-400/70' },
              { label: 'Emoční regulace večer', val: last7.emotionalEve, color: 'bg-emerald-400' },
              { label: 'Kvalita spánku', val: last7.sleepQ, color: 'bg-violet-400' },
            ].map(row => row.val !== null && (
              <div key={row.label} className="flex items-center gap-3 text-sm">
                <span className="w-40 text-zinc-400 shrink-0">{row.label}</span>
                <Bar value={row.val} color={row.color} />
                <span className="w-8 text-right font-medium">{row.val}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Top spouštěče / kotvy */}
      {(tagStats.topTriggers.length > 0 || tagStats.topHelpers.length > 0) && (
        <div className="grid sm:grid-cols-2 gap-4">
          <Card>
            <div className="text-sm font-medium text-red-400/90 mb-3">Nejčastější spouštěče</div>
            <ul className="space-y-2 text-sm">
              {tagStats.topTriggers.map(([id, count]) => (
                <li key={id} className="flex justify-between">
                  <span className="text-zinc-300">{labelMap[id] || id}</span>
                  <span className="text-zinc-500">{count}×</span>
                </li>
              ))}
              {tagStats.topTriggers.length === 0 && <li className="text-zinc-500">Zatím nic</li>}
            </ul>
          </Card>
          <Card>
            <div className="text-sm font-medium text-emerald-400/90 mb-3">Nejčastější kotvy</div>
            <ul className="space-y-2 text-sm">
              {tagStats.topHelpers.map(([id, count]) => (
                <li key={id} className="flex justify-between">
                  <span className="text-zinc-300">{labelMap[id] || id}</span>
                  <span className="text-zinc-500">{count}×</span>
                </li>
              ))}
              {tagStats.topHelpers.length === 0 && <li className="text-zinc-500">Zatím nic</li>}
            </ul>
          </Card>
        </div>
      )}

      {/* Historie večerních reportů */}
      <div>
        <h2 className="text-lg font-medium mb-3">Historie večerních reportů</h2>
        <div className="space-y-3">
          {sortedEvening.length === 0 && (
            <p className="text-sm text-zinc-500">Zatím žádné večerní reporty.</p>
          )}
          {sortedEvening.slice(0, 14).map(r => (
            <Card key={r.date} className="space-y-2">
              <div className="flex justify-between items-baseline">
                <span className="font-medium">{new Date(r.date + 'T12:00:00').toLocaleDateString('cs-CZ', { weekday: 'short', day: 'numeric', month: 'numeric' })}</span>
                <span className="text-xs text-zinc-500">
                  E{r.energy} · F{r.focus} · Em{r.emotional}
                </span>
              </div>
              <div className="text-sm">
                <span className="text-emerald-400/80">✓ </span>
                {r.oneWin}
              </div>
              {r.stuckWhere && (
                <div className="text-sm text-zinc-400">
                  <span className="text-red-400/80">Stuck: </span>
                  {r.stuckWhere}
                </div>
              )}
              {r.bodySignal && (
                <div className="text-xs text-zinc-500">Tělo: {r.bodySignal}</div>
              )}
              {(r.completedActivities.length > 0 || r.completedDeadlines.length > 0) && (
                <div className="text-xs text-zinc-500 pt-1">
                  Splněno: {[
                    ...r.completedActivities.map(a => a.title),
                    ...r.completedDeadlines.map(d => d.title),
                  ].join(', ')}
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
