import { useEffect } from 'react'
import Lenis from 'lenis'

/**
 * Lenis = smooth (inertial) scrolling for the whole window.
 *
 * - `useLenis()` is called ONCE in the root layout. It creates the instance and
 *   drives it from a requestAnimationFrame loop.
 * - `getLenis()` lets other code (modals, route changes) pause or reset scrolling
 *   without prop drilling, because there is only ever one instance.
 */
let instance: Lenis | null = null
export const getLenis = () => instance

export function useLenis() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      // "expo out" easing: fast start, long soft landing
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    })
    instance = lenis

    let frame = requestAnimationFrame(function loop(time) {
      lenis.raf(time)
      frame = requestAnimationFrame(loop)
    })

    return () => {
      cancelAnimationFrame(frame)
      lenis.destroy()
      instance = null
    }
  }, [])
}
