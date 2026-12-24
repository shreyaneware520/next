import { useRef, useState, type CSSProperties } from 'react'
import { Minus, MoveHorizontal, Plus, ShoppingBag } from 'lucide-react'
import { canHover, usePointerDepth } from '../components/fx'
import { Button, Photo, usePreload } from '../components/ui'
import { photo, photos, services, type Need } from '../content'
import { Phone } from '../demos/CafeMenu'
import { gsap, useMotion } from '../lib/motion'

type Props = { onNeed: (n: Need) => void }
const service = (id: string) => services.find((s) => s.id === id)!

/** The words every showcase needs, placed differently by each. */
function Offer({ id, cta, tone, onNeed }: Props & { id: string; cta: string; tone?: 'santra' | 'ink' }) {
  const s = service(id)
  return (
    <div className="offer">
      <p>{s.line}</p>
      <ul>{s.includes.map((x) => <li key={x}>{x}</li>)}</ul>
      <Button href="#contact" tone={tone ?? 'ink'} onClick={() => onNeed(s.need)}>{cta}</Button>
    </div>
  )
}

/* ---------- Websites: one site, three screens ---------- */
const looks = [
  { id: 'Restaurant', big: photos.curry, small: photos.paneer, line: ['Dinner is', 'on the stove.'], note: 'Open till 11 pm', act: 'Call' },
  { id: 'Clinic', big: photos.clinic, small: photos.clinic, line: ['Walk in calm.', 'Walk out better.'], note: 'Doctors in from 9 am', act: 'Book' },
  { id: 'Boutique', big: photos.rack, small: photos.saree, line: ['Worn once,', 'asked about twice.'], note: 'New pieces on Fridays', act: 'Shop' },
]

function Websites({ onNeed }: Props) {
  const root = useRef<HTMLElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const [look, setLook] = useState(0)
  const [last, setLast] = useState(0)
  const pick = (i: number) => { if (i !== look) { setLast(look); setLook(i) } }
  const l = looks[look]
  usePointerDepth(scene)
  usePreload(scene, looks.flatMap((x): [string, number, number][] => [[x.big, 900, 600], [x.small, 320, 420], [x.big, 420, 520]]))
  useMotion(root, ({ desktop }) => {
    const st = (start: string, scrub: number) => ({ trigger: root.current, start, end: 'top top', scrub })
    gsap.fromTo('.browser', { rotationX: 38, y: 120, transformPerspective: 1300, transformOrigin: '50% 100%' }, { rotationX: 0, y: 0, ease: 'none', scrollTrigger: st('top 85%', 0.5) })
    gsap.fromTo('.web-tablet', { yPercent: desktop ? 60 : 10, xPercent: -30, rotation: -12 }, { yPercent: 0, xPercent: 0, rotation: 0, ease: 'none', scrollTrigger: st('top 75%', 0.7) })
    gsap.fromTo('.web-mobile', { yPercent: desktop ? 75 : 12, rotation: 8 }, { yPercent: 0, rotation: 0, ease: 'none', scrollTrigger: st('top 70%', 0.9) })
  })
  return (
    <article className="panel panel-web" id="websites" ref={root}>
      <div className="panel-in">
        <h3>Websites</h3>
        <div className="panel-visual">
          <div className="web-scene" ref={scene}>
            <div className="browser">
              <div className="browser-bar"><i /><i /><i />
                <div role="group" aria-label="Preview a website for">
                  {looks.map((x, i) => <button key={x.id} aria-pressed={i === look} onClick={() => pick(i)}>{x.id}</button>)}
                </div>
              </div>
              <div className="browser-page">
                <Photo id={looks[last].big} w={900} h={600} alt="" />
                <div className="browser-now" key={look}><Photo id={l.big} w={900} h={600} alt={`${l.id} website concept`} /></div>
                <strong key={`t${look}`}>{l.line.map((t) => <span key={t}><i>{t}</i></span>)}</strong>
                <span className="browser-note">{l.note}</span>
              </div>
            </div>
            <div className="web-tablet" aria-hidden="true">
              <Photo key={look} id={l.big} w={420} h={520} />
              <strong>{l.line.join(' ')}</strong>
            </div>
            <div className="web-mobile" aria-hidden="true">
              <Photo key={look} id={l.small} w={320} h={420} />
              <strong>{l.line.join(' ')}</strong>
              <div><b>{l.act}</b><b>Directions</b></div>
            </div>
          </div>
        </div>
        <Offer id="websites" cta="Plan a website" onNeed={onNeed} />
      </div>
    </article>
  )
}

/* ---------- Digitalization: drag paper into screen ---------- */
const day = [['10:00', 'Mrs. Deshmukh'], ['10:30', 'Rahul'], ['11:00', 'Imran'], ['11:30', 'Free']]
const goods = [[photos.cups, 'Tea cups', 480], [photos.plates, 'Dinner plates', 1200], [photos.planter, 'Planter', 350]] as const

function Digitalization({ onNeed }: Props) {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const range = useRef<HTMLInputElement>(null)
  const held = useRef(false)
  const cut = (v: number) => stage.current!.style.setProperty('--cut', `${v}%`)
  useMotion(root, ({ desktop }) => {
    const p = { v: 92 }
    cut(92)
    gsap.to(p, { v: 46, ease: 'none', scrollTrigger: { trigger: root.current, start: desktop ? 'top 60%' : 'top 40%', end: 'top top', scrub: 0.6 }, onUpdate: () => { if (!held.current) { cut(p.v); range.current!.value = String(p.v) } } })
  })
  return (
    <article className="panel panel-shift" id="digitalization" ref={root}>
      <div className="panel-in">
        <div className="shift" ref={stage} data-cursor="Drag across">
          <div className="shift-side shift-paper" aria-hidden="true">
            <strong>On paper</strong>
            <div className="shift-items">
              <div className="sh-register"><em>Thursday</em>{day.map(([t, n], i) => <p key={t}><span>{t}</span>{i === 1 ? <><s>Rahul</s> late</> : i === 3 ? 'call back?' : n}</p>)}</div>
              <div className="sh-rates"><em>Rates</em>{goods.map(([, n, r], i) => <p key={n}>{n}<span>{i === 1 ? <><s>950</s> </> : null}{r}</span></p>)}</div>
              <div className="sh-card"><b>Mitti Homeware</b><p>Ask for Sunita</p><p>Behind the old bank</p></div>
              <div className="sh-note">Ring Mrs. Deshmukh. Remind her about Thursday!!</div>
            </div>
          </div>
          <div className="shift-side shift-screen" aria-hidden="true">
            <strong>On screen</strong>
            <div className="shift-items">
              <div className="sh-register"><em>Thursday</em>{day.map(([t, n]) => <p key={t} className={n === 'Free' ? 'is-free' : ''}><span>{t}</span>{n}</p>)}</div>
              <div className="sh-rates"><em>Catalog</em>{goods.map(([id, n, r]) => <p key={n}><img src={photo(id, 120, 120)} alt="" loading="lazy" />{n}<span>₹{r.toLocaleString('en-IN')}</span></p>)}</div>
              <div className="sh-card"><img src={photo(photos.vases, 520, 200)} alt="" loading="lazy" /><b>Mitti Homeware</b><p>Open until 8 pm</p><div><i>Call</i><i>Directions</i></div></div>
              <div className="sh-note">Hello Mrs. Deshmukh, see you on Thursday at 10:00.<small>Sent automatically</small></div>
            </div>
          </div>
          <div className="shift-bar" aria-hidden="true"><span><MoveHorizontal size={26} /></span></div>
          <input ref={range} type="range" min="0" max="100" step="1" defaultValue="46" aria-label="Slide to compare the business on paper with the same business on screen" onInput={(e) => { held.current = true; cut(Number(e.currentTarget.value)) }} />
        </div>
        <div className="shift-foot">
          <h3>Business digitalization</h3>
          <Offer id="digitalization" cta="Move off paper" onNeed={onNeed} />
        </div>
      </div>
    </article>
  )
}

/* ---------- Online stores: a shelf that fills a real bag ---------- */
const stock = [
  { id: 'urn', name: 'Cream urn', note: 'Hand-thrown, 28 cm tall', price: 1450, img: photos.urn },
  { id: 'cups', name: 'Speckled cups', note: 'Set of four with a jug', price: 1180, img: photos.cups },
  { id: 'stool', name: 'Ash stool', note: 'Washed wood, seats one', price: 2400, img: photos.stool },
  { id: 'vases', name: 'Bottle vases', note: 'Three stone-grey pieces', price: 990, img: photos.vases },
  { id: 'planter', name: 'Mint planter', note: 'Aloe included', price: 350, img: photos.planter },
  { id: 'plates', name: 'Blue plates', note: 'Glazed, set of six', price: 1200, img: photos.plates },
]
type Item = (typeof stock)[number]

function Stores({ onNeed }: Props) {
  const root = useRef<HTMLElement>(null)
  const [item, setItem] = useState<Item>(stock[0])
  const [bag, setBag] = useState<Record<string, number>>({})
  const [view, setView] = useState<'item' | 'bag' | 'done'>('item')
  const lines = stock.filter((s) => bag[s.id])
  const count = lines.reduce((n, s) => n + bag[s.id], 0)
  const put = (id: string, by: number) => setBag((b) => ({ ...b, [id]: Math.max(0, (b[id] ?? 0) + by) }))

  // The piece you pick travels from the shelf to the phone.
  const pick = (s: Item, from: HTMLElement) => {
    setItem(s)
    setView('item')
    const img = from.querySelector('img')!
    if (!canHover()) return root.current!.querySelector('.store-phone')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const o = root.current!.getBoundingClientRect(), a = img.getBoundingClientRect(), b = root.current!.querySelector('.st-pic')?.getBoundingClientRect() ?? root.current!.querySelector('.store-phone')!.getBoundingClientRect()
    const fly = img.cloneNode() as HTMLElement
    fly.className = 'store-fly'
    root.current!.append(fly)
    gsap.fromTo(fly, { x: a.left - o.left, y: a.top - o.top, width: a.width, height: a.height }, { x: b.left - o.left, y: b.top - o.top, width: b.width, height: b.height, duration: 0.7, ease: 'expo.inOut', onComplete: () => fly.remove() })
  }

  useMotion(root, ({ desktop }) => {
    gsap.utils.toArray<HTMLElement>('.shelf li').forEach((li, i) =>
      gsap.fromTo(li, { y: () => window.innerHeight * (desktop ? [0.5, 0.9, 0.35, 0.7, 0.45, 1][i] : 0.08 + (i % 2) * 0.1) }, { y: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top top', scrub: 0.4 + (i % 3) * 0.25 } }))
    if (desktop) gsap.fromTo('.store-phone', { rotationY: 50, x: 160, transformPerspective: 1300 }, { rotationY: 0, x: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 80%', end: 'top top', scrub: 0.7 } })
  })
  return (
    <article className="panel panel-store" id="stores" ref={root}>
      <div className="panel-in">
        <h3>Online stores</h3>
        <ul className="shelf" aria-label="Sample products">
          {stock.map((s) => (
            <li key={s.id} className={`sh-${s.id}`}>
              <button aria-pressed={item.id === s.id} onClick={(e) => pick(s, e.currentTarget)} data-cursor="Look closer">
                <Photo id={s.img} w={420} h={420} alt={s.name} /><span>₹{s.price.toLocaleString('en-IN')}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="store-phone">
          <Phone label="Sample online store on a phone">
            <div className="st">
              <div className="st-top"><b>Mitti</b>
                <button onClick={() => setView('bag')} aria-label={`Bag, ${count} ${count === 1 ? 'item' : 'items'}`}><ShoppingBag /><i key={count}>{count}</i></button>
              </div>
              {view === 'item' && (
                <div className="st-item" key={item.id}>
                  <Photo className="st-pic" id={item.img} w={520} h={520} alt={item.name} style={{ backgroundImage: `url("${photo(item.img, 420, 420)}")` }} />
                  <b>{item.name}</b><small>{item.note}</small>
                  <div><em>₹{item.price.toLocaleString('en-IN')}</em><button onClick={() => put(item.id, 1)}>Add to bag</button></div>
                </div>
              )}
              {view === 'bag' && (
                <div className="st-bag">
                  <b>Your bag</b>
                  {lines.length ? <ul>{lines.map((s) => (
                    <li key={s.id}><Photo id={s.img} w={120} h={120} /><span>{s.name}<small>₹{(s.price * bag[s.id]).toLocaleString('en-IN')}</small></span>
                      <span className="st-step"><button onClick={() => put(s.id, -1)} aria-label={`Remove one ${s.name}`}><Minus /></button>{bag[s.id]}<button onClick={() => put(s.id, 1)} aria-label={`Add one ${s.name}`}><Plus /></button></span></li>
                  ))}</ul> : <p>Nothing here yet. Pick something from the shelf.</p>}
                  <div className="st-end">
                    {count > 0 && <button className="st-main" onClick={() => { setView('done'); setBag({}) }}>Place order, ₹{lines.reduce((n, s) => n + s.price * bag[s.id], 0).toLocaleString('en-IN')}</button>}
                    <button onClick={() => setView('item')}>Keep looking</button>
                  </div>
                </div>
              )}
              {view === 'done' && (
                <div className="st-bag" role="status"><b>Order placed.</b><p>In a real store, the owner’s phone would buzz about now. This shop is a sample, so nothing was charged or sent.</p>
                  <div className="st-end"><button className="st-main" onClick={() => setView('item')}>Back to the shop</button></div></div>
              )}
            </div>
          </Phone>
        </div>
        <Offer id="stores" cta="Open a store" onNeed={onNeed} />
      </div>
    </article>
  )
}

/* ---------- Software: one dashboard, three kinds of business ---------- */
const trades = [
  { id: 'Café', board: 'Counter', steps: ['New', 'Making', 'Ready'], rows: [['Table 4', '2 cappuccino, 1 samosa plate', 0], ['Table 7', '1 paneer tikka', 1], ['Pickup', '4 butter croissant', 2], ['Table 2', '3 idli chutney, 1 iced latte', 0]], chart: 'Orders by hour', bars: [6, 11, 9, 18, 24, 15, 12, 20], level: 'Stock left', levels: [['Milk', 70], ['Coffee beans', 45], ['Paneer', 15]] },
  { id: 'Clinic', board: 'Waiting room', steps: ['Waiting', 'With doctor', 'Done'], rows: [['Token 12', 'General visit', 1], ['Token 13', 'Follow-up', 0], ['Token 14', 'Child health', 0], ['Token 11', 'Reports', 2]], chart: 'Patients by hour', bars: [8, 14, 17, 12, 5, 9, 16, 11], level: 'Slots filled today', levels: [['Dr. Rao', 85], ['Dr. Khan', 60], ['Lab', 35]] },
  { id: 'Store', board: 'Parcels', steps: ['To pack', 'Packed', 'Shipped'], rows: [['Order 118', 'Cream urn', 0], ['Order 117', 'Blue plates, 2 sets', 1], ['Order 116', 'Ash stool', 2], ['Order 115', 'Mint planter', 0]], chart: 'Sales by hour', bars: [3, 5, 9, 7, 12, 16, 21, 13], level: 'Stock left', levels: [['Urns', 30], ['Cups', 80], ['Stools', 10]] },
] as { id: string; board: string; steps: string[]; rows: [string, string, number][]; chart: string; bars: number[]; level: string; levels: [string, number][] }[]
const hours = ['9', '10', '11', '12', '1', '2', '3', '4']

function Software({ onNeed }: Props) {
  const root = useRef<HTMLElement>(null)
  const dash = useRef<HTMLDivElement>(null)
  const [t, setT] = useState(0)
  const [state, setState] = useState(() => trades.map((x) => x.rows.map((r) => r[2])))
  const x = trades[t]
  const top = Math.max(...x.bars)
  const move = (i: number) => setState((s) => s.map((rows, a) => (a === t ? rows.map((v, b) => (b === i ? (v + 1) % 3 : v)) : rows)))
  usePointerDepth(dash)
  useMotion(root, ({ desktop }) => {
    // The dashboard starts as loose parts hanging in space and clicks together.
    const parts = [[-160, -90, 340, -30], [150, -170, 520, 26], [220, 120, 260, -20], [-60, 200, 620, 34], [60, -40, 420, -14]]
    gsap.utils.toArray<HTMLElement>('.dash > *').forEach((el, i) => {
      const [px, py, z, r] = parts[i % parts.length], k = desktop ? 1 : 0.18
      gsap.fromTo(el, { x: px * k, y: py * k, z: desktop ? z : 0, rotationY: r * k, rotationX: -r * 0.6 * k }, { x: 0, y: 0, z: 0, rotationY: 0, rotationX: 0, ease: 'power1.out', scrollTrigger: { trigger: desktop ? root.current : '.dash', start: 'top 85%', end: desktop ? 'top 4%' : 'top 40%', scrub: 0.6 } })
    })
  })
  return (
    <article className="panel panel-soft" id="software" ref={root}>
      <div className="panel-in">
        <h3>Custom software</h3>
        <Offer id="software" cta="Describe your tool" tone="santra" onNeed={onNeed} />
        <div className="dash-wrap" ref={dash}>
          <div className="dash">
            <div className="dash-head">
              <div role="group" aria-label="Show the dashboard for">{trades.map((y, i) => <button key={y.id} aria-pressed={i === t} onClick={() => setT(i)}>{y.id}</button>)}</div>
              <span>Sample data</span>
            </div>
            <div className="dash-counts" aria-live="polite">
              {x.steps.map((s, i) => { const n = state[t].filter((v) => v === i).length; return <div key={s}><b key={n}>{n}</b>{s}</div> })}
            </div>
            <div className="dash-board">
              <strong>{x.board}<small>Tap a row to move it along</small></strong>
              <ul key={x.id}>
                {x.rows.map(([a, b], i) => <li key={a}><button className={`s${state[t][i]}`} onClick={() => move(i)}><b>{a}</b><span>{b}</span><em>{x.steps[state[t][i]]}</em></button></li>)}
              </ul>
            </div>
            <div className="dash-chart">
              <strong>{x.chart}</strong>
              <div role="img" aria-label={`${x.chart}: ${x.bars.map((v, i) => `${hours[i]} o’clock ${v}`).join(', ')}`}>
                {x.bars.map((v, i) => <i key={i} className={v === top ? 'is-top' : ''} style={{ '--h': v / top } as CSSProperties}><b>{v}</b><span>{hours[i]}</span></i>)}
              </div>
            </div>
            <div className="dash-levels">
              <strong>{x.level}</strong>
              {x.levels.map(([n, v]) => <p key={n} className={v < 25 ? 'is-low' : ''}><span>{n}</span><span>{v}%</span><i style={{ '--h': v / 100 } as CSSProperties} /></p>)}
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

export function Showcases({ onNeed }: Props) {
  const root = useRef<HTMLDivElement>(null)
  useMotion(root, ({ desktop }) => {
    const items = gsap.utils.toArray<HTMLElement>('.panel')
    items.forEach((panel, i) => {
      if (desktop && window.innerHeight >= 780 && i < items.length - 1) {
        // Each panel settles back as the next one rolls over it.
        gsap.to(panel.firstElementChild, { scale: 0.9, yPercent: -5, '--dim': 0.55, ease: 'none', scrollTrigger: { trigger: items[i + 1], start: 'top bottom', end: 'top top', scrub: true } })
      }
      const h3 = panel.querySelector('.panel-in > h3')
      if (h3) gsap.fromTo(h3, { '--w': '75%', xPercent: -4 }, { '--w': desktop ? '112%' : '100%', xPercent: 0, ease: 'none', scrollTrigger: { trigger: panel, start: 'top 85%', end: 'top 8%', scrub: 0.4 } })
      gsap.from(panel.querySelectorAll('.offer li'), { x: -30, opacity: 0, duration: 0.7, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: panel.querySelector('.offer'), start: 'top 90%' } })
    })
  })
  return (
    <div className="showcases" ref={root}>
      <Websites onNeed={onNeed} />
      <Digitalization onNeed={onNeed} />
      <Stores onNeed={onNeed} />
      <Software onNeed={onNeed} />
    </div>
  )
}
