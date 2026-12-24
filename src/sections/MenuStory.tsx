import { useRef, useState, type CSSProperties } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { reducedMotion, usePointerDepth } from '../components/fx'
import { Headline, Photo, usePreload } from '../components/ui'
import { menu } from '../content'
import { CafeMenu, Phone, useMenuStore } from '../demos/CafeMenu'
import { gsap, ScrollTrigger, useMotion } from '../lib/motion'

const menuUrl = () => `${window.location.origin}/#sample-menu`

const chapters = [
  { name: 'Scan', say: 'A small code on the table opens your menu. No app, and no waiting for a card.' },
  { name: 'Drinks', say: 'Guests flick between categories, the way they’d turn a page.' },
  { name: 'Plates', say: 'A good photo and one plain line do the selling. Tap any dish to open it.' },
  { name: 'Sweets', say: 'New season, new price, new special. The menu changes and the table card stays put.' },
]
/** Where each chapter starts, and where a tap on its name should land, as a share of the scroll. */
const starts = [0, 0.27, 0.52, 0.77]
const stops = [0.13, 0.43, 0.67, 0.95]

const sets = ['Drinks', 'Plates', 'Sweets'].map((c) => menu[c].slice(0, 4))
const tiles = Array.from({ length: 81 }, (_, i) => i)

/**
 * The flagship, told by scrolling: a table card is scanned, the phone opens,
 * and each category swings round it like dishes on a turntable. The phone is
 * the real demo menu throughout.
 */
export function MenuStory() {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const store = useMenuStore()
  const [chapter, setChapter] = useState(0)
  const now = useRef(0)
  usePointerDepth(stage)
  usePreload(stage, sets.flat().map((d): [string, number, number] => [d.img, 220, 220]))

  const turn = (i: number) => {
    if (i === now.current) return
    now.current = i
    setChapter(i)
    store.setDetail(null)
    store.setCategory(chapters[Math.max(1, i)].name)
  }

  const go = (i: number) => {
    if (reducedMotion()) return turn(i)
    const el = track.current!
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * stops[i], behavior: 'smooth' })
  }

  useMotion(root, ({ desktop }) => {
    const W = () => window.innerWidth
    const H = () => window.innerHeight
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: track.current, start: 'top top', end: 'bottom bottom', scrub: desktop ? 0.6 : 0.3, invalidateOnRefresh: true } })
    // Scan
    tl.fromTo('.fl-phone', { x: () => (W() * (desktop ? 0.13 : 0.17)), y: () => H() * 0.95, rotation: 14, rotationY: -28, transformPerspective: 1500 }, { y: () => H() * (desktop ? 0 : 0.09), rotation: 5, rotationY: -12, duration: 0.11, ease: 'power2.out' }, 0)
      .fromTo('.cam-frame', { scale: 1.35, rotation: -5 }, { scale: 1, rotation: 0, duration: 0.05, ease: 'power2.inOut' }, 0.1)
      .fromTo('.cam-link', { yPercent: 160, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.025, ease: 'back.out(2)' }, 0.145)
      .to('.cam', { yPercent: -101, duration: 0.06, ease: 'power2.in' }, 0.2)
      .to('.fl-phone', { x: 0, y: 0, rotation: 0, rotationY: 0, duration: 0.09, ease: 'power2.inOut' }, 0.19)
      .to('.fl-tent', { x: () => W() * -0.7, rotation: -28, duration: 0.09, ease: 'power2.in' }, 0.17)
      .to({}, { duration: 0.01 }, 0.99)
    // Each category arrives from below on the turntable and leaves over the top.
    gsap.utils.toArray<HTMLElement>('.orbit').forEach((orbit, i) => {
      const at = starts[i + 1] - 0.045
      const cards = orbit.querySelectorAll('.plate')
      tl.fromTo(`.wash-${i + 1}`, { clipPath: 'circle(0% at 50% 56%)' }, { clipPath: 'circle(118% at 50% 56%)', duration: 0.12, ease: 'power1.inOut' }, at - 0.015)
        .fromTo(orbit, { rotation: 105 }, { rotation: 0, duration: 0.12, ease: 'power2.out' }, at)
        .fromTo(orbit, { visibility: 'hidden' }, { visibility: 'visible', duration: 0.001 }, at)
        .fromTo(cards, { rotation: -105, scale: 0.4 }, { rotation: 0, scale: 1, duration: 0.12, ease: 'power2.out' }, at)
        .fromTo(`.fl-word-${i + 1}`, { x: () => W() * 1.05 }, { x: () => (desktop ? W() * -1.25 : W() * -1.9), duration: 0.3 }, at - 0.01)
      if (i < 2) {
        const out = starts[i + 2] - 0.105
        tl.to(orbit, { rotation: -105, duration: 0.075, ease: 'power2.in' }, out)
          .to(cards, { rotation: 105, scale: 0.4, duration: 0.075, ease: 'power2.in' }, out)
          .to(orbit, { visibility: 'hidden', duration: 0.001 }, out + 0.075)
      }
    })
    // The table card arrives while its code assembles.
    gsap.fromTo('.tent', { rotationY: -80, rotationX: 14, y: desktop ? 160 : 50 }, { rotationY: -16, rotationX: 4, y: 0, ease: 'none', scrollTrigger: { trigger: track.current, start: 'top 85%', end: 'top top', scrub: 0.6 } })
    gsap.fromTo('.tent-tiles i', { scale: 1.04 }, { scale: 0, ease: 'power2.in', duration: 0.3, stagger: { amount: 0.8, from: 'random' }, scrollTrigger: { trigger: track.current, start: 'top 60%', end: 'top -8%', scrub: 0.5 } })
    const watch = ScrollTrigger.create({
      trigger: track.current, start: 'top top', end: 'bottom bottom',
      onUpdate: (s) => {
        turn(starts.filter((p) => s.progress >= p).length - 1)
        stage.current!.style.setProperty('--at', s.progress.toFixed(4))
      },
    })
    return () => watch.kill()
  })

  return (
    <section className="solutions flagship" id="menus" ref={root}>
      <div className="solutions-intro">
        <Headline voice="hinge">Your menu can do more than sit on a table.</Headline>
        <p>Digital menus are what we do most. Scroll to scan one.</p>
      </div>
      <div className="fl" ref={track}>
        <div className="fl-stage" ref={stage} data-chapter={chapter}>
          <div className="wash wash-1" /><div className="wash wash-2" /><div className="wash wash-3" />
          {chapters.slice(1).map((c, i) => <div key={c.name} className={`fl-word fl-word-${i + 1}`} aria-hidden="true">{c.name}</div>)}
          <div className="fl-tent">
            <div className="tent-scene">
              <div className="tent-tilt">
                <div className="tent">
                  <div className="tent-face">
                    <strong>Santra Café</strong>
                    <div className="tent-code">
                      <QRCodeSVG value={menuUrl()} bgColor="transparent" fgColor="#10231d" level="M" title="QR code that opens the live demo menu" />
                      <div className="tent-tiles" aria-hidden="true">{tiles.map((t) => <i key={t} />)}</div>
                    </div>
                    <span>Scan for the menu</span>
                  </div>
                  <div className="tent-side" />
                </div>
              </div>
            </div>
          </div>
          {sets.map((dishes, s) => (
            <div key={s} className={`orbit orbit-${s + 1}`} inert={chapter !== s + 1}>
              {dishes.map((d, i) => (
                <div key={d.id} className={`plate plate-${dishes.length === 3 && i === 2 ? 3 : i}`} style={{ '--k': i % 2 ? -1 : 1 } as CSSProperties}>
                  <button onClick={() => store.setDetail(d)} data-cursor="Open it" aria-label={`Open ${d.name} on the phone`}>
                    <Photo id={d.img} w={460} h={460} />
                    <span><b>{d.name}</b><em>₹{store.prices[d.id]}</em></span>
                  </button>
                </div>
              ))}
            </div>
          ))}
          <div className="fl-phone">
            <Phone label="Phone showing the demo menu">
              <div className="fl-live" inert={chapter === 0}><CafeMenu store={store} /></div>
              <div className="cam" aria-hidden="true">
                <div className="cam-frame"><QRCodeSVG value={menuUrl()} bgColor="#fff" fgColor="#10231d" level="M" marginSize={2} /><i /><i /><i /><i /></div>
                <div className="cam-link">Open Santra Café’s menu</div>
              </div>
            </Phone>
          </div>
          <div className="fl-say">
            <p key={chapter}>{chapters[chapter].say}</p>
            <div role="group" aria-label="Parts of the menu story">
              {chapters.map((c, i) => <button key={c.name} aria-pressed={i === chapter} onClick={() => go(i)}>{c.name}</button>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
