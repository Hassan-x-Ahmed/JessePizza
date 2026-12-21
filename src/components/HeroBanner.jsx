export default function HeroBanner({ title, subtitle, tagline }) {
  return (
    <section id="top" aria-labelledby="hero-heading" className="py-10">
      <p className="text-sm font-semibold tracking-widest text-basil uppercase">{tagline}</p>
      <h1 id="hero-heading" className="mt-2 font-display text-5xl font-bold text-balance sm:text-7xl">
        {title}
      </h1>
      <p className="mt-3 max-w-prose text-lg">{subtitle}</p>
      <a
        href="#menu"
        className="mt-6 inline-flex min-h-11 items-center rounded bg-tomato px-6 font-semibold text-paper"
      >
        Browse menu
      </a>
    </section>
  )
}
