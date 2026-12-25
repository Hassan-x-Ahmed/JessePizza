import ArtImage from '../common/ArtImage.jsx'
import { ArrowIcon } from '../common/icons.jsx'

export default function CategoryCard({ title, href, image, onSelect, revealed, delay }) {
  return (
    <li data-reveal={revealed ? 'shown' : 'hidden'} style={{ '--delay': `${delay}ms` }}>
      <a href={href} onClick={onSelect} className="category-link group block rounded-t-full">
        <div className="aspect-[16/15] overflow-hidden rounded-t-full bg-rule ring-1 ring-rule ring-offset-4 ring-offset-paper">
          <ArtImage
            src={image}
            width="640"
            height="600"
            className="transition-transform duration-[400ms] ease-out-soft group-hover:scale-[1.045]"
          />
        </div>
        <span className="mt-4 flex items-center justify-between gap-1 sm:mt-5">
          <span className="font-display-tight text-card font-extrabold text-forest">{title}</span>
          <ArrowIcon className="size-[clamp(1rem,0.6rem+1.6vw,2.25rem)] shrink-0 max-[359px]:hidden text-accent transition-transform duration-[350ms] ease-out-soft group-hover:translate-x-1.5" />
        </span>
      </a>
    </li>
  )
}
