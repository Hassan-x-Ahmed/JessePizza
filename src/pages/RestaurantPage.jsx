import { assets } from '../assets/index.js'
import { restaurant } from '../config/restaurant.js'
import Button from '../components/common/Button.jsx'
import { PhoneIcon } from '../components/common/icons.jsx'

const information = {
  catering: {
    title: 'Catering',
    image: assets.catering,
    action: 'See catering menu',
    intro: 'Planning a party or a team lunch? Explore the catering menu, then call the Lockport shop to arrange your order.',
    heading: 'Before you call',
    steps: ['Count your guests, including children.', 'Choose a date and time for your event.', 'Mention any food allergies and ask about preparation.'],
  },
  specials: {
    title: 'Daily specials',
    image: assets.dailySpecials,
    action: 'See current specials',
    intro: 'Looking for a deal on pizza night? Check the shop’s latest offers and call to confirm what’s available today.',
    heading: 'Ordering a special',
    steps: ['Choose a deal on the shop’s specials page.', 'Ask which sizes and toppings are included.', 'Confirm the total and pickup time by phone.'],
  },
}

export default function RestaurantPage({ page }) {
  const info = information[page]
  return (
    <main id={page} tabIndex={-1} className="scroll-mt-40 focus:outline-none">
      <div className="mx-auto max-w-7xl px-5 pt-5 sm:px-10">
        <a href="#top" className="inline-flex min-h-11 items-center font-bold text-forest hover:underline">← Back home</a>
        <div className="mt-3 grid overflow-hidden rounded-3xl bg-forest text-paper md:grid-cols-2">
          <img src={info.image} alt="" className="h-56 w-full object-cover md:order-last md:h-full" />
          <div className="p-6 sm:p-10 lg:p-14">
            <p className="font-script text-2xl text-[#ffda85]">{restaurant.name}</p>
            <h1 className="mt-3 font-display-tight text-5xl font-black lg:text-7xl">{info.title}</h1>
            <p className="my-6 max-w-md leading-relaxed sm:text-lg">{info.intro}</p>
            <Button href={restaurant.links[page]} arrow>{info.action}</Button>
            <p className="mt-3 text-sm text-paper/80">Opens the restaurant’s website.</p>
          </div>
        </div>
        <div className="mx-auto max-w-3xl pt-9">
          <h2 className="font-display-tight text-3xl font-black text-forest">{info.heading}</h2>
          <ol className="my-6 divide-y divide-rule">
            {info.steps.map((step, i) => (
              <li key={step} className="flex items-center gap-5 py-3 text-lg">
                <span className="font-display text-2xl font-bold text-accent" aria-hidden="true">0{i + 1}</span>{step}
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center gap-5">
            <Button href={restaurant.phone.href} variant="outline"><PhoneIcon /> Call {restaurant.phone.label}</Button>
            <a href="#menu" className="inline-flex min-h-11 items-center font-bold text-accent underline">Browse the menu</a>
          </div>
        </div>
      </div>
    </main>
  )
}
