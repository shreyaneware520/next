import { useEffect, useRef, useState } from 'react'
import { Headline, Photo } from '../components/ui'
import { menu } from '../content'
import { gsap, useMotion } from '../lib/motion'

const steps = [
  { t: 'We listen', d: 'Tell us how your day runs, what customers ask for and what slows you down. A call is enough to begin.' },
  { t: 'We design', d: 'You see what it will look like on a phone before anything is built. Change your mind here. It’s easy.' },
  { t: 'We build', d: 'We put in your items, photos, timings and details, then test it on real phones.' },
  { t: 'You open', d: 'You get your link and QR code, ready for the counter. We stay on hand for changes and questions.' },
]

/** The same screen goes from scribbled notes to a live menu as the steps pass. */
export function Process() {
  const root = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setStep(Number((e.target as HTMLElement).dataset.i))), {
      rootMargin: window.innerWidth < 900 ? '-66% 0px -33% 0px' : '-50% 0px -49% 0px',
    })
    root.current!.querySelectorAll('.process-steps li').forEach((li) => io.observe(li))
    return () => io.disconnect()
  }, [])
  useMotion(root, ({ desktop }) => {
    gsap.fromTo('.process-line i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.process-steps', start: 'top 50%', end: 'bottom 50%', scrub: 0.3 } })
    gsap.from('.morph-notes p', { clipPath: 'inset(-10% 100% -10% 0%)', duration: 0.6, stagger: 0.32, ease: 'power1.inOut', scrollTrigger: { trigger: '.process-sticky', start: 'top 45%' } })
    if (desktop) gsap.fromTo('.morph', { rotationY: 26, rotationX: 6, transformPerspective: 1500 }, { rotationY: -14, rotationX: -3, ease: 'none', scrollTrigger: { trigger: '.process-grid', start: 'top 60%', end: 'bottom bottom', scrub: 0.6 } })
  })
  return (
    <section className="process" id="process" ref={root}>
      <Headline voice="write">From scribble to open, in four steps.</Headline>
      <div className="process-grid">
        <div className="process-sticky" aria-hidden="true">
          <div className="morph" data-step={step}>
            <div className="morph-l morph-notes">
              <p>12 tables, 1 counter</p><p>closed Mondays!</p><p>menu in English + Marathi</p><p>people always ask for photos</p><p>owner’s favourite: <u>samosa</u></p>
            </div>
            <div className="morph-l morph-wire">
              <i className="w-hero" /><div><i /><i /><i /></div>{[0, 1, 2].map((n) => <section key={n}><i /><span><i /><i /></span></section>)}
            </div>
            <div className="morph-l morph-live">
              <Photo id={menu.Plates[0].img} w={480} h={300} />
              <strong>Santra Café</strong>
              {menu.Plates.slice(0, 3).map((d) => <p key={d.id}><Photo id={d.img} w={90} h={90} /><b>{d.name}</b><span>₹{d.price}</span></p>)}
            </div>
            <div className="morph-open">Open</div>
          </div>
        </div>
        <div className="process-line" aria-hidden="true"><i /></div>
        <ol className="process-steps">
          {steps.map((s, i) => (
            <li key={s.t} data-i={i} className={i === step ? 'is-on' : ''}>
              <span aria-hidden="true">{i + 1}</span><h3>{s.t}</h3><p>{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
