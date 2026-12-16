import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'
import { AuthCard, BackButton } from '../../components/layout/AuthCard'
import { Button } from '../../components/ui/Button'
import { DEMO, useAuth } from '../../store/authStore'
import { cn } from '../../lib/cn'

const LENGTH = 6

/** Screen 3e: OTP verification — 6 boxes, resend countdown, incorrect-code error. */
export default function VerifyOtp() {
  const navigate = useNavigate()
  const identifier = useAuth((s) => s.identifier)

  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(''))
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)
  const [seconds, setSeconds] = useState(30)
  const refs = useRef<(HTMLInputElement | null)[]>([])

  // one-second countdown for "Resend in 00:30"
  useEffect(() => {
    if (seconds === 0) return
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds])

  if (!identifier) return <Navigate to="/signin" replace />

  const code = digits.join('')

  const setDigit = (i: number, value: string) => {
    const v = value.replace(/\D/g, '')
    setError(false)
    // pasting a full code into any box fills all boxes
    if (v.length > 1) {
      const next = v.slice(0, LENGTH).split('')
      setDigits(Array.from({ length: LENGTH }, (_, k) => next[k] ?? ''))
      refs.current[Math.min(next.length, LENGTH - 1)]?.focus()
      return
    }
    setDigits((d) => d.map((x, k) => (k === i ? v : x)))
    if (v && i < LENGTH - 1) refs.current[i + 1]?.focus()
  }

  const onKeyDown = (i: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus()
  }

  const verify = () => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      if (code === DEMO.otp) navigate('/onboarding/profile')
      else setError(true)
    }, 600)
  }

  const resend = () => {
    setSeconds(30)
    setDigits(Array(LENGTH).fill(''))
    setError(false)
    refs.current[0]?.focus()
  }

  return (
    <AuthCard>
      <BackButton to="/signin" />
      <h1 className="text-lg font-semibold text-[#27272a]">Enter verification code</h1>
      <p className="mb-6 mt-1 text-[13px] text-muted">We sent a 6-digit code to {identifier}.</p>

      <div className="flex justify-between gap-3">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el
            }}
            value={d}
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={`Digit ${i + 1}`}
            onChange={(e) => setDigit(i, e.target.value)}
            onKeyDown={(e) => onKeyDown(i, e)}
            onFocus={(e) => e.target.select()}
            autoFocus={i === 0}
            className={cn(
              'h-14 min-w-0 flex-1 rounded-lg border bg-white text-center text-lg font-medium outline-none transition-shadow',
              'focus:ring-2 focus:ring-ink/10',
              error ? 'border-danger text-danger' : 'border-line focus:border-ink/40',
            )}
          />
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-3 flex items-center gap-1 text-xs text-danger">
          <AlertCircle className="size-3.5" /> That code didn't match. Try again.
        </p>
      )}

      <Button size="lg" full className="mt-6" disabled={code.length < LENGTH} loading={loading} onClick={verify}>
        Verify
      </Button>

      <p className="mt-4 text-center text-[13px] text-muted">
        Didn't get a code?{' '}
        {seconds > 0 ? (
          <span>Resend in 00:{String(seconds).padStart(2, '0')}</span>
        ) : (
          <button onClick={resend} className="font-semibold text-ink hover:underline">
            Resend code
          </button>
        )}
      </p>
    </AuthCard>
  )
}
