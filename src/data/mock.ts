import type { Recipe, Activity, Movie, Deadline, CheckIn } from '../types'

export const initialRecipes: Recipe[] = [
  {
    id: '1',
    title: 'Kuřecí s rýží a zeleninou',
    portions: 2,
    ingredients: [
      { name: 'Kuřecí prsa', amount: 300, unit: 'g' },
      { name: 'Rýže', amount: 150, unit: 'g' },
      { name: 'Brokolice', amount: 200, unit: 'g' },
      { name: 'Olivový olej', amount: 1, unit: 'lžíce' },
    ],
    tags: ['večeře', 'protein'],
  },
  {
    id: '2',
    title: 'Ovesná kaše s ovocem',
    portions: 1,
    ingredients: [
      { name: 'Ovesné vločky', amount: 60, unit: 'g' },
      { name: 'Mléko', amount: 200, unit: 'ml' },
      { name: 'Banán', amount: 1, unit: 'ks' },
      { name: 'Med', amount: 1, unit: 'lžíce' },
    ],
    tags: ['snídaně'],
  },
  {
    id: '3',
    title: 'Losos s batáty',
    portions: 2,
    ingredients: [
      { name: 'Losos', amount: 250, unit: 'g' },
      { name: 'Batáty', amount: 400, unit: 'g' },
      { name: 'Špenát', amount: 150, unit: 'g' },
      { name: 'Citron', amount: 1, unit: 'ks' },
    ],
    tags: ['večeře', 'omega-3'],
  },
]

export const initialActivities: Activity[] = [
  { id: '1', title: 'Procházka 30 min', durationMin: 30, tags: ['pohyb', 'venku'], energyRequired: 2 },
  { id: '2', title: 'Jóga / stretching', durationMin: 20, tags: ['pohyb', 'relax'], energyRequired: 2 },
  { id: '3', title: 'Čtení knihy', durationMin: 40, tags: ['relax'], energyRequired: 1 },
  { id: '4', title: 'Káva s kamarádem', durationMin: 60, tags: ['social'], energyRequired: 3 },
  { id: '5', title: 'Posilovna', durationMin: 60, tags: ['pohyb'], energyRequired: 4 },
  { id: '6', title: 'Meditace 10 min', durationMin: 10, tags: ['relax'], energyRequired: 1 },
  { id: '7', title: 'Kreslení / journaling', durationMin: 30, tags: ['kreativita', 'relax'], energyRequired: 2 },
]

export const initialMovies: Movie[] = [
  { id: '1', title: 'Duna: Část druhá', type: 'film', runtimeMin: 166, mood: ['epické', 'sci-fi'], genres: ['sci-fi', 'dobrodružný'] },
  { id: '2', title: 'The Bear', type: 'serial', runtimeMin: 30, mood: ['intenzivní', 'drama'], genres: ['drama', 'komedie'] },
  { id: '3', title: 'Everything Everywhere All at Once', type: 'film', runtimeMin: 139, mood: ['zábavné', 'absurdní'], genres: ['sci-fi', 'komedie', 'akční'] },
  { id: '4', title: 'Severance', type: 'serial', runtimeMin: 50, mood: ['thriller', 'mysl'], genres: ['thriller', 'sci-fi', 'drama'] },
  { id: '5', title: 'Past Lives', type: 'film', runtimeMin: 105, mood: ['melancholické', 'romantické'], genres: ['drama', 'romantický'] },
  { id: '6', title: 'Shogun', type: 'serial', runtimeMin: 55, mood: ['epické', 'historické'], genres: ['historický', 'drama'] },
]

export const initialDeadlines: Deadline[] = [
  { id: '1', title: 'Prezentace pro klienta', dueDate: new Date(Date.now() + 2 * 86400000).toISOString(), priority: 'high', note: 'Připravit slide deck' },
  { id: '2', title: 'Odevzdat daňové přiznání', dueDate: new Date(Date.now() + 12 * 86400000).toISOString(), priority: 'medium' },
  { id: '3', title: 'Nákup dárků', dueDate: new Date(Date.now() + 25 * 86400000).toISOString(), priority: 'low' },
  { id: '4', title: 'Kontrola zubů', dueDate: new Date(Date.now() + 5 * 86400000).toISOString(), priority: 'medium', note: 'Objednat termín' },
]

export const initialCheckIns: CheckIn[] = []
