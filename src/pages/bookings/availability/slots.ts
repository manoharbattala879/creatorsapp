import { fmtMinutes } from '../../../lib/dates'
import type { Slot } from '../../../store/bookingsStore'
import type { TimeOption } from './TimeSelect'

/**
 * Rules for the time slots of ONE day. `others` always means "the day's other slots" — the one
 * being edited is left out so it never blocks itself.
 */

const STEP = 30
/** Time choices for the pickers: 5:00 AM … 11:30 PM in 30-minute steps. */
export const TIMES = Array.from({ length: 38 }, (_, i) => 300 + i * STEP)

/** A time is "in use" when it falls inside — or touches the edge of — another slot. */
const inUse = (others: Slot[], t: number) => others.some((o) => o.start <= t && t <= o.end)

/** Where the next slot after `start` begins: an end time can't reach past it. */
const nextSlotStart = (others: Slot[], start: number) =>
  others.reduce((min, o) => (o.start > start ? Math.min(min, o.start) : min), Infinity)

/** End times that work for a slot starting at `start`. */
const validEnds = (others: Slot[], start: number) =>
  TIMES.filter((t) => t > start && t <= nextSlotStart(others, start) && !inUse(others, t))

/** Every start time; the ones that are taken, or leave no room for an end, are greyed out. */
export const startOptions = (others: Slot[]): TimeOption[] =>
  TIMES.map((t) => {
    const label = fmtMinutes(t)
    if (inUse(others, t)) return { value: t, label, disabled: true, hint: 'In use' }
    if (validEnds(others, t).length === 0) return { value: t, label, disabled: true, hint: 'No room' }
    return { value: t, label }
  })

/** End times after `start`, up to the next slot (whose start time shows greyed out as "In use"). */
export const endOptions = (others: Slot[], start: number): TimeOption[] =>
  TIMES.filter((t) => t > start && t <= nextSlotStart(others, start)).map((t) => {
    const label = fmtMinutes(t)
    return inUse(others, t) ? { value: t, label, disabled: true, hint: 'In use' } : { value: t, label }
  })

/** After the start changes, keep the current end if it still works, otherwise move it to the closest valid one. */
export const fitEnd = (others: Slot[], start: number, current: number) => {
  const ends = validEnds(others, start)
  return [current, start + 60].find((t) => ends.includes(t)) ?? ends[0] ?? start + STEP
}

/** Default for a new slot: an hour after the last one ends, two hours long (e.g. 7:00 – 9:00 PM). */
export const newSlot = (others: Slot[]): Slot | null => {
  const lastEnd = others.reduce((max, o) => Math.max(max, o.end), 540)
  const starts = startOptions(others)
    .filter((o) => !o.disabled)
    .map((o) => o.value)
  const start = starts.find((t) => t >= lastEnd + 60) ?? starts[0]
  return start === undefined ? null : { start, end: fitEnd(others, start, start + 120) }
}
