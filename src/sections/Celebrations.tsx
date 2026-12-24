import { useRef, useState } from 'react'
import { canHover, usePointerDepth } from '../components/fx'
import { Button, Headline, Photo, usePreload } from '../components/ui'
import { photos, type Need } from '../content'
import { gsap, useMotion } from '../lib/motion'

const pages = ['Surprise', 'Memories', 'Story', 'Letter'] as const

export function Celebrations({ onNeed }: { onNeed: (n: Need) => void }) {
  const root = useRef<HTMLElement>(null)
  const [page, setPage] = useState<(typeof pages)[number]>('Surprise')
  const frame = useRef<HTMLDivElement>(null)
  usePointerDepth(frame)
  usePreload(frame, [[photos.friends, 620, 800], [photos.toast, 520, 620]])

  // The picture ripples as one page becomes the next. Pointer devices only.
  const turn = (p: (typeof pages)[number]) => {
    if (p === page) return
    setPage(p)
    if (!canHover()) return
    const map = root.current!.querySelector('feDisplacementMap')!
    const box = frame.current!
    box.classList.add('is-liquid')
    gsap.fromTo(map, { attr: { scale: 130 } }, { attr: { scale: 0 }, duration: 1.1, ease: 'power3.out', overwrite: true, onComplete: () => box.classList.remove('is-liquid') })
  }
  useMotion(root, ({ desktop }) => {
    gsap.utils.toArray<HTMLElement>('.balloon').forEach((b, i) =>
      gsap.fromTo(b, { y: () => window.innerHeight * 0.5, rotation: -8 + i * 5 }, { y: () => -window.innerHeight * [1.15, 0.8, 1.5][i], rotation: 9 - i * 6, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.6 + i * 0.4 } }))
    if (desktop) gsap.fromTo('.party-frame', { rotationY: -24, rotationX: 8, transformPerspective: 1400 }, { rotationY: 0, rotationX: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 90%', end: 'top 10%', scrub: 0.6 } })
    gsap.fromTo('.party-frame', { clipPath: 'inset(18% 22% 18% 22%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'top 25%', scrub: 0.5 } })
  })
  return (
    <section className="party" ref={root}>
      <svg className="balloons" aria-hidden="true" width="0" height="0"><filter id="liquid"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G" /></filter></svg>
      {['santra', 'shutter', 'lime'].map((c, i) => (
        <svg key={c} className={`balloon balloon-${i}`} viewBox="0 0 100 260" aria-hidden="true" style={{ color: `var(--${c})` }}>
          <path fill="currentColor" d="M50 2c27 0 46 21 46 49 0 30-24 58-46 66C28 109 4 81 4 51 4 23 23 2 50 2zM43 122l7-8 7 8z" /><path fill="none" stroke="#10231d" strokeOpacity=".45" strokeWidth="1.5" d="M50 122c-9 26 10 42 1 70s6 40 0 66" /><path fill="#fff" fillOpacity=".45" d="M24 30c5-10 13-15 21-16-7 5-13 11-17 21z" />
        </svg>
      ))}
      <div className="party-copy">
        <Headline voice="float">We also build for birthdays.</Headline>
        <p>Personal websites for birthdays, anniversaries and love stories, made from your photos and your words. One link, sent to one person.</p>
        <div className="party-tabs" role="group" aria-label="Pages of the example birthday website">
          {pages.map((p) => <button key={p} aria-pressed={p === page} onClick={() => turn(p)}>{p}</button>)}
        </div>
        <Button href="#contact" tone="ink" onClick={() => onNeed('Celebration website')}>Plan a surprise</Button>
      </div>
      <div className="party-frame" ref={frame} role="status" aria-label={`Example page: ${page}`}>
        <div key={page} className={`party-page party-${page.toLowerCase()}`}>
          {page === 'Surprise' && <><Photo id={photos.party} w={900} h={900} alt="Birthday decorations" /><h3>Make a wish, Maya.</h3></>}
          {page === 'Memories' && <><Photo id={photos.friends} w={620} h={800} alt="Friends together at sunset" /><Photo id={photos.toast} w={520} h={620} alt="A celebration with friends" /><h3>Our favourite kind of days</h3></>}
          {page === 'Story' && <ol>{['The first hello', 'That rainy Sunday', 'Our little adventures', 'To everything next'].map((x) => <li key={x}>{x}</li>)}</ol>}
          {page === 'Letter' && <p>Every ordinary day feels a little more golden with you in it. Here’s to all the memories we’ve made, and all the ones waiting for us.</p>}
        </div>
        <small>Example website</small>
      </div>
    </section>
  )
}
