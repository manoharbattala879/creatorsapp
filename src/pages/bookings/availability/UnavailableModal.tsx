import { useState } from 'react'
import { AlertTriangle, CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { cn } from '../../../lib/cn'
import { fmtDay, fmtTime, sameDay, startOfDay } from '../../../lib/dates'
import type { UnavailableRange, UpcomingCall } from '../../../store/bookingsStore'

/**
 * Screen C27: "Add unavailable days" — range calendar + optional note + a warning that lists
 * already-booked calls that fall inside the chosen range.
 */
interface Props {
  open: boolean
  onClose: () => void
  onAdd: (r: Omit<UnavailableRange, 'id'>) => void
  existing: UnavailableRange[]
  booked: UpcomingCall[]
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const inRange = (d: Date, from: Date, to: Date) => +startOfDay(d) >= +startOfDay(from) && +startOfDay(d) <= +startOfDay(to)

export function UnavailableModal({ open, onClose, onAdd, existing, booked }: Props) {
  const today = startOfDay(new Date())
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [from, setFrom] = useState<Date | null>(null)
  const [to, setTo] = useState<Date | null>(null)
  const [note, setNote] = useState('')

  const reset = () => {
    setFrom(null)
    setTo(null)
    setNote('')
  }
  const close = () => {
    reset()
    onClose()
  }

  const blocked = (d: Date) => +d < +today || existing.some((r) => inRange(d, r.from, r.to))

  const pick = (d: Date) => {
    if (!from || (from && to)) {
      setFrom(d)
      setTo(null)
    } else if (+d < +from) {
      setTo(from)
      setFrom(d)
    } else setTo(d)
  }

  // build the month grid: leading blanks + each day
  const first = month.getDay()
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells: (Date | null)[] = [
    ...Array(first).fill(null),
    ...Array.from({ length: count }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ]

  const end = to ?? from
  const days = from && end ? Math.round((+startOfDay(end) - +startOfDay(from)) / 86_400_000) + 1 : 0
  const conflicts = from && end ? booked.filter((c) => inRange(c.startsAt, from, end)) : []

  return (
    <Modal open={open} onClose={close} placement="top" className="w-[420px] p-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-[15px] font-semibold">Add unavailable days</h2>
          <p className="mt-0.5 text-[11px] text-muted">Pick the days you're not available. Tap one date, or two for a range.</p>
        </div>
        <button aria-label="Close" onClick={close} className="text-muted hover:text-ink">
          <X className="size-4" />
        </button>
      </div>

      {/* calendar */}
      <div className="mt-4 rounded-xl border border-line p-3">
        <div className="mb-2 flex items-center justify-between">
          <button
            aria-label="Previous month"
            onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
            className="grid size-6 place-items-center rounded hover:bg-soft"
          >
            <ChevronLeft className="size-3.5" />
          </button>
          <p className="text-xs font-semibold">{month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
          <button
            aria-label="Next month"
            onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
            className="grid size-6 place-items-center rounded hover:bg-soft"
          >
            <ChevronRight className="size-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-y-0.5 text-center text-[10px]">
          {WEEKDAYS.map((w, i) => (
            <span key={i} className="py-1 text-muted">
              {w}
            </span>
          ))}
          {cells.map((d, i) => {
            if (!d) return <span key={i} />
            const disabled = blocked(d)
            const isEdge = (from && sameDay(d, from)) || (end && sameDay(d, end))
            const between = from && end && inRange(d, from, end)
            return (
              <button
                key={i}
                disabled={disabled}
                onClick={() => pick(d)}
                aria-pressed={!!between}
                className={cn(
                  'mx-auto grid size-8 place-items-center rounded-md text-xs transition-colors',
                  disabled && 'cursor-not-allowed text-[#c4c4c9]',
                  !disabled && !between && 'hover:bg-soft',
                  between && !isEdge && 'bg-soft',
                  isEdge && 'bg-ink font-medium text-white',
                )}
              >
                {d.getDate()}
              </button>
            )
          })}
        </div>
        {existing.length > 0 && (
          <p className="mt-2 text-[10px] text-muted">
            {existing.map((r) => `${fmtDay(r.from).split(', ')[1]} – ${fmtDay(r.to).split(', ')[1]}`).join(', ')} is already unavailable (
            {existing[0].note}).
          </p>
        )}
      </div>

      {from && end && (
        <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-soft px-3 py-2 text-xs font-medium">
          <CalendarDays className="size-3.5 text-muted" />
          {fmtDay(from)}
          {days > 1 && ` – ${fmtDay(end)}`} · {days} {days === 1 ? 'day' : 'days'} unavailable
        </p>
      )}

      <label className="mt-4 block text-[11px] font-medium">
        Note for yourself <span className="font-normal text-muted">(optional)</span>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Goa shoot"
          className="mt-1.5 h-9 w-full rounded-lg border border-line px-3 text-xs outline-none placeholder:text-muted focus:border-ink/40"
        />
      </label>

      {conflicts.length > 0 && (
        <div className="mt-4 rounded-lg border border-warn-line bg-warn-soft p-3 text-[11px] text-warn">
          <p className="flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="size-3.5" /> {conflicts.length} booked {conflicts.length === 1 ? 'call falls' : 'calls fall'} on these
            days
          </p>
          <ul className="mt-1.5 space-y-0.5">
            {conflicts.map((c) => (
              <li key={c.id}>
                <b>{c.name}</b> · {fmtDay(c.startsAt)} · {fmtTime(c.startsAt)} · {c.type}
              </li>
            ))}
          </ul>
          <p className="mt-1.5 leading-4 opacity-90">
            These calls stay booked. If you can't make one, cancel it from Upcoming — they'll get your booking link to pick another time.
          </p>
        </div>
      )}

      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={close}>
          Cancel
        </Button>
        <Button
          size="sm"
          disabled={!from}
          onClick={() => {
            if (!from || !end) return
            onAdd({ from, to: end, note: note.trim() || 'Unavailable' })
            reset()
          }}
        >
          Add unavailable days
        </Button>
      </div>
    </Modal>
  )
}
