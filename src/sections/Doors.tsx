import { useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { canHover } from '../components/fx'
import { Headline, Photo } from '../components/ui'
import { photos, services } from '../content'
import { gsap, useMotion } from '../lib/motion'

const art = {
  menus: <div className="art-plates"><Photo id="1567188040759-fb8a883dc6d8" w={460} h={460} /><Photo id="1461023058943-07fcbe16d735" w={300} h={300} /></div>,
  websites: <div className="art-web"><i /><Photo id={photos.clinic} w={640} h={420} /></div>,
  digitalization: <div className="art-paper"><p>Mrs. Deshmukh <s>10.00</s> 11.00</p><p><b>11:00</b> Mrs. Deshmukh</p></div>,
  stores: <div className="art-store"><Photo id={photos.urn} w={420} h={520} /><b>₹1,450</b></div>,
  software: <div className="art-soft">{[34, 52, 45, 78, 66, 96, 58].map((h) => <i key={h} style={{ height: `${h}%` }} />)}</div>,
} as Record<string, React.ReactNode>

/** Five shopfronts in a row. Point at one, tap it or tab to it, and its shutter goes up. */
export function Doors() {
  const root = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(0)
  useMotion(root, ({ desktop }) => {
    gsap.from('.door', { yPercent: (i) => (desktop ? [18, 62, 34, 88, 48][i] : 0), xPercent: (i) => (desktop ? 0 : i % 2 ? 40 : -40), ease: 'power2.out', duration: 1, stagger: 0.1, scrollTrigger: { trigger: '.doors', start: 'top 95%', end: 'top 25%', scrub: 0.5 } })
  })
  return (
    <section className="services" id="services" ref={root}>
      <div className="services-head">
        <Headline voice="tumble">Five shutters. Open any of them.</Headline>
        <p>Menus are where we usually start. The rest is here when your business is ready for it.</p>
      </div>
      <div className="doors">
        {services.map((s, i) => (
          <article key={s.id} className={`door door-${s.id} ${i === open ? 'is-open' : ''}`} onPointerEnter={() => { if (canHover()) setOpen(i) }}>
            <h3><button aria-expanded={i === open} aria-controls={`room-${s.id}`} onClick={() => setOpen(i)}>{s.name}</button></h3>
            <div className="door-in">
              <div className="room" id={`room-${s.id}`} inert={i !== open}>
                <div className="room-art" aria-hidden="true">{art[s.id]}</div>
                <p>{s.line}</p>
                <ul>{s.includes.map((x) => <li key={x}>{x}</li>)}</ul>
                <a href={`#${s.id}`}>See it working <ArrowDown size={18} aria-hidden="true" /></a>
              </div>
              <div className="door-shutter slats" aria-hidden="true"><div className="shutter-rail"><i /></div></div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
