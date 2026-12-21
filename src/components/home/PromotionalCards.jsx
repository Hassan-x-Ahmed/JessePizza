import { assets } from '../../assets/index.js'
import { restaurant } from '../../config/restaurant.js'
import ArtImage from '../common/ArtImage.jsx'
import { ArrowIcon, ScribbleUnderline } from '../common/icons.jsx'

// Both link to the restaurant's current pages until this site has its own.
const promotions = [
  { title: 'Daily specials', href: restaurant.links.specials, image: assets.dailySpecials },
  { title: 'Catering', href: restaurant.links.catering, image: assets.catering },
]

export default function PromotionalCards() {
  return (
    <section aria-label="Specials and catering" className="mx-auto max-w-7xl px-3 pt-8 sm:px-6 sm:pt-12">
      <ul className="grid gap-4 lg:grid-cols-2 lg:gap-6">
        {promotions.map((promo) => (
          <li key={promo.title}>
            <a
              href={promo.href}
              className="group grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-center gap-4 rounded-2xl border border-rule bg-paper-light p-3 transition-shadow duration-300 hover:shadow-lg hover:shadow-ink/10 sm:gap-6"
            >
              <div className="aspect-[16/10] overflow-hidden rounded-xl">
                <ArtImage
                  src={promo.image}
                  width="640"
                  height="400"
                  className="transition-transform duration-500 ease-out-soft group-hover:scale-[1.04]"
                />
              </div>
              <span className="pr-1">
                <span className="block font-display-tight text-promo font-extrabold text-ink">
                  {/* Keep the arrow on the same line as the last word. */}
                  {promo.title.split(' ').slice(0, -1).join(' ')}{' '}
                  <span className="whitespace-nowrap">
                    {promo.title.split(' ').at(-1)}
                    <ArrowIcon className="ml-1.5 inline size-[0.8em] align-[-0.05em] transition-transform duration-300 ease-out-soft group-hover:translate-x-1.5" />
                  </span>
                </span>
                <ScribbleUnderline className="mt-1 h-3 w-[75%] origin-left text-basil transition-transform duration-300 ease-out-soft group-hover:scale-x-[1.25]" />
                <span className="sr-only"> (on the restaurant’s current website)</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
