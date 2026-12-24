import { useEffect, useRef, useState } from 'react'
import { whatsappLink } from '../content'
import { gsap } from '../lib/motion'
import { canHover } from './fx'

/**
 * The orange square from the logo rides beside the pointer. Over something you
 * can play with it opens into a label; over real controls it steps aside.
 */
export function CursorLabel() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (!canHover()) return
    const text = el.querySelector('span')!
    const x = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' })
    const y = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' })
    const move = (e: PointerEvent) => {
      const t = e.target as Element
      const host = t.closest<HTMLElement>('[data-cursor]')
      const control = !!t.closest('button, a, input, textarea, label')
      if (host && !control) text.textContent = host.dataset.cursor!
      el.classList.toggle('is-open', !!host && !control)
      el.classList.toggle('is-on', !control)
      x(e.clientX + 14)
      y(e.clientY + 16)
    }
    const out = () => el.classList.remove('is-on', 'is-open')
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', out)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', out)
    }
  }, [])
  return <div ref={ref} className="cursor-label" aria-hidden="true"><span /></div>
}

export function WhatsAppFloat() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    // Appears after the hero and steps aside for the contact form and footer.
    const contact = document.getElementById('contact')!
    const check = () => setShow(window.scrollY > window.innerHeight * 1.5 && contact.getBoundingClientRect().top > window.innerHeight * 0.8)
    check()
    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [])
  return (
    <a className={`wa-float ${show ? 'is-on' : ''}`} inert={!show} href={whatsappLink()} target="_blank" rel="noreferrer" aria-label="Chat with NEXZY on WhatsApp">
      <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3.2a12.5 12.5 0 0 0-10.7 19l-1.6 6 6.2-1.6A12.5 12.5 0 1 0 16 3.2Zm0 22.7a10 10 0 0 1-5.1-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A10 10 0 1 1 16 25.9Zm5.5-7.5c-.3-.2-1.8-.9-2.1-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.2 8.2 0 0 1-2.5-1.5 9.3 9.3 0 0 1-1.7-2.1c-.2-.3 0-.5.1-.7l.5-.6.3-.5c.1-.2 0-.4 0-.6l-1-2.2c-.3-.6-.6-.5-.7-.5h-.6a1.2 1.2 0 0 0-.8.4 3.4 3.4 0 0 0-1.1 2.5 5.9 5.9 0 0 0 1.2 3.1 13.4 13.4 0 0 0 5 4.5 16 16 0 0 0 1.7.6 4.1 4.1 0 0 0 1.9.1 3 3 0 0 0 2-1.4 2.4 2.4 0 0 0 .2-1.4c-.1-.2-.3-.3-.6-.4Z" /></svg>
    </a>
  )
}
