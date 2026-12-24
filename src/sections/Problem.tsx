import { useRef } from 'react'
import { gsap, SplitText, useMotion } from '../lib/motion'

/** What a new customer runs into today, shown as the objects themselves. */
export function Problem() {
  const root = useRef<HTMLElement>(null)
  useMotion(root, ({ desktop }) => {
    const section = root.current!
    const h2 = section.querySelector('h2')!
    const split = SplitText.create(h2, { type: 'words' })
    gsap.from(split.words, { opacity: 0.14, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.problem h2', start: desktop ? 'top 75%' : 'top 85%', endTrigger: desktop ? section : undefined, end: desktop ? 'top -15%' : 'bottom 45%', scrub: 0.4 } })
    gsap.utils.toArray<HTMLElement>('.relic').forEach((el) => {
      const depth = Number(el.dataset.depth)
      gsap.fromTo(el, { y: depth * (desktop ? 170 : 26) }, { y: -depth * (desktop ? 170 : 26), ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 } })
      gsap.from(el.firstElementChild, { rotation: Number(el.dataset.tilt) * 3, scale: 0.92, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } })
    })
    // Prices get crossed out, messages pile up, the register fills in.
    const act = (trigger: string, delay = 0.35) => gsap.timeline({ delay, scrollTrigger: { trigger, start: 'top 62%' } })
    act('.paper-menu').fromTo('.paper-menu s', { '--cut': 0 }, { '--cut': 1, duration: 0.35, stagger: 0.14, ease: 'power2.inOut' }).from('.paper-menu em', { opacity: 0, scale: 2, rotation: -14, duration: 0.3, stagger: 0.14, ease: 'back.out(2)' }, 0.25)
    act('.search-card').from('.search-card p', { y: 26, opacity: 0, duration: 0.6, stagger: 0.35, ease: 'power3.out' })
    act('.chat-card').from('.chat-card p', { scale: 0.3, opacity: 0, transformOrigin: '0% 100%', duration: 0.5, stagger: 0.38, ease: 'back.out(1.8)' })
    act('.register').from('.register p', { clipPath: 'inset(0% 100% 0% 0%)', duration: 0.55, stagger: 0.25, ease: 'power1.inOut' })

    if (desktop) {
      // The orange full stop opens until it is the whole screen, and the next section begins inside it.
      const stop = section.querySelector<HTMLElement>('.stop')!
      const flood = section.querySelector<HTMLElement>('.flood')!
      const at = (r: number) => () => {
        const s = stop.getBoundingClientRect(), h = h2.getBoundingClientRect()
        const x = s.left + s.width / 2
        const y = window.innerHeight * 0.24 + (s.top - h.top) + s.height * 0.76
        return `circle(${r ? Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 20 : 0}px at ${x}px ${y}px)`
      }
      gsap.fromTo(flood, { clipPath: at(0) }, { clipPath: at(1), ease: 'power2.in', scrollTrigger: { trigger: section, start: () => `bottom ${window.innerHeight * 1.75}px`, end: 'bottom bottom', scrub: 0.4, invalidateOnRefresh: true } })
      gsap.to('.relic figcaption', { filter: 'blur(8px)', opacity: 0, ease: 'none', scrollTrigger: { trigger: section, start: () => `bottom ${window.innerHeight * 1.7}px`, end: () => `bottom ${window.innerHeight * 1.35}px`, scrub: true } })
    }
    return () => split.revert()
  })
  return (
    <section className="problem" id="about" ref={root}>
      <div className="problem-text">
        <h2>Your regulars know how good you are. New customers meet this first<span className="stop">.</span></h2>
      </div>
      <div className="flood-track" aria-hidden="true"><div className="flood" /></div>

      <figure className="relic r1" data-depth="0.5" data-tilt="-4">
        <div className="paper-menu" aria-hidden="true">
          <strong>MENU</strong>
          <p>Special tea <span><s>15</s> <em>20</em></span></p>
          <p>Cold coffee <span><s>60</s> <s>75</s> <em>90</em></span></p>
          <p><s>Veg sandwich</s> <span><em>not avail.</em></span></p>
          <p>Paneer roll <span><s>110</s> <em>ask</em></span></p>
          <p>Masala dosa <span><s>80</s> <em>95</em></span></p>
        </div>
        <figcaption><b>A menu that can’t keep up.</b> Every price change means a pen or a printer.</figcaption>
      </figure>

      <figure className="relic r2" data-depth="1" data-tilt="3">
        <div className="search-card" aria-hidden="true">
          <div className="search-box">cafe near me open now</div>
          <p><b>The place down the road</b><span>Menu · Website · Directions</span></p>
          <p className="search-you"><b>Your business</b><span>No website. Hours not added.</span></p>
        </div>
        <figcaption><b>Found last, or not at all.</b> People search first, then walk in.</figcaption>
      </figure>

      <figure className="relic r3" data-depth="0.75" data-tilt="-3">
        <div className="chat-card" aria-hidden="true">
          <p>Are you open today?</p><p>Pls send menu</p><p>Do you have parking</p><p>Hello??</p><p>Ok going somewhere else</p>
        </div>
        <figcaption><b>The same questions, all day.</b> Each one waits until someone is free to type.</figcaption>
      </figure>

      <figure className="relic r4" data-depth="0.4" data-tilt="2">
        <div className="register" aria-hidden="true">
          <strong>Appointments</strong>
          <p><span>10.00</span> Mrs. Deshmukh</p><p><span>10.15</span> <s>Rahul</s> came late</p><p><span>10.15</span> Imran (???)</p><p><span>10.30</span> call back!!</p><p><span>11.00</span> <s>Joshi</s> shifted to Thu</p>
        </div>
        <figcaption><b>One register, one pair of hands.</b> Double bookings and missed calls follow.</figcaption>
      </figure>
    </section>
  )
}
