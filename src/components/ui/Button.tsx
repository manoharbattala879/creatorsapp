import type { ButtonHTMLAttributes } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/cn'

/**
 * One Button for the whole app. Look is controlled by two props:
 *  - variant: colour treatment (primary = black, outline, danger, brand, ghost)
 *  - size:    sm / md / lg heights taken from the Figma buttons
 * `loading` swaps the label for a spinner and blocks clicks (used for async mock calls).
 */
type Variant = 'primary' | 'outline' | 'danger' | 'brand' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  full?: boolean
}

const variants: Record<Variant, string> = {
  primary: 'bg-ink text-white hover:bg-black/85 disabled:bg-disabled disabled:text-white/90',
  outline: 'bg-white text-ink border border-line hover:bg-soft disabled:text-muted',
  danger: 'bg-danger text-white hover:bg-danger/90 disabled:bg-disabled',
  brand: 'bg-brand text-white hover:bg-brand/90 disabled:bg-disabled',
  ghost: 'bg-transparent text-body hover:bg-soft',
}
const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-xs rounded-lg',
  md: 'h-10 px-4 text-sm rounded-lg',
  lg: 'h-12 px-5 text-[15px] rounded-lg',
}

export function Button({ variant = 'primary', size = 'md', loading, full, className, children, disabled, ...rest }: Props) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        full && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-label="Loading" /> : children}
    </button>
  )
}
