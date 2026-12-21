import { restaurant } from '../config/restaurant.js'

const linkClass = 'inline-flex min-h-11 items-center font-semibold underline underline-offset-4'

export default function Footer() {
  return (
    <footer className="mt-8">
      <div className="checkerboard" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <p className="font-display text-xl font-bold">{restaurant.name}</p>
        <address className="mt-1 not-italic">{restaurant.address}</address>
        <p className="flex flex-wrap gap-x-6">
          <a href={restaurant.phone.href} className={linkClass}>
            Call {restaurant.phone.label}
          </a>
          <a href={restaurant.directionsUrl} className={linkClass}>
            Directions
          </a>
        </p>
        <dl className="mt-3 text-sm">
          {restaurant.hours.map(({ days, time }) => (
            <div key={days} className="flex flex-wrap gap-x-2">
              <dt className="font-semibold">{days}</dt>
              <dd>{time}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm">Admin · Coming soon</p>
      </div>
    </footer>
  )
}
