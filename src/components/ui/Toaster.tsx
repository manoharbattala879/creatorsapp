import { AnimatePresence, motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { useToast } from '../../store/toastStore'

/** Renders the global toast queue at the bottom centre of the screen. */
export function Toaster() {
  const { toasts, dismiss } = useToast()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex flex-col items-center gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            className="pointer-events-auto flex items-center gap-2 rounded-lg bg-success px-3.5 py-2.5 text-xs text-white shadow-lg"
          >
            <Check className="size-3.5" />
            <span>
              <b className="font-semibold">{t.message}</b>
              {t.detail && <span className="opacity-90"> · {t.detail}</span>}
            </span>
            {t.actionLabel && (
              <button
                className="ml-2 font-semibold underline underline-offset-2"
                onClick={() => {
                  t.onAction?.()
                  dismiss(t.id)
                }}
              >
                {t.actionLabel}
              </button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
