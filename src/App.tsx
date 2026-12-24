import { useEffect, useState } from 'react'
import { CursorLabel, WhatsAppFloat } from './components/Extras'
import { Blinds, ShutterJump } from './components/fx'
import { Nav } from './components/Nav'
import type { Need } from './content'
import { ScrollTrigger } from './lib/motion'
import { Celebrations } from './sections/Celebrations'
import { Contact } from './sections/Contact'
import { Demo } from './sections/Demo'
import { Faq } from './sections/Faq'
import { Footer } from './sections/Footer'
import { Hero } from './sections/Hero'
import { Problem } from './sections/Problem'
import { Process } from './sections/Process'
import { Doors } from './sections/Doors'
import { MenuStory } from './sections/MenuStory'
import { Showcases } from './sections/Showcases'
import { Street } from './sections/Street'
import { Why } from './sections/Why'

export default function App() {
  const [need, setNeed] = useState<Need>('Digital menu')

  useEffect(() => {
    // Section heights settle once fonts arrive; then honour a deep link such as a scanned QR code.
    let live = true
    void document.fonts.ready.then(() => {
      if (!live) return
      ScrollTrigger.refresh()
      const id = window.location.hash.slice(1)
      if (id && id !== 'home' && window.scrollY < 10) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
    })
    return () => { live = false }
  }, [])

  return (
    <>
      <a className="skip" href="#about">Skip to content</a>
      <Nav />
      <main>
        <Hero />
        <Problem />
        <MenuStory />
        <Demo onNeed={setNeed} />
        <Doors />
        <Showcases onNeed={setNeed} />
        <Street onNeed={setNeed} />
        <Celebrations onNeed={setNeed} />
        <Blinds from="rani" to="ink" />
        <Process />
        <Blinds from="ink" to="lime" />
        <Why />
        <Faq />
        <Blinds from="lime" to="santra" />
        <Contact need={need} onNeed={setNeed} />
      </main>
      <Footer />
      <WhatsAppFloat />
      <CursorLabel />
      <ShutterJump />
    </>
  )
}
