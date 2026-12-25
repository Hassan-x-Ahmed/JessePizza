// Local Vite middleware. Only loaded for npm run demo, never a fallback for API failures.
import dishes from './menu.json' with { type: 'json' }

export function demoTotal({ customer_name: name, items }) {
  if (typeof name !== 'string' || !name.trim() || [...name.trim()].length > 120 || !Array.isArray(items) || !items.length)
    throw Error('Invalid demo order')

  const seen = new Set()
  let cents = 0
  for (const { dish_id, quantity } of items) {
    const dish = dishes.find((row) => row.id === dish_id)
    if (!dish?.is_available || quantity !== 1 || seen.has(dish_id)) throw Error('Invalid demo item')
    seen.add(dish_id)
    cents += Math.round(Number(dish.price) * 100)
  }
  return (cents / 100).toFixed(2)
}

export default function demoPlugin() {
  let nextId = 1
  return {
    name: 'local-order-preview',
    apply: 'serve',
    config: () => ({ define: { 'import.meta.env.VITE_API_URL': JSON.stringify('/api') } }),
    configureServer(server) {
      server.middlewares.use('/api', async (req, res) => {
        function send(status, body) {
          res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
          res.end(JSON.stringify(body))
        }
        if (req.method === 'GET' && req.url === '/menu') return send(200, dishes)
        if (req.method !== 'POST' || req.url !== '/orders') return send(404, { error: 'Unknown preview route' })
        try {
          let raw = ''
          req.setEncoding('utf8')
          for await (const chunk of req) {
            raw += chunk
            if (raw.length > 16384) return send(413, { error: 'Demo order is too large.' })
          }
          const total = demoTotal(JSON.parse(raw))
          send(201, { orderId: nextId++, total_amount: total, message: 'Demo only' })
        } catch {
          send(400, { error: 'Check the name and items in your demo order.' })
        }
      })
    },
  }
}
