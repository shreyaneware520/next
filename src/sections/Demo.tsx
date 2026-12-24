import { useRef, useState, type PointerEvent } from 'react'
import { canHover, usePointerDepth } from '../components/fx'
import { Button, Headline } from '../components/ui'
import type { Need } from '../content'
import { CafeMenu, OwnerPanel, Phone, useMenuStore } from '../demos/CafeMenu'
import { gsap, useMotion } from '../lib/motion'

/** One menu, two sides: what the guest holds and what the owner controls. */
export function Demo({ onNeed }: { onNeed: (n: Need) => void }) {
  const root = useRef<HTMLElement>(null)
  const store = useMenuStore()
  const [side, setSide] = useState<'guest' | 'owner'>('guest')
  const stage = useRef<HTMLDivElement>(null)
  const spark = useRef<HTMLDivElement>(null)
  usePointerDepth(stage)

  // An owner's edit visibly travels to the guest's phone.
  const send = (e: PointerEvent) => {
    const button = (e.target as Element).closest('.owner-price button, .owner-stock')
    const row = button?.closest('li')
    if (!button || !row || !canHover()) return
    const i = [...row.parentElement!.children].indexOf(row)
    const to = root.current!.querySelectorAll('.demo-guest .cm-list li')[i]?.querySelector('.cm-row')
    if (!to) return
    const o = stage.current!.getBoundingClientRect(), a = button.getBoundingClientRect(), b = to.getBoundingClientRect()
    const screen = root.current!.querySelector('.demo-guest .phone')!.getBoundingClientRect()
    gsap.timeline({ defaults: { overwrite: true } })
      .fromTo(spark.current, { x: a.left - o.left + 12, y: a.top - o.top + 12, scale: 1, autoAlpha: 1 }, { x: b.left - o.left + 14, duration: 0.55, ease: 'power2.inOut' })
      .to(spark.current, { y: Math.min(b.top, screen.bottom - 40) - o.top + 10, duration: 0.55, ease: 'back.in(1.6)', overwrite: false }, 0)
      .to(spark.current, { scale: 5, autoAlpha: 0, duration: 0.4, ease: 'power2.out', overwrite: false })
  }
  useMotion(root, ({ desktop }) => {
    gsap.fromTo('.demo-word', { xPercent: 6 }, { xPercent: -38, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.6 } })
    if (!desktop) return
    gsap.fromTo('.demo-word', { scaleX: 0.7, transformOrigin: '0% 50%' }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'center center', scrub: 0.6 } })
    gsap.from('.demo-guest', { y: 200, rotationZ: 9, rotationY: 35, transformPerspective: 1400, ease: 'none', scrollTrigger: { trigger: '.demo-stage', start: 'top bottom', end: 'top 25%', scrub: 0.6 } })
    gsap.from('.demo-owner', { y: 260, ease: 'none', scrollTrigger: { trigger: '.demo-stage', start: 'top bottom', end: 'top 15%', scrub: 0.8 } })
  })
  return (
    <section className="demo" id="sample-menu" ref={root}>
      <div className="demo-word" aria-hidden="true">Scan. Browse. Order. Scan. Browse.</div>
      <div className="demo-head">
        <Headline voice="tumble">Now run the café yourself.</Headline>
        <p>Order as a guest, then switch sides. Change a price or mark a dish sold out, and watch the phone keep up. The café is made up; the menu works.</p>
      </div>
      <div className="demo-switch" role="group" aria-label="Choose a side of the demo">
        <button aria-pressed={side === 'guest'} onClick={() => setSide('guest')}>Guest’s phone</button>
        <button aria-pressed={side === 'owner'} onClick={() => setSide('owner')}>Owner’s panel</button>
      </div>
      <div className={`demo-stage show-${side}`} ref={stage} onPointerDown={send}>
        <div className="demo-spark" ref={spark} aria-hidden="true" />
        <div className="demo-guest">
          <div className="demo-tilt"><Phone label="Guest's phone with the demo menu"><CafeMenu store={store} /></Phone></div>
        </div>
        <div className="demo-owner">
          <h3>You change it here.<br />It changes there.</h3>
          <OwnerPanel store={store} />
          <div className="ticket-slot" role="status">
            {store.ticket && (
              <div className="ticket" key={store.ticket.no}>
                <strong>Table 4</strong>
                <ul>{store.ticket.lines.map((l) => <li key={l}>{l}</li>)}</ul>
                <b>₹{store.ticket.total}</b>
              </div>
            )}
          </div>
          <button className="demo-see" onClick={() => setSide('guest')}>See it on the phone</button>
          <div className="demo-cta">
            <Button href="#contact" tone="ink" onClick={() => onNeed('Digital menu')}>Get a menu like this</Button>
            <p>Concept demo. Nothing you tap is sent anywhere.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
