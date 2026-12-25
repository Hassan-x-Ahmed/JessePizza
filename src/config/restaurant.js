// Facts checked on https://www.jessiespizzalockport.com/ on 2026-12-21.
// Confirm them with the owner before publication.
const website = 'https://www.jessiespizzalockport.com'

export const restaurant = {
  name: 'Jessie’s Pizza',
  location: 'Lockport, NY',
  address: '3986 Lockport Olcott Rd, Lockport, NY 14094',
  phone: { label: '(716) 438-3900', href: 'tel:+17164383900' },
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=3986+Lockport+Olcott+Rd%2C+Lockport%2C+NY+14094',
  // Owner-maintained sources for changing offers and catering details.
  links: {
    website: `${website}/`,
    menu: `${website}/menu`,
    specials: `${website}/services-3`,
    catering: `${website}/catering`,
  },
  timeZone: 'America/New_York',
  hours: [
    { weekdays: ['Mon', 'Tue', 'Wed', 'Thu'], days: 'Monday – Thursday', time: '11:00 am – 9:00 pm' },
    { weekdays: ['Fri', 'Sat'], days: 'Friday – Saturday', time: '11:00 am – 10:00 pm' },
    { weekdays: ['Sun'], days: 'Sunday', time: '11:00 am – 9:00 pm' },
  ],
  hero: {
    title: 'Fresh from\nthe oven.',
    subtitle: 'Try our buttered garlic crust.',
  },
  // Commercial currency, and the currency of the prices the backend holds today.
  // Do not show backend prices as USD until the backend stores USD.
  currency: 'USD',
  menuDataCurrency: 'PKR',
}

// Main navigation, shared by the desktop bar and the mobile drawer.
export const navLinks = [
  { label: 'Menu', href: '#menu' },
  { label: 'Daily Specials', href: '#specials' },
  { label: 'Catering', href: '#catering' },
  { label: 'Visit Us', href: '#visit' },
]
