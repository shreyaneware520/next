import { useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { Headline } from '../components/ui'
import { faqs, whatsappLink } from '../content'
import { gsap, ScrollTrigger, useMotion } from '../lib/motion'

export function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  const root = useRef<HTMLElement>(null)
  const sign = useRef<HTMLDivElement>(null)
  const nudge = (angle: number) => {
    gsap.killTweensOf(sign.current, 'rotation')
    gsap.timeline().to(sign.current, { rotation: angle, duration: 0.25, ease: 'power2.out' }).to(sign.current, { rotation: 0, duration: 2.4, ease: 'elastic.out(1.4, 0.22)' })
  }
  useMotion(root, ({ desktop }) => {
    gsap.from('.faq-list > div', { '--rule': 0, duration: 1.2, stagger: 0.07, ease: 'expo.inOut', scrollTrigger: { trigger: '.faq-list', start: 'top 85%' } })
    if (!desktop) return
    gsap.fromTo('.open-sign-board', { rotationY: 180 }, { rotationY: 0, duration: 1.3, ease: 'back.out(1.3)', scrollTrigger: { trigger: root.current, start: 'top 35%', toggleActions: 'play none none reverse' } })
    // Scrolling makes it swing, the way a door does.
    ScrollTrigger.create({ trigger: root.current, start: 'top bottom', end: 'bottom top', onUpdate: (s) => { const v = s.getVelocity(); if (Math.abs(v) > 700 && !gsap.isTweening(sign.current)) nudge(gsap.utils.clamp(-9, 9, v / 260)) } })
  })
  return (
    <section className="faq" id="faq" ref={root}>
      <div className="faq-side">
        <Headline voice="focus">Fair questions.</Headline>
        <p>Something else on your mind? <a href={whatsappLink('Hi NEXZY, I have a question.')} target="_blank" rel="noreferrer">Ask us on WhatsApp</a>.</p>
        <div className="open-sign" ref={sign} aria-hidden="true" onPointerEnter={(e) => { if (e.pointerType === 'mouse') nudge(e.movementX >= 0 ? 9 : -9) }}>
          <div className="open-sign-board"><div>Open<small>for questions</small></div><div>Closed</div></div>
        </div>
      </div>
      <div className="faq-list">
        {faqs.map(([q, a], i) => (
          <div key={q} className={open === i ? 'is-open' : ''}>
            <h3><button aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? null : i)}>{q}<Plus size={22} aria-hidden="true" /></button></h3>
            <div id={`faq-${i}`} className="faq-a" inert={open !== i}><p>{a}</p></div>
          </div>
        ))}
      </div>
    </section>
  )
}
