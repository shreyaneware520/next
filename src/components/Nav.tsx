import { useEffect, useRef, useState } from 'react'
import { contact, navItems, whatsappLink } from '../content'
import { Brand } from './ui'

export function Nav() {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [active, setActive] = useState('')
  const toggle = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const links = useRef<HTMLElement>(null)
  const marker = useRef<HTMLElement>(null)

  /** One orange marker slides between links: to the hovered one, else the current section. */
  const point = (to?: HTMLElement | null) => {
    const el = to ?? links.current?.querySelector<HTMLElement>('[aria-current]')
    const m = marker.current
    if (!m) return
    m.style.opacity = el ? '1' : '0'
    if (el) m.style.transform = `translateX(${el.offsetLeft}px) scaleX(${el.offsetWidth / 100})`
  }
  useEffect(() => point(), [active])

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      const hero = document.getElementById('home')
      const travel = hero ? hero.offsetHeight - window.innerHeight : 0
      setSolid(y > Math.max(travel * 0.76, window.innerHeight * 0.6))
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 60)
        last = y
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) setActive(e.target.id)
        else setActive((a) => (a === e.target.id ? '' : a))
      }),
      { rootMargin: '-45% 0px -54% 0px' },
    )
    navItems.forEach(({ id }) => { const el = document.getElementById(id); if (el) seen.observe(el) })
    return () => { window.removeEventListener('scroll', onScroll); seen.disconnect() }
  }, [])

  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    root.style.overflow = 'hidden'
    const wide = window.matchMedia('(min-width: 900px)')
    const onWide = () => wide.matches && setOpen(false)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); toggle.current?.focus() }
      if (e.key !== 'Tab' || !panel.current) return
      const stops = [toggle.current!, ...panel.current.querySelectorAll<HTMLElement>('a')]
      const i = stops.indexOf(document.activeElement as HTMLElement)
      if (e.shiftKey && i <= 0) { e.preventDefault(); stops[stops.length - 1].focus() }
      else if (!e.shiftKey && i === stops.length - 1) { e.preventDefault(); stops[0].focus() }
    }
    window.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => { root.style.overflow = ''; window.removeEventListener('keydown', onKey); wide.removeEventListener('change', onWide) }
  }, [open])

  return (
    <>
      <header className={`nav ${solid && !open ? 'is-solid' : ''} ${hidden && !open ? 'is-hidden' : ''}`}>
        <Brand />
        <nav aria-label="Main" ref={links} onPointerLeave={() => point()}>
          {navItems.map((n) => (
            <a key={n.id} className="roll" href={`#${n.id}`} aria-current={active === n.id ? 'location' : undefined} onPointerEnter={(e) => point(e.currentTarget)} onFocus={(e) => point(e.currentTarget)} onBlur={() => point()}>
              <span data-t={n.label}>{n.label}</span>
            </a>
          ))}
          <i ref={marker} className="nav-marker" aria-hidden="true" />
        </nav>
        <a className="nav-talk" href="#contact">Let’s talk</a>
        <button ref={toggle} className="nav-toggle" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
          <span className="roll"><span key={String(open)} className="nav-word">{open ? 'Close' : 'Menu'}</span></span>
        </button>
      </header>
      <div ref={panel} id="mobile-menu" className={`mobile-menu slats ${open ? 'is-open' : ''}`} inert={!open}>
        <nav aria-label="Mobile">
          {[...navItems, { label: 'Let’s talk', id: 'contact' }].map((n, i) => (
            <a key={n.id} href={`#${n.id}`} onClick={() => setOpen(false)}><span style={{ transitionDelay: open ? `${0.18 + i * 0.055}s` : '0s' }}>{n.label}</span></a>
          ))}
        </nav>
        <div className="mobile-menu-foot">
          <a href={contact.tel}>Call {contact.phone}</a>
          <a href={whatsappLink()} target="_blank" rel="noreferrer">WhatsApp us</a>
        </div>
      </div>
    </>
  )
}
