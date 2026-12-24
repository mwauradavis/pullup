export function timeLabel(startIso: string, endIso: string, now = Date.now()) {
  const start = new Date(startIso).getTime()
  if (new Date(endIso).getTime() <= now) return 'Ended'
  if (start <= now) return 'Happening now'
  const mins = Math.round((start - now) / 60000)
  if (mins < 60) return `in ${mins} min`
  if (mins < 24 * 60) return `in ${Math.round(mins / 60)}h`
  return new Date(start).toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' })
}

export type When = 'all' | 'now' | 'today' | 'tonight' | 'weekend'

export function matchesWhen(startIso: string, when: When, now = new Date()) {
  const start = new Date(startIso)
  const sameDay = start.toDateString() === now.toDateString()
  if (when === 'now') return start.getTime() <= now.getTime() + 60 * 60000
  if (when === 'today') return sameDay || start <= now
  if (when === 'tonight') return sameDay && start.getHours() >= 18
  if (when === 'weekend') {
    const days = (start.getTime() - now.getTime()) / 86400000
    return days < 7 && [0, 6].includes(start.getDay())
  }
  return true
}
