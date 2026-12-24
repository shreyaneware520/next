import { useEffect, useRef, type CSSProperties, type RefObject } from 'react'
import { navItems, services } from '../content'
import { gsap, ScrollTrigger, useMotion } from '../lib/motion'

const finePointer = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
export const canHover = () => window.matchMedia(finePointer).matches
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Letters as separate boxes, so each one can be painted, moved or stretched. Read as one phrase. */
export function Letters({ text, from = 0 }: { text: string; from?: number }) {
  return (
    <>
      <span className="sr">{text} </span>
      <span className="letters" aria-hidden="true">
        {[...text].map((c, i) => <i key={i} className="ch" style={{ '--i': from + i } as CSSProperties}>{c === ' ' ? '\u00a0' : c}</i>)}
      </span>
    </>
  )
}

/** Letters widen as the pointer passes, using the typeface's own width axis. */
export function useStretch(scope: RefObject<HTMLElement | null>, rest: number, peak: number) {
  useEffect(() => {
    const el = scope.current
    if (!el || !canHover()) return
    const chars = [...el.querySelectorAll<HTMLElement>('.ch')]
    let frame = 0
    const settle = (c: HTMLElement, w: number, duration: number) =>
      gsap.to(c, { '--cw': `${w}%`, duration, ease: 'power3.out', overwrite: 'auto' })
    const move = (e: PointerEvent) => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const boxes = chars.map((c) => c.getBoundingClientRect())
        boxes.forEach((r, i) => {
          const d = Math.hypot(e.clientX - r.left - r.width / 2, (e.clientY - r.top - r.height / 2) * 1.3)
          const pull = Math.max(0, 1 - d / (r.height * 2))
          settle(chars[i], rest + (peak - rest) * pull, 0.45)
        })
      })
    }
    const leave = () => chars.forEach((c) => settle(c, rest, 0.9))
    el.addEventListener('pointermove', move, { passive: true })
    el.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      gsap.killTweensOf(chars)
    }
  }, [scope, rest, peak])
}

/** Publishes the pointer as --px / --py (-1 to 1) so layers can drift by their own depth. */
export function usePointerDepth(scope: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = scope.current
    if (!el || !canHover()) return
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      gsap.to(el, { '--px': ((e.clientX - r.left) / r.width) * 2 - 1, '--py': ((e.clientY - r.top) / r.height) * 2 - 1, duration: 0.9, ease: 'power3.out', overwrite: 'auto' })
    }
    const leave = () => gsap.to(el, { '--px': 0, '--py': 0, duration: 1.2, ease: 'power3.out', overwrite: 'auto' })
    el.addEventListener('pointermove', move, { passive: true })
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      gsap.killTweensOf(el)
    }
  }, [scope])
}

/** Shutter slats closing one colour over the next. Static, it is a graded stripe pattern. */
export function Blinds({ from, to }: { from: string; to: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useMotion(ref, () => {
    gsap.fromTo(ref.current!.children, { scaleY: 0 }, { scaleY: 1.02, ease: 'none', stagger: { each: 0.09, from: 'end' }, scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom 45%', scrub: 0.3 } })
  })
  return (
    <div ref={ref} className="blinds" data-from={from} data-to={to} aria-hidden="true" style={{ background: `var(--${from})`, color: `var(--${to})` }}>
      {Array.from({ length: 8 }, (_, i) => <i key={i} style={{ transform: `scaleY(${(i + 1) / 8})` }} />)}
    </div>
  )
}

const labels: Record<string, string> = { ...Object.fromEntries(services.map((s) => [s.id, s.name])), ...Object.fromEntries(navItems.map((n) => [n.id, n.label])), contact: 'Let’s talk', 'sample-menu': 'Live menu', home: 'NEXZY' }

/**
 * Page transition for long jumps: the shutter drops, the page moves behind it,
 * and it lifts again. Short hops keep the browser's own smooth scroll.
 */
export function ShutterJump() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!
    let tl: gsap.core.Timeline | null = null
    const land = (target: HTMLElement, hash: string) => {
      if (window.location.hash !== hash) window.history.pushState(null, '', hash)
      target.scrollIntoView({ behavior: 'instant', block: 'start' })
      ScrollTrigger.update()
      target.setAttribute('tabindex', '-1')
      target.focus({ preventScroll: true })
    }
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || reducedMotion()) return
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
      const hash = link?.getAttribute('href') ?? ''
      const target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null
      if (!link || !target || link.classList.contains('skip')) return
      if (link.closest('.mobile-menu')) {
        // The menu is already a shutter; it lifts to show the new place.
        e.preventDefault()
        land(target, hash)
        return
      }
      if (Math.abs(target.getBoundingClientRect().top) < window.innerHeight * 1.4) return
      e.preventDefault()
      if (tl?.isActive()) return
      el.querySelector('span')!.textContent = labels[hash.slice(1)] ?? ''
      tl = gsap.timeline()
        .set(el, { visibility: 'visible' })
        .fromTo(el, { yPercent: -102 }, { yPercent: 0, duration: 0.55, ease: 'power3.in' })
        .fromTo(el.querySelector('span'), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.35, ease: 'power3.out' }, 0.38)
        .call(() => land(target, hash))
        .to(el, { yPercent: -102, duration: 0.8, ease: 'expo.inOut' }, '+=0.12')
        .set(el, { visibility: 'hidden' })
    }
    document.addEventListener('click', click)
    return () => { document.removeEventListener('click', click); tl?.kill() }
  }, [])
  return <div ref={ref} className="jump slats" aria-hidden="true"><span /><div className="shutter-rail"><i /><i /></div></div>
}
