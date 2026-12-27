import { useState } from 'react'
import { formatPrice } from '../../utils/money.js'
import ArtImage from '../common/ArtImage.jsx'

export default function MenuManageTable({ dishes, save, busy }) {
  const [editing, setEditing] = useState(null)

  function updateDish(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    save('PUT', 'menu/' + editing, {
      price: form.get('price'),
      is_available: form.get('available') === 'yes',
    })
  }

  function deleteDish(dish) {
    if (window.confirm('Delete “' + dish.name + '” from the menu?')) {
      save('DELETE', 'menu/' + dish.id)
    }
  }

  return (
    <section className="sheet">
      <h2>Manage menu</h2>
      {!dishes.length ? <p>No dishes yet. Add one above.</p> : (
        <table aria-label="Manage menu">
          <thead><tr><th>Dish</th><th>Price</th><th>Availability</th><th>Actions</th></tr></thead>
          <tbody>
            {dishes.map((dish) => (
              <tr key={dish.id}>
                <th scope="row">
                  <div className="flex items-center gap-3">
                    <div className="size-12 shrink-0 overflow-hidden rounded-xl">
                      <ArtImage src={dish.imageUrl} width="48" height="48" />
                    </div>
                    <div>{dish.name}<small>{dish.category}</small></div>
                  </div>
                </th>
                {editing === dish.id ? (
                  <td colSpan={3} className="edit-cell">
                    <form className="flex flex-wrap items-center gap-2" onSubmit={updateDish}>
                      <label>New price (Rs.)
                        <input type="number" name="price" required min="0.01" step="0.01" max="99999999.99" defaultValue={dish.priceMinor / 100} />
                      </label>
                      <label>Availability
                        <select name="available" defaultValue={dish.available ? 'yes' : 'no'}>
                          <option value="yes">Available</option>
                          <option value="no">Sold out</option>
                        </select>
                      </label>
                      <button className="primary" disabled={busy}>Save</button>
                      <button type="button" className="secondary" disabled={busy} onClick={() => setEditing(null)}>Cancel</button>
                    </form>
                  </td>
                ) : (
                  <>
                    <td>{formatPrice(dish.priceMinor, dish.currency)}</td>
                    <td><span className={dish.available ? 'positive' : 'negative'}>{dish.available ? 'Available' : 'Sold out'}</span></td>
                    <td className="actions">
                      <button disabled={busy} onClick={() => setEditing(dish.id)}>Edit</button>
                      <button disabled={busy} className="text-tomato" onClick={() => deleteDish(dish)}>Delete</button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
