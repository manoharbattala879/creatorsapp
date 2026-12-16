import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '../../lib/cn'

/**
 * A small custom select (button + popover list). Native <select> can't be styled to
 * match the design, so we build our own. Used for booking rules and time pickers.
 */
export interface Option<T> {
  value: T
  label: string
}
interface Props<T> {
  value: T
  options: Option<T>[]
  onChange: (v: T) => void
  className?: string
  menuClassName?: string
  chevron?: boolean
  ariaLabel?: string
}

export function Dropdown<T extends string | number>({
  value,
  options,
  onChange,
  className,
  menuClassName,
  chevron = true,
  ariaLabel,
}: Props<T>) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const selected = options.find((o) => o.value === value)

  // close when clicking anywhere outside
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn('flex items-center gap-1.5 text-left', className)}
      >
        <span>{selected?.label}</span>
        {chevron && <ChevronDown className="size-3.5 text-muted" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            data-lenis-prevent
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className={cn(
              'absolute left-0 z-30 mt-1 max-h-48 min-w-full overflow-y-auto rounded-lg border border-line bg-white p-1 shadow-lg',
              menuClassName,
            )}
          >
            {options.map((o) => (
              <li key={String(o.value)}>
                <button
                  type="button"
                  role="option"
                  aria-selected={o.value === value}
                  onClick={() => {
                    onChange(o.value)
                    setOpen(false)
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-left text-xs hover:bg-soft',
                    o.value === value && 'bg-soft font-medium',
                  )}
                >
                  {o.label}
                  {o.value === value && <Check className="size-3" />}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
