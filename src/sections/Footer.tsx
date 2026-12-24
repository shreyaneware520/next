import { useRef } from 'react'
import { Letters, useStretch } from '../components/fx'
import { contact, navItems, whatsappLink } from '../content'
import { gsap, useMotion } from '../lib/motion'

/** The shutter comes back down at the end of the page. */
export function Footer() {
  const root = useRef<HTMLElement>(null)
  const word = useRef<HTMLDivElement>(null)
  useStretch(word, 108, 125)
  useMotion(root, () => {
    gsap.fromTo('.footer-shutter', { yPercent: -70 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: true } })
  })
  return (
    <footer className="footer" ref={root}>
      <div className="footer-shutter slats">
        <div className="footer-links">
          <p>The shop shuts at night.<br />Your website doesn’t.</p>
          <nav aria-label="Footer">{navItems.map((n) => <a key={n.id} href={`#${n.id}`}>{n.label}</a>)}</nav>
          <div>
            <a href={contact.tel}>{contact.phone}</a>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
            <a href={whatsappLink()} target="_blank" rel="noreferrer">WhatsApp</a>
          </div>
        </div>
        <div className="footer-word" aria-hidden="true" ref={word}><Letters text="NEXZY" /></div>
        <small>© 2026 NEXZY. Made in Nagpur.</small>
        <div className="shutter-rail" aria-hidden="true"><i /><i /></div>
      </div>
    </footer>
  )
}
