import DishCard from './DishCard.jsx'

export default function MenuGrid({ dishes, onChoose, orderedIds }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5">
      {dishes.map((dish, index) => (
        <li key={dish.id}>
          <DishCard dish={dish} index={index} onChoose={onChoose} inOrder={orderedIds?.has(dish.id)} />
        </li>
      ))}
    </ul>
  )
}
