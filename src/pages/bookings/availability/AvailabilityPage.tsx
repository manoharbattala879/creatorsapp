import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowUpRight, Globe, ShieldCheck } from 'lucide-react'
import { Link, useBlocker, useNavigate } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { cn } from '../../../lib/cn'
import { DAYS, useBookings, type Availability, type DayName } from '../../../store/bookingsStore'
import { useToast } from '../../../store/toastStore'
import { useAuth } from '../../../store/authStore'
import { DayRow } from './DayRow'
import { BarterCard, RulesCard, UnavailableCard } from './SideCards'
import { UnavailableModal } from './UnavailableModal'
import { UnsavedModal } from './UnsavedModal'

/**
 * Availability editor. Reproduces C5, C25, C26, C26b, C27, C40, C40b, C41 and C42.
 *
 * Core idea (easy to explain):
 *   - `saved`  = what's in the store (the "server" copy)
 *   - `draft`  = what the user is editing (local state)
 *   - `dirty`  = draft !== saved  -> enables the Save button and triggers the unsaved-changes guard
 */
export default function AvailabilityPage() {
  const navigate = useNavigate()
  const { availability: saved, saveAvailability, setupDone, upcoming } = useBookings()
  const push = useToast((s) => s.push)
  const username = useAuth((s) => s.profile.username) || 'aanya'

  const [draft, setDraft] = useState<Availability>(() => structuredClone(saved))
  const [tab, setTab] = useState<'availability' | 'pricing'>('availability')
  const [status, setStatus] = useState<'idle' | 'saving'>('idle')
  const [addingDays, setAddingDays] = useState(false)
  const [tabGuard, setTabGuard] = useState(false) // "you have unsaved changes" modal opened from the tab switch

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved)
  const canSave = dirty || !setupDone // first-time creators may save the defaults as they are

  // Edit helper: clone, mutate, set — keeps state updates immutable
  const edit = (fn: (a: Availability) => void) =>
    setDraft((d) => {
      const next = structuredClone(d)
      fn(next)
      return next
    })

  /* ---------- leaving the page with unsaved changes (router-level guard) ---------- */
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => dirty && status === 'idle' && currentLocation.pathname !== nextLocation.pathname,
  )

  /* ---------- saving ---------- */
  const save = (after?: () => void) => {
    setStatus('saving')
    // setTimeout simulates the network call to a real "save availability" endpoint
    setTimeout(() => {
      saveAvailability(draft)
      setStatus('idle')
      push({ message: 'Availability saved', detail: 'Your booked calls stay as they are', tone: 'success' })
      if (after) after()
      else if (!setupDone) setTimeout(() => navigate('/bookings'), 900) // first-time setup: continue to the dashboard
    }, 900)
  }

  const switchTab = (t: 'availability' | 'pricing') => {
    if (t === tab) return
    if (dirty) return setTabGuard(true)
    setTab(t)
  }

  const days = DAYS as readonly DayName[]

  return (
    <div className="pb-24 pl-9 pr-10 pt-6">
      <Link to="/bookings" className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-ink">
        <ArrowLeft className="size-3" /> Bookings
      </Link>

      <div className="mt-2 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold leading-8 tracking-tight">Availability & pricing</h1>
          <p className="mt-1 text-[13px] text-muted">Set when people can book you, and what your calls cost.</p>
          <div className="mt-4 inline-flex rounded-lg bg-soft p-0.5 text-xs" role="tablist">
            {(['availability', 'pricing'] as const).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => switchTab(t)}
                className={cn(
                  'rounded-md px-3.5 py-1.5 font-medium capitalize transition-colors',
                  tab === t ? 'bg-white shadow-sm' : 'text-muted hover:text-ink',
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 text-[11px]">
            <Globe className="size-3 text-muted" /> Asia/Kolkata (IST)
          </span>
          <Button size="sm" className="h-8" disabled={!canSave} loading={status === 'saving'} onClick={() => save()}>
            Save availability
          </Button>
        </div>
      </div>

      {tab === 'pricing' ? (
        <PricingPlaceholder />
      ) : (
        <div className="mt-5 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="self-start rounded-xl border border-line bg-white p-5"
          >
            <h2 className="text-sm font-semibold">Weekly hours</h2>
            <p className="mb-2 mt-1 max-w-[560px] text-xs leading-[18px] text-muted">
              Set when you're free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent's
              hours while it's on.
            </p>

            <div>
              {days.map((d) => (
                <DayRow
                  key={d}
                  day={d}
                  hours={draft.hours[d]}
                  allHours={draft.hours}
                  onChange={(h) => edit((a) => void (a.hours[d] = h))}
                  onCopy={(targets) =>
                    edit((a) => {
                      targets.forEach((t) => (a.hours[t] = { enabled: true, slots: structuredClone(a.hours[d].slots) }))
                    })
                  }
                />
              ))}
            </div>

            <p className="mt-3 flex gap-2 rounded-lg bg-soft p-3 text-[11px] leading-4 text-body">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-muted" />
              Changes to your hours only apply to new bookings — calls already booked won't change. Every request needs your approval, and
              unanswered requests expire after 48h or 2h before the call.
            </p>
          </motion.section>

          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="space-y-3">
            <UnavailableCard
              items={draft.unavailable}
              onAdd={() => setAddingDays(true)}
              onRemove={(id) => edit((a) => void (a.unavailable = a.unavailable.filter((r) => r.id !== id)))}
            />
            <RulesCard rules={draft.rules} onChange={(r) => edit((a) => void (a.rules = r))} />
            <BarterCard />
          </motion.div>
        </div>
      )}

      {/* floating booking-page link, bottom right like in the design */}
      <div className="pointer-events-none fixed bottom-4 right-6 z-20">
        <div className="pointer-events-auto flex items-center gap-3 rounded-xl border border-line bg-white py-1.5 pl-3 pr-1.5 text-[10px] shadow-md">
          <span className="leading-tight">
            <span className="block text-muted">Your booking page</span>
            <span className="font-medium">creator.link/{username}</span>
          </span>
          <button onClick={() => push({ message: 'Link copied', tone: 'neutral' })} className="font-medium text-body hover:text-ink">
            Copy
          </button>
          <span className="flex h-7 items-center gap-1 rounded-lg bg-ink px-2.5 font-medium text-white">
            Open <ArrowUpRight className="size-3" />
          </span>
        </div>
      </div>

      <UnavailableModal
        open={addingDays}
        onClose={() => setAddingDays(false)}
        existing={draft.unavailable}
        booked={upcoming}
        onAdd={(r) => {
          edit((a) => void a.unavailable.push({ ...r, id: crypto.randomUUID() }))
          setAddingDays(false)
        }}
      />

      {/* unsaved changes: leaving the page */}
      <UnsavedModal
        open={blocker.state === 'blocked'}
        variant="leave"
        saving={status === 'saving'}
        onStay={() => blocker.reset?.()}
        onDiscard={() => blocker.proceed?.()}
        onSave={() => save(() => blocker.proceed?.())}
      />
      {/* unsaved changes: switching tab */}
      <UnsavedModal
        open={tabGuard}
        variant="tab"
        saving={status === 'saving'}
        onStay={() => setTabGuard(false)}
        onDiscard={() => {
          setDraft(structuredClone(saved))
          setTabGuard(false)
          setTab('pricing')
        }}
        onSave={() =>
          save(() => {
            setTabGuard(false)
            setTab('pricing')
          })
        }
      />
    </div>
  )
}

/** The designs never show the Pricing tab, so this is intentionally a simple placeholder. */
function PricingPlaceholder() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-5 max-w-[560px] rounded-xl border border-dashed border-line p-8 text-center"
    >
      <p className="text-sm font-semibold">Pricing</p>
      <p className="mt-1 text-xs leading-5 text-muted">
        The Pricing tab isn't part of the supplied Figma screens, so it's a placeholder in this mockup.
      </p>
    </motion.div>
  )
}
