import { X } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { Dropdown } from '../../../components/ui/Dropdown'
import type { Availability, UnavailableRange } from '../../../store/bookingsStore'

const Card = ({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) => (
  <section className="rounded-xl border border-line bg-white p-4">
    <h3 className="text-sm font-semibold">{title}</h3>
    <p className="mb-3 mt-1 text-xs leading-[18px] text-muted">{desc}</p>
    {children}
  </section>
)

const range = (r: UnavailableRange) => {
  const m = r.from.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
  const a = r.from.getDate()
  const b = r.to.getDate()
  return { month: m, days: a === b ? `${a}` : `${a}–${b}` }
}

/** Right column card 1: list of blocked-out date ranges + "Add unavailable days". */
export function UnavailableCard({
  items,
  onRemove,
  onAdd,
}: {
  items: UnavailableRange[]
  onRemove: (id: string) => void
  onAdd: () => void
}) {
  return (
    <Card title="Unavailable days" desc="No one can book you on these days. If your AI agent is on, it still takes brand calls.">
      <div className="space-y-2">
        {items.map((r) => {
          const { month, days } = range(r)
          return (
            <div key={r.id} className="flex items-center gap-2.5 rounded-lg bg-soft p-2">
              <span className="grid h-9 w-10 place-items-center rounded-md bg-white text-center leading-none">
                <span>
                  <span className="block text-[8px] text-muted">{month}</span>
                  <span className="mt-0.5 block text-[11px] font-semibold">{days}</span>
                </span>
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-xs font-medium">{r.note}</span>
                <span className="text-[10px] text-muted">Unavailable all day</span>
              </span>
              <button aria-label={`Remove ${r.note}`} onClick={() => onRemove(r.id)} className="text-muted hover:text-ink">
                <X className="size-3.5" />
              </button>
            </div>
          )
        })}
      </div>
      <Button variant="outline" size="sm" full className="mt-2.5" onClick={onAdd}>
        Add unavailable days
      </Button>
    </Card>
  )
}

const RECOMMENDED: Availability['rules'] = { breakMins: 15, noticeHours: 24, bookUpToDays: 30 }

/** Right column card 2: the three booking rules, each a small dropdown. */
export function RulesCard({ rules, onChange }: { rules: Availability['rules']; onChange: (r: Availability['rules']) => void }) {
  const pill = 'rounded-md border border-line bg-white px-2.5 py-1 text-xs hover:bg-soft'
  const isDefault = JSON.stringify(rules) === JSON.stringify(RECOMMENDED)
  return (
    <Card title="Booking rules" desc="Recommended settings — most creators keep these.">
      <div className="space-y-3 text-[13px]">
        <Row label="Break between calls">
          <Dropdown
            value={rules.breakMins}
            className={pill}
            menuClassName="left-auto right-0"
            onChange={(v) => onChange({ ...rules, breakMins: v })}
            options={[0, 5, 10, 15, 30].map((v) => ({ value: v, label: v === 0 ? 'No break' : `${v} min` }))}
          />
        </Row>
        <Row label="Notice before a booking">
          <Dropdown
            value={rules.noticeHours}
            className={pill}
            menuClassName="left-auto right-0"
            onChange={(v) => onChange({ ...rules, noticeHours: v })}
            options={[1, 2, 6, 12, 24, 48].map((v) => ({ value: v, label: `${v} ${v === 1 ? 'hour' : 'hours'}` }))}
          />
        </Row>
        <Row label="Book up to">
          <Dropdown
            value={rules.bookUpToDays}
            className={pill}
            menuClassName="left-auto right-0"
            onChange={(v) => onChange({ ...rules, bookUpToDays: v })}
            options={[7, 14, 30, 60, 90].map((v) => ({ value: v, label: `${v} days ahead` }))}
          />
        </Row>
      </div>
      <button
        disabled={isDefault}
        onClick={() => onChange(RECOMMENDED)}
        className="mt-3 text-[11px] font-medium text-body underline-offset-2 hover:underline disabled:cursor-default disabled:no-underline disabled:opacity-50"
      >
        Reset to recommended
      </button>
    </Card>
  )
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-3">
    <span className="text-body">{label}</span>
    {children}
  </div>
)

/** Right column card 3: informational barter-collaboration card. */
export function BarterCard() {
  return (
    <Card
      title="Barter collaborations"
      desc="Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count."
    >
      <p className="flex items-center gap-1.5 text-[11px] font-medium">
        <span className="size-1.5 rounded-full bg-ink" /> Available to you — under 10,000 Instagram followers
      </p>
      <p className="mt-1.5 text-[10px] leading-4 text-muted">
        AI never takes a barter call, even if your AI agent is on. You'll handle those yourself.
      </p>
    </Card>
  )
}
