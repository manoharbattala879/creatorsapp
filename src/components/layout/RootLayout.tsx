import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useLenis, getLenis } from '../../lib/lenis'
import { Toaster } from '../ui/Toaster'
import { DemoHint } from '../ui/DemoHint'

/**
 * Wraps every route. Things that must exist exactly once live here:
 *  - Lenis smooth scrolling
 *  - scroll-to-top whenever the route changes
 *  - the global toast container and the demo hint
 */
export default function RootLayout() {
  useLenis()
  const { pathname } = useLocation()

  useEffect(() => {
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <Outlet />
      <Toaster />
      <DemoHint />
    </>
  )
}
