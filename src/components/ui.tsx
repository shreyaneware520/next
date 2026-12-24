import { useEffect, useRef, type AnchorHTMLAttributes, type ImgHTMLAttributes, type ReactNode, type RefObject } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { gsap, SplitText, useMotion } from '../lib/motion'
import { photo } from '../content'

export function Brand() {
  return <a className="brand" href="#home" aria-label="NEXZY, back to top">NEXZY<i aria-hidden="true" /></a>
}

type ButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & { tone?: 'santra' | 'ink' | 'lime' | 'line'; arrow?: boolean }

/** Primary call to action. Leans towards the pointer on devices that have one. */
export function Button({ tone = 'santra', arrow = true, children, className = '', ...rest }: ButtonProps) {
  const ref = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' })
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      x((e.clientX - r.left - r.width / 2) * 0.18)
      y((e.clientY - r.top - r.height / 2) * 0.28)
    }
    const leave = () => { x(0); y(0) }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      gsap.killTweensOf(el)
    }
  }, [])
  return (
    <a ref={ref} className={`btn btn-${tone} ${className}`} {...rest}>
      <span className="roll"><span data-t={typeof children === 'string' ? children : undefined}>{children}</span></span>
      {arrow && <span className="btn-arrow" aria-hidden="true"><ArrowUpRight size={18} /><ArrowUpRight size={18} /></span>}
    </a>
  )
}

/** Each section enters in its own voice. All play once. */
const voices = {
  /** Hinges down like a signboard. */
  hinge: { type: 'lines', from: { rotationX: -95, transformOrigin: '50% 0%', transformPerspective: 900, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: 0.14 } },
  /** Words tumble in like items onto a bill. */
  tumble: { type: 'words', from: { y: 90, rotation: 9, opacity: 0, duration: 0.95, ease: 'back.out(1.6)', stagger: 0.09 } },
  /** Letters drift up like balloons. */
  float: { type: 'words,chars', from: { y: (i: number) => 36 + ((i * 47) % 46), rotation: (i: number) => ((i * 31) % 40) - 20, opacity: 0, duration: 1.5, ease: 'power3.out', stagger: { each: 0.028, from: 'random' } } },
  /** Written across, line by line. */
  write: { type: 'lines', from: { clipPath: 'inset(-10% 100% -20% 0%)', duration: 1.15, ease: 'power2.inOut', stagger: 0.4 } },
  /** Comes into focus. */
  focus: { type: 'words', from: { filter: 'blur(16px)', opacity: 0, scale: 1.12, duration: 1.1, ease: 'power2.out', stagger: 0.12 } },
} as const

export function Headline({ voice, className = '', children }: { voice: keyof typeof voices; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useMotion(ref, () => {
    const split = SplitText.create(ref.current!, {
      type: voices[voice].type,
      autoSplit: true,
      onSplit: (self) => {
        const parts = self.chars.length ? self.chars : self.words.length ? self.words : self.lines
        return gsap.from(parts, { ...voices[voice].from, scrollTrigger: { trigger: ref.current, start: 'top 82%' } })
      },
    })
    return () => split.revert()
  })
  return <h2 ref={ref} className={className}>{children}</h2>
}

type ImgProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & { id: string; w: number; h?: number }

/** Lazy photo with a solid tone behind it, so a slow or failed load never leaves a broken icon. */
/** Fetches pictures a control can switch to, once it is nearly on screen, so switching never shows a blank. */
export function usePreload(ref: RefObject<HTMLElement | null>, pics: [id: string, w: number, h: number][]) {
  const list = useRef(pics)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      for (const [id, w, h] of list.current) {
        const k = window.devicePixelRatio > 1 ? 1.8 : 1
        new Image().src = photo(id, Math.round(w * k), Math.round(h * k))
      }
    }, { rootMargin: '400px' })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [ref])
}

export function Photo({ id, w, h, alt = '', className = '', ...rest }: ImgProps) {
  return (
    <img
      className={`photo ${className}`}
      src={photo(id, w, h)}
      srcSet={`${photo(id, w, h)} 1x, ${photo(id, Math.round(w * 1.8), h && Math.round(h * 1.8))} 2x`}
      width={w}
      height={h}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={(e) => { e.currentTarget.style.visibility = 'hidden' }}
      {...rest}
    />
  )
}
