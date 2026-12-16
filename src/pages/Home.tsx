import { motion } from 'framer-motion'
import { useAuth } from '../store/authStore'
import { cn } from '../lib/cn'
import { PageHeader } from './bookings/PageHeader'

const greeting = (hour: number) => (hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening')

/** A grey pulsing placeholder bar. */
const Bone = ({ className }: { className?: string }) => <div className={cn('animate-pulse rounded-md bg-line/70', className)} />

/**
 * Home: a time-of-day greeting over a skeleton of the dashboard (stat tiles, a list column and a side
 * column). There is no real home data in this app yet, so the skeleton is all the page shows.
 */
export default function Home() {
  const firstName = useAuth((s) => s.profile.firstName) || 'Aanya'

  return (
    <div className="py-8 pl-9 pr-10 max-lg:px-5">
      <PageHeader title={`${greeting(new Date().getHours())}, ${firstName}`} subtitle="Here's what's happening with your page today." />

      <div aria-hidden className="pointer-events-none select-none">
        {/* stat tiles */}
        <div className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i }}
              className="rounded-xl border border-line bg-white p-2.5"
            >
              <div className="rounded-lg bg-soft px-3 py-2.5">
                <Bone className="h-3 w-24" />
                <Bone className="mt-2.5 h-5 w-14" />
              </div>
              <Bone className="mx-1 mb-1 mt-3.5 h-3 w-32" />
            </motion.div>
          ))}
        </div>
        <hr className="mt-6 border-line" />

        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          {/* list column */}
          <div className="min-w-0 space-y-3">
            <Bone className="mb-4 h-3 w-40" />
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + 0.06 * i }}
                className="rounded-xl border border-line bg-white p-5"
              >
                <div className="flex items-start gap-3">
                  <Bone className="size-8 shrink-0 rounded-full" />
                  <div className="flex-1 space-y-2.5">
                    <Bone className="h-3.5 w-40" />
                    <Bone className="h-3 w-3/4" />
                    <Bone className="h-3 w-1/2" />
                  </div>
                  <Bone className="hidden h-8 w-20 rounded-lg sm:block" />
                </div>
              </motion.div>
            ))}
          </div>

          {/* side column */}
          <div className="space-y-3">
            {[0, 1].map((i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + 0.06 * i }}
                className="rounded-xl border border-line bg-white p-5"
              >
                <Bone className="h-3.5 w-28" />
                <Bone className="mt-3.5 h-3 w-full" />
                <Bone className="mt-2.5 h-3 w-2/3" />
                <Bone className="mt-5 h-8 w-full rounded-lg" />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
