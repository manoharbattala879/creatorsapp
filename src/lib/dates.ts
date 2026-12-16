/** Small date helpers (no library needed for this app). */

export const addDays = (d: Date, n: number) => {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}
export const atTime = (d: Date, hours: number, minutes = 0) => {
  const x = new Date(d)
  x.setHours(hours, minutes, 0, 0)
  return x
}
export const startOfDay = (d: Date) => atTime(d, 0)
export const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString()

/** "Thu, Oct 8" */
export const fmtDay = (d: Date) => new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(d)
/** "4:00 PM" */
export const fmtTime = (d: Date) => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(d)
/** "4:00 – 4:30 PM" style range */
export const fmtRange = (start: Date, minutes: number) => {
  const end = new Date(start.getTime() + minutes * 60_000)
  return `${fmtTime(start)} – ${fmtTime(end)}`
}

/** Availability uses "minutes since midnight" numbers: 600 -> "10:00 AM" */
export const fmtMinutes = (mins: number) => {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  const suffix = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`
}

/** "10:00 AM – 1:00 PM", shortened to "3:00 – 6:00 PM" when both ends share AM/PM */
export const fmtSlot = (s: { start: number; end: number }) => {
  const start = fmtMinutes(s.start)
  const end = fmtMinutes(s.end)
  return start.endsWith(end.slice(-2)) ? `${start.slice(0, -3)} – ${end}` : `${start} – ${end}`
}

export const inRupees = (n: number) => '₹' + n.toLocaleString('en-IN')
