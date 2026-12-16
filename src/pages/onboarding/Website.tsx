import { motion } from 'framer-motion'
import { Check, Link2, Lock, ShoppingBag, BadgeCheck } from 'lucide-react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { WEBSITE_COLORS, WEBSITE_FONTS, useAuth } from '../../store/authStore'
import { cn } from '../../lib/cn'

/**
 * Screen 3g: "Here's your website" — live preview + customise panel.
 * Picking a colour / font updates the preview instantly because both the preview and the
 * picker read the same values from the auth store (single source of truth).
 */
export default function Website() {
  const navigate = useNavigate()
  const { identifier, profile, colorId, fontId, setTheme, login } = useAuth()

  if (!identifier) return <Navigate to="/signin" replace />

  const color = WEBSITE_COLORS.find((c) => c.id === colorId)!.value
  const font = WEBSITE_FONTS.find((f) => f.id === fontId)!.family

  const finish = () => {
    login()
    navigate('/bookings', { replace: true })
  }

  return (
    <div className="min-h-screen bg-white pb-16">
      <motion.header initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pt-12 text-center">
        <h1 className="text-xl font-bold">Here's your website</h1>
        <p className="mt-1 text-xs text-muted">Preview and customize the look — you can always change this later.</p>
      </motion.header>

      <div className="mx-auto mt-6 grid max-w-[1340px] gap-6 px-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        {/* ------------ Left: live preview ------------ */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
          <Preview
            name={`${profile.firstName} ${profile.lastName}`}
            username={profile.username}
            photo={profile.photo}
            color={color}
            font={font}
          />
          <div className="mt-5 flex gap-3">
            <Button variant="brand" size="md" onClick={finish} style={{ background: color }}>
              Complete Building the Website
            </Button>
            <Button variant="outline" size="md" onClick={finish}>
              Skip to Dashboard
            </Button>
          </div>
        </motion.div>

        {/* ------------ Right: customise ------------ */}
        <motion.aside initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }} className="space-y-4">
          <section className="rounded-xl border border-line bg-white p-5">
            <h2 className="text-sm font-semibold">Make it yours</h2>
            <p className="mt-0.5 text-xs text-muted">Pick a look for your site. You can change this anytime.</p>

            <p className="mb-2 mt-4 text-[11px] font-medium text-body">Color</p>
            <div className="flex gap-4" role="radiogroup" aria-label="Colour">
              {WEBSITE_COLORS.map((c) => (
                <button
                  key={c.id}
                  role="radio"
                  aria-checked={c.id === colorId}
                  onClick={() => setTheme({ colorId: c.id })}
                  className="flex flex-col items-center gap-1"
                >
                  <span
                    className={cn('size-6 rounded-full ring-offset-2 transition-shadow', c.id === colorId && 'ring-2 ring-ink')}
                    style={{ background: c.value }}
                  />
                  <span className="text-[10px] text-muted">{c.label}</span>
                </button>
              ))}
            </div>

            <p className="mb-2 mt-5 text-[11px] font-medium text-body">Font</p>
            <div className="space-y-1.5" role="radiogroup" aria-label="Font">
              {WEBSITE_FONTS.map((f) => (
                <button
                  key={f.id}
                  role="radio"
                  aria-checked={f.id === fontId}
                  onClick={() => setTheme({ fontId: f.id })}
                  className={cn(
                    'flex h-9 w-full items-center gap-2 rounded-lg border px-3 text-left text-xs transition-colors',
                    f.id === fontId ? 'border-ink bg-soft' : 'border-line hover:bg-soft',
                  )}
                >
                  <span style={{ fontFamily: f.family }} className="text-sm font-semibold">
                    Aa
                  </span>
                  <span style={{ fontFamily: f.family }}>{f.label}</span>
                  {f.id === fontId && <Check className="ml-auto size-3.5" />}
                </button>
              ))}
            </div>
          </section>

          <ul className="space-y-3 rounded-xl border border-line bg-white p-5 text-xs text-body">
            {[
              [Lock, 'Post exclusive content for your subscribers'],
              [ShoppingBag, 'Sell memberships & one-off unlocks'],
              [Link2, 'Replace every other bio link with this one'],
            ].map(([Icon, text]) => {
              const I = Icon as typeof Lock
              return (
                <li key={text as string} className="flex items-center gap-2.5">
                  <I className="size-3.5 text-muted" /> {text as string}
                </li>
              )
            })}
          </ul>
        </motion.aside>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * The mini "browser window" that previews the creator's public page.
 * ------------------------------------------------------------------ */
function Preview({
  name,
  username,
  photo,
  color,
  font,
}: {
  name: string
  username: string
  photo: string | null
  color: string
  font: string
}) {
  const display = name.trim() || 'Maya Chen'
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-[#f4f4f5] shadow-sm" style={{ fontFamily: font }}>
      {/* browser chrome */}
      <div className="flex items-center gap-3 border-b border-line bg-white px-4 py-2.5">
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-2.5 rounded-full bg-[#d4d4d8]" />
          ))}
        </div>
        <div className="mx-auto w-64 rounded-md bg-soft py-1 text-center text-[10px] text-muted">creators.app/{username || 'aanya'}</div>
      </div>

      <div data-lenis-prevent className="grid max-h-[640px] grid-cols-[230px_1fr] gap-5 overflow-y-auto bg-white p-5">
        {/* profile column */}
        <div>
          {/* banner + avatar that overlaps its bottom edge */}
          <div className="relative">
            <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-[#d9d4f7] to-[#f6d6c9]" />
            <div className="absolute -bottom-6 left-3 size-14 overflow-hidden rounded-full border-[3px] border-white bg-soft">
              {photo ? (
                <img src={photo} alt="" className="size-full object-cover" />
              ) : (
                <div className="grid size-full place-items-center text-lg font-bold text-body">{display[0]}</div>
              )}
            </div>
          </div>
          <p className="mt-9 flex items-center gap-1 text-sm font-semibold">
            {display} <BadgeCheck className="size-4" style={{ color }} />
          </p>
          <p className="mt-1 text-[11px] leading-4 text-muted">
            Wellness creator. Slow mornings, honest routines and weekly live sessions.
          </p>
          <div className="mt-3 flex gap-2">
            <span className="rounded-md px-3 py-1.5 text-[10px] font-medium text-white" style={{ background: color }}>
              Subscribe
            </span>
            <span className="rounded-md border border-line px-3 py-1.5 text-[10px] font-medium">Message</span>
          </div>
          <p className="mb-2 mt-5 text-[10px] font-semibold uppercase tracking-wider text-muted">Highlights</p>
          <div className="flex gap-2">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="size-9 rounded-full bg-soft" />
            ))}
          </div>
        </div>

        {/* content column */}
        <div className="min-w-0">
          <div className="mb-3 flex gap-4 border-b border-line text-[11px]">
            {['Posts', 'Explore', 'Shop'].map((t, i) => (
              <span
                key={t}
                className={cn('pb-2', i === 0 ? 'border-b-2 font-semibold' : 'text-muted')}
                style={i === 0 ? { borderColor: color } : undefined}
              >
                {t}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2 row-span-2 aspect-[4/3] rounded-lg bg-[#e4e4e7]" />
            <div className="rounded-lg bg-[#e4e4e7]" />
            <div className="rounded-lg bg-[#e4e4e7]" />
          </div>

          <div className="mt-4 rounded-xl p-4 text-white" style={{ background: color }}>
            <p className="text-[9px] font-semibold uppercase tracking-widest opacity-80">Live Q&A · Sat 7 PM</p>
            <p className="mt-1 text-sm font-semibold leading-5">Building a Slow Morning Routine</p>
            <span className="mt-3 inline-block rounded-md bg-white px-3 py-1.5 text-[10px] font-semibold text-ink">Reserve a spot</span>
          </div>

          <p className="mb-2 mt-5 text-[10px] font-semibold uppercase tracking-wider text-muted">Ticket options</p>
          {[
            ['Monthly membership', '₹499'],
            ['One-off unlock', '₹149'],
          ].map(([t, p]) => (
            <div key={t} className="mb-2 flex items-center justify-between rounded-lg border border-line px-3 py-2.5">
              <div>
                <p className="text-xs font-medium">{t}</p>
                <p className="text-[11px] text-muted">{p}</p>
              </div>
              <span className="rounded-md px-3 py-1.5 text-[10px] font-medium text-white" style={{ background: color }}>
                Subscribe
              </span>
            </div>
          ))}
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="aspect-square rounded-lg bg-[#e4e4e7]" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
