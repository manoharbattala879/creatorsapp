import { motion, useScroll, useTransform } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useRef } from 'react'
import { Button } from '../components/ui/Button'
import { cn } from '../lib/cn'

/**
 * The "Lo-Fi Dummy" landing page from Figma.
 * It is exported as <LandingContent /> so the auth screens can reuse it as their
 * blurred background (in Figma every auth screen sits on top of this page).
 *
 * Scroll animation (Lenis + Framer Motion):
 *  - the nav gets a bottom border once the page scrolls
 *  - the hero image moves slightly slower than the page (parallax via useTransform)
 *  - the feature cards below fade/slide in when they enter the viewport (whileInView)
 */
export function LandingContent({ interactive = true }: { interactive?: boolean }) {
  const navigate = useNavigate()
  const heroRef = useRef<HTMLDivElement>(null)

  const { scrollY } = useScroll()
  const navBorder = useTransform(scrollY, [0, 60], [0, 1])

  // progress of the hero section leaving the screen: 0 -> 1
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 80])

  const goSignIn = () => interactive && navigate('/signin')

  return (
    <div className="min-h-screen bg-canvas">
      {/* ---------- Nav ---------- */}
      <header className="sticky top-0 z-20 bg-canvas/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6">
          <div className="h-3.5 w-28 rounded-sm bg-[#d4d4d8]" aria-label="Logo placeholder" />
          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-6 text-[11px] text-muted md:flex">
            {['Nav 1', 'Nav 2', 'Nav 3', 'Nav 4'].map((n) => (
              <span key={n}>{n}</span>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <button onClick={goSignIn} className="text-[11px] text-body hover:text-ink">
              Sign in
            </button>
            <Button size="sm" onClick={goSignIn} className="h-[30px] rounded-md px-3 text-[11px]">
              Get started as a Creator
            </Button>
          </div>
        </div>
        <motion.div style={{ opacity: navBorder }} className="h-px bg-line" />
      </header>

      {/* ---------- Hero ---------- */}
      <section ref={heroRef} className="mx-auto flex max-w-[1440px] flex-col items-center px-6 pb-24 pt-[100px] text-center">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[10px] font-medium uppercase tracking-[0.22em] text-muted"
        >
          Placeholder eyebrow text
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="mt-5 max-w-[700px] text-5xl font-bold leading-[1.25] tracking-tight text-[#27272a]"
        >
          Lo-Fi Dummy Headline Goes Here
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="mt-4 max-w-[560px] text-sm leading-5 text-muted"
        >
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="mt-6 flex gap-2.5"
        >
          <Button size="sm" onClick={goSignIn} className="h-7 rounded-md bg-[#3f3f46] px-3.5 text-[10px]">
            Get Started
          </Button>
          <Button size="sm" variant="outline" className="h-7 rounded-md px-3.5 text-[10px]">
            Learn More
          </Button>
        </motion.div>

        <motion.div
          style={{ y: imageY }}
          className="mt-8 grid h-[460px] w-full max-w-[1000px] place-items-center rounded-sm bg-[#d9d9d9] text-[9px] tracking-[0.2em] text-muted"
        >
          IMAGE PLACEHOLDER
        </motion.div>
      </section>

      {/* ---------- Extra scroll section (shows the whileInView reveal) ---------- */}
      <section className="mx-auto grid max-w-[1000px] grid-cols-3 gap-6 px-6 pb-32">
        {['Feature one', 'Feature two', 'Feature three'].map((title, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className={cn('rounded-lg border border-line bg-white p-6')}
          >
            <div className="mb-4 h-24 rounded bg-[#e4e4e7]" />
            <p className="text-sm font-semibold">{title}</p>
            <p className="mt-1 text-xs leading-5 text-muted">Placeholder description for this lo-fi feature block.</p>
          </motion.div>
        ))}
      </section>
    </div>
  )
}

export default function Landing() {
  return <LandingContent />
}
