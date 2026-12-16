import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  BookOpen,
  CalendarClock,
  ChevronRight,
  ChevronsUpDown,
  Handshake,
  Home,
  MessageCircle,
  LogOut,
  MessageSquareDashed,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { useAuth } from '../../store/authStore'
import { useBookings } from '../../store/bookingsStore'
import { cn } from '../../lib/cn'

interface Item {
  label: string
  to: string
  icon: LucideIcon
  badge?: number
}
const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Home', to: '/home', icon: Home },
      { label: 'Bookings', to: '/bookings', icon: CalendarClock },
      { label: 'Messages', to: '/messages', icon: MessageCircle },
      { label: 'Analytics', to: '/analytics', icon: BarChart3 },
    ],
  },
  {
    title: 'Main',
    items: [
      { label: 'Brands & Work', to: '/brands', icon: Handshake, badge: 3 },
      { label: 'DM Automation', to: '/dm-automation', icon: MessageSquareDashed },
      { label: 'Scheduling Posts', to: '/scheduling', icon: CalendarClock },
    ],
  },
  {
    title: 'More',
    items: [
      { label: 'Wallet & Earnings', to: '/wallet', icon: Wallet },
      { label: 'Learn & Earn', to: '/learn', icon: BookOpen },
    ],
  },
]

/** Left navigation of the creator dashboard (264px wide, sticky so it stays while the page scrolls). */
export function Sidebar() {
  const { profile, identifier, logout } = useAuth()
  const setSetupDone = useBookings((s) => s.setSetupDone)
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const first = profile.firstName || 'Aanya'
  const last = profile.lastName || 'Kapoor'
  const initials = (first[0] + (last[0] ?? '')).toUpperCase()
  const handle = profile.username || 'aanya'

  return (
    <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col border-r border-line bg-[#f7f7f8] px-5 pb-4 pt-6 lg:flex">
      <div className="flex items-center gap-2.5 px-1">
        <span className="size-5 rounded-[5px] bg-ink" />
        <span className="text-[15px] font-semibold">Creators.app</span>
      </div>

      <p className="mb-2 mt-5 px-1 text-[10px] font-medium uppercase tracking-[0.1em] text-muted">Your website</p>
      <button className="flex h-[52px] items-center gap-2.5 rounded-lg border border-line bg-white px-3 text-left text-xs">
        <span className="grid size-6 place-items-center rounded-full bg-ink text-[9px] font-semibold text-white">{initials}</span>
        <span className="flex-1 truncate">creators.app/{handle}</span>
        <ChevronRight className="size-3.5 text-muted" />
      </button>

      <nav className="mt-6 flex-1 space-y-5 overflow-y-auto" data-lenis-prevent>
        {GROUPS.map((g) => (
          <div key={g.title}>
            <p className="mb-2 px-1 text-[10px] font-medium uppercase tracking-[0.1em] text-muted">{g.title}</p>
            {g.items.map(({ label, to, icon: Icon, badge }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cn(
                    'mb-1 flex h-10 items-center gap-3 rounded-lg border px-3 text-sm transition-colors',
                    isActive
                      ? 'border-line bg-white font-semibold shadow-[0_1px_2px_rgba(0,0,0,.04)]'
                      : 'border-transparent text-body hover:bg-black/[0.04]',
                  )
                }
              >
                <Icon className="size-4" />
                <span className="flex-1">{label}</span>
                {badge && (
                  <span className="grid size-[18px] place-items-center rounded-full bg-danger text-[10px] font-semibold text-white">
                    {badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* user footer: click to open a tiny menu with "Sign out" (also resets the demo) */}
      <div className="relative">
        {menu && (
          <button
            onClick={() => {
              logout()
              setSetupDone(false)
              navigate('/')
            }}
            className="absolute inset-x-0 bottom-full mb-2 flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-3 text-[13px] shadow-lg hover:bg-soft"
          >
            <LogOut className="size-4" /> Sign out
          </button>
        )}
        <button
          onClick={() => setMenu((m) => !m)}
          className="flex w-full items-center gap-2 rounded-lg px-1 py-1.5 text-left hover:bg-black/[0.04]"
        >
          <span className="grid size-8 place-items-center rounded-full bg-ink text-[11px] font-semibold text-white">{initials}</span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[13px] font-medium">
              {first} {last}
            </span>
            <span className="block truncate text-[11px] text-muted">{identifier.includes('@') ? identifier : 'aanya@example.com'}</span>
          </span>
          <ChevronsUpDown className="size-3.5 text-muted" />
        </button>
      </div>
    </aside>
  )
}
