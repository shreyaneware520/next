import { useRef, useState, type FormEvent } from 'react'
import { Mail, MessageCircle } from 'lucide-react'
import { contact, needs, whatsappLink, type Need } from '../content'
import { gsap, useMotion } from '../lib/motion'

type Errors = Partial<Record<'name' | 'phone' | 'business' | 'email', string>>

export function Contact({ need, onNeed }: { need: Need; onNeed: (n: Need) => void }) {
  const form = useRef<HTMLFormElement>(null)
  const root = useRef<HTMLElement>(null)
  useMotion(root, ({ desktop }) => {
    gsap.fromTo('.contact h2 span', { '--w': '75%', xPercent: (i) => (desktop ? [-30, -14, -22][i] : 0) }, { '--w': '112%', xPercent: 0, ease: 'power2.out', stagger: 0.12, scrollTrigger: { trigger: root.current, start: 'top 80%', end: 'top 5%', scrub: 0.5 } })
    gsap.from('.contact form > *', { y: 60, opacity: 0, duration: 0.9, stagger: 0.09, ease: 'expo.out', scrollTrigger: { trigger: form.current, start: 'top 82%' } })
  })
  const [errors, setErrors] = useState<Errors>({})
  const [sent, setSent] = useState<'whatsapp' | 'email' | null>(null)

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const via = (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'email' ? 'email' : 'whatsapp'
    const data = new FormData(e.currentTarget)
    const get = (k: string) => String(data.get(k) ?? '').trim()
    const next: Errors = {}
    if (!get('name')) next.name = 'Tell us your name.'
    if (!get('business')) next.business = 'Add your business name, or the occasion.'
    if (get('phone').replace(/\D/g, '').length < 10) next.phone = 'Enter a phone number with at least 10 digits.'
    if (get('email') && !/^\S+@\S+\.\S+$/.test(get('email'))) next.email = 'Check the email address, or leave it empty.'
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) { setSent(null); (form.current!.elements.namedItem(first) as HTMLElement).focus(); return }

    const body = [
      `Name: ${get('name')}`, `Business or occasion: ${get('business')}`, `Phone: ${get('phone')}`,
      get('email') && `Email: ${get('email')}`, `I need: ${need}`, get('details') && `\n${get('details')}`,
    ].filter(Boolean).join('\n')
    if (via === 'email') window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(`NEXZY enquiry: ${need}`)}&body=${encodeURIComponent(body)}`
    else window.open(whatsappLink(`Hi NEXZY!\n${body}`), '_blank', 'noopener')
    setSent(via)
  }

  const field = (name: keyof Errors, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className="field">
      <label htmlFor={`f-${name}`}>{label}</label>
      <input id={`f-${name}`} name={name} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `e-${name}` : undefined} onChange={() => errors[name] && setErrors({ ...errors, [name]: undefined })} {...props} />
      {errors[name] && <p id={`e-${name}`} className="field-error">{errors[name]}</p>}
    </div>
  )

  return (
    <section className="contact" id="contact" ref={root}>
      <div className="contact-copy">
        <h2><span>Ready </span><span>when </span><span>you are.</span></h2>
        <p>Tell us what you run and what’s bothering you. We’ll suggest a sensible first step.</p>
        <address>
          <a href={contact.tel}>{contact.phone}</a>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          <span>{contact.city}</span>
        </address>
      </div>
      <form ref={form} onSubmit={submit} noValidate>
        <fieldset>
          <legend>What do you need?</legend>
          <div className="needs">
            {needs.map((n) => <label key={n}><input type="radio" name="need" checked={need === n} onChange={() => onNeed(n)} /><span>{n}</span></label>)}
          </div>
        </fieldset>
        <div className="form-row">
          {field('name', 'Your name', { autoComplete: 'name', required: true })}
          {field('business', 'Business name or occasion', { autoComplete: 'organization', required: true })}
        </div>
        <div className="form-row">
          {field('phone', 'Phone number', { type: 'tel', inputMode: 'tel', autoComplete: 'tel', required: true })}
          {field('email', 'Email (optional)', { type: 'email', autoComplete: 'email' })}
        </div>
        <div className="field">
          <label htmlFor="f-details">Anything we should know? (optional)</label>
          <textarea id="f-details" name="details" rows={3} />
        </div>
        <div className="form-send">
          <button className="btn btn-ink" value="whatsapp"><span>Send on WhatsApp</span><MessageCircle size={18} aria-hidden="true" /></button>
          <button className="btn btn-line" value="email"><span>Send by email</span><Mail size={18} aria-hidden="true" /></button>
        </div>
        <p className="form-status" role="status">
          {sent === 'whatsapp' && <>WhatsApp should open with your message ready. Press send there. If it didn’t open, <a href={whatsappLink()} target="_blank" rel="noreferrer">try this link</a>.</>}
          {sent === 'email' && <>Your email app should open with your message ready. If it didn’t, write to <a href={`mailto:${contact.email}`}>{contact.email}</a>.</>}
        </p>
      </form>
    </section>
  )
}
