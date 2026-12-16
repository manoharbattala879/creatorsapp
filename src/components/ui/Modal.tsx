import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { getLenis } from '../../lib/lenis'
import { cn } from '../../lib/cn'

/**
 * Accessible-enough modal used by every dialog in the app.
 *  - Rendered in a portal so it always sits above the page.
 *  - AnimatePresence lets the exit animation play before unmounting.
 *  - While open we pause Lenis (smooth scroll) and close on Escape.
 *  - `data-lenis-prevent` lets long modal content scroll natively.
 */
interface Props {
  open: boolean
  onClose: () => void
  children: ReactNode
  className?: string
  dismissable?: boolean
}

export function Modal({ open, onClose, children, className, dismissable = true }: Props) {
  useEffect(() => {
    if (!open) return
    getLenis()?.stop()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dismissable && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      getLenis()?.start()
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose, dismissable])

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onMouseDown={(e) => e.target === e.currentTarget && dismissable && onClose()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            data-lenis-prevent
            className={cn('max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl', className)}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
