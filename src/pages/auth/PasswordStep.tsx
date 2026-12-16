import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AuthCard, BackButton, IdentifierChip } from '../../components/layout/AuthCard'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { DEMO, useAuth } from '../../store/authStore'
import { useBookings } from '../../store/bookingsStore'
import { passwordError } from '../../lib/validators'

/**
 * One component, two screens:
 *   mode="login"  -> 3b "Continue with Email (Existing Account)"
 *   mode="signup" -> 3c "Continue with Email (New Account)"
 * They share ~90% of the markup, so a `mode` prop beats copy-pasting a second file.
 */
export default function PasswordStep({ mode }: { mode: 'login' | 'signup' }) {
  const navigate = useNavigate()
  const { identifier, setProfile, login } = useAuth()
  const setSetupDone = useBookings((s) => s.setSetupDone)

  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  // Direct visit without going through step 1 -> send the user back to the start
  if (!identifier) return <Navigate to="/signin" replace />

  const isLogin = mode === 'login'

  const submit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!isLogin) {
      const err = passwordError(password)
      if (err) return setError(err)
    }

    setLoading(true)
    // setTimeout stands in for the network request a real API call would make
    setTimeout(() => {
      setLoading(false)
      if (isLogin) {
        if (password !== DEMO.password) return setError('Incorrect password. Try again or reset it.')
        setProfile({ firstName: 'Aanya', lastName: 'Kapoor', username: 'aanya' })
        setSetupDone(true) // returning creator already configured bookings
        login()
        navigate('/bookings', { replace: true })
      } else {
        navigate('/onboarding/profile')
      }
    }, 700)
  }

  return (
    <AuthCard>
      <BackButton to="/signin" />
      <IdentifierChip value={identifier} onEdit={() => navigate('/signin')} />

      <h1 className="text-lg font-semibold text-[#27272a]">{isLogin ? 'Enter your password' : 'Create a password'}</h1>
      <p className="mb-5 mt-1 text-[13px] text-muted">
        {isLogin ? 'Welcome back! Enter your password to continue.' : "You're creating a new Creators.app account."}
      </p>

      <form onSubmit={submit} noValidate>
        <Input
          size="lg"
          name="password"
          type={show ? 'text' : 'password'}
          placeholder={isLogin ? 'Enter your password' : 'Create a password'}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            setError(null)
          }}
          error={error}
          hint={!isLogin && 'Use 8+ characters with a mix of letters, numbers & symbols.'}
          autoFocus
          right={
            <button
              type="button"
              aria-label={show ? 'Hide password' : 'Show password'}
              onClick={() => setShow((s) => !s)}
              className="text-muted hover:text-ink"
            >
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          }
        />

        {isLogin && (
          <div className="mt-2 text-right">
            <Link to="/forgot-password" className="text-[13px] font-semibold hover:underline">
              Forgot password?
            </Link>
          </div>
        )}

        <Button type="submit" size="lg" full className="mt-5" disabled={!password} loading={loading}>
          {isLogin ? 'Log in' : 'Create Account'}
        </Button>
      </form>
    </AuthCard>
  )
}
