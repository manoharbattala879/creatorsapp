import { Fragment, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Plus, X } from 'lucide-react'
import { Checkbox } from '../../../components/ui/Checkbox'
import { Button } from '../../../components/ui/Button'
import { fmtMinutes, fmtSlot } from '../../../lib/dates'
import { DAYS, type DayHours, type DayName, type Slot } from '../../../store/bookingsStore'
import { cn } from '../../../lib/cn'
import { TimeSelect } from './TimeSelect'
import { endOptions, fitEnd, newSlot, startOptions } from './slots'

const sameSlots = (a: Slot[], b: Slot[]) => JSON.stringify(a) === JSON.stringify(b)
const summary = (slots: Slot[]) => slots.map((s) => `${fmtMinutes(s.start)} – ${fmtMinutes(s.end)}`).join(', ')

interface Props {
  day: DayName
  hours: DayHours
  allHours: Record<DayName, DayHours>
  onChange: (next: DayHours) => void
  onCopy: (targets: DayName[]) => void
}

/** One row of the "Weekly hours" card: checkbox, day name, time slots, "+" and "Copy". */
export function DayRow({ day, hours, allHours, onChange, onCopy }: Props) {
  const [copyOpen, setCopyOpen] = useState(false)

  const toggle = (enabled: boolean) =>
    onChange({ enabled, slots: enabled && hours.slots.length === 0 ? [{ start: 600, end: 1080 }] : hours.slots })

  /**
   * The slot currently open in the editor. `at` is its index in `hours.slots`, or `hours.slots.length`
   * for a brand-new slot. Nothing reaches `onChange` until the tick is pressed.
   */
  const [editing, setEditing] = useState<{ at: number; slot: Slot } | null>(null)

  // close the editor whenever the day's hours change from outside (day switched off, "Copy to…", removal)
  const slotsKey = JSON.stringify(hours.slots)
  useEffect(() => setEditing(null), [slotsKey, hours.enabled])

  const addSlot = () => {
    const slot = newSlot(hours.slots)
    if (slot) setEditing({ at: hours.slots.length, slot })
  }
  const confirm = () => {
    if (!editing) return
    const slots = [...hours.slots]
    if (editing.at < slots.length) slots[editing.at] = editing.slot
    else slots.push(editing.slot)
    onChange({ ...hours, slots: slots.sort((a, b) => a.start - b.start) })
    setEditing(null)
  }
  const removeSlot = (i: number) => onChange({ ...hours, slots: hours.slots.filter((_, k) => k !== i) })

  /** The editor for slot `at`. The day's other slots are what its pickers grey out. */
  const editor = (at: number) =>
    editing && (
      <SlotEditor
        day={day}
        others={hours.slots.filter((_, k) => k !== at)}
        value={editing.slot}
        onChange={(slot) => setEditing({ at, slot })}
        onConfirm={confirm}
        onCancel={() => setEditing(null)}
      />
    )
  const addingNew = editing?.at === hours.slots.length

  return (
    <div className="relative flex min-h-[58px] items-center gap-3 border-b border-line py-2 last:border-b-0">
      <Checkbox checked={hours.enabled} onChange={toggle} label={`${day} available`} />
      <span className={cn('w-24 text-[13px] font-semibold', !hours.enabled && 'text-muted')}>{day}</span>

      <div className="flex flex-1 flex-wrap items-center gap-2">
        {hours.enabled ? (
          <>
            {hours.slots.map((s, i) =>
              editing?.at === i ? (
                <Fragment key={i}>{editor(i)}</Fragment>
              ) : (
                <div key={i} className="group relative">
                  <button
                    type="button"
                    aria-label={`Edit ${day} hours ${fmtSlot(s)}`}
                    onClick={() => setEditing({ at: i, slot: s })}
                    className="h-[34px] whitespace-nowrap rounded-lg border border-line bg-white px-3 text-[13px] transition-colors hover:border-ink/30"
                  >
                    {fmtSlot(s)}
                  </button>
                  {hours.slots.length > 1 && (
                    <button
                      type="button"
                      aria-label="Remove time slot"
                      onClick={() => removeSlot(i)}
                      className="absolute -right-1.5 -top-1.5 hidden size-4 place-items-center rounded-full bg-ink text-white group-hover:grid"
                    >
                      <X className="size-2.5" />
                    </button>
                  )}
                </div>
              ),
            )}
            {addingNew && editor(hours.slots.length)}
            {hours.slots.length < 3 && !addingNew && (
              <button
                aria-label={`Add hours on ${day}`}
                onClick={addSlot}
                className="grid size-[34px] place-items-center rounded-lg border border-line text-body hover:bg-soft"
              >
                <Plus className="size-3.5" />
              </button>
            )}
          </>
        ) : (
          <span className="text-xs text-muted">Unavailable</span>
        )}
      </div>

      <div className="relative">
        <button
          disabled={!hours.enabled}
          onClick={() => setCopyOpen((o) => !o)}
          className="text-xs text-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
        >
          Copy
        </button>
        <CopyPopover
          open={copyOpen}
          day={day}
          hours={hours}
          allHours={allHours}
          onClose={() => setCopyOpen(false)}
          onApply={(targets) => {
            onCopy(targets)
            setCopyOpen(false)
          }}
        />
      </div>
    </div>
  )
}

/**
 * Editor for one slot: start and end pickers on a soft tray, a dark tick to approve the slot and
 * a grey cross to throw the change away.
 */
function SlotEditor({
  day,
  others,
  value,
  onChange,
  onConfirm,
  onCancel,
}: {
  day: DayName
  others: Slot[]
  value: Slot
  onChange: (s: Slot) => void
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <div
      className="flex items-center gap-1.5 rounded-xl bg-soft p-1"
      onKeyDown={(e) => {
        if (e.key === 'Escape') onCancel()
      }}
    >
      <TimeSelect
        value={value.start}
        options={startOptions(others)}
        onChange={(start) => onChange({ start, end: fitEnd(others, start, value.end) })}
        ariaLabel={`${day} start time`}
      />
      <span className="text-muted">–</span>
      <TimeSelect
        value={value.end}
        options={endOptions(others, value.start)}
        onChange={(end) => onChange({ ...value, end })}
        ariaLabel={`${day} end time`}
      />
      <button
        type="button"
        aria-label="Save time slot"
        onClick={onConfirm}
        className="ml-0.5 grid size-[30px] place-items-center rounded-lg bg-ink text-white transition-colors hover:bg-ink/85"
      >
        <Check className="size-4" strokeWidth={2.5} />
      </button>
      <button
        type="button"
        aria-label="Discard changes"
        onClick={onCancel}
        className="grid size-[30px] place-items-center rounded-lg bg-line/70 text-muted transition-colors hover:bg-line hover:text-ink"
      >
        <X className="size-4" />
      </button>
    </div>
  )
}

/** Screens C26 / C26b: "Copy Monday's hours to…" popover. */
function CopyPopover({
  open,
  day,
  hours,
  allHours,
  onClose,
  onApply,
}: {
  open: boolean
  day: DayName
  hours: DayHours
  allHours: Record<DayName, DayHours>
  onClose: () => void
  onApply: (t: DayName[]) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [picked, setPicked] = useState<DayName[]>([])

  const others = DAYS.filter((d) => d !== day)
  // days that already have exactly the same hours can't be selected ("already match")
  const matches = (d: DayName) => allHours[d].enabled && sameSlots(allHours[d].slots, hours.slots)
  const allMatch = others.every(matches)

  // each time the popover opens, the weekdays that don't already match start out ticked (Mon → Tue–Fri)
  useEffect(() => {
    if (open) setPicked(DAYS.slice(0, 5).filter((d) => d !== day && !matches(d)))
  }, [open]) // deliberately only on open, so editing hours behind the popover never resets the ticks

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && onClose()
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: -4, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.12 }}
          className="absolute right-0 top-6 z-30 w-[230px] rounded-xl border border-line bg-white p-3 shadow-xl"
        >
          <p className="text-xs font-semibold">Copy {day}'s hours to</p>
          <p className="mb-2 mt-0.5 text-[10px] text-muted">{summary(hours.slots)}</p>
          <div className="space-y-0.5">
            {others.map((d) => {
              const same = matches(d)
              return (
                <label
                  key={d}
                  className={cn(
                    'flex items-center gap-2 rounded-md px-1 py-1 text-xs',
                    same ? 'opacity-60' : 'cursor-pointer hover:bg-soft',
                  )}
                >
                  <Checkbox
                    checked={same || picked.includes(d)}
                    disabled={same}
                    onChange={(v) => setPicked((p) => (v ? [...p, d] : p.filter((x) => x !== d)))}
                    label={d}
                  />
                  {d}
                  <span className="ml-auto text-[10px] text-muted">{same ? 'Same hours' : !allHours[d].enabled ? 'Turns it on' : ''}</span>
                </label>
              )
            })}
          </div>
          <p className="mt-2 text-[10px] leading-4 text-muted">
            {allMatch ? 'Every other day already has these hours.' : 'This replaces any hours already set on the days you pick.'}
          </p>
          <div className="mt-2.5 flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button size="sm" disabled={picked.length === 0} onClick={() => onApply(picked)}>
              Copy to {picked.length || ''} {picked.length === 1 ? 'day' : 'days'}
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
