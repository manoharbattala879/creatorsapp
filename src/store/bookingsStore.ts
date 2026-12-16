import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { addDays, atTime } from '../lib/dates'

/* ------------------------------------------------------------------ *
 * Types
 * ------------------------------------------------------------------ */
export type CallType = 'Video' | 'Voice'

export interface CallRequest {
  id: string
  name: string
  handle: string
  type: CallType
  minutes: number
  price: number
  startsAt: Date
  firstTime: boolean
  expiresIn: string // "22h"
  conflicts?: number // other requests asking for the same time slot
  message: string
}

export interface UpcomingCall {
  id: string
  name: string
  type: CallType
  minutes: number
  price: number
  startsAt: Date
}

/** A time slot inside a day, in minutes since midnight (600 = 10:00 AM). */
export interface Slot {
  start: number
  end: number
}
export interface DayHours {
  enabled: boolean
  slots: Slot[]
}
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const
export type DayName = (typeof DAYS)[number]

export interface UnavailableRange {
  id: string
  from: Date
  to: Date
  note: string
}

export interface Availability {
  hours: Record<DayName, DayHours>
  unavailable: UnavailableRange[]
  rules: { breakMins: number; noticeHours: number; bookUpToDays: number }
}

/** 'scheduled' -> 'soon' (join window open, 10 min before) -> 'live' (call started) */
export type CallPhase = 'scheduled' | 'soon' | 'live'

/* ------------------------------------------------------------------ *
 * Mock data. Dates are relative to "today" so the UI never looks stale.
 * ------------------------------------------------------------------ */
const today = new Date()

const initialRequests: CallRequest[] = [
  {
    id: 'r1',
    name: 'Priya Sharma',
    handle: '@priyawellness',
    type: 'Video',
    minutes: 30,
    price: 1500,
    startsAt: atTime(addDays(today, 3), 16),
    firstTime: true,
    expiresIn: '22h',
    conflicts: 1,
    message: "Excited to chat about my wellness routine — first time booking! I'd love tips on building a morning habit.",
  },
  {
    id: 'r2',
    name: 'Rohan Mehta',
    handle: '@rohan.lifts',
    type: 'Voice',
    minutes: 15,
    price: 800,
    startsAt: atTime(addDays(today, 4), 11),
    firstTime: false,
    expiresIn: '30h',
    message: 'Booked 2 calls before — want to go over my training split again.',
  },
]

const initialUpcoming: UpcomingCall[] = [
  { id: 'u1', name: 'Kabir Singh', type: 'Video', minutes: 30, price: 1500, startsAt: atTime(today, 16) },
  { id: 'u2', name: 'Ananya Rao', type: 'Voice', minutes: 15, price: 800, startsAt: atTime(addDays(today, 2), 18) },
  { id: 'u3', name: 'Meera Iyer', type: 'Video', minutes: 30, price: 1500, startsAt: atTime(addDays(today, 5), 12) },
]

const slot = (s: number, e: number): Slot => ({ start: s * 60, end: e * 60 })

export const defaultAvailability = (): Availability => ({
  hours: {
    Monday: { enabled: true, slots: [slot(10, 13), slot(15, 18)] },
    Tuesday: { enabled: true, slots: [slot(10, 13), slot(14, 18)] },
    Wednesday: { enabled: true, slots: [slot(10, 18)] },
    Thursday: { enabled: true, slots: [slot(11, 13), slot(14, 18)] },
    Friday: { enabled: true, slots: [slot(10, 16)] },
    Saturday: { enabled: true, slots: [slot(11, 14)] },
    Sunday: { enabled: false, slots: [] },
  },
  unavailable: [{ id: 'x1', from: addDays(today, 10), to: addDays(today, 13), note: 'Travelling' }],
  rules: { breakMins: 15, noticeHours: 24, bookUpToDays: 30 },
})

/* ------------------------------------------------------------------ *
 * Store
 * ------------------------------------------------------------------ */
interface BookingsState {
  setupDone: boolean // false -> show the first-time intro screen
  requests: CallRequest[]
  upcoming: UpcomingCall[]
  hasDeclined: boolean // after a decline we show the "refunded" summary card
  lastDeclined: CallRequest | null // kept so the toast's "Undo" can restore it
  availability: Availability
  phase: CallPhase
  notificationDismissed: boolean

  setSetupDone: (v: boolean) => void
  acceptRequest: (id: string) => void
  declineRequest: (id: string) => void
  undoDecline: () => void
  cancelAllUpcoming: () => void
  saveAvailability: (a: Availability) => void
  setPhase: (p: CallPhase) => void
  dismissNotification: () => void
}

/** Only `setupDone` is persisted: the rest is mock data (and contains Dates, which JSON can't round-trip). */
export const useBookings = create<BookingsState>()(
  persist(
    (set) => ({
      setupDone: false,
      requests: initialRequests,
      upcoming: initialUpcoming,
      hasDeclined: false,
      lastDeclined: null,
      availability: defaultAvailability(),
      phase: 'scheduled',
      notificationDismissed: false,

      setSetupDone: (v) => set({ setupDone: v }),

      acceptRequest: (id) =>
        set((s) => {
          const r = s.requests.find((x) => x.id === id)
          if (!r) return s
          const call: UpcomingCall = { id: r.id, name: r.name, type: r.type, minutes: r.minutes, price: r.price, startsAt: r.startsAt }
          const upcoming = [...s.upcoming, call].sort((a, b) => +a.startsAt - +b.startsAt)
          return { requests: s.requests.filter((x) => x.id !== id), upcoming }
        }),

      declineRequest: (id) =>
        set((s) => ({
          lastDeclined: s.requests.find((x) => x.id === id) ?? null,
          requests: s.requests.filter((x) => x.id !== id),
          hasDeclined: true,
        })),

      undoDecline: () => set((s) => (s.lastDeclined ? { requests: [s.lastDeclined, ...s.requests], lastDeclined: null } : s)),

      cancelAllUpcoming: () => set({ upcoming: [] }),

      saveAvailability: (a) => set({ availability: a, setupDone: true }),

      setPhase: (phase) => set({ phase, notificationDismissed: false }),
      dismissNotification: () => set({ notificationDismissed: true }),
    }),
    { name: 'creators-bookings', partialize: (s) => ({ setupDone: s.setupDone }) },
  ),
)
