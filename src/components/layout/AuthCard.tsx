import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { cn } from '../../lib/cn'

/**
 * White card used by every auth + onboarding step.
 * Two widths exist in the design: 560px (sign in / password / OTP) and 440px (profile).
 */
export function AuthCard({ size = 'lg', children, className }: { size?: 'lg' | 'md'; children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'max-w-[calc(100vw-32px)] rounded-2xl border border-line bg-white shadow-[0_12px_40px_rgba(0,0,0,0.08)]',
        size === 'lg' ? 'w-[560px] px-12 pb-12 pt-12' : 'w-[440px] px-10 pb-12 pt-12',
        className,
      )}
    >
      {children}
    </div>
  )
}

/** Small "←" button shown in the top-left of the card on step 2+ screens. */
export function BackButton({ to }: { to?: string }) {
  const navigate = useNavigate()
  return (
    <button
      type="button"
      aria-label="Go back"
      onClick={() => (to ? navigate(to) : navigate(-1))}
      className="mb-4 -ml-1 grid size-7 place-items-center rounded-md text-body hover:bg-soft"
    >
      <ArrowLeft className="size-4" />
    </button>
  )
}

/** Grey pill showing the email / phone the user typed, with an "Edit" action. */
export function IdentifierChip({ value, onEdit }: { value: string; onEdit: () => void }) {
  return (
    <div className="mb-6 flex h-12 items-center justify-between rounded-lg bg-soft px-4 text-[15px]">
      <span className="truncate">{value}</span>
      <button type="button" onClick={onEdit} className="ml-3 text-xs font-semibold hover:underline">
        Edit
      </button>
    </div>
  )
}
