import { useLocation } from 'react-router-dom'
import { PageHeader } from './bookings/PageHeader'

/** Sidebar items that have no design in the assignment point here. */
export default function ComingSoon() {
  const { pathname } = useLocation()
  const title = pathname
    .slice(1)
    .split('-')
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ')
  return (
    <div className="px-8 py-8">
      <PageHeader title={title} subtitle="This page isn't part of the assignment screens." />
      <div className="mt-6 grid h-64 place-items-center rounded-xl border border-dashed border-line text-xs text-muted">Coming soon</div>
    </div>
  )
}
