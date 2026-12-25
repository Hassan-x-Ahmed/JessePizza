import { useState } from 'react'
import pizzaDoodle from '../../assets/illustrations/pizza-doodle.svg'

// Shows an approved photo, or a labelled placeholder until one is supplied.
// Photos here are decorative: the surrounding heading or link names the content.
export default function ArtImage({ src, width, height, className = '', loading = 'lazy' }) {
  const [failed, setFailed] = useState(null)
  if (src && failed !== src) {
    return (
      <img
        src={src}
        onError={() => setFailed(src)}
        alt=""
        width={width}
        height={height}
        loading={loading}
        decoding="async"
        className={`size-full object-cover ${className}`}
      />
    )
  }

  return (
    <div
      aria-hidden="true"
      className={`@container flex size-full flex-col items-center justify-center gap-2 bg-[#f1e2c8] bg-[radial-gradient(circle_at_50%_40%,#fbf0dd_0%,#efdcbd_70%)] ${className}`}
    >
      <img src={pizzaDoodle} alt="" className="w-1/3 max-w-28 opacity-60" />
      <span className="hidden @[9rem]:block px-2 text-center text-[0.7rem] font-semibold tracking-wide text-ink/70 uppercase sm:text-xs">
        Photo coming soon
      </span>
    </div>
  )
}
