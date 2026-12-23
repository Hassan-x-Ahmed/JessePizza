import { assets } from '../../assets/index.js'
import Button from '../common/Button.jsx'
import HeroPlaceholder from './HeroPlaceholder.jsx'

// Promotional hero. Copy and actions come in as props; the photo comes from
// the asset registry, with separate crops for phones and wider screens.
export default function HeroBanner({ title, subtitle, tagline, primaryAction, secondaryAction, note }) {
  const photo = assets.heroDesktop || assets.heroMobile

  return (
    <section aria-labelledby="hero-heading" className="relative isolate overflow-hidden bg-ink">
      <div className="hero-media absolute inset-0 -z-10">
        {photo ? (
          <picture>
            {assets.heroDesktop && <source media="(min-width: 48rem)" srcSet={assets.heroDesktop} />}
            <img
              src={assets.heroMobile || assets.heroDesktop}
              alt=""
              fetchPriority="high"
              className="size-full object-cover object-[65%_center] md:object-[75%_center]"
            />
          </picture>
        ) : (
          <HeroPlaceholder />
        )}
      </div>
      {/* Darkens only behind the copy so the food keeps its natural colour. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(18,12,9,0.48)_0%,rgba(18,12,9,0.45)_45%,transparent_70%)] md:bg-[linear-gradient(90deg,rgba(18,12,9,0.58)_0%,rgba(18,12,9,0.36)_30%,transparent_58%)]"
      />

      <div className="mx-auto flex min-h-[clamp(24rem,95vw,32rem)] max-w-7xl flex-col justify-start px-5 pt-10 pb-16 sm:px-8 md:min-h-[clamp(26rem,37vw,36rem)] md:justify-center md:py-16">
        {tagline && (
          <p className="hero-rise mb-3 text-sm font-semibold tracking-widest text-paper/80 uppercase">{tagline}</p>
        )}
        <h1
          id="hero-heading"
          className="hero-rise font-display-tight text-hero font-black whitespace-pre-line text-paper [--delay:100ms]"
        >
          {title}
        </h1>
        <p className="hero-rise mt-3 font-display text-lead text-paper italic [--delay:250ms]">{subtitle}</p>
        <div className="hero-rise mt-6 flex flex-col items-start gap-3 [--delay:400ms] sm:flex-row sm:items-center sm:gap-6">
          <Button href={primaryAction.href} arrow>
            {primaryAction.label}
          </Button>
          <Button href={secondaryAction.href} variant="link">
            {secondaryAction.label}
          </Button>
        </div>
      </div>

      {note && (
        <p className="absolute inset-x-0 bottom-0 px-5 pb-2 text-right text-[0.7rem] bg-gradient-to-t from-black/80 to-transparent pt-6 text-paper sm:px-8">{note}</p>
      )}
    </section>
  )
}
