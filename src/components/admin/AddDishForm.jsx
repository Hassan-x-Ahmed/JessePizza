export default function AddDishForm({ dishes, save, busy }) {
  const categories = [...new Set(dishes.map((dish) => dish.category))]

  function addDish(event) {
    event.preventDefault()
    // Input ke name se seedha API wala object banta hai.
    const dish = Object.fromEntries(new FormData(event.currentTarget))
    save('POST', 'menu', dish)
  }

  return (
    <section className="sheet">
      <h2>Add a dish</h2>
      <form onSubmit={addDish} className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-[2fr_1.5fr_1fr_auto]">
        <label>Dish name
          <input name="name" required maxLength={120} placeholder="Garlic knots" />
        </label>
        <label>Category
          <input name="category" list="categories" required maxLength={60} placeholder="Choose or type" />
          <datalist id="categories">
            {categories.map((name) => <option key={name} value={name} />)}
          </datalist>
        </label>
        <label>Price (Rs.)
          <input name="price" type="number" required min="0.01" step="0.01" max="99999999.99" placeholder="650" />
        </label>
        <button className="primary" disabled={busy}>+ Add dish</button>
      </form>
    </section>
  )
}
