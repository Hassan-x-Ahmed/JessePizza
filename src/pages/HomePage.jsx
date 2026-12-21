import { useState } from 'react'
import CheckerDivider from '../components/common/CheckerDivider.jsx'
import CategoryShowcase from '../components/home/CategoryShowcase.jsx'
import HeroBanner from '../components/home/HeroBanner.jsx'
import PromotionalCards from '../components/home/PromotionalCards.jsx'
import MenuSection from '../components/menu/MenuSection.jsx'
import { restaurant } from '../config/restaurant.js'

const emptyFilter = { category: null, keyword: null, query: '' }

export default function HomePage() {
  // Shared so the category cards above can choose what the menu shows.
  const [menuFilter, setMenuFilter] = useState(emptyFilter)
  const showCategory = (keyword) => setMenuFilter({ ...emptyFilter, keyword })

  return (
    <main>
      <HeroBanner
        title={restaurant.hero.title}
        subtitle={restaurant.hero.subtitle}
        primaryAction={{ label: 'View menu', href: '#menu' }}
        secondaryAction={{ label: 'Call to order', href: restaurant.phone.href }}
        note={`Concept preview · not the official ${restaurant.name} website`}
      />
      <CheckerDivider />
      <CategoryShowcase onSelectCategory={showCategory} />
      <PromotionalCards />
      <MenuSection filter={menuFilter} onFilterChange={setMenuFilter} />
    </main>
  )
}
