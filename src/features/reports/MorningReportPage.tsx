import { useState, useEffect } from 'react'
import { Card } from '../../components/ui/Card'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import type { MorningReport, Score } from '../../types'
import { todayISO } from '../../lib/utils'
import { Sun } from 'lucide-react'

const empty: Omit<MorningReport, 'date' | 'createdAt'> = {
  energy: 3,
  focus: 3,
  emotional: 3,
  sleepQuality: 3,
  sleepHours: undefined,
  intention: '',
}

export function MorningReportPage() {
  const [reports, setReports] = useLocalStorage<MorningReport[]>('safespace-morning', [])
  const today = todayISO()
  const existing = reports.find(r => r.date === today)

  const [energy, setEnergy] = useState<Score>(existing?.energy ?? 3)
  const [focus, setFocus] = useState<Score>(existing?.focus ?? 3)
  const [emotional, setEmotional] = useState<Score>(existing?.emotional ?? 3)
  const [sleepQuality, setSleepQuality] = useState<Score>(existing?.sleepQuality ?? 3)
  const [sleepHours, setSleepHours] = useState<string>(existing?.sleepHours?.toString() ?? '')
  const [intention, setIntention] = useState(existing?.intention ?? '')
  const [selfCare, setSelfCare] = useState(existing?.selfCareIntention ?? '')
  const [saved, setSaved] = useState(!!existing)

  useEffect(() => {
    if (existing) {
      setEnergy(existing.energy)
      setFocus(existing.focus)
      setEmotional(existing.emotional)
      setSleepQuality(existing.sleepQuality)
      setSleepHours(existing.sleepHours?.toString() ?? '')
      setIntention(existing.intention ?? '')
      setSelfCare(existing.selfCareIntention ?? '')
      setSaved(true)
    }
  }, [existing])

  const Scale = ({ label, value, onChange, hint }: { label: string; value: Score; onChange: (v: Score) => void; hint?: string }) => (
    <div>
      <div className="flex justify-between items-baseline mb-2">
        <span className="text-sm font-medium">{label}</span>
        {hint && <span className="text-xs text-zinc-500">{hint}</span>}
      </div>
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map(v => (
          <button
            key={v}
            onClick={() => onChange(v as Score)}
            className={`w-11 h-11 rounded-xl text-sm font-semibold transition ${
              value === v ? 'bg-white text-black' : 'bg-[#27272A] text-zinc-300 hover:bg-[#3f3f46]'
            }`}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  )

  const save = () => {
    const report: MorningReport = {
      date: today,
      energy,
      focus,
      emotional,
      sleepQuality,
      sleepHours: sleepHours ? parseFloat(sleepHours) : undefined,
      intention: intention.trim() || undefined,
      selfCareIntention: selfCare.trim() || undefined,
      createdAt: new Date().toISOString(),
    }
    setReports(prev => {
      const others = prev.filter(r => r.date !== today)
      return [...others, report]
    })
    setSaved(true)
  }

  return (
    <div className="space-y-6 pb-24 md:pb-6 max-w-lg">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
          <Sun size={20} className="text-amber-400" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Ranní report</h1>
          <p className="text-sm text-zinc-500">2 minuty · nastav tón dne</p>
        </div>
      </div>

      {saved && (
        <div className="text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
          ✓ Dnešní ranní report je uložený
        </div>
      )}

      <Card className="space-y-6">
        <Scale label="Energie (Baterka)" value={energy} onChange={setEnergy} hint="1 = vybitý · 5 = plný" />
        <Scale label="Soustředění / Hlava" value={focus} onChange={setFocus} hint="1 = mlha · 5 = flow" />
        <Scale label="Emoční regulace" value={emotional} onChange={setEmotional} hint="1 = přetížený · 5 = v klidu" />
        <Scale label="Kvalita spánku" value={sleepQuality} onChange={setSleepQuality} hint="jak moc jsi se reálně vyspal" />

        <div>
          <label className="text-sm font-medium mb-2 block">Hodiny spánku (volitelné)</label>
          <input
            type="number"
            step="0.5"
            min="0"
            max="14"
            value={sleepHours}
            onChange={e => setSleepHours(e.target.value)}
            placeholder="např. 7.5"
            className="w-28 bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Jedna věc, na kterou se dnes chci zaměřit</label>
          <input
            value={intention}
            onChange={e => setIntention(e.target.value)}
            placeholder="např. dokončit ten e-mail / jít ven na 20 min"
            className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Jedna věc, kterou dnes udělám <span className="text-emerald-400">pro sebe</span></label>
          <input
            value={selfCare}
            onChange={e => setSelfCare(e.target.value)}
            placeholder="např. 15 min procházka / teplá sprcha / nicnedělání"
            className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2.5 text-sm"
          />
        </div>
      </Card>

      <button
        onClick={save}
        className="w-full py-3 rounded-xl bg-white text-black font-medium text-sm hover:bg-zinc-200 transition"
      >
        {saved ? 'Aktualizovat ranní report' : 'Uložit ranní report'}
      </button>
    </div>
  )
}
