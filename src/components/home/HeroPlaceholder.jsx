// Temporary stand-in for the hero photograph: an original illustrated pizza on
// a dark oven-glow background. Replaced automatically by hero-desktop/-mobile.
export default function HeroPlaceholder() {
  const pepperoni = [
    [150, 130], [235, 110], [300, 175], [120, 215], [205, 200], [280, 260], [170, 290], [245, 320], [95, 290],
  ]

  return (
    <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_75%_70%,#7a3414_0%,#3a2015_38%,#150e0a_75%)]">
      <svg
        viewBox="0 0 400 400"
        className="absolute right-[-30%] bottom-[-62%] w-[min(42rem,115%)] opacity-95 sm:right-[-6%] sm:bottom-[-30%] sm:w-[min(46rem,70%)]"
      >
        <defs>
          <radialGradient id="hero-cheese" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#f7d27a" />
            <stop offset="70%" stopColor="#eab052" />
            <stop offset="100%" stopColor="#c9852f" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="190" fill="#a9632a" />
        <circle cx="200" cy="200" r="172" fill="#c77d33" />
        <circle cx="200" cy="200" r="158" fill="url(#hero-cheese)" />
        {pepperoni.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="24" fill="#a52b20" />
            <circle cx={x - 6} cy={y - 6} r="7" fill="#c2412f" opacity="0.6" />
          </g>
        ))}
      </svg>
      <p className="absolute right-3 top-3 rounded bg-ink/60 px-2 py-1 text-[0.65rem] font-semibold tracking-wide text-paper/80 uppercase">
        Illustration · photo coming soon
      </p>
    </div>
  )
}
