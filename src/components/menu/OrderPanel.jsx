import { restaurant } from '../../config/restaurant.js'
import { ScribbleUnderline } from '../common/icons.jsx'

// Receipt-style order panel. Shell only: the cart arrives in ticket 03.
export default function OrderPanel() {
  return (
    <aside aria-labelledby="order-heading" className="sticky top-24">
      <div className="rounded-t-xl border-x border-t border-rule bg-paper-light px-6 pt-6 pb-4 shadow-sm">
        <h2 id="order-heading" className="font-display-tight text-4xl font-black text-forest italic">
          My order
        </h2>
        <ScribbleUnderline className="mt-1 h-3 w-40 text-forest" />
        <ScribbleUnderline className="-mt-1 ml-4 h-3 w-32 text-forest" />

        <p className="mt-6 font-display text-xl font-bold">Your order is empty.</p>
        <p className="mt-2 text-ink/80">
          Online ordering is coming soon. To order now, call{' '}
          <a href={restaurant.phone.href} className="font-semibold text-accent underline underline-offset-2">
            {restaurant.phone.label}
          </a>
          .
        </p>

        <div className="mt-6 border-t-2 border-dashed border-forest/40 pt-4 font-display text-2xl font-bold">
          0 items
        </div>
      </div>
      <div className="receipt-edge" aria-hidden="true" />
    </aside>
  )
}
