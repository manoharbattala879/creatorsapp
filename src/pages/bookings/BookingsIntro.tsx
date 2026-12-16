import { motion } from 'framer-motion'
import { ArrowUpRight, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { PageHeader } from './PageHeader'

/** Screen C0 (alt): first-time intro — dark hero + 2-step "Get started" checklist. */
export default function BookingsIntro() {
  const navigate = useNavigate()
  const goSetup = () => navigate('/bookings/availability')

  return (
    <div className="py-8 pl-9 pr-10">
      <PageHeader title="Bookings" subtitle="Get booked for 1:1 calls by fans and brands." />

      {/* ---------------- Hero ---------------- */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative mt-5 overflow-hidden rounded-2xl bg-[#151517] px-12 py-12 text-white"
      >
        <div className="relative z-10 max-w-[520px]">
          <p className="text-[9px] font-medium uppercase tracking-[0.18em] text-white/50">Bookings · 1:1 calls</p>
          <h2 className="mt-4 text-[40px] font-bold leading-[1.1] tracking-tight">
            Get paid for your time,
            <br />
            and let brands come to you
          </h2>
          <p className="mt-4 max-w-[430px] text-xs leading-5 text-white/60">
            Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve
            every request.
          </p>
          <Button onClick={goSetup} className="mt-6 h-9 rounded-lg bg-white text-ink hover:bg-white/90">
            Set up bookings <ArrowUpRight className="size-3.5" />
          </Button>
          <p className="mt-3 text-[10px] text-white/40">Takes about 3 minutes. Nothing goes live until you share your link.</p>
        </div>

        {/* decorative rings + floating request card */}
        <div className="pointer-events-none absolute right-0 top-1/2 hidden h-[380px] w-[520px] -translate-y-1/2 md:block" aria-hidden>
          {[380, 280, 190].map((size, i) => (
            <motion.span
              key={size}
              animate={{ scale: [1, 1.04, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 5, repeat: Infinity, delay: i * 0.8, ease: 'easeInOut' }}
              className="absolute left-1/2 top-1/2 rounded-full border border-white/10"
              style={{ width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }}
            />
          ))}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-1/2 top-1/2 w-[190px] -translate-x-1/2 -translate-y-[60%] rounded-xl bg-white p-3 text-ink shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-semibold">Priya Sharma</p>
                <p className="text-[9px] text-muted">Video · 30 min · Thu 4:00 PM</p>
              </div>
              <p className="text-[11px] font-semibold">₹1,500</p>
            </div>
            <div className="mt-3 flex gap-1.5">
              <span className="flex-1 rounded-md py-1 text-center text-[10px] font-medium text-body">Decline</span>
              <span className="flex-1 rounded-md bg-ink py-1 text-center text-[10px] font-medium text-white">Accept</span>
            </div>
          </motion.div>
          <span className="absolute bottom-[96px] left-[58%] flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[9px] text-white/80 backdrop-blur">
            <Sparkles className="size-2.5" /> A brand wants a collab call
          </span>
        </div>
      </motion.section>

      {/* ---------------- Get started checklist ---------------- */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1 }}
        className="mt-4 overflow-hidden rounded-xl border border-line"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-2.5 text-[9px] font-medium uppercase tracking-[0.12em] text-muted">
          <span>Get started · 2 steps · 1 optional</span>
          <span className="normal-case tracking-normal">0 of 2 done</span>
        </div>
        <div className="grid divide-line md:grid-cols-2 md:divide-x">
          <Step n={1} title="Set your hours & prices" body="Pick when people can book you and what each call costs — all on one page.">
            <Button size="sm" onClick={goSetup} className="mt-3 h-8">
              Set hours & prices
            </Button>
          </Step>
          <Step
            n={2}
            title="Let AI take brand calls"
            optional
            body="Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary."
          />
        </div>
      </motion.section>
    </div>
  )
}

function Step({
  n,
  title,
  body,
  optional,
  children,
}: {
  n: number
  title: string
  body: string
  optional?: boolean
  children?: React.ReactNode
}) {
  return (
    <div className="p-5">
      <span className="grid size-5 place-items-center rounded-full border border-line text-[10px] font-medium text-body">{n}</span>
      <p className="mt-2 flex items-center gap-2 text-[13px] font-semibold">
        {title}
        {optional && <span className="rounded bg-soft px-1.5 py-0.5 text-[9px] font-medium text-muted">Optional</span>}
      </p>
      <p className="mt-1 max-w-[380px] text-xs leading-5 text-muted">{body}</p>
      {children}
    </div>
  )
}
