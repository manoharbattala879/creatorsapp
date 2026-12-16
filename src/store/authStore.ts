import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Everything the sign-up / onboarding flow needs to remember between screens.
 * Zustand keeps this tiny: one hook, no providers, no reducers.
 */
export interface Profile {
  firstName: string
  lastName: string
  username: string
  photo: string | null // data URL of the cropped image
}

export const WEBSITE_COLORS = [
  { id: 'purple', label: 'Purple', value: '#5b2eff' },
  { id: 'charcoal', label: 'Charcoal', value: '#111111' },
  { id: 'orange', label: 'Orange', value: '#f97316' },
  { id: 'red', label: 'Red', value: '#e5382f' },
] as const

export const WEBSITE_FONTS = [
  { id: 'inter', label: 'Inter', family: "'Inter Variable', sans-serif" },
  { id: 'lora', label: 'Lora', family: "'Lora Variable', serif" },
  { id: 'dm-sans', label: 'DM Sans', family: "'DM Sans Variable', sans-serif" },
  { id: 'grotesk', label: 'Space Grotesk', family: "'Space Grotesk Variable', sans-serif" },
] as const

interface AuthState {
  identifier: string // email or phone the user typed on the first screen
  method: 'email' | 'phone'
  isNewUser: boolean
  isAuthenticated: boolean
  profile: Profile
  colorId: string
  fontId: string
  setIdentifier: (identifier: string, method: 'email' | 'phone', isNewUser: boolean) => void
  setProfile: (p: Partial<Profile>) => void
  setTheme: (t: { colorId?: string; fontId?: string }) => void
  login: () => void
  logout: () => void
}

/**
 * `persist` saves the store to localStorage, so a page refresh keeps the user signed in
 * (a real app would keep a token/cookie instead).
 */
export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      identifier: '',
      method: 'email',
      isNewUser: true,
      isAuthenticated: false,
      profile: { firstName: '', lastName: '', username: '', photo: null },
      colorId: 'purple',
      fontId: 'inter',
      setIdentifier: (identifier, method, isNewUser) => set({ identifier, method, isNewUser }),
      setProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),
      setTheme: (t) => set((s) => ({ colorId: t.colorId ?? s.colorId, fontId: t.fontId ?? s.fontId })),
      login: () => set({ isAuthenticated: true }),
      logout: () =>
        set({
          isAuthenticated: false,
          identifier: '',
          isNewUser: true,
          profile: { firstName: '', lastName: '', username: '', photo: null },
          colorId: 'purple',
          fontId: 'inter',
        }),
    }),
    { name: 'creators-auth' },
  ),
)

/** Mock "database" values used to trigger the error screens from the design. */
export const DEMO = {
  existingEmail: 'aanya@example.com',
  password: 'Creators@123',
  otp: '482916',
  takenUsernames: ['aanya', 'admin', 'creators'],
}
