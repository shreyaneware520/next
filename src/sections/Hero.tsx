import { useRef } from 'react'
import { ArrowDown } from 'lucide-react'
import { Letters, reducedMotion, usePointerDepth, useStretch } from '../components/fx'
import { Button } from '../components/ui'
import { photo, photos } from '../content'
import { CafeMenu, Phone, useMenuStore } from '../demos/CafeMenu'
import { gsap, useMotion } from '../lib/motion'

/** What comes out of the phone: a taste of everything we make. */
const spill = [
  { label: 'Menus', art: <img src={photo('1601050690597-df0568f70950', 480, 480)} alt="" loading="lazy" /> },
  { label: 'Websites', art: <div className="spill-web"><i /><img src={photo(photos.clinic, 520, 360)} alt="" loading="lazy" /></div> },
  { label: 'Stores', art: <img src={photo(photos.cups, 480, 480)} alt="" loading="lazy" /> },
  { label: 'Software', art: <div className="spill-soft">{[38, 62, 48, 90, 71].map((h) => <i key={h} style={{ height: `${h}%` }} />)}</div> },
]

/**
 * One continuous shot. The painted shutter rolls up on a dark dining room, the
 * menu rises into view, then the room shrinks to a picture on the wall while
 * the dishes spill out of the phone.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const store = useMenuStore()
  usePointerDepth(stage)
  useStretch(title, 112, 125)

  useMotion(root, ({ desktop }) => {
    const vw = (n: number) => () => (window.innerWidth * n) / 100
    const vh = (n: number) => () => (window.innerHeight * n) / 100
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: desktop ? 0.7 : 0.3, invalidateOnRefresh: true } })
      // The shutter
      .fromTo('.hero-photo', { scale: 1.35, yPercent: 6 }, { scale: 1.08, yPercent: 0, duration: 0.6 }, 0)
      .to('.hero-shutter', { yPercent: -124, duration: 0.42, ease: 'power1.in' }, 0)
      .fromTo('.hero-phone', { y: vh(desktop ? 64 : 60), rotationX: 24, rotationZ: desktop ? -5 : 0, transformPerspective: 1400 }, { y: 0, rotationX: 0, rotationZ: 0, duration: 0.46, ease: 'power2.out' }, 0)
      // The room
      .from('.hero-after .rise', { yPercent: 120, rotationZ: 5, duration: 0.14, stagger: 0.04, ease: 'power3.out' }, 0.32)
      .from('.hero-after p', { autoAlpha: 0, y: 24, duration: 0.1 }, 0.44)
      .to('.hero-after .rise', { yPercent: -125, duration: 0.09, stagger: 0.02, ease: 'power2.in' }, 0.62)
      .to('.hero-after p', { autoAlpha: 0, y: -30, duration: 0.07 }, 0.61)
      // The picture on the wall
      .fromTo('.hero-frame', { clipPath: 'inset(0svh 0vw 0svh 0vw)' }, { clipPath: desktop ? 'inset(16svh 20vw 16svh 20vw)' : 'inset(24svh 7vw 20svh 7vw)', duration: 0.24, ease: 'power2.inOut' }, 0.68)
      .to('.hero-photo', { scale: 1, duration: 0.24 }, 0.68)
      .to('.hero-phone', { x: desktop ? () => window.innerWidth * -0.14 - (document.querySelector<HTMLElement>('.hero-phone')?.offsetWidth ?? 0) / 2 : 0, scale: desktop ? 1 : 0.8, y: desktop ? 0 : vh(-7), rotationY: desktop ? -16 : -8, rotationZ: 3, duration: 0.24, ease: 'power2.inOut' }, 0.68)
      .fromTo('.hero-dish', { x: 0, y: 0, scale: 0.2, rotation: 0, autoAlpha: 0 }, {
        x: (i) => vw((desktop ? [-31, 27, -24, 32] : [-31, 31, -30, 32])[i])(),
        y: (i) => vh((desktop ? [-17, -24, 22, 17] : [-25, -20, 24, 28])[i])(),
        scale: 1, rotation: (i) => [-9, 7, 6, -5][i], autoAlpha: 1, duration: 0.24, stagger: 0.015, ease: 'back.out(1.3)',
      }, 0.7)
      .to({}, { duration: 0.05 })
  })

  /** Clicking the tag rolls the shutter up for you. Any scroll of your own takes over. */
  const pull = () => {
    const travel = root.current!.offsetHeight - window.innerHeight
    if (reducedMotion() || travel < 10) return document.getElementById('about')!.scrollIntoView()
    const pos = { y: window.scrollY }
    const tween = gsap.to(pos, { y: travel * 0.52, duration: 2.2, ease: 'power2.inOut', onUpdate: () => window.scrollTo({ top: pos.y, behavior: 'instant' }), onComplete: () => stop() })
    const stop = () => { tween.kill(); ['wheel', 'touchstart', 'keydown'].forEach((t) => window.removeEventListener(t, stop)) }
    ;['wheel', 'touchstart', 'keydown'].forEach((t) => window.addEventListener(t, stop, { passive: true }))
  }

  return (
    <section className="hero" id="home" ref={root}>
      <div className="hero-stage" ref={stage}>
        <div className="hero-frame">
          <img className="hero-photo" src={photo(photos.interior, 1800)} srcSet={`${photo(photos.interior, 900, 1300)} 900w, ${photo(photos.interior, 1800)} 1800w`} sizes="100vw" alt="Dining room with tables set for guests" fetchPriority="high" />
        </div>
        <div className="hero-after">
          <h2><span><i className="rise">Same shop.</i></span>{' '}<span><i className="rise">New front door.</i></span></h2>
          <p>Your menu, your timings and your way in, on the phone your customer is already holding.</p>
        </div>
        <div className="hero-spill" aria-hidden="true">
          {spill.map((d, i) => (
            <div key={d.label} className="hero-dish" style={{ zIndex: i % 2 ? 1 : 3 }}>
              <div className={`drift drift-${i}`}>{d.art}<b>{d.label}</b></div>
            </div>
          ))}
          <div className="drift drift-phone"><Phone className="hero-phone" inert><CafeMenu store={store} eager /></Phone></div>
        </div>
        <div className="hero-shutter">
          <div className="hero-shutter-inner slats">
            <div className="hero-light" aria-hidden="true" />
            <h1 ref={title}>
              <span><Letters text="Let’s open" /></span>
              <span><Letters text="your business" from={8} /></span>
              <span><Letters text="online." from={18} /></span>
            </h1>
            <div className="hero-foot">
              <p>NEXZY is a digital studio. We make menus, websites, online stores and software that bring everyday businesses up to date.</p>
              <div className="hero-cta">
                <Button href="#menus">See digital menus</Button>
                <Button href="#services" tone="line" arrow={false}>Everything we make</Button>
              </div>
            </div>
            <div className="shutter-rail" aria-hidden="true"><i /><i /></div>
            <button className="shutter-pull" onClick={pull}>Roll it up <ArrowDown size={16} aria-hidden="true" /></button>
          </div>
        </div>
      </div>
    </section>
  )
}
