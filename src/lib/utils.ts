export function cn(...classes: (string | undefined | false | null)[]) {
  return classes.filter(Boolean).join(' ')
}

export function daysUntil(dateIso: string) {
  const now = new Date()
  const target = new Date(dateIso)
  const diff = Math.ceil((target.getTime() - now.getTime()) / 86400000)
  return diff
}

export function formatDays(days: number) {
  if (days < 0) return `${Math.abs(days)} dní po`
  if (days === 0) return 'Dnes'
  if (days === 1) return 'Zítra'
  return `${days} dní`
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10)
}
