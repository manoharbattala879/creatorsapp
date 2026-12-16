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
 *  - `placement="top"` pins the dialog's top edge instead of centring it, so a dialog whose content
 *    grows (e.g. a summary line appearing) doesn't push what's already on screen up and down.
 */
interface Props {
  open: boolean
  onClose: () => void
  children: ReactNode
  className?: string
  dismissable?: boolean
  placement?: 'center' | 'top'
}

export function Modal({ open, onClose, children, className, dismissable = true, placement = 'center' }: Props) {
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
          className={cn(
            'fixed inset-0 z-50 grid bg-black/40 p-4',
            placement === 'top' ? 'items-start justify-items-center pt-[10vh]' : 'place-items-center',
          )}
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
            className={cn(
              'overflow-y-auto rounded-2xl bg-white shadow-2xl',
              placement === 'top' ? 'max-h-[calc(90vh-1rem)]' : 'max-h-[92vh]',
              className,
            )}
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
