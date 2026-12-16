import { AnimatePresence, motion } from 'framer-motion'
import { Video, X } from 'lucide-react'
import { useBookings } from '../../store/bookingsStore'
import { useToast } from '../../store/toastStore'
import { Button } from '../ui/Button'

/**
 * Screens C51 / C51b: the "any page" call notification.
 *  phase 'soon' -> "Your call with Kabir is coming up"  (10 min before)
 *  phase 'live' -> "Kabir is waiting — your call has started"
 * It lives in the dashboard layout so it appears on every page, as the design notes say.
 */
export function CallNotification() {
  const { phase, upcoming, notificationDismissed, dismissNotification } = useBookings()
  const push = useToast((s) => s.push)
  const call = upcoming[0]
  const visible = phase !== 'scheduled' && !notificationDismissed && !!call
  const live = phase === 'live'
  const first = call?.name.split(' ')[0]

  const join = () => {
    push({ message: 'Call lobby is outside this mockup', tone: 'neutral' })
    dismissNotification()
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={phase}
          initial={{ opacity: 0, y: -16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          className="fixed right-6 top-6 z-40 w-[320px] rounded-xl border border-line bg-white p-3.5 shadow-[0_12px_32px_rgba(0,0,0,.14)]"
          role="status"
        >
          <button aria-label="Dismiss" onClick={dismissNotification} className="absolute right-2.5 top-2.5 text-muted hover:text-ink">
            <X className="size-3.5" />
          </button>
          <p
            className={
              live
                ? 'flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-danger'
                : 'text-[9px] font-semibold uppercase tracking-wider text-muted'
            }
          >
            {live && <span className="size-1.5 animate-pulse rounded-full bg-danger" />}
            {live ? 'Live now' : 'Starting in 10 min'}
          </p>
          <p className="mt-1 pr-4 text-[13px] font-semibold leading-snug">
            {live ? `${first} is waiting — your call has started` : `Your call with ${first} is coming up`}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted">
            <Video className="size-3" /> {call.name} · {call.type} · {call.minutes} min
          </p>
          <div className="mt-3 flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={dismissNotification}>
              {live ? 'Dismiss' : 'Remind me in 5 min'}
            </Button>
            <Button variant={live ? 'danger' : 'primary'} size="sm" onClick={join}>
              {live ? 'Join now' : 'Open lobby'}
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
