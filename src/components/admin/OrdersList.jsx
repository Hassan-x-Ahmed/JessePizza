import { formatPrice, toMinorUnits } from '../../utils/money.js'

export default function OrdersList({ orders, save, busy }) {
  return (
    <section className="sheet">
      <h2>Orders</h2>
      {!orders.length ? <p>No orders yet.</p> : (
        <table aria-label="Orders">
          <thead><tr><th>Order</th><th>Dishes</th><th>Total</th><th>Change status</th></tr></thead>
          <tbody>
            {orders.map((order) => {
              const delivered = order.status === 'delivered'
              const next = delivered ? 'pending' : 'delivered'
              return (
                <tr key={order.id}>
                  <th scope="row">
                    #{order.id} · {order.customer_name}
                    <small>{new Date(order.created_at).toLocaleString()}</small>
                  </th>
                  <td>
                    {/* Purane order mein us waqt ka naam aur price hi dikhana hai. */}
                    {order.items.map((item) => (
                      <div key={item.id}>{item.quantity} × {item.dish_name_snapshot}</div>
                    ))}
                  </td>
                  <td>{formatPrice(toMinorUnits(order.total_amount), 'PKR')}</td>
                  <td>
                    <button className={delivered ? 'positive' : 'pending'} disabled={busy}
                      aria-label={`Order #${order.id}: ${order.status}. Mark ${next}`}
                      onClick={() => save('PUT', 'orders/' + order.id + '/status', { status: next })}>
                      {delivered ? 'Delivered' : 'Pending'} ⇄
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </section>
  )
}
