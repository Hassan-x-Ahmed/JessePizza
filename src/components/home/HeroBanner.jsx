import { assets } from '../../assets/index.js'
import { PhoneIcon } from '../common/icons.jsx'
import Button from '../common/Button.jsx'
import HeroPlaceholder from './HeroPlaceholder.jsx'

// Promotional hero. Copy and actions come in as props; the photo comes from
// the asset registry, with separate crops for phones and wider screens.
export default function HeroBanner({ title, subtitle, tagline, primaryAction, secondaryAction, note }) {
  const [first, ...rest] = title.split('\n')
  const photo = assets.heroDesktop || assets.heroMobile

  return (
    <section aria-labelledby="hero-heading" className="pizza-hero relative isolate overflow-hidden bg-ink">
      <div className="hero-media absolute inset-0 -z-10">
        {photo ? (
          <picture>
            {assets.heroDesktop && <source media="(min-width: 48rem)" srcSet={assets.heroDesktop} />}
            <img
              src={assets.heroMobile || assets.heroDesktop}
              alt=""
              fetchPriority="high"
              className="size-full object-cover object-center md:object-[57%_center]"
            />
          </picture>
        ) : (
          <HeroPlaceholder />
        )}
      </div>
      {/* Darkens only behind the copy so the food keeps its natural colour. */}
      <div
        aria-hidden="true"
        className="oven-shade absolute inset-0 -z-10"
      />

      <div className="hero-copy mx-auto flex max-w-[88rem] flex-col text-paper">
        {tagline && (
          <p className="hero-rise mb-3 text-sm font-semibold tracking-widest text-paper/80 uppercase">{tagline}</p>
        )}
        <h1
          id="hero-heading"
          className="hero-rise font-display-tight text-hero font-black whitespace-pre-line text-paper [--delay:100ms]"
        >
          {first}
          {rest.length > 0 && <>{'\n'}<em className="relative inline-block text-[#ffda8c]">
            {rest.join(' ')}
            <svg aria-hidden="true" viewBox="0 0 55 60" className="absolute -right-[.65em] top-[.06em] w-[.54em]" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
              <path d="M6 27 16 5M18 36 44 20M22 48 49 51" />
            </svg>
          </em></>}
        </h1>
        <p className="hero-rise mt-3 font-display text-lead text-paper italic [--delay:250ms]">{subtitle}</p>
        <div className="hero-actions hero-rise mt-6 flex flex-wrap items-center gap-4 [--delay:400ms] sm:gap-7">
          <Button href={primaryAction.href} arrow>
            {primaryAction.label}
          </Button>
          <Button href={secondaryAction.href} variant="link">
            <PhoneIcon className="size-[1em]" />{secondaryAction.label}
          </Button>
        </div>
      </div>

      {note && (
        <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-5 pt-8 pb-2 text-left text-[0.7rem] text-paper sm:px-8">{note}</p>
      )}
    </section>
  )
}
