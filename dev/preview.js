import createAdminAuth from '../server/adminAuth.cjs'
import dishes from './menu.json' with { type: 'json' }
import validation from '../server/validation.js'

const { parseDish, parseOrder, priceCents } = validation

// Sirf demo ke liye. Server restart karne par purana sample data wapas aa jata hai.
export function createPreview() {
  const menu = structuredClone(dishes)
  const orders = []
  let nextDishId = Math.max(...menu.map((dish) => dish.id)) + 1

  function placeOrder(data, minutesAgo = 0, status = 'pending') {
    const order = parseOrder(data)
    if (order.error) return [400, { error: order.error }]

    let cents = 0
    const items = []
    for (const { dishId, qty } of order.items) {
      const dish = menu.find((row) => row.id === dishId)
      if (!dish?.is_available || qty !== 1 || items.some((item) => item.dish_id === dishId))
        return [400, { error: 'Check the dishes in your demo order.' }]

      // Price aur naam us waqt ke rakho, baad mein menu edit ho sakta hai.
      cents += priceCents(dish.price)
      items.push({ id: dish.id, dish_id: dish.id, dish_name_snapshot: dish.name, unit_price: dish.price, quantity: qty })
    }

    const id = 101 + orders.length
    const total = (cents / 100).toFixed(2)
    orders.unshift({
      id, customer_name: order.name, items, total_amount: total, status,
      created_at: new Date(Date.now() - minutesAgo * 60000).toISOString(),
    })
    return [201, { orderId: id, total_amount: total, message: 'Demo only' }]
  }

  function sample(name, ids, minutes, status) {
    const items = ids.map((id) => ({ dish_id: id, quantity: 1 }))
    placeOrder({ customer_name: name, items }, minutes, status)
  }
  sample('Sam R.', [2, 8], 50, 'delivered')
  sample('Maya A.', [1], 24, 'delivered')
  sample('Ali K.', [4, 7], 5, 'pending')

  return function handle(method, path, body = {}) {
    if (method === 'GET' && path === '/menu') return [200, menu]
    if (method === 'GET' && path === '/orders') return [200, orders]
    if (method === 'POST' && path === '/orders') return placeOrder(body)

    const statusRoute = path.match(/^\/orders\/(\d+)\/status$/)
    if (method === 'PUT' && statusRoute) {
      const order = orders.find((row) => row.id === Number(statusRoute[1]))
      if (!order) return [404, { error: 'Order not found' }]
      if (!['pending', 'delivered'].includes(body.status)) return [400, { error: 'Invalid status' }]
      order.status = body.status
      return [200, order]
    }

    const match = path.match(/^\/menu\/(\d+)$/)
    const current = match && menu.find((row) => row.id === Number(match[1]))
    if (match && !current) return [404, { error: 'Dish not found' }]
    if (current && method === 'GET') return [200, current]
    if (current && method === 'DELETE') {
      if (orders.some((order) => order.items.some((item) => item.dish_id === current.id)))
        return [409, { error: 'This dish appears in an order. Mark it sold out instead.' }]
      menu.splice(menu.indexOf(current), 1)
      return [200, { id: current.id }]
    }
    if ((method === 'POST' && path === '/menu') || (method === 'PUT' && current)) {
      const result = parseDish(body, current || {})
      if (result.error) return [400, { error: result.error }]
      const [name, category, price, description, is_available] = result.values
      const dish = current || { id: nextDishId++ }
      Object.assign(dish, { name, category, price, description, is_available })
      if (!current) menu.push(dish)
      return [current ? 200 : 201, dish]
    }
    return [404, { error: 'Unknown preview route' }]
  }
}

export default function demoPlugin() {
  return {
    name: 'local-order-preview',
    apply: 'serve',
    config: () => ({ define: { 'import.meta.env.VITE_API_URL': JSON.stringify('/api') } }),
    configureServer(server) {
      const handle = createPreview()
      const authorize = createAdminAuth((user, password) => user === 'admin' && password === 'demo')
      server.middlewares.use('/api', async (req, res) => {
        function send(status, body) {
          res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
          res.end(JSON.stringify(body))
        }
        try {
          let raw = ''
          req.setEncoding('utf8')
          for await (const chunk of req) {
            raw += chunk
            if (raw.length > 16384) return send(413, { error: 'Demo request is too large.' })
          }
          const body = raw ? JSON.parse(raw) : {}
          const guest = (req.method === 'GET' && req.url === '/menu') ||
            (req.method === 'POST' && req.url === '/orders')
          if (!guest) {
            const result = await authorize(req.method, req.url, body, req.headers['x-admin-token'])
            if (result) return send(...result)
          }
          send(...handle(req.method, req.url, body))
        } catch {
          send(400, { error: 'Invalid demo request.' })
        }
      })
    },
  }
}
