import { useEffect, useRef, type FocusEvent, type ReactNode } from 'react'
import { Button, Headline } from '../components/ui'
import type { Need } from '../content'
import { BoutiqueSite, ClinicSite, RestaurantSite } from '../demos/Sites'
import { gsap, ScrollTrigger, useMotion } from '../lib/motion'

function Shop({ name, kind, tone, children, note }: { name: string; kind: string; tone: string; note: string; children: ReactNode }) {
  return (
    <li className={`shop shop-${tone}`}>
      <div className="shop-sign"><strong>{name}</strong><span>{kind}</span></div>
      <div className="shop-front" data-cursor="Try it">
        {children}
        <div className="shop-shutter slats" aria-hidden="true"><div className="shutter-rail"><i /><i /></div></div>
        <div className="shop-awning" aria-hidden="true" />
      </div>
      <p>{note}</p>
    </li>
  )
}

/** Rooftops with the odd water tank, drawn once and drifting slower than the shops. */
function Skyline() {
  const blocks = [0, 150, 270, 430, 560, 730, 850, 1010, 1150, 1290, 1450, 1580, 1740, 1880, 2040, 2170, 2330, 2480]
  return (
    <svg className="street-sky" data-sky viewBox="0 0 2600 300" preserveAspectRatio="xMinYMax slice" aria-hidden="true">
      {blocks.map((x, i) => {
        const h = 110 + ((i * 67) % 130)
        const w = (blocks[i + 1] ?? 2600) - x + 2
        const lit = [0, 1, 2, 3, 4, 5].filter((n) => (i * 5 + n * 3) % 4 < 2)
        return <g key={x}><rect x={x} y={300 - h} width={w} height={h} />{lit.map((n) => <rect key={n} className="lit" x={x + 22 + (n % 3) * 30} y={300 - h + 24 + Math.floor(n / 3) * 34} width={13} height={17} />)}{i % 3 === 1 && <path d={`M${x + 28} ${300 - h}v-16h34v16z M${x + 24} ${300 - h - 16}v-26h42v26z`} />}</g>
      })}
    </svg>
  )
}

/** An auto-rickshaw that keeps you company along the kerb. */
function Auto() {
  return (
    <svg className="street-auto" viewBox="0 0 190 120" aria-hidden="true">
      <path className="beam" d="M172 78 260 62v52z" />
      <path fill="#14231e" d="M22 30Q26 8 52 8h62q16 0 24 14l18 34H22z" />
      <path fill="#f6b81f" d="M20 52h138l16 18q6 7 6 16v10H14V60q0-8 6-8z" />
      <path fill="#cfe1e8" d="M118 18q10 0 15 9l14 27h-29z" />
      <path fill="#0a1512" d="M44 24h50v34H44z" />
      <path fill="#f6b81f" d="M96 18h7v42h-7z" />
      <path fill="#0f5a45" d="M14 78h166v8H14z" />
      <circle cx="173" cy="76" r="5" fill="#fff3c4" />
      <g className="wheel"><circle cx="46" cy="98" r="17" fill="#14231e" /><path stroke="#8fa39a" strokeWidth="3" d="M46 88v20M36 98h20" /></g>
      <g className="wheel"><circle cx="150" cy="98" r="17" fill="#14231e" /><path stroke="#8fa39a" strokeWidth="3" d="M150 88v20M140 98h20" /></g>
    </svg>
  )
}

export function Street({ onNeed }: { onNeed: (n: Need) => void }) {
  const root = useRef<HTMLElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLUListElement>(null)
  const driven = useRef(false)

  const evening = (t: number) => root.current!.querySelectorAll<SVGElement | HTMLElement>('[data-sky]').forEach((n) => n.style.setProperty('--t', t.toFixed(3)))

  // Phones and reduced motion: a normal swipeable row. Shutters open as shops come into view.
  useEffect(() => {
    const shops = root.current!.querySelectorAll('.shop')
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-open'); io.unobserve(e.target) } }), { threshold: 0.35 })
    shops.forEach((s) => io.observe(s))
    // On touch the swipe itself moves the sun.
    const el = scroller.current!
    const swipe = () => { if (!driven.current) evening(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)) }
    el.addEventListener('scroll', swipe, { passive: true })
    return () => { io.disconnect(); el.removeEventListener('scroll', swipe) }
  }, [])

  // Desktop: scrolling down walks along the street.
  useMotion(root, ({ desktop }) => {
    if (!desktop) return
    const section = root.current!
    const distance = () => track.current!.scrollWidth - window.innerWidth
    const size = () => { section.style.height = `${distance() + window.innerHeight}px` }
    driven.current = true
    section.classList.add('is-driven')
    scroller.current!.scrollLeft = 0
    size()
    ScrollTrigger.addEventListener('refreshInit', size)
    const st = { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true }
    gsap.to(track.current, { x: () => -distance(), ease: 'none', scrollTrigger: { ...st, onUpdate: (s) => evening(s.progress) } })
    gsap.fromTo('.street-auto', { x: () => window.innerWidth * -0.25 }, { x: () => window.innerWidth * 1.05, ease: 'none', scrollTrigger: { ...st, scrub: 1.4 } })
    gsap.to('.wheel', { rotation: 360 * 9, transformOrigin: '50% 50%', ease: 'none', scrollTrigger: { ...st, scrub: 1.4 } })
    gsap.to('.street-sky', { x: () => -distance() * 0.22, ease: 'none', scrollTrigger: { ...st } })
    gsap.to('.street-kerb', { x: () => -distance() * 1.18, ease: 'none', scrollTrigger: { ...st } })
    // Shops turn to face you as you pass, like looking down a real street.
    gsap.utils.toArray<HTMLElement>('.shop').forEach((shop) => {
      const span = () => {
        const mid = shop.offsetLeft + shop.offsetWidth / 2 - window.innerWidth / 2
        return { from: mid - window.innerWidth * 0.8, to: mid + window.innerWidth * 0.8 }
      }
      const top = () => section.getBoundingClientRect().top + window.scrollY
      gsap.fromTo(shop, { rotationY: -20, transformPerspective: 1700 }, { rotationY: shop.matches('.shop-yours') ? 0 : 20, ease: shop.matches('.shop-yours') ? 'power2.out' : 'none', scrollTrigger: { start: () => top() + span().from, end: () => (shop.matches('.shop-yours') ? top() + distance() : top() + span().to), scrub: 0.5, invalidateOnRefresh: true } })
    })
    return () => {
      driven.current = false
      ScrollTrigger.removeEventListener('refreshInit', size)
      section.classList.remove('is-driven')
      section.style.height = ''
    }
  })

  // Tabbing to a control in an off-screen shop walks the street to it.
  const onFocus = (e: FocusEvent) => {
    if (!driven.current || !(e.target as HTMLElement).matches(':focus-visible')) return
    const item = (e.target as HTMLElement).closest('li')
    if (!item) return
    scroller.current!.scrollLeft = 0
    const max = track.current!.scrollWidth - window.innerWidth
    const x = Math.min(max, Math.max(0, item.offsetLeft - (window.innerWidth - item.offsetWidth) / 2))
    window.scrollTo({ top: root.current!.getBoundingClientRect().top + window.scrollY + x })
  }

  return (
    <section className="street" id="portfolio" ref={root}>
      <div className="street-stage">
        <div className="street-dusk" data-sky aria-hidden="true" />
        <div className="street-sun" data-sky aria-hidden="true" />
        <Skyline />
        <div className="street-kerb" aria-hidden="true" />
        <Auto />
        <div className="street-scroll" ref={scroller}>
        <ul className="street-track" ref={track} onFocus={onFocus}>
          <li className="street-intro">
            <Headline voice="write">Take a walk down a better street.</Headline>
            <p>Three made-up businesses, each with a site you can use. They’re concepts, not client work, and nothing you tap is sent.</p>
          </li>
          <Shop name="Handi House" kind="Restaurant" tone="rest" note="Concept website. Pick a table size and a time."><RestaurantSite /></Shop>
          <Shop name="Neem Tree Clinic" kind="Family doctors" tone="clinic" note="Concept website. Choose a visit, then a free slot."><ClinicSite /></Shop>
          <Shop name="Rangrez" kind="Sarees & clothing" tone="boutique" note="Concept website. Tap a piece to see its price."><BoutiqueSite /></Shop>
          <li className="shop shop-yours">
            <div className="shop-sign"><strong>Your name here</strong></div>
            <div className="shop-front slats" data-cursor="Nobody home">
              <h3>This one’s<br />still closed.</h3>
              <Button href="#contact" onClick={() => onNeed('Website')}>Open yours</Button>
              <div className="shutter-rail" aria-hidden="true"><i /><i /></div>
            </div>
            <p>Café, clinic, salon, store. We’ll start from what you have.</p>
          </li>
        </ul>
        </div>
      </div>
    </section>
  )
}
