import { useMemo, useState, type ReactNode } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import { allDishes, menu, photo, type Dish } from '../content'

/** State shared by the guest's phone and the owner's panel, so an edit shows up in both. */
export function useMenuStore() {
  const [category, setCategory] = useState('Drinks')
  const [prices, setPrices] = useState<Record<string, number>>(() => Object.fromEntries(allDishes.map((d) => [d.id, d.price])))
  const [soldOut, setSoldOut] = useState<Record<string, boolean>>({})
  const [detail, setDetail] = useState<Dish | null>(null)
  const [ticket, setTicket] = useState<{ no: number; lines: string[]; total: number } | null>(null)
  return {
    category, setCategory, prices, soldOut, ticket, detail, setDetail,
    printTicket: (lines: string[], total: number) => setTicket((t) => ({ no: (t?.no ?? 0) + 1, lines, total })),
    changePrice: (id: string, by: number) => setPrices((p) => ({ ...p, [id]: Math.max(10, p[id] + by) })),
    toggleSoldOut: (id: string) => setSoldOut((s) => ({ ...s, [id]: !s[id] })),
  }
}
export type MenuStore = ReturnType<typeof useMenuStore>

export function Phone({ children, className = '', inert, label }: { children: ReactNode; className?: string; inert?: boolean; label?: string }) {
  return (
    <div className={`phone ${className}`} inert={inert} role={inert ? undefined : 'group'} aria-label={label}>
      <div className="phone-screen">
        <div className="phone-bar" aria-hidden="true"><span>9:41</span><i /><span className="phone-batt" /></div>
        {children}
      </div>
    </div>
  )
}

function Diet({ kind }: { kind: Dish['diet'] }) {
  return <i className={`diet diet-${kind}`} role="img" aria-label={kind === 'veg' ? 'Vegetarian' : 'Contains egg'} />
}

export function CafeMenu({ store, eager }: { store: MenuStore; eager?: boolean }) {
  const { category, setCategory, prices, soldOut, printTicket, detail, setDetail } = store
  const [vegOnly, setVegOnly] = useState(false)
  const [order, setOrder] = useState<Record<string, number>>({})
  const [view, setView] = useState<'menu' | 'order' | 'sent'>('menu')

  // A dish that sells out while it is in someone's order drops out of the bill.
  const lines = useMemo(() => allDishes.filter((d) => order[d.id] > 0 && !soldOut[d.id]), [order, soldOut])
  const count = lines.reduce((n, d) => n + order[d.id], 0)
  const total = lines.reduce((n, d) => n + order[d.id] * prices[d.id], 0)
  const add = (id: string, by: number) => setOrder((o) => ({ ...o, [id]: Math.max(0, (o[id] ?? 0) + by) }))

  const stepper = (d: Dish) =>
    soldOut[d.id] ? <span className="cm-sold">Sold out</span>
      : order[d.id] ? (
        <span className="cm-step">
          <button onClick={() => add(d.id, -1)} aria-label={`Remove one ${d.name}`}><Minus /></button>
          <b>{order[d.id]}</b>
          <button onClick={() => add(d.id, 1)} aria-label={`Add one more ${d.name}`}><Plus /></button>
        </span>
      ) : <button className="cm-add" onClick={() => add(d.id, 1)} aria-label={`Add ${d.name}`}>Add</button>

  return (
    <div className="cm">
      <div className="cm-top">
        <img src={photo('1509042239860-f550ce710b93', 640, 300)} alt="" loading={eager ? 'eager' : 'lazy'} />
        <div><strong>Santra Café</strong><span>Table 4</span></div>
      </div>
      <div className="cm-tabs" role="group" aria-label="Menu categories">
        {Object.keys(menu).map((c) => <button key={c} aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>)}
        <button className="cm-veg" aria-pressed={vegOnly} onClick={() => setVegOnly(!vegOnly)}><Diet kind="veg" />Veg</button>
      </div>
      <ul className="cm-list" key={category}>
        {menu[category].filter((d) => !vegOnly || d.diet === 'veg').map((d) => (
          <li key={d.id} className={soldOut[d.id] ? 'is-sold' : ''}>
            <button className="cm-pic" onClick={() => setDetail(d)} aria-label={`See ${d.name}`}>
              <img src={photo(d.img, 220, 220)} alt="" loading={eager ? 'eager' : 'lazy'} />
            </button>
            <div>
              <b><Diet kind={d.diet} />{d.name}</b>
              <small>{d.note}</small>
              <span className="cm-row"><em key={prices[d.id]} className="cm-price">₹{prices[d.id]}</em>{stepper(d)}</span>
            </div>
          </li>
        ))}
      </ul>
      <button className={`cm-bar ${count ? 'is-up' : ''}`} inert={!count} onClick={() => setView('order')}>
        <span>{count} {count === 1 ? 'item' : 'items'} · ₹{total}</span><b>View order</b>
      </button>

      {detail && (
        <div className="cm-sheet" role="group" aria-label={detail.name}>
          <img src={photo(detail.img, 640, 560)} alt={detail.name} style={{ backgroundImage: `url("${photo(detail.img, 220, 220)}")` }} />
          <button className="cm-close" onClick={() => setDetail(null)} aria-label="Back to menu"><X /></button>
          <div>
            <b><Diet kind={detail.diet} />{detail.name}</b>
            <p>{detail.note}</p>
            <span className="cm-row"><em className="cm-price">₹{prices[detail.id]}</em>{stepper(detail)}</span>
          </div>
        </div>
      )}
      {view !== 'menu' && (
        <div className="cm-order" role="group" aria-label="Your order">
          {view === 'order' ? (
            <>
              <h4>Your order</h4>
              <ul>{lines.map((d) => <li key={d.id}><span>{order[d.id]} × {d.name}</span><b>₹{order[d.id] * prices[d.id]}</b></li>)}</ul>
              <p><span>Total</span><b>₹{total}</b></p>
              <button className="cm-main" disabled={!count} onClick={() => { printTicket(lines.map((d) => `${order[d.id]} × ${d.name}`), total); setView('sent') }}>Send to kitchen</button>
              <button className="cm-back" onClick={() => setView('menu')}>Add more</button>
            </>
          ) : (
            <>
              <h4 role="status">Sent to the kitchen.</h4>
              <p className="cm-note">The kitchen ticket just printed on the owner’s side. This is only a demo, so sadly no samosas.</p>
              <button className="cm-main" onClick={() => { setOrder({}); setView('menu') }}>Start again</button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export function OwnerPanel({ store }: { store: MenuStore }) {
  const { category, setCategory, prices, soldOut, changePrice, toggleSoldOut } = store
  return (
    <div className="owner" role="group" aria-label="Café owner's panel">
      <div className="owner-head">
        <strong>Today’s menu</strong>
        <div role="group" aria-label="Edit category">
          {Object.keys(menu).map((c) => <button key={c} aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>)}
        </div>
      </div>
      <ul>
        {menu[category].map((d) => (
          <li key={d.id}>
            <b>{d.name}</b>
            <span className="owner-price">
              <button onClick={() => changePrice(d.id, -10)} aria-label={`Lower ${d.name} price by 10 rupees`}><Minus size={15} /></button>
              <output aria-label={`${d.name} price`}>₹{prices[d.id]}</output>
              <button onClick={() => changePrice(d.id, 10)} aria-label={`Raise ${d.name} price by 10 rupees`}><Plus size={15} /></button>
            </span>
            <button className="owner-stock" role="switch" aria-checked={!soldOut[d.id]} aria-label={`${d.name} available`} onClick={() => toggleSoldOut(d.id)}>
              <i />{soldOut[d.id] ? 'Sold out' : 'Available'}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
