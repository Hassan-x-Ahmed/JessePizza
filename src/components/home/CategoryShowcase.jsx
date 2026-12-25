import { assets } from '../../assets/index.js'
import { useReveal } from '../../hooks/useReveal.js'
import SectionHeading from '../common/SectionHeading.jsx'
import CategoryCard from './CategoryCard.jsx'

// Each card scrolls to the menu and asks it to show the matching category.
// `keyword` is matched against the category names the database returns.
const categories = [
  { title: 'Pizza', keyword: 'pizza', image: assets.categoryPizza },
  { title: 'Wings', keyword: 'wing', image: assets.categoryWings },
  { title: 'Hoagies', keyword: 'hoagie', image: assets.categoryHoagies },
]

export default function CategoryShowcase({ onSelectCategory }) {
  const [headingRef, headingShown] = useReveal()
  const [listRef, listShown] = useReveal()

  return (
    <section aria-labelledby="cooking-heading" className="mx-auto max-w-7xl px-5 pt-10 sm:px-10 sm:pt-12">
      <div ref={headingRef} data-reveal={headingShown ? 'shown' : 'hidden'}>
        <SectionHeading id="cooking-heading">What’s cooking?</SectionHeading>
      </div>
      <ul ref={listRef} className="mt-8 grid grid-cols-3 gap-4 sm:mt-10 sm:gap-8 lg:gap-12">
        {categories.map((category, index) => (
          <CategoryCard
            key={category.title}
            title={category.title}
            image={category.image}
            href="#menu"
            onSelect={() => onSelectCategory?.(category.keyword)}
            revealed={listShown}
            delay={index * 80}
          />
        ))}
      </ul>
    </section>
  )
}
