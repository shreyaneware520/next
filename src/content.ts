export const contact = {
  phone: '+91 96047 66843',
  tel: 'tel:+919604766843',
  email: 'hello@nexzy.in',
  waNumber: '919604766843',
  city: 'Nagpur, India',
}

export const whatsappLink = (text = "Hi NEXZY, I'd like to talk about taking my business digital.") =>
  `https://wa.me/${contact.waNumber}?text=${encodeURIComponent(text)}`

export const navItems = [
  { label: 'Digital menus', id: 'menus' },
  { label: 'Services', id: 'services' },
  { label: 'Examples', id: 'portfolio' },
  { label: 'How it works', id: 'process' },
  { label: 'Questions', id: 'faq' },
]

export const needs = ['Digital menu', 'Website', 'Business digitalization', 'Online store', 'Custom software', 'Celebration website', 'Not sure yet'] as const
export type Need = (typeof needs)[number]

export type Service = { id: string; name: string; need: Need; line: string; includes: string[] }

/** What we offer. Digital menus lead; the page gives every other service its own working example. */
export const services: Service[] = [
  { id: 'menus', name: 'Digital menus', need: 'Digital menu', line: 'One scan opens your whole menu, with photos, prices and categories.', includes: ['QR menus', 'Food catalogs', 'Food photos built in', 'Easy price updates'] },
  { id: 'websites', name: 'Websites', need: 'Website', line: 'A site that looks right on every screen and tells people where to find you.', includes: ['Business and portfolio sites', 'Restaurants and cafés', 'Hospitals and clinics', 'Landing pages', 'Web applications'] },
  { id: 'digitalization', name: 'Business digitalization', need: 'Business digitalization', line: 'We move the registers, rate cards and reminders you run on paper to a screen your team can share.', includes: ['Digital business profiles', 'Online catalogs', 'Information systems', 'Automated steps', 'Custom workflows'] },
  { id: 'stores', name: 'Online stores', need: 'Online store', line: 'Put your shelves online, so people can browse and order after you’ve locked up.', includes: ['E-commerce websites', 'Product catalogs', 'Product showcases', 'Online presence'] },
  { id: 'software', name: 'Custom software', need: 'Custom software', line: 'When no ready-made app fits how you work, we build the one that does.', includes: ['Dashboards', 'Management systems', 'Internal tools', 'API integrations'] },
]

/** Unsplash photo URL at the size it is actually shown. */
export const photo = (id: string, w: number, h?: number) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=70`

export const photos = {
  interior: '1517248135467-4c7edcad34c4',
  thali: '1626777552726-4a6b54c97e46',
  paneer: '1631452180519-c014fe946bc7',
  curry: '1585937421612-70a008356fbe',
  clinic: '1519494026892-80bbd2d6fd0d',
  saree: '1610030469983-98e550d6193c',
  dupatta: '1583391733956-3750e0ff4e8b',
  rack: '1445205170230-053b83016050',
  party: '1530103862676-de8c9debad1d',
  friends: '1511988617509-a57c8a288659',
  toast: '1527529482837-4698179dc6ce',
  vases: '1565193566173-7a0ee3dbe261',
  cups: '1610701596007-11502861dcfa',
  plates: '1578749556568-bc2c40e68b61',
  urn: '1612196808214-b8e1d6145a8c',
  planter: '1485955900006-10f4d324d411',
  stool: '1503602642458-232111445657',
}

export type Dish = { id: string; name: string; note: string; price: number; diet: 'veg' | 'egg'; img: string }

export const menu: Record<string, Dish[]> = {
  Drinks: [
    { id: 'capp', name: 'Cappuccino', note: 'Double shot, steamed milk', price: 140, diet: 'veg', img: '1541167760496-1628856ab772' },
    { id: 'iced', name: 'Iced latte', note: 'Slow-poured over ice', price: 170, diet: 'veg', img: '1461023058943-07fcbe16d735' },
    { id: 'tea', name: 'Lime iced tea', note: 'Black tea, fresh lime', price: 120, diet: 'veg', img: '1556679343-c7306c1976bc' },
    { id: 'juice', name: 'Fresh juice', note: 'Orange, beetroot or green', price: 130, diet: 'veg', img: '1622597467836-f3285f2131b8' },
  ],
  Plates: [
    { id: 'samosa', name: 'Samosa plate', note: 'Three pieces, green chutney', price: 90, diet: 'veg', img: '1601050690597-df0568f70950' },
    { id: 'idli', name: 'Idli chutney', note: 'Steamed soft, coconut chutney', price: 110, diet: 'veg', img: '1589301760014-d929f3979dbc' },
    { id: 'paneer', name: 'Paneer tikka', note: 'Charred peppers, mint', price: 260, diet: 'veg', img: '1567188040759-fb8a883dc6d8' },
    { id: 'egg', name: 'Egg on toast', note: 'Fried egg, chilli flakes', price: 160, diet: 'egg', img: '1525351484163-7529414344d8' },
  ],
  Sweets: [
    { id: 'pancake', name: 'Pancake stack', note: 'Honey, butter, fresh mint', price: 220, diet: 'veg', img: '1567620905732-2d1ec7ab7445' },
    { id: 'brownie', name: 'Brownie sundae', note: 'Vanilla scoop, caramel', price: 210, diet: 'veg', img: '1551024506-0bccd828d307' },
    { id: 'croissant', name: 'Butter croissant', note: 'Baked each morning', price: 130, diet: 'egg', img: '1555507036-ab1f4038808a' },
  ],
}
export const allDishes = Object.values(menu).flat()

export const faqs: [string, string][] = [
  ['I’m not technical. Is that a problem?', 'Not at all. You tell us how your business runs, and we handle the design, the build and the setup. We explain every step in plain language.'],
  ['Do you only make digital menus?', 'No. Menus are our main product, but we also build websites, online stores and custom software, and help move paper-based work onto a screen.'],
  ['Does the QR menu need an app?', 'No. Guests point their phone camera at the code and the menu opens in the browser. There is nothing to install.'],
  ['Can menu items and prices change later?', 'Yes. We agree how updates will work when your project is set up, so you know exactly how a price or item gets changed.'],
  ['What do you need from me to start?', 'Your business name, what you sell or offer, and any photos or menus you already have. A phone photo of your current menu is a fine start.'],
  ['How long does it take?', 'It depends on the content and features. Once we understand the project, we share a realistic timeline before work begins.'],
  ['What does it cost?', 'Pricing depends on the scope. Send us a short brief and we’ll discuss a clear quote with you before anything starts.'],
  ['Do you make celebration websites too?', 'Yes. We make personal websites for birthdays, anniversaries and love stories, shaped around your photos and messages.'],
  ['How can I reach you?', `Call or WhatsApp ${contact.phone}, email ${contact.email}, or use the form below. We’re based in Nagpur.`],
]
