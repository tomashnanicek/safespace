import { useState, useEffect, useMemo } from 'react'
import { Card } from '../../components/ui/Card'
import { useSyncedStorage } from '../../hooks/useSyncedStorage'
import { initialActivities, initialDeadlines } from '../../data/mock'
import type { EveningReport, Score, TriggerTag, HelperTag, Activity, Deadline } from '../../types'
import { todayISO } from '../../lib/utils'
import { Moon, CheckCircle2 } from 'lucide-react'

const TRIGGERS: { id: TriggerTag; label: string }[] = [
  { id: 'rozhodovaci-paralýza', label: 'Rozhodovací paralýza' },
  { id: 'prokrastinace', label: 'Prokrastinace důležitého' },
  { id: 'prestimulovani', label: 'Přestimulování (hluk/lidi)' },
  { id: 'zapomenute-jidlo', label: 'Zapomenuté jídlo/pití' },
  { id: 'moc-kofeinu', label: 'Moc kofeinu/nikotinu' },
  { id: 'doomscrolling', label: 'Doomscrolling' },
  { id: 'spatny-spanek', label: 'Špatný spánek' },
  { id: 'prilis-ukolu', label: 'Příliš úkolů najednou' },
  { id: 'konflikt', label: 'Konflikt / napětí' },
  { id: 'jine-negativni', label: 'Jiné' },
]

const HELPERS: { id: HelperTag; label: string }[] = [
  { id: 'pohyb-venku', label: 'Pohyb / venku' },
  { id: 'krabickove-jidlo', label: 'Krabičkové jídlo včas' },
  { id: 'pauza-bez-obrazovky', label: 'Pauza bez obrazovky' },
  { id: 'dokonceny-ukol', label: 'Dokončený úkol' },
  { id: 'dobry-pokec', label: 'Dobrý pokec' },
  { id: 'meditace', label: 'Meditace / dech' },
  { id: 'dost-vody', label: 'Dost vody' },
  { id: 'rano-rutina', label: 'Ranní rutina' },
  { id: 'jine-pozitivni', label: 'Jiné' },
]

export function EveningReportPage() {
  const [reports, setReports] = useSyncedStorage<EveningReport[]>('safespace-evening', [])
  const [activities] = useSyncedStorage<Activity[]>('safespace-activities', initialActivities)
  const [deadlines] = useSyncedStorage<Deadline[]>('safespace-deadlines', initialDeadlines)
  const today = todayISO()
  const existing = reports.find(r => r.date === today)

  // Auto-pull completed today
  const completedToday = useMemo(() => {
    const start = new Date(today + 'T00:00:00').getTime()
    const end = start + 86400000
    const acts = activities
      .filter(a => a.completed && a.completedAt && new Date(a.completedAt).getTime() >= start && new Date(a.completedAt).getTime() < end)
      .map(a => ({ id: a.id, title: a.title }))
    const dls = deadlines
      .filter(d => d.completed)
      .map(d => ({ id: d.id, title: d.title }))
    return { acts, dls }
  }, [activities, deadlines, today])

  const [energy, setEnergy] = useState<Score>(existing?.energy ?? 3)
  const [focus, setFocus] = useState<Score>(existing?.focus ?? 3)
  const [emotional, setEmotional] = useState<Score>(existing?.emotional ?? 3)
  const [oneWin, setOneWin] = useState(existing?.oneWin ?? '')
  const [stuckWhere, setStuckWhere] = useState(existing?.stuckWhere ?? '')
  const [bodySignal, setBodySignal] = useState(existing?.bodySignal ?? '')
  const [triggers, setTriggers] = useState<TriggerTag[]>(existing?.triggers ?? [])
  const [helpers, setHelpers] = useState<HelperTag[]>(existing?.helpers ?? [])
  const [selfFirst, setSelfFirst] = useState<'yes' | 'partial' | 'no'>(existing?.selfFirst ?? 'partial')
  const [freeNotes, setFreeNotes] = useState(existing?.freeNotes ?? '')
  const [saved, setSaved] = useState(!!existing)

  useEffect(() => {
    if (existing) {
      setEnergy(existing.energy)
      setFocus(existing.focus)
      setEmotional(existing.emotional)
      setOneWin(existing.oneWin)
      setStuckWhere(existing.stuckWhere)
      setBodySignal(existing.bodySignal)
      setTriggers(existing.triggers)
      setHelpers(existing.helpers)
      setSelfFirst(existing.selfFirst ?? 'partial')
      setFreeNotes(existing.freeNotes ?? '')
      setSaved(true)
    }
  }, [existing])

  const toggle = <T,>(list: T[], setList: (v: T[]) => void, item: T) => {
    setList(list.includes(item) ? list.filter(x => x !== item) : [...list, item])
  }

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
    if (!oneWin.trim()) {
      alert('Napiš aspoň jednu věc, co se dnes povedlo – i drobnost počítá.')
      return
    }
    const report: EveningReport = {
      date: today,
      energy,
      focus,
      emotional,
      oneWin: oneWin.trim(),
      stuckWhere: stuckWhere.trim(),
      bodySignal: bodySignal.trim(),
      triggers,
      helpers,
      completedActivities: completedToday.acts,
      completedDeadlines: completedToday.dls,
      selfFirst,
      freeNotes: freeNotes.trim() || undefined,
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
        <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
          <Moon size={20} className="text-indigo-400" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Večerní report</h1>
          <p className="text-sm text-zinc-500">3–4 minuty · uzavři den</p>
        </div>
      </div>

      {saved && (
        <div className="text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
          ✓ Dnešní večerní report je uložený
        </div>
      )}

      {/* Auto-propis */}
      {(completedToday.acts.length > 0 || completedToday.dls.length > 0) && (
        <Card className="border-emerald-500/20 bg-emerald-500/5">
          <div className="flex items-center gap-2 text-sm text-emerald-400 mb-2">
            <CheckCircle2 size={16} />
            Dnes automaticky zaznamenáno
          </div>
          <ul className="text-sm text-zinc-300 space-y-1">
            {completedToday.acts.map(a => (
              <li key={a.id}>• Aktivita: {a.title}</li>
            ))}
            {completedToday.dls.map(d => (
              <li key={d.id}>• Deadline: {d.title}</li>
            ))}
          </ul>
        </Card>
      )}

      {/* 1. Rychlé škály */}
      <Card className="space-y-6">
        <div className="text-xs font-medium text-zinc-500 uppercase tracking-wider">1. Rychlý stav večer</div>
        <Scale label="Energie (Baterka)" value={energy} onChange={setEnergy} hint="1 = vybitý · 5 = ještě dobrý" />
        <Scale label="Soustředění / Hlava" value={focus} onChange={setFocus} hint="1 = mlha · 5 = flow" />
        <Scale label="Emoční regulace" value={emotional} onChange={setEmotional} hint="1 = přetížený · 5 = v klidu" />
      </Card>

      {/* 2. Tagy */}
      <Card className="space-y-4">
        <div className="text-xs font-medium text-zinc-500 uppercase tracking-wider">2. Co dnes ovlivnilo hlavu</div>
        
        <div>
          <div className="text-sm text-red-400/90 mb-2">Spouštěče & Brzdy</div>
          <div className="flex flex-wrap gap-2">
            {TRIGGERS.map(t => (
              <button
                key={t.id}
                onClick={() => toggle(triggers, setTriggers, t.id)}
                className={`text-xs px-2.5 py-1.5 rounded-full border transition ${
                  triggers.includes(t.id)
                    ? 'bg-red-500/20 border-red-500/40 text-red-300'
                    : 'border-[#27272A] text-zinc-400 hover:border-zinc-600'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-sm text-emerald-400/90 mb-2">Kotvy & Pomocníci</div>
          <div className="flex flex-wrap gap-2">
            {HELPERS.map(h => (
              <button
                key={h.id}
                onClick={() => toggle(helpers, setHelpers, h.id)}
                className={`text-xs px-2.5 py-1.5 rounded-full border transition ${
                  helpers.includes(h.id)
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                    : 'border-[#27272A] text-zinc-400 hover:border-zinc-600'
                }`}
              >
                {h.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* 3. ADHD Realita dne */}
      <Card className="space-y-4">
        <div className="text-xs font-medium text-zinc-500 uppercase tracking-wider">3. ADHD Realita dne</div>

        <div>
          <label className="text-sm font-medium mb-1.5 block">
            Co se dnes reálně povedlo? <span className="text-zinc-500 font-normal">(1 věc, i drobnost)</span>
          </label>
          <input
            value={oneWin}
            onChange={e => setOneWin(e.target.value)}
            placeholder="např. vyřídil jsem ten e-mail / uvařil jsem si"
            className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="text-sm font-medium mb-1.5 block">
            Kde jsem se dnes zasekl a proč?
          </label>
          <textarea
            value={stuckWhere}
            onChange={e => setStuckWhere(e.target.value)}
            rows={2}
            placeholder="např. nevěděl jsem, čím začít u webu, tak jsem 2 hodiny řešil blbosti"
            className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="text-sm font-medium mb-1.5 block">
            Tělesný signál <span className="text-zinc-500 font-normal">(1–2 slova)</span>
          </label>
          <input
            value={bodySignal}
            onChange={e => setBodySignal(e.target.value)}
            placeholder="např. napětí v ramenou / neklid v nohou / pohoda"
            className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2.5 text-sm"
          />
        </div>
      </Card>

      <Card>
        <div className="text-sm font-medium mb-3">Dal jsem dnes sebe na první místo?</div>
        <div className="flex gap-2">
          {([
            { v: 'yes' as const, label: 'Ano' },
            { v: 'partial' as const, label: 'Částečně' },
            { v: 'no' as const, label: 'Ne' },
          ]).map(({ v, label }) => (
            <button
              key={v}
              onClick={() => setSelfFirst(v)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium border ${
                selfFirst === v ? 'bg-white text-black border-white' : 'border-[#27272A]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <label className="text-sm font-medium mb-1.5 block">Volná poznámka (volitelné)</label>
        <textarea
          value={freeNotes}
          onChange={e => setFreeNotes(e.target.value)}
          rows={2}
          className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm"
        />
      </Card>

      <button
        onClick={save}
        className="w-full py-3 rounded-xl bg-white text-black font-medium text-sm hover:bg-zinc-200 transition"
      >
        {saved ? 'Aktualizovat večerní report' : 'Uložit večerní report'}
      </button>
    </div>
  )
}
