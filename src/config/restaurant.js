// Facts checked on https://www.jessiespizzalockport.com/ on 2026-12-21.
// Confirm them with the owner before publication.
export const restaurant = {
  name: 'Jessie’s Pizza',
  city: 'Lockport, NY',
  address: '3986 Lockport Olcott Rd, Lockport, NY 14094',
  phone: { label: '(716) 438-3900', href: 'tel:+17164383900' },
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=3986+Lockport+Olcott+Rd%2C+Lockport%2C+NY+14094',
  website: 'https://www.jessiespizzalockport.com/',
  hours: [
    { days: 'Monday – Thursday', time: '11:00 am – 9:00 pm' },
    { days: 'Friday – Saturday', time: '11:00 am – 10:00 pm' },
    { days: 'Sunday', time: '11:00 am – 9:00 pm' },
  ],
  hero: {
    tagline: 'Lockport, New York',
    title: 'Pick your pizza',
    subtitle: 'Oven-baked pizza with a buttered garlic crust.',
  },
  // Commercial currency, and the currency of the prices the backend holds today.
  // Do not show backend prices as USD until the backend stores USD.
  currency: 'USD',
  menuDataCurrency: 'PKR',
}
