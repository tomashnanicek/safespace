import type { CurrentStatus, StatusLabel, Score } from '../types'

export function evaluateStatus(s: Pick<CurrentStatus, 'social' | 'head' | 'physical' | 'emotional'>): {
  label: StatusLabel
  emoji: string
  title: string
  description: string
  color: string
} {
  const avg = (s.social + s.head + s.physical + s.emotional) / 4
  const lowHead = s.head <= 2
  const lowPhysical = s.physical <= 2
  const lowEmotional = s.emotional <= 2
  const lowSocial = s.social <= 2

  if (lowHead && lowEmotional) {
    return {
      label: 'overloaded',
      emoji: '🔴',
      title: 'Přetížení',
      description: 'Hlava je plná a emoce křehké. Potřebuješ klid, minimum rozhodnutí a žádný tlak.',
      color: 'border-red-500/30 bg-red-500/5',
    }
  }
  if (lowPhysical && lowHead) {
    return {
      label: 'need-rest',
      emoji: '🟠',
      title: 'Režim odpočinku',
      description: 'Energie i fokus jsou nízko. Ideální čas na jednoduché věci, jídlo a pauzu.',
      color: 'border-orange-500/30 bg-orange-500/5',
    }
  }
  if (avg >= 4 && s.head >= 4 && s.physical >= 3) {
    return {
      label: 'flow',
      emoji: '🟢',
      title: 'Flow režim',
      description: 'Vysoká energie i fokus. Dobrý čas na práci, pohyb nebo složitější věci.',
      color: 'border-emerald-500/30 bg-emerald-500/5',
    }
  }
  if (lowSocial && avg >= 3) {
    return {
      label: 'ok',
      emoji: '🟡',
      title: 'Tichý režim',
      description: 'Sociální baterka je nízko, ale celkově jsi v pohodě. Klidné prostředí pomůže.',
      color: 'border-amber-500/30 bg-amber-500/5',
    }
  }
  if (avg <= 2.5) {
    return {
      label: 'low-energy',
      emoji: '🟠',
      title: 'Úsporný režim',
      description: 'Celkově nízko. Nejdřív sebe – jídlo, pohyb, nebo jen nicnedělání.',
      color: 'border-orange-500/30 bg-orange-500/5',
    }
  }
  return {
    label: 'ok',
    emoji: '🟡',
    title: 'Stabilní',
    description: 'Nic extrémního. Můžeš fungovat, jen si hlídej energie.',
    color: 'border-zinc-600 bg-[#18181B]',
  }
}

export function statusShareText(s: CurrentStatus, evalResult: ReturnType<typeof evaluateStatus>) {
  return `Dnešní status: ${evalResult.emoji} ${evalResult.title}
Sociální baterka ${s.social}/5 · Hlava ${s.head}/5 · Energie ${s.physical}/5 · Emoce ${s.emotional}/5
${evalResult.description}`
}
