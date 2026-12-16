import { useState } from 'react'
import { Info, X } from 'lucide-react'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Checkbox } from '../../components/ui/Checkbox'
import { cn } from '../../lib/cn'
import { fmtDay, fmtTime, inRupees } from '../../lib/dates'
import type { CallRequest } from '../../store/bookingsStore'

const REASONS = ["I'm not available then", 'Not something I offer', 'Fully booked this week', 'Other']
const MAX = 300

/** Screen C36: "Decline <name>'s request?" modal. */
export function DeclineModal({
  request,
  onClose,
  onConfirm,
}: {
  request: CallRequest | null
  onClose: () => void
  onConfirm: (r: CallRequest) => void
}) {
  const [reason, setReason] = useState(REASONS[0])
  const [message, setMessage] = useState('')
  const [sendLink, setSendLink] = useState(true)

  // Keep the last request around so the content doesn't vanish during the exit animation
  const [shown, setShown] = useState<CallRequest | null>(request)
  if (request && request !== shown) setShown(request)
  const r = request ?? shown
  const first = r?.name.split(' ')[0] ?? ''

  return (
    <Modal open={!!request} onClose={onClose} className="w-[440px] p-6">
      {r && (
        <>
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-[15px] font-semibold">Decline {first}'s request?</h2>
              <p className="mt-0.5 text-[11px] text-muted">
                {fmtDay(r.startsAt)} · {fmtTime(r.startsAt)} · {r.type} · {r.minutes} min · {inRupees(r.price)}
              </p>
            </div>
            <button aria-label="Close" onClick={onClose} className="text-muted hover:text-ink">
              <X className="size-4" />
            </button>
          </div>

          <p className="mb-2 mt-5 text-[11px] font-medium">Reason</p>
          <div className="flex flex-wrap gap-1.5" role="radiogroup">
            {REASONS.map((x) => (
              <button
                key={x}
                role="radio"
                aria-checked={x === reason}
                onClick={() => setReason(x)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-[11px] transition-colors',
                  x === reason ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:bg-soft',
                )}
              >
                {x}
              </button>
            ))}
          </div>

          <p className="mb-1.5 mt-5 text-[11px] font-medium">
            Message for {first} <span className="font-normal text-muted">(optional)</span>
          </p>
          <p className="mb-1.5 text-[10px] text-muted">{first} will see this. A short note is kind & helps.</p>
          <div className="rounded-lg border border-line p-2.5 focus-within:border-ink/40">
            <textarea
              value={message}
              maxLength={MAX}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              placeholder={`e.g. "So sorry ${first}, I'm travelling that day — would love to chat another time!"`}
              className="w-full resize-none bg-transparent text-xs outline-none placeholder:text-muted"
            />
            <p className="text-right text-[10px] text-muted">
              {message.length} / {MAX}
            </p>
          </div>

          <label className="mt-4 flex cursor-pointer items-start gap-2.5">
            <Checkbox checked={sendLink} onChange={setSendLink} label="Send booking link" className="mt-0.5" />
            <span onClick={() => setSendLink((v) => !v)}>
              <span className="block text-xs font-medium">Send my booking link so {first} can pick another time</span>
              <span className="block text-[10px] text-muted">They'll see your open times for the next 30 days.</span>
            </span>
          </label>

          <div className="mt-4 flex items-center gap-2 rounded-lg bg-soft px-3 py-2 text-[11px] text-body">
            <Info className="size-3.5 shrink-0 text-muted" />
            {first} gets her {inRupees(r.price)} back automatically. The slot opens up for others.
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={() => onConfirm(r)}>
              Decline request
            </Button>
          </div>
        </>
      )}
    </Modal>
  )
}
