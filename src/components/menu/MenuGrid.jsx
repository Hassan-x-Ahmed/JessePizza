import DishCard from './DishCard.jsx'

export default function MenuGrid({ dishes }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10">
      {dishes.map((dish, index) => (
        <li key={dish.id}>
          <DishCard dish={dish} index={index} />
        </li>
      ))}
    </ul>
  )
}
