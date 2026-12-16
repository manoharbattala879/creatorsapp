import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Banknote, Clock, Video, X } from 'lucide-react'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { getLenis } from '../../lib/lenis'
import { fmtDay, fmtRange, inRupees } from '../../lib/dates'
import type { CallRequest } from '../../store/bookingsStore'

/** Screen C23: slide-in side panel with the full details of a fan request. */
export function RequestPanel({
  request,
  onClose,
  onAccept,
  onDecline,
}: {
  request: CallRequest | null
  onClose: () => void
  onAccept: (r: CallRequest) => void
  onDecline: (r: CallRequest) => void
}) {
  useEffect(() => {
    if (!request) return
    getLenis()?.stop()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      getLenis()?.start()
      window.removeEventListener('keydown', onKey)
    }
  }, [request, onClose])

  const first = request?.name.split(' ')[0]

  return createPortal(
    <AnimatePresence>
      {request && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/25"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-label="Request details"
            data-lenis-prevent
            className="fixed inset-y-0 right-0 z-50 flex w-[400px] max-w-full flex-col bg-white shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 36 }}
          >
            <div className="flex items-start justify-between border-b border-line p-5">
              <div className="flex gap-3">
                <Avatar name={request.name} className="size-10 text-sm" />
                <div>
                  <p className="text-sm font-semibold">{request.name}</p>
                  <p className="text-[11px] text-muted">{request.handle} · Fan since Aug 2026</p>
                  <div className="mt-1.5 flex gap-1.5 text-[9px] font-medium">
                    {request.firstTime && <span className="rounded bg-soft px-1.5 py-0.5">First-time booking</span>}
                    <span className="rounded bg-warn-soft px-1.5 py-0.5 text-warn">Respond in {request.expiresIn}</span>
                  </div>
                </div>
              </div>
              <button aria-label="Close panel" onClick={onClose} className="text-muted hover:text-ink">
                <X className="size-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
              <Row icon={Video} label="Call">
                <p className="font-medium">
                  {request.type} call · {request.minutes} min
                </p>
              </Row>
              <Row icon={Clock} label="When">
                <p className="font-medium">
                  {fmtDay(request.startsAt)} · {fmtRange(request.startsAt, request.minutes)} IST
                </p>
                <p className="mt-0.5 text-[11px] text-muted">If you accept this time, it's held for you until the call.</p>
              </Row>
              <Row icon={Banknote} label="Payment">
                <p className="font-medium">{inRupees(request.price)} paid</p>
                <p className="mt-0.5 text-[11px] text-muted">
                  Held safely until you accept. Refunded to {first} automatically if you decline.
                </p>
              </Row>

              <div>
                <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-muted">Message from {first}</p>
                <p className="rounded-lg bg-soft p-3 leading-5 text-body">"{request.message}"</p>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-line p-4">
              <Button variant="outline" size="sm" className="text-danger" onClick={() => onDecline(request)}>
                Decline
              </Button>
              <Button size="sm" onClick={() => onAccept(request)}>
                Accept
              </Button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>,
    document.body,
  )
}

function Row({ icon: Icon, label, children }: { icon: typeof Video; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-3.5 shrink-0 text-muted" />
      <div>
        <p className="mb-0.5 text-[10px] font-medium uppercase tracking-wider text-muted">{label}</p>
        {children}
      </div>
    </div>
  )
}
