# Creators.app — front-end mockup

A pixel-focused React implementation of the Figma file **"Assignment"** (45 screens):
creator registration & login, onboarding, and the Bookings area (calls dashboard + availability editor).
There is no backend: every "API call" is a `setTimeout` plus mock data, so the whole flow works offline.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build
```

## Demo credentials (also shown by the floating "Demo hint" button)

| Where | What to type | Result |
| --- | --- | --- |
| `/signin` | `aanya@example.com` | existing account → password screen |
| `/signin` | any other email | new account → create-password screen |
| `/signin` | `abc` | invalid-email error |
| Password (login) | `Creators@123` | logs in → dashboard. Anything else → "incorrect password" |
| Password (sign-up) | `weak1` | weak-password error. `Strong@2026` works |
| "Use Mobile Number" | any 10 digits | OTP screen |
| OTP | `482916` | correct. Any other code → error |
| Profile | username `aanya` | "username taken" with suggestions |
| Profile | file with `fail` in its name | "upload failed" modal (or go offline) |

The dashboard also simulates time: ~12 s after login the next call enters its "join window" (10 min before)
and ~40 s later it goes **live**, so you can see both notification designs without waiting.

---

## 1. Why this stack (what to say in the interview)

| Choice | Reason |
| --- | --- |
| **React + Vite + TypeScript** (not Next.js) | The app is a client-side flow behind a login: no SEO pages and no server rendering needed. Vite starts instantly and keeps the setup small. Next.js would add SSR/server-component concepts we would not use. |
| **React Router (data router)** | Each Figma screen/step is a URL, so back/forward and refresh work. The data router is required for `useBlocker` (unsaved-changes guard). |
| **Tailwind CSS v4** | Design tokens (colours, fonts) live once in `src/index.css`; components use utility classes, so matching Figma spacing is a matter of changing numbers. |
| **Zustand** | Tiny global state (auth, bookings, toasts) without providers/reducers. |
| **Framer Motion** | Declarative animation: page/step transitions, modals, drawers, list enter/exit, scroll-linked effects. |
| **Lenis** | Smooth, inertial scrolling for the window. |
| **lucide-react** | Consistent icon set. |
| **tailwind-merge + clsx** | `cn()` helper so a component's default classes can be overridden safely. |

Deliberately **not** used: form libraries, UI kits, date libraries. Validation and the small date helpers are
~40 lines each, which keeps everything explainable.

## 2. Folder structure

```
src/
  main.tsx                 entry
  App.tsx                  route table = the user flow
  index.css                Tailwind + design tokens (colours, fonts)
  lib/                     pure helpers: cn, lenis, validators, dates
  store/                   zustand stores: authStore, bookingsStore, toastStore
  components/
    ui/                    Button, Input, Modal, Dropdown, Checkbox, Avatar, Toaster, DemoHint
    layout/                RootLayout, AuthLayout/AuthCard, DashboardLayout, Sidebar, CallNotification
  pages/
    Landing.tsx            lo-fi landing page (also the blurred backdrop of auth screens)
    auth/                  SignIn, PasswordStep, ForgotPassword, VerifyOtp
    onboarding/            Profile (+CropModal), Website
    bookings/              BookingsPage → BookingsIntro | BookingsDashboard (+DeclineModal, RequestPanel)
    bookings/availability/ AvailabilityPage, DayRow, UnavailableModal, SideCards, UnsavedModal
```

## 3. Figma screens → code

**01 — Creator Registration & Login**

| Figma | Route / component |
| --- | --- |
| Landing page (dummy) | `/` · `pages/Landing.tsx` |
| 3a Sign in or sign up (+ filled, + invalid email, + phone variant) | `/signin` · `SignIn.tsx` (email/phone toggle) |
| 3b Continue with email — existing account (+ error) | `/signin/password` · `PasswordStep mode="login"` |
| 3c Continue with email — new account (+ weak password) | `/signup/password` · `PasswordStep mode="signup"` |
| Forgot password flow (2 screens) | `/forgot-password`, `/forgot-password/sent` · `ForgotPassword.tsx` |
| 3e OTP verification (+ incorrect code) | `/verify-otp` · `VerifyOtp.tsx` |
| 3f Profile completion (+ no photo, too large, upload failed, username taken) | `/onboarding/profile` · `Profile.tsx`, `CropModal.tsx` |
| Crop photo | `CropModal.tsx` |
| 3g Your website (preview + customise) | `/onboarding/website` · `Website.tsx` |

**Bookings**

| Figma | Where |
| --- | --- |
| C0 (alt) first-time intro | `BookingsIntro.tsx` |
| C1 / C48 / C50 calls dashboard (scheduled / join window / live) | `BookingsDashboard.tsx`, driven by `phase` in `bookingsStore` |
| C23 request side panel | `RequestPanel.tsx` |
| C36 decline modal, C32 after decline (+ Undo) | `DeclineModal.tsx`, summary card in the dashboard |
| C49 cancel all upcoming calls | "⋯" menu in the Upcoming section |
| C51 / C51b upcoming + live call notification (any page) | `CallNotification.tsx` (mounted in `DashboardLayout`) |
| C5 availability, C25 add hours, C26/C26b copy hours | `AvailabilityPage.tsx`, `DayRow.tsx` |
| C27 add unavailable days | `UnavailableModal.tsx` |
| C40 / C40b saving / saved | Save button state + toast |
| C41 / C42 unsaved changes (leave / switch tab) | `UnsavedModal.tsx` |

## 4. Concepts worth explaining

**Routing = the flow.** `App.tsx` is the single list of routes. `AuthLayout` renders the landing page once, blurred,
and swaps only the white card (`useOutlet` + `AnimatePresence mode="wait"`), which gives the "card over the page"
look from Figma and a smooth transition between steps. `DashboardLayout` doubles as an auth guard.

**State.** Three small Zustand stores:
- `authStore` — what the sign-up flow collects (identifier, profile, theme). Persisted to localStorage so refresh keeps you signed in.
- `bookingsStore` — requests, upcoming calls, availability, and the call `phase`.
- `toastStore` — a queue any component can push to.

**One component, many frames.** Many Figma frames are *states* of the same screen. They are not separate pages:
`PasswordStep` takes `mode`, the dashboard reads `phase`/`requests` from the store, `UnsavedModal` takes `variant`.

**Availability editor.** `saved` (store) vs `draft` (local state). `dirty = draft !== saved` enables the Save
button and activates `useBlocker`, which intercepts navigation and opens the unsaved-changes modal. Edits are
immutable (`structuredClone` then mutate the clone).

**Photo crop.** The image can be dragged and zoomed; on save the same view is redrawn on a `<canvas>`, clipped to a
circle and exported as a PNG data URL (maths is commented in `CropModal.tsx`).

**Lenis + Framer Motion.**
- `lib/lenis.ts` creates one Lenis instance driven by `requestAnimationFrame`; `Modal` pauses it while open.
- Landing page: nav border fades in on scroll (`useScroll`), hero image parallax (`useTransform`), feature cards
  reveal with `whileInView`.
- Everywhere else: spring modals/drawers, list exit animations, staggered cards, pulsing "live" indicators.

**Tailwind gotcha fixed.** Base resets are inside `@layer base`; un-layered CSS would beat utility classes.

## 5. Fidelity notes

Dimensions were measured from the Figma canvas at 60–75 % zoom (frame width 1440 px):
auth cards 560 / 440 px, inputs 56 px, sidebar 264 px, dashboard content column 1100 px with a 340 px side column,
availability side column 360 px. Colours and font sizes were read visually, so a few values (exact greys, some
11–13 px captions) may be 1–2 px off. For a pixel-perfect pass, open the file in Figma **Dev Mode** and adjust the
tokens in `src/index.css`.

Things that are placeholders because the design doesn't show them: the **Pricing** tab, the **Brands** list,
non-Bookings sidebar pages ("Coming soon"), and the call lobby.
