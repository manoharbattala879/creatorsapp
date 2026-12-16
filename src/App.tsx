import { Navigate, RouterProvider, createBrowserRouter } from 'react-router-dom'
import RootLayout from './components/layout/RootLayout'
import AuthLayout from './components/layout/AuthLayout'
import DashboardLayout from './components/layout/DashboardLayout'
import Landing from './pages/Landing'
import SignIn from './pages/auth/SignIn'
import PasswordStep from './pages/auth/PasswordStep'
import ForgotPassword from './pages/auth/ForgotPassword'
import VerifyOtp from './pages/auth/VerifyOtp'
import Profile from './pages/onboarding/Profile'
import Website from './pages/onboarding/Website'
import BookingsPage from './pages/bookings/BookingsPage'
import AvailabilityPage from './pages/bookings/availability/AvailabilityPage'
import ComingSoon from './pages/ComingSoon'
import Home from './pages/Home'

/**
 * Route map = the user flow, top to bottom.
 * (A "data router" is used because useBlocker — the unsaved-changes guard — requires one.)
 *
 *  /                       landing
 *  AuthLayout (card over blurred landing)
 *    /signin               3a  email or phone
 *    /signin/password      3b  existing account
 *    /signup/password      3c  new account
 *    /forgot-password(/sent) recovery flow
 *    /verify-otp           3e  phone OTP
 *    /onboarding/profile   3f  profile + photo
 *  /onboarding/website     3g  preview + customise
 *  DashboardLayout (guarded: needs login)
 *    /home                 greeting + skeleton dashboard
 *    /bookings             intro OR calls dashboard
 *    /bookings/availability  availability editor
 */
const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <Landing /> },
      {
        element: <AuthLayout />,
        children: [
          { path: 'signin', element: <SignIn /> },
          { path: 'signin/password', element: <PasswordStep mode="login" /> },
          { path: 'signup/password', element: <PasswordStep mode="signup" /> },
          { path: 'forgot-password', element: <ForgotPassword step="request" /> },
          { path: 'forgot-password/sent', element: <ForgotPassword step="sent" /> },
          { path: 'verify-otp', element: <VerifyOtp /> },
          { path: 'onboarding/profile', element: <Profile /> },
        ],
      },
      { path: 'onboarding/website', element: <Website /> },
      {
        element: <DashboardLayout />,
        children: [
          { path: 'home', element: <Home /> },
          { path: 'bookings', element: <BookingsPage /> },
          { path: 'bookings/availability', element: <AvailabilityPage /> },
          ...['messages', 'analytics', 'brands', 'dm-automation', 'scheduling', 'wallet', 'learn'].map((path) => ({
            path,
            element: <ComingSoon />,
          })),
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
