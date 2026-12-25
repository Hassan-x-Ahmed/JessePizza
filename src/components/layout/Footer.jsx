import { useLocalHours } from '../../hooks/useLocalHours.js'
import { restaurant } from '../../config/restaurant.js'
import CheckerDivider from '../common/CheckerDivider.jsx'

const linkClass =
  'inline-flex min-h-11 items-center font-semibold underline decoration-2 underline-offset-4 transition-colors hover:text-[#f6c9a8]'

export default function Footer() {
  const today = useLocalHours()
  return (
    <footer id="visit" aria-labelledby="visit-heading" className="mt-16 bg-forest text-paper">
      <CheckerDivider />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-2">
        <div>
          <h2 id="visit-heading" className="font-display-tight text-4xl font-black sm:text-5xl">
            Visit us
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-paper/85">
            Find {restaurant.name} on Lockport Olcott Road for pizza, wings and hoagies.
            Call the shop for today’s specials or to plan a group order.
          </p>
          <address className="mt-4 text-lg font-bold not-italic">{restaurant.address}</address>
          <p className="mt-2 flex flex-wrap gap-x-6">
            <a href={restaurant.phone.href} className={linkClass}>
              Call {restaurant.phone.label}
            </a>
            <a href={restaurant.directionsUrl} className={linkClass}>
              Get directions
            </a>
          </p>
        </div>
        <div>
          <h3 className="font-display text-2xl font-bold">Opening hours</h3>
          <dl className="mt-3 grid gap-1">
            {restaurant.hours.map(({ days, time }) => (
              <div key={days} className="flex flex-wrap justify-between gap-x-4 border-b border-paper/20 py-1.5">
                <dt className="font-semibold">{days}{days === today.days && <span className="ml-2 text-xs font-bold tracking-wide text-[#ffda85] uppercase">Today</span>}</dt>
                <dd className="tabular-nums">{time}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-paper/80">Lockport local time. Call to confirm holiday hours.</p>
        </div>
      </div>
      <div className="border-t border-paper/20">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-sm text-paper/80 sm:flex-row sm:justify-between sm:px-6">
          <p>Concept preview. This is not the official website of {restaurant.name}.</p>
          <p>Admin · Coming soon</p>
        </div>
      </div>
    </footer>
  )
}
