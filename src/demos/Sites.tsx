import { useState } from 'react'
import { Photo } from '../components/ui'
import { photos } from '../content'

/** Three fictional businesses. Everything here runs locally; nothing is ever sent. */

export function RestaurantSite() {
  const [guests, setGuests] = useState(2)
  const [time, setTime] = useState('8:00')
  const [done, setDone] = useState(false)
  return (
    <div className="site site-rest">
      <Photo id={photos.thali} w={900} h={600} alt="Thali with curries, rice and chutneys" />
      <header><b>Handi House</b><span>Menu</span><span>Visit</span></header>
      <div className="site-rest-main">
        <h4>Slow-cooked.<br />Quickly booked.</h4>
        {done ? (
          <div className="site-done" role="status">
            <p>Table for {guests} at {time} pm.</p>
            <button onClick={() => setDone(false)}>Change it</button>
          </div>
        ) : (
          <div className="site-rest-book">
            <div role="group" aria-label="Guests">{[2, 4, 6].map((g) => <button key={g} aria-pressed={g === guests} onClick={() => setGuests(g)}>{g}<span className="sr"> guests</span></button>)}</div>
            <div role="group" aria-label="Time">{['7:30', '8:00', '9:00'].map((t) => <button key={t} aria-pressed={t === time} onClick={() => setTime(t)}>{t}</button>)}</div>
            <button className="site-go" onClick={() => setDone(true)}>Book table</button>
          </div>
        )}
      </div>
    </div>
  )
}

const clinicSlots = { 'General visit': ['10:15', '11:30', '5:45'], 'Child health': ['9:40', '12:10', '6:20'], 'Follow-up': ['10:50', '1:00', '7:05'] }

export function ClinicSite() {
  const [visit, setVisit] = useState<keyof typeof clinicSlots>('General visit')
  const [slot, setSlot] = useState<string | null>(null)
  return (
    <div className="site site-clinic">
      <header><b>Neem Tree Clinic</b><span>Doctors</span><span>Timings</span></header>
      <div className="site-clinic-main">
        <div>
          <h4>See a doctor without the waiting room.</h4>
          <div className="site-clinic-types" role="group" aria-label="Type of visit">
            {(Object.keys(clinicSlots) as (keyof typeof clinicSlots)[]).map((v) => <button key={v} aria-pressed={v === visit} onClick={() => { setVisit(v); setSlot(null) }}>{v}</button>)}
          </div>
          <div className="site-clinic-slots" role="group" aria-label="Free times today">
            {clinicSlots[visit].map((s) => <button key={s} aria-pressed={s === slot} onClick={() => setSlot(s)}>{s}</button>)}
          </div>
          <p role="status">{slot ? `${visit} held for ${slot}. We’ll text a reminder.` : 'Pick a free time today.'}</p>
        </div>
        <Photo id={photos.clinic} w={520} h={620} alt="Bright clinic reception" />
      </div>
    </div>
  )
}

const pieces = [
  { id: 'saree', img: photos.saree, name: 'Plum silk saree', price: '₹4,200', note: 'Gold zari border' },
  { id: 'dupatta', img: photos.dupatta, name: 'Mint anarkali', price: '₹2,850', note: 'Sizes S to XL' },
  { id: 'rack', img: photos.rack, name: 'Linen shirts', price: '₹1,150', note: 'Six earthy shades' },
]

export function BoutiqueSite() {
  const [pick, setPick] = useState(0)
  const p = pieces[pick]
  return (
    <div className="site site-shop">
      <header><b>Rangrez</b><span>New in</span><span>Festive</span></header>
      <div className="site-shop-main">
        {pieces.map((x, i) => (
          <button key={x.id} aria-pressed={i === pick} aria-label={x.name} onClick={() => setPick(i)}>
            <Photo id={x.img} w={420} h={560} />
          </button>
        ))}
      </div>
      <div className="site-shop-info" role="status"><b>{p.name}</b><span>{p.note}</span><strong>{p.price}</strong></div>
    </div>
  )
}
