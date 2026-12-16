import { useState } from 'react'
import { Apple, Smartphone, Mail } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AuthCard } from '../../components/layout/AuthCard'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { DEMO, useAuth } from '../../store/authStore'
import { emailError, formatPhone, phoneError } from '../../lib/validators'

/** Screens 3a: "Sign In or Sign Up (Creator)" — email mode, phone mode, invalid-email error. */
export default function SignIn() {
  const navigate = useNavigate()
  const setIdentifier = useAuth((s) => s.setIdentifier)

  const [mode, setMode] = useState<'email' | 'phone'>('email')
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)

  const switchMode = () => {
    setMode((m) => (m === 'email' ? 'phone' : 'email'))
    setValue('')
    setError(null)
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (mode === 'email') {
      const err = emailError(value)
      if (err) return setError(err)
      const email = value.trim().toLowerCase()
      const exists = email === DEMO.existingEmail
      setIdentifier(email, 'email', !exists)
      // existing account -> ask for password, new account -> create a password
      navigate(exists ? '/signin/password' : '/signup/password')
    } else {
      const err = phoneError(value)
      if (err) return setError(err)
      setIdentifier(`+91 ${value}`, 'phone', true)
      navigate('/verify-otp')
    }
  }

  // Google / Apple are mocked: they behave like a brand-new account
  const social = () => {
    setIdentifier('creator@example.com', 'email', true)
    navigate('/onboarding/profile')
  }

  return (
    <AuthCard>
      <div className="mx-auto size-[72px] rounded-full bg-[#e4e4e7]" aria-hidden />
      <h1 className="mt-6 text-center text-xl font-semibold text-[#27272a]">Welcome to Creators.app</h1>
      <p className="mt-1 text-center text-[13px] text-muted">Please sign in or sign up below.</p>

      <form onSubmit={submit} className="mt-8" noValidate>
        <Input
          size="lg"
          name={mode}
          type={mode === 'email' ? 'email' : 'tel'}
          label={mode === 'email' ? 'Email' : 'Mobile number'}
          labelRight={
            <button
              type="button"
              onClick={switchMode}
              className="flex items-center gap-1.5 text-[13px] font-medium text-body hover:text-ink"
            >
              {mode === 'email' ? <Smartphone className="size-3.5" /> : <Mail className="size-3.5" />}
              {mode === 'email' ? 'Use Mobile Number' : 'Use Email'}
            </button>
          }
          left={mode === 'phone' ? '+91' : undefined}
          placeholder={mode === 'email' ? 'you@email.com' : '00000 00000'}
          value={value}
          onChange={(e) => {
            setValue(mode === 'phone' ? formatPhone(e.target.value) : e.target.value)
            setError(null)
          }}
          error={error}
          autoFocus
        />
        <Button type="submit" size="lg" full className="mt-7" disabled={!value.trim()}>
          {mode === 'email' ? 'Continue with Email' : 'Send Code'}
        </Button>
      </form>

      {/* full-bleed divider: negative margins cancel the card's horizontal padding */}
      <div className="-mx-12 my-[34px] h-px bg-line" />

      <div className="space-y-3">
        <Button variant="outline" full onClick={social} className="h-[42px] bg-[#fafafa] font-semibold">
          <GoogleIcon /> Sign in with Google
        </Button>
        <Button variant="outline" full onClick={social} className="h-[42px] bg-[#fafafa] font-semibold">
          <Apple className="size-[18px] fill-current" /> Sign in with Apple
        </Button>
      </div>
    </AuthCard>
  )
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-4" aria-hidden>
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9.1 3.5l6.8-6.8C35.8 2.4 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"
      />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
      <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 010-9.4l-7.9-6.1a24 24 0 000 21.6l7.9-6.1z" />
      <path
        fill="#34A853"
        d="M24 48c6.2 0 11.4-2 15.2-5.5l-7.5-5.8c-2.1 1.4-4.7 2.3-7.7 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"
      />
    </svg>
  )
}
