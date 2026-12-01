export type Score = 1 | 2 | 3 | 4 | 5

export interface CheckIn {
  date: string
  energy: Score
  mood: Score
  sleep?: number
  stress?: Score
  focus?: Score
  social?: Score
  physical?: Score
  nutrition?: Score
}

export interface Recipe {
  id: string
  title: string
  portions: number
  ingredients: { name: string; amount: number; unit: string }[]
  tags?: string[]
  sourceUrl?: string
  notes?: string
  createdAt?: string
}

export interface Activity {
  id: string
  title: string
  durationMin: number
  tags: ('pohyb' | 'relax' | 'venku' | 'social' | 'kreativita')[]
  energyRequired: 1 | 2 | 3 | 4 | 5
  completed?: boolean
  completedAt?: string
  note?: string
  timerMinutes?: number
  createdAt?: string
}

export interface Movie {
  id: string
  title: string
  type: 'film' | 'serial'
  runtimeMin: number
  mood: string[]
  genres?: string[]
  watched?: boolean
  watchedAt?: string
  rating?: number
  notes?: string
  createdAt?: string
}

export interface Deadline {
  id: string
  title: string
  dueDate: string
  priority: 'low' | 'medium' | 'high'
  note?: string
  completed?: boolean
  source?: 'manual' | 'google'
  createdAt?: string
}

// === REPORTS ===
export type TriggerTag =
  | 'rozhodovaci-paralýza' | 'prokrastinace' | 'prestimulovani'
  | 'zapomenute-jidlo' | 'moc-kofeinu' | 'doomscrolling'
  | 'spatny-spanek' | 'prilis-ukolu' | 'konflikt' | 'jine-negativni'

export type HelperTag =
  | 'pohyb-venku' | 'krabickove-jidlo' | 'pauza-bez-obrazovky'
  | 'dokonceny-ukol' | 'dobry-pokec' | 'meditace'
  | 'dost-vody' | 'rano-rutina' | 'jine-pozitivni'

export interface MorningReport {
  date: string
  energy: Score
  focus: Score
  emotional: Score
  sleepQuality: Score
  sleepHours?: number
  intention?: string
  selfCareIntention?: string  // věc pro sebe
  createdAt: string
}

export interface EveningReport {
  date: string
  energy: Score
  focus: Score
  emotional: Score
  oneWin: string
  stuckWhere: string
  bodySignal: string
  selfFirst: 'yes' | 'partial' | 'no'  // dal jsem sebe na 1. místo?
  triggers: TriggerTag[]
  helpers: HelperTag[]
  completedActivities: { id: string; title: string }[]
  completedDeadlines: { id: string; title: string }[]
  freeNotes?: string
  createdAt: string
}

// === AKTUÁLNÍ STAV (widget) ===
export interface CurrentStatus {
  date: string
  social: Score      // 1 = potřebuju ticho · 5 = chuť být mezi lidmi
  head: Score        // 1 = zavařeno / overthinking · 5 = čistá hlava
  physical: Score    // 1 = na nule · 5 = nabito
  emotional: Score   // 1 = křehký · 5 = odolný
  updatedAt: string
}

// === OVERTHINKING ===
export type OverthinkCategory =
  | 'prace-klienti'
  | 'vztahy-lidi'
  | 'budoucnost-nejistota'
  | 'minulost-vyčitky'
  | 'zdravi'
  | 'jine'

export interface BrainDumpEntry {
  id: string
  text: string
  category?: OverthinkCategory
  createdAt: string
  // reality filter results (optional)
  isFact?: boolean
  canAct24h?: boolean
  mattersInYear?: 'yes' | 'no' | 'not-at-all'
  actionStep?: string
}

export type StatusLabel =
  | 'flow'
  | 'ok'
  | 'low-energy'
  | 'overloaded'
  | 'need-rest'


// === TODOS & NOTES ===
export type TodoPriority = 'low' | 'medium' | 'high' | 'urgent'
export type TodoCategory = 'osobni' | 'prace' | 'klient' | 'zdravi' | 'domacnost' | 'jine'

export interface TodoItem {
  id: string
  title: string
  done: boolean
  priority: TodoPriority
  category: TodoCategory
  dueDate?: string // YYYY-MM-DD
  note?: string
  clientName?: string
  createdAt: string
  completedAt?: string
}

export interface NoteItem {
  id: string
  title: string
  body: string
  pinned?: boolean
  createdAt: string
  updatedAt: string
}
