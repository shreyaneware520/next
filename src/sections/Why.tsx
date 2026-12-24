import { useRef, type PointerEvent } from 'react'
import { gsap, useMotion } from '../lib/motion'

const reasons = [
  ['Simple', 'If your staff can use WhatsApp, they can use what we make.'],
  ['Modern', 'Designed for you from a blank page, so you don’t look like the shop next door.'],
  ['Mobile-first', 'We design on the phone first, because that’s where your customers are.'],
  ['Useful', 'Every screen has a job: a sale, a booking or one less phone call.'],
  ['Personal', 'You talk to the people who build it, before and after launch.'],
]

/** Each word stretches to full width as it crosses the middle of the screen. */
export function Why() {
  const root = useRef<HTMLElement>(null)
  useMotion(root, () => {
    gsap.utils.toArray<HTMLElement>('.why li').forEach((li) => {
      gsap.timeline({ scrollTrigger: { trigger: li, start: 'top 95%', end: 'bottom 5%', scrub: 0.4 }, defaults: { ease: 'sine.inOut' } })
        .fromTo(li, { '--w': '75%', '--o': 0.3 }, { '--w': '125%', '--o': 1, duration: 1 })
        .to(li, { '--w': '75%', '--o': 0.3, duration: 1 }, 1.25)
    })
  })
  // Park the fill on the pointer's side without a transition, then let it slide.
  const fill = (e: PointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== 'mouse') return
    const li = e.currentTarget
    const r = li.getBoundingClientRect()
    const side = e.clientY < r.top + r.height / 2 ? '-101%' : '101%'
    if (e.type === 'pointerleave') { li.style.setProperty('--edge', side); li.classList.remove('is-in'); return }
    li.classList.add('is-parked')
    li.style.setProperty('--edge', side)
    void li.offsetHeight
    li.classList.remove('is-parked')
    li.classList.add('is-in')
  }
  return (
    <section className="why" ref={root}>
      <h2>Why work with us?</h2>
      <ul>{reasons.map(([w, d]) => <li key={w} onPointerEnter={fill} onPointerLeave={fill}><h3>{w}</h3><p>{d}</p></li>)}</ul>
    </section>
  )
}
