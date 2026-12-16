import { useBookings } from '../../store/bookingsStore'
import BookingsIntro from './BookingsIntro'
import BookingsDashboard from './BookingsDashboard'

/**
 * /bookings decides which of two designs to show:
 *  - first-time creator (availability never saved) -> the intro / "Get started" screen (C0 alt)
 *  - everyone else                                  -> the calls dashboard (C1, C48, C50 ...)
 */
export default function BookingsPage() {
  const setupDone = useBookings((s) => s.setupDone)
  return setupDone ? <BookingsDashboard /> : <BookingsIntro />
}
