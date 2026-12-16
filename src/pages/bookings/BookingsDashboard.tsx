import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  CalendarDays,
  ChevronRight,
  Clock,
  Headphones,
  MoreHorizontal,
  Phone,
  Radio,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Video,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { cn } from '../../lib/cn'
import { fmtDay, fmtRange, fmtTime, inRupees, sameDay } from '../../lib/dates'
import { useBookings, type CallRequest, type UpcomingCall } from '../../store/bookingsStore'
import { useToast } from '../../store/toastStore'
import { DeclineModal } from './DeclineModal'
import { PageHeader } from './PageHeader'
import { RequestPanel } from './RequestPanel'

/**
 * The main calls dashboard. Covers screens C1, C23, C32, C36, C48, C49, C50.
 * Which variant you see depends on store state (requests left, call phase, cancelled calls...),
 * not on separate pages — that's how one component reproduces many Figma frames.
 */
export default function BookingsDashboard() {
  const navigate = useNavigate()
  const { requests, upcoming, hasDeclined, acceptRequest, declineRequest, undoDecline, cancelAllUpcoming } = useBookings()
  const push = useToast((s) => s.push)

  const [details, setDetails] = useState<CallRequest | null>(null)
  const [declining, setDeclining] = useState<CallRequest | null>(null)
  const [showCancelAll, setShowCancelAll] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const moreRef = useRef<HTMLButtonElement>(null) // the "⋯" button that toggles the menu
  const cancelAllRef = useRef<HTMLDivElement>(null) // the revealed "Cancel all upcoming calls" button

  // The menu closes on Escape or a click anywhere outside it. Paused while the confirm dialog is open,
  // so Escape / clicks there only affect the dialog.
  useEffect(() => {
    if (!showCancelAll || confirmCancel) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setShowCancelAll(false)
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node
      if (!moreRef.current?.contains(t) && !cancelAllRef.current?.contains(t)) setShowCancelAll(false)
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [showCancelAll, confirmCancel])

  const accept = (r: CallRequest) => {
    acceptRequest(r.id)
    setDetails(null)
    push({ message: 'Request accepted', detail: `${r.name.split(' ')[0]} has been notified`, tone: 'success' })
  }
  const decline = (r: CallRequest) => {
    declineRequest(r.id)
    setDeclining(null)
    setDetails(null)
    push({
      message: 'Request declined',
      detail: `${r.name.split(' ')[0]} refunded ${inRupees(r.price)}`,
      tone: 'success',
      actionLabel: 'Undo',
      onAction: undoDecline,
    })
  }

  return (
    <div className="py-8 pl-9 pr-10">
      <PageHeader
        title="Bookings"
        subtitle="Manage 1:1 call requests from fans and brands, and your upcoming calls."
        action={
          <Button variant="outline" size="sm" onClick={() => navigate('/bookings/availability')} className="h-8 shrink-0">
            <SlidersHorizontal className="size-3.5" /> Manage availability & Pricing
          </Button>
        }
      />

      <Stats />

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* ---------------- Left column ---------------- */}
        <div className="min-w-0">
          <div className="flex justify-end">
            <button className="flex items-center text-xs font-medium text-body hover:text-ink">
              Past calls <ChevronRight className="size-3" />
            </button>
          </div>

          {
            <>
              <SectionLabel
                title="Needs your response"
                count={requests.length}
                note="Unanswered requests expire after 48h, or 2h before the call."
              />
              <div className="space-y-3">
                <AnimatePresence initial={false}>
                  {requests.map((r) => (
                    <RequestCard
                      key={r.id}
                      r={r}
                      onDetails={() => setDetails(r)}
                      onDecline={() => setDeclining(r)}
                      onAccept={() => accept(r)}
                    />
                  ))}
                </AnimatePresence>
                {requests.length === 0 && (
                  <p className="rounded-xl border border-dashed border-line p-6 text-center text-xs text-muted">You're all caught up.</p>
                )}
              </div>

              <SectionLabel
                title="Upcoming"
                count={upcoming.length}
                right={
                  upcoming.length > 0 && (
                    <button
                      ref={moreRef}
                      aria-label="More options"
                      aria-expanded={showCancelAll}
                      onClick={() => setShowCancelAll((v) => !v)}
                      className="grid size-6 place-items-center rounded-md text-muted hover:bg-soft hover:text-ink"
                    >
                      <MoreHorizontal className="size-4" />
                    </button>
                  )
                }
              />
              <UpcomingList calls={upcoming} />

              <AnimatePresence>
                {showCancelAll && upcoming.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="flex justify-center pt-5">
                      <div ref={cancelAllRef}>
                        <Button variant="danger" size="sm" onClick={() => setConfirmCancel(true)}>
                          Cancel all upcoming calls
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          }
        </div>

        {/* ---------------- Right column ---------------- */}
        <aside className="space-y-3">
          {hasDeclined && <SummaryCard needs={requests.length} upcoming={upcoming.length} />}
          <NextCallCard call={upcoming[0]} />
          <button className="flex w-full items-center gap-2.5 rounded-xl border border-line p-3.5 text-left text-xs hover:bg-soft">
            <Sparkles className="size-4 shrink-0 text-muted" />
            <span className="flex-1 leading-4">
              Your AI agent spoke with 2 brands — <b>Zomato</b> and <b>Lenskart</b>
            </span>
            <span className="flex items-center text-body">
              View all <ChevronRight className="size-3" />
            </span>
          </button>
        </aside>
      </div>

      <RequestPanel request={details} onClose={() => setDetails(null)} onAccept={accept} onDecline={(r) => setDeclining(r)} />
      <DeclineModal request={declining} onClose={() => setDeclining(null)} onConfirm={decline} />

      <Modal open={confirmCancel} onClose={() => setConfirmCancel(false)} className="w-[380px] p-6">
        <h2 className="text-[15px] font-semibold">Cancel all upcoming calls?</h2>
        <p className="mt-1.5 text-xs leading-5 text-muted">
          Everyone with a booked call will be notified and refunded automatically. This can't be undone.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setConfirmCancel(false)}>
            Keep calls
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              cancelAllUpcoming()
              setConfirmCancel(false)
              setShowCancelAll(false)
              push({ message: 'All upcoming calls cancelled', tone: 'success' })
            }}
          >
            Cancel all calls
          </Button>
        </div>
      </Modal>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * Small building blocks
 * ------------------------------------------------------------------ */
const STATS = [
  { label: 'Total live streams', icon: Radio },
  { label: 'Total video calls', icon: Video },
  { label: 'Total audio calls', icon: Headphones },
  { label: 'Total bookings', icon: Phone },
]

function Stats() {
  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-4">
        {STATS.map(({ label, icon: Icon }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i }}
            className="rounded-xl border border-line bg-white p-2.5"
          >
            <div className="rounded-lg bg-soft px-3 py-2.5">
              <p className="flex items-center gap-1.5 text-xs text-body">
                <Icon className="size-3.5 text-brand" />
                {label}
              </p>
              <p className="mt-1 text-lg font-semibold leading-6">1,000</p>
            </div>
            <p className="mt-3 flex items-center gap-1 px-1 pb-1 text-xs text-success">
              <TrendingUp className="size-3.5" /> +12 <span className="text-muted">from last week</span>
            </p>
          </motion.div>
        ))}
      </div>
      <hr className="mt-6 border-line" />
    </>
  )
}

function SectionLabel({ title, count, note, right }: { title: string; count: number; note?: string; right?: React.ReactNode }) {
  return (
    <div className="mb-3 mt-5 flex items-center justify-between">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
        {title}
        <span className="grid size-[18px] place-items-center rounded-full bg-soft text-[10px] text-body">{count}</span>
      </p>
      {note ? <p className="text-[11px] text-muted">{note}</p> : right}
    </div>
  )
}

function RequestCard({
  r,
  onDetails,
  onDecline,
  onAccept,
}: {
  r: CallRequest
  onDetails: () => void
  onDecline: () => void
  onAccept: () => void
}) {
  const TypeIcon = r.type === 'Video' ? Video : Phone
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24, transition: { duration: 0.2 } }}
      className="rounded-xl border border-line bg-white p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 gap-2.5">
          <Avatar name={r.name} className="mt-0.5 size-6 text-[11px]" />
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
              {r.name}
              <span className="flex items-center gap-1 text-xs font-normal text-muted">
                <TypeIcon className="size-3" /> {r.type} · {r.minutes} min
              </span>
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {r.handle} · {r.firstTime ? 'First-time booking' : 'Booked 2 calls before'}
            </p>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-base font-semibold leading-5">{inRupees(r.price)}</p>
          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-warn-line bg-warn-soft px-2 py-0.5 text-[11px] font-medium text-warn">
            <Clock className="size-3" /> Respond in {r.expiresIn}
          </span>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-2 text-[13px]">
        <CalendarDays className="size-3.5 text-muted" />
        {fmtDay(r.startsAt)} · {fmtRange(r.startsAt, r.minutes)}
      </p>
      {r.conflicts ? (
        <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-md bg-soft px-2.5 py-1.5 text-[11px] text-body">
          <Clock className="size-3 text-muted" />
          {r.conflicts} other request for this time — the first one you accept gets the slot
        </p>
      ) : null}

      <div className="mt-3 flex items-center justify-between">
        <button onClick={onDetails} className="flex items-center text-xs font-medium text-body hover:text-ink">
          View details <ChevronRight className="size-3.5" />
        </button>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="h-9 px-4 text-[13px]" onClick={onDecline}>
            Decline
          </Button>
          <Button size="sm" className="h-9 px-4 text-[13px]" onClick={onAccept}>
            Accept
          </Button>
        </div>
      </div>
    </motion.div>
  )
}

function UpcomingList({ calls }: { calls: UpcomingCall[] }) {
  const phase = useBookings((s) => s.phase)
  const push = useToast((s) => s.push)
  const now = new Date()
  const join = () => push({ message: 'Call lobby is outside this mockup', tone: 'neutral' })

  if (calls.length === 0)
    return <p className="rounded-xl border border-dashed border-line p-6 text-center text-xs text-muted">No upcoming calls.</p>

  return (
    <div className="divide-y divide-line rounded-xl border border-line bg-white">
      {calls.map((c, idx) => {
        const isToday = sameDay(c.startsAt, now)
        const isNext = idx === 0 && isToday
        const TypeIcon = c.type === 'Video' ? Video : Phone
        return (
          <div key={c.id} className="flex items-center gap-3 p-3.5">
            <div
              className={cn(
                'grid h-12 w-10 shrink-0 place-items-center rounded-lg text-center leading-none',
                isToday ? 'bg-ink text-white' : 'bg-soft',
              )}
            >
              <span>
                <span className="block text-[8px] font-medium uppercase opacity-70">
                  {isToday ? 'Today' : c.startsAt.toLocaleDateString('en-US', { weekday: 'short' })}
                </span>
                <span className="mt-1 block text-base font-semibold">{c.startsAt.getDate()}</span>
              </span>
            </div>
            <Avatar name={c.name} className="size-6 text-[10px]" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold">{c.name}</p>
              <p className="flex items-center gap-1 text-[11px] text-muted">
                <TypeIcon className="size-3" /> {fmtRange(c.startsAt, c.minutes)} · {c.type} · {c.minutes} min · {inRupees(c.price)}
              </p>
            </div>

            {isNext ? (
              phase === 'live' ? (
                <>
                  <span className="flex items-center gap-1 rounded-full bg-danger-soft px-2 py-0.5 text-[10px] font-semibold text-danger">
                    <span className="size-1.5 animate-pulse rounded-full bg-danger" /> Live
                  </span>
                  <Button variant="danger" size="sm" onClick={join}>
                    <Video className="size-3" /> Join now
                  </Button>
                </>
              ) : phase === 'soon' ? (
                <>
                  <span className="rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-medium text-success">Starts in 8 min</span>
                  <Button size="sm" onClick={join}>
                    <Video className="size-3" /> Join
                  </Button>
                </>
              ) : (
                <span className="text-[11px] text-muted">Starts at {fmtTime(c.startsAt)}</span>
              )
            ) : (
              <Button variant="outline" size="sm">
                Details
              </Button>
            )}
          </div>
        )
      })}
    </div>
  )
}

function NextCallCard({ call }: { call?: UpcomingCall }) {
  const phase = useBookings((s) => s.phase)
  const push = useToast((s) => s.push)
  if (!call) return null
  const join = () => push({ message: 'Call lobby is outside this mockup', tone: 'neutral' })
  const live = phase === 'live'
  const opens = fmtTime(new Date(call.startsAt.getTime() - 10 * 60_000))

  return (
    <motion.div layout className="rounded-xl bg-[#18181b] p-4 text-white">
      <div className="flex items-center justify-between text-[11px]">
        <span className={cn('rounded-md px-2 py-0.5 font-medium', live ? 'bg-danger/25 text-[#ff9d96]' : 'bg-white/10 text-white/80')}>
          {live ? 'Live now' : 'Next call'}
        </span>
        <span className="text-white/60">{live ? 'Started 2 min ago' : phase === 'soon' ? 'in 8 min' : 'in 2h 15m'}</span>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <span className="grid size-8 place-items-center rounded-full bg-white/15 text-xs font-semibold">{call.name[0]}</span>
        <div>
          <p className="text-sm font-semibold leading-tight">{call.name}</p>
          <p className="mt-0.5 text-[11px] text-white/60">
            Today · {fmtTime(call.startsAt)} · {call.type} · {call.minutes} min
          </p>
        </div>
      </div>
      {phase === 'scheduled' ? (
        <button disabled className="mt-4 h-9 w-full cursor-not-allowed rounded-lg bg-white/10 text-xs font-medium text-white">
          Opens at {opens}
        </button>
      ) : (
        <button
          onClick={join}
          className={cn(
            'mt-4 h-9 w-full rounded-lg text-xs font-semibold transition-colors',
            live ? 'bg-danger hover:bg-danger/90' : 'bg-white text-ink hover:bg-white/90',
          )}
        >
          {live ? 'Join now' : 'Join call'}
        </button>
      )}
      <p className="mt-2.5 text-[11px] text-white/45">
        {live ? `${call.name.split(' ')[0]} is waiting for you` : 'You can join 10 minutes before the call.'}
      </p>
    </motion.div>
  )
}

/** Extra summary card that appears in the "after decline" design (C32). */
function SummaryCard({ needs, upcoming }: { needs: number; upcoming: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 gap-2">
      <div className="rounded-xl border border-line p-3">
        <p className="text-[10px] text-muted">Needs your response</p>
        <p className="mt-1 text-lg font-semibold leading-none">{String(needs).padStart(2, '0')}</p>
        <p className="mt-1 text-[9px] text-muted">Reply within 48h</p>
      </div>
      <div className="rounded-xl border border-line p-3">
        <p className="text-[10px] text-muted">Upcoming calls</p>
        <p className="mt-1 text-lg font-semibold leading-none">{String(upcoming).padStart(2, '0')}</p>
        <p className="mt-1 text-[9px] text-muted">Next 7 days</p>
      </div>
      <div className="col-span-2 rounded-xl border border-line p-3">
        <p className="text-[10px] text-muted">Earned from calls</p>
        <p className="mt-1 text-lg font-semibold leading-none">₹24,300</p>
        <p className="mt-1 text-[9px] text-success">+8% vs last month</p>
      </div>
    </motion.div>
  )
}
