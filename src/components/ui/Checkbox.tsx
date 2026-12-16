import { Check } from 'lucide-react'
import { cn } from '../../lib/cn'

/** Square black checkbox used in availability rows, copy popover and decline modal. */
interface Props {
  checked: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
  label?: string
  className?: string
}
export function Checkbox({ checked, onChange, disabled, label, className }: Props) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'grid size-4 shrink-0 place-items-center rounded-[4px] border transition-colors',
        checked ? 'border-ink bg-ink text-white' : 'border-line bg-white',
        disabled && 'cursor-not-allowed opacity-50',
        className,
      )}
    >
      {checked && <Check className="size-3" strokeWidth={3} />}
    </button>
  )
}
