import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { AuthCard, BackButton, IdentifierChip } from '../../components/layout/AuthCard'
import { Button } from '../../components/ui/Button'
import { useAuth } from '../../store/authStore'
import { useToast } from '../../store/toastStore'

/**
 * Forgot-password flow (two screens):
 *   step="request" -> 3b-recovery-1 "Reset your password" + Send Reset Link
 *   step="sent"    -> 3b-recovery-2 "Check your inbox"
 */
export default function ForgotPassword({ step }: { step: 'request' | 'sent' }) {
  const navigate = useNavigate()
  const identifier = useAuth((s) => s.identifier)
  const push = useToast((s) => s.push)
  const [loading, setLoading] = useState(false)

  if (!identifier) return <Navigate to="/signin" replace />

  const send = () => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      navigate('/forgot-password/sent')
    }, 700)
  }

  return (
    <AuthCard>
      <BackButton to={step === 'request' ? '/signin/password' : '/forgot-password'} />
      <IdentifierChip value={identifier} onEdit={() => navigate('/signin')} />

      {step === 'request' ? (
        <>
          <h1 className="text-lg font-semibold text-[#27272a]">Reset your password</h1>
          <p className="mb-5 mt-1 text-[13px] text-muted">We'll send a reset link to the email above.</p>
          <Button size="lg" full loading={loading} onClick={send}>
            Send Reset Link
          </Button>
        </>
      ) : (
        <>
          <h1 className="text-lg font-semibold text-[#27272a]">Check your inbox</h1>
          <p className="mb-5 mt-1 text-[13px] text-muted">We've sent a password reset link to {identifier}.</p>
          <Button size="lg" full onClick={() => navigate('/signin/password')}>
            Back to Log in
          </Button>
          <p className="mt-4 text-center text-[13px] text-muted">
            Didn't get it?{' '}
            <button
              className="font-semibold text-ink hover:underline"
              onClick={() => push({ message: 'Reset link sent again', tone: 'success' })}
            >
              Resend link
            </button>
          </p>
        </>
      )}
    </AuthCard>
  )
}
