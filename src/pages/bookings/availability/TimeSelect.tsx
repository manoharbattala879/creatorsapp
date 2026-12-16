import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown } from 'lucide-react'
import { fmtMinutes } from '../../../lib/dates'
import { cn } from '../../../lib/cn'

export interface TimeOption {
  value: number // minutes since midnight
  label: string
  /** Greyed out and not selectable (e.g. the time is already covered by another slot). */
  disabled?: boolean
  /** Small right-aligned note on a disabled row, e.g. "In use". */
  hint?: string
}

interface Props {
  value: number
  options: TimeOption[]
  onChange: (v: number) => void
  ariaLabel: string
}

/**
 * Pill-shaped time picker used inside the slot editor: a trigger button that opens a rounded
 * list of times. Unavailable times stay visible but greyed out, with a footnote explaining why.
 */
export function TimeSelect({ value, options, onChange, ariaLabel }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  // close when clicking anywhere outside
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  // when the list opens, scroll so the selected time sits in the middle of the visible rows
  useLayoutEffect(() => {
    if (!open) return
    const list = listRef.current
    const current = list?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (list && current) list.scrollTop = current.offsetTop - (list.clientHeight - current.offsetHeight) / 2
  }, [open])

  return (
    <div
      ref={ref}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation()
          setOpen(false)
        }
      }}
    >
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-[30px] items-center gap-1.5 rounded-lg border border-line bg-white pl-2.5 pr-2 text-[13px] outline-none transition-colors hover:border-ink/30 focus-visible:border-ink aria-expanded:border-ink"
      >
        <span className="whitespace-nowrap">{options.find((o) => o.value === value)?.label ?? fmtMinutes(value)}</span>
        <ChevronDown className="size-3.5 text-muted" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className="absolute left-0 top-full z-40 mt-1.5 w-[172px] overflow-hidden rounded-xl border border-line bg-white shadow-xl"
          >
            <ul ref={listRef} role="listbox" data-lenis-prevent className="relative max-h-[192px] overflow-y-auto p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {options.map((o) => {
                const selected = o.value === value
                return (
                  <li key={o.value}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      aria-disabled={o.disabled}
                      disabled={o.disabled}
                      onClick={() => {
                        onChange(o.value)
                        setOpen(false)
                      }}
                      className={cn(
                        'flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-[7px] text-left text-[13px]',
                        o.disabled ? 'cursor-not-allowed text-muted/60' : 'hover:bg-soft',
                        selected && 'bg-soft font-medium',
                      )}
                    >
                      {o.label}
                      {o.disabled && o.hint ? (
                        <span className="text-[10px] font-normal">{o.hint}</span>
                      ) : (
                        selected && <Check className="size-3.5" />
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
            <p className="border-t border-line px-3 py-2 text-[10px] leading-[14px] text-muted">
              Times already in your hours are greyed out.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
