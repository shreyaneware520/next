import { useLayoutEffect, type RefObject } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)
ScrollTrigger.config({ ignoreMobileResize: true })

export { gsap, ScrollTrigger, SplitText }

export type MotionConditions = { desktop: boolean; mobile: boolean }

/**
 * Runs scroll motion scoped to a section. Never runs for visitors who prefer
 * reduced motion, and re-runs when crossing the desktop breakpoint. The
 * un-animated markup must therefore always be a complete, readable layout.
 */
export function useMotion(scope: RefObject<HTMLElement | null>, setup: (c: MotionConditions) => void | (() => void)) {
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(scope.current ?? undefined)
    mm.add(
      {
        desktop: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
        mobile: '(max-width: 899.98px) and (prefers-reduced-motion: no-preference)',
      },
      (ctx) => setup(ctx.conditions as MotionConditions),
    )
    return () => mm.revert()
    // Setup reads only refs and the DOM, so it is intentionally run once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
