import { useEffect } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { MobileNav, Sidebar } from './Sidebar'
import { CallNotification } from './CallNotification'
import { useAuth } from '../../store/authStore'
import { useBookings } from '../../store/bookingsStore'

/**
 * Shell for every logged-in page: sidebar on the left, page content on the right.
 * It also acts as a route guard — if you are not signed in you are sent to /signin.
 *
 * DEMO: two timers move the mock "next call" through its phases so a reviewer can see
 * the join-window and live-call states without waiting:
 *   ~12s -> "soon" (10 min before)   ~40s -> "live"
 */
export default function DashboardLayout() {
  const isAuthenticated = useAuth((s) => s.isAuthenticated)
  const setPhase = useBookings((s) => s.setPhase)

  useEffect(() => {
    if (!isAuthenticated) return
    const t1 = setTimeout(() => setPhase('soon'), 12_000)
    const t2 = setTimeout(() => setPhase('live'), 40_000)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      setPhase('scheduled')
    }
  }, [isAuthenticated, setPhase])

  if (!isAuthenticated) return <Navigate to="/signin" replace />

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <MobileNav />
        <main>
          <Outlet />
        </main>
      </div>
      <CallNotification />
    </div>
  )
}
