import { AnimatePresence, motion } from 'framer-motion'
import { useLocation, useOutlet } from 'react-router-dom'
import { LandingContent } from '../../pages/Landing'

/**
 * Layout route for every auth/onboarding step.
 *
 * In Figma each screen is "a card floating over the blurred landing page", so we
 * render the landing page ONCE behind everything and only swap the card.
 * `useOutlet()` + `key={pathname}` + AnimatePresence(mode="wait") gives a clean
 * "old card fades out, new card fades in" transition between steps.
 */
export default function AuthLayout() {
  const outlet = useOutlet()
  const { pathname } = useLocation()

  return (
    <div className="relative h-screen overflow-hidden">
      {/* blurred, non-interactive copy of the landing page */}
      <div aria-hidden className="pointer-events-none h-full select-none blur-[5px]">
        <LandingContent interactive={false} />
      </div>
      <div className="absolute inset-0 bg-white/65" />

      <div className="absolute inset-0 grid place-items-center overflow-y-auto p-4" data-lenis-prevent>
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {outlet}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
