import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Lightbulb, X } from 'lucide-react'

/**
 * Not part of the Figma design: a tiny floating helper so a reviewer can trigger
 * every state (errors, OTP, etc.) without reading the code. Remove <DemoHint /> in
 * App.tsx to hide it.
 */
const HINTS: Record<string, string> = {
  '/signin':
    'Use aanya@example.com for the "existing account" path; any other email creates a new account. Try "abc" for the invalid-email error. "Use Mobile Number" switches to the phone/OTP flow.',
  '/signin/password': 'Correct password: Creators@123. Anything else shows the incorrect-password error.',
  '/signup/password': 'Try "weak123" for the weak-password error, then something like Strong@2026.',
  '/verify-otp': 'Correct code: 482916. Any other 6 digits shows the incorrect-code error.',
  '/onboarding/profile':
    'Username "aanya" is taken. Upload a JPG/PNG under 5 MB. A file whose name contains "fail" simulates an upload failure.',
}

export function DemoHint() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const hint = HINTS[pathname]
  if (!hint) return null
  return (
    <div className="fixed bottom-4 left-4 z-40 max-w-[280px] text-xs">
      {open ? (
        <div className="rounded-xl border border-line bg-white p-3 shadow-lg">
          <div className="mb-1 flex items-center justify-between font-semibold">
            Demo hint
            <button aria-label="Close hint" onClick={() => setOpen(false)}>
              <X className="size-3.5" />
            </button>
          </div>
          <p className="leading-relaxed text-body">{hint}</p>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 font-medium shadow-sm hover:bg-soft"
        >
          <Lightbulb className="size-3.5" /> Demo hint
        </button>
      )}
    </div>
  )
}
