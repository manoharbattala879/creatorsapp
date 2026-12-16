import { useRef, useState } from 'react'
import { AlertCircle, Plus, TriangleAlert, User } from 'lucide-react'
import { Navigate, useNavigate } from 'react-router-dom'
import { AuthCard } from '../../components/layout/AuthCard'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { DEMO, useAuth } from '../../store/authStore'
import { cn } from '../../lib/cn'
import { CropModal } from './CropModal'

const MAX_MB = 5

/**
 * Screens 3f: "Complete your profile".
 * Handles: empty/filled form, photo upload + crop, and every error state from the
 * "Fallback States" row (missing photo, bad file, too large, upload failed, username taken).
 */
export default function Profile() {
  const navigate = useNavigate()
  const { identifier, profile, setProfile } = useAuth()

  const [first, setFirst] = useState(profile.firstName)
  const [last, setLast] = useState(profile.lastName)
  const [username, setUsername] = useState(profile.username)
  const [usernameError, setUsernameError] = useState<string | null>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [cropSrc, setCropSrc] = useState<string | null>(null)
  const [failedUpload, setFailedUpload] = useState<string | null>(null) // data URL waiting for retry
  const [loading, setLoading] = useState(false)

  const fileInput = useRef<HTMLInputElement>(null)
  const fileName = useRef('')

  if (!identifier) return <Navigate to="/signin" replace />

  /* ---------------- photo handling ---------------- */
  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = '' // allow choosing the same file again
    if (!file) return
    if (!['image/jpeg', 'image/png'].includes(file.type)) return setPhotoError('Only JPG or PNG images are supported.')
    if (file.size > MAX_MB * 1024 * 1024) return setPhotoError(`Image is too large. Please choose a file under ${MAX_MB} MB.`)
    setPhotoError(null)
    fileName.current = file.name
    setCropSrc(URL.createObjectURL(file))
  }

  /** Pretend to upload. Offline, or a file called "...fail...", triggers the failure modal. */
  const upload = (dataUrl: string, allowDemoFailure: boolean) => {
    const shouldFail = !navigator.onLine || (allowDemoFailure && fileName.current.toLowerCase().includes('fail'))
    if (shouldFail) return setFailedUpload(dataUrl)
    setFailedUpload(null)
    setProfile({ photo: dataUrl })
  }

  /* ---------------- submit ---------------- */
  const canContinue = first.trim() && last.trim() && username.trim()

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile.photo) return setPhotoError('A profile photo is required.')
    if (DEMO.takenUsernames.includes(username.trim().toLowerCase())) return setUsernameError('This username is already taken.')

    setLoading(true)
    setProfile({ firstName: first.trim(), lastName: last.trim(), username: username.trim() })
    setTimeout(() => navigate('/onboarding/website'), 600)
  }

  const f = first.trim().toLowerCase() || 'aanya'
  const l = last.trim().toLowerCase() || 'kapoor'
  const suggestions = [`${f}.${l}`, `${f}_${l[0]}`, l]

  return (
    <>
      <AuthCard size="md">
        <h1 className="text-center text-2xl font-semibold text-[#27272a]">Complete your profile</h1>
        <p className="mt-2 text-center text-[13px] text-muted">This is how fans will see you.</p>

        {/* Avatar */}
        <div className="mt-5 flex flex-col items-center">
          <button
            type="button"
            aria-label="Upload profile photo"
            onClick={() => fileInput.current?.click()}
            className={cn(
              'relative grid size-[88px] place-items-center rounded-full bg-[#d4d4d8] text-muted',
              photoError && 'ring-2 ring-danger ring-offset-2',
            )}
          >
            {profile.photo ? (
              <img src={profile.photo} alt="Your profile" className="size-full rounded-full object-cover" />
            ) : (
              <User className="size-9" />
            )}
            <span className="absolute bottom-0 right-0 grid size-5 place-items-center rounded-full border-2 border-white bg-ink text-white">
              <Plus className="size-3" strokeWidth={3} />
            </span>
          </button>
          <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/*" hidden onChange={onFile} />

          {profile.photo && !photoError && (
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="mt-2 text-[11px] font-medium text-body underline underline-offset-2"
            >
              Replace photo
            </button>
          )}
          {photoError && (
            <p role="alert" className="mt-2 flex items-center gap-1 text-[11px] text-danger">
              <AlertCircle className="size-3.5" /> {photoError}
            </p>
          )}
        </div>

        <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <Input
              size="lg"
              label="First Name"
              name="first"
              placeholder="First name"
              value={first}
              onChange={(e) => setFirst(e.target.value)}
            />
            <Input size="lg" label="Last Name" name="last" placeholder="Last name" value={last} onChange={(e) => setLast(e.target.value)} />
          </div>

          <div>
            <Input
              size="lg"
              label="Username"
              name="username"
              placeholder="Choose a username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value.replace(/\s/g, '').toLowerCase())
                setUsernameError(null)
              }}
              error={usernameError}
              hint={!usernameError && <span className="block text-center">{`creators.app/${username || 'username'}`}</span>}
            />
            {usernameError && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                Try:
                {suggestions.map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => {
                      setUsername(s)
                      setUsernameError(null)
                    }}
                    className="rounded-full border border-line bg-soft px-2 py-0.5 text-body hover:border-ink/30"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Button type="submit" size="lg" full className="mt-5" disabled={!canContinue} loading={loading}>
            Continue
          </Button>
        </form>
      </AuthCard>

      <CropModal
        src={cropSrc}
        onCancel={() => setCropSrc(null)}
        onSave={(dataUrl) => {
          setCropSrc(null)
          upload(dataUrl, true)
        }}
      />

      {/* "Upload failed" state */}
      <Modal open={!!failedUpload} onClose={() => setFailedUpload(null)} className="w-[360px] p-6">
        <h2 className="text-center text-sm font-semibold">Upload failed</h2>
        <p className="mt-1 text-center text-[11px] text-muted">Check your connection and try again.</p>
        <div className="mt-4 grid h-36 place-items-center rounded-lg bg-soft text-center text-xs text-muted">
          <div>
            <TriangleAlert className="mx-auto mb-1 size-5" />
            Upload failed
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setFailedUpload(null)}>
            Cancel
          </Button>
          <Button size="sm" onClick={() => failedUpload && upload(failedUpload, false)}>
            Try Again
          </Button>
        </div>
      </Modal>
    </>
  )
}
