// Aik hi protected link par shop aur admin. Database wohi hai jo server/.env mein hai.
const express = require('express')
const { randomBytes, timingSafeEqual } = require('node:crypto')
const { spawn } = require('node:child_process')
const { once } = require('node:events')
const path = require('node:path')
const { createInterface } = require('node:readline')

function classroom(api, directory, password, getHost) {
  const site = express()
  const expected = Buffer.from('Basic ' + Buffer.from('teacher:' + password).toString('base64'))
  site.use((req, res, next) => {
    res.set({
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      'Referrer-Policy': 'no-referrer',
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
    })
    const host = getHost()
    if (!host || req.headers.host !== host || req.headers['x-forwarded-proto'] !== 'https')
      return res.sendStatus(403)
    const reading = ['GET', 'HEAD'].includes(req.method)
    if (req.method === 'OPTIONS' || ((!reading || req.headers.origin) && req.headers.origin !== 'https://' + host))
      return res.sendStatus(403)
    const supplied = Buffer.from(req.headers.authorization || '')
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected))
      return res.set('WWW-Authenticate', 'Basic realm="Class presentation"').sendStatus(401)
    next()
  })
  site.use(express.static(directory, { cacheControl: false }))
  site.use(api)
  return site
}

async function buildSite() {
  const { build } = await import('vite')
  const outDir = path.join(__dirname, 'dist', 'classroom')
  await build({
    mode: 'classroom',
    define: { 'import.meta.env.VITE_API_URL': JSON.stringify('/api') },
    build: { outDir, emptyOutDir: true },
    logLevel: 'warn',
  })
  return outDir
}

async function start() {
  console.log('Building classroom site...')
  const directory = await buildSite()
  require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true })
  const api = require('./server.js')
  const pool = require('./db.js')
  api.locals.pool = pool
  let server, tunnel, host, timer
  try {
    for (const table of ['dishes', 'orders', 'order_items'])
      await pool.query('SELECT 1 FROM ' + table + ' LIMIT 1')
    console.log('MySQL connected. Opening a temporary tunnel...')
    const password = randomBytes(15).toString('base64url')
    server = classroom(api, directory, password, () => host).listen(0, '127.0.0.1')
    await once(server, 'listening')
    const url = 'http://127.0.0.1:' + server.address().port
    tunnel = spawn('cloudflared', ['tunnel', '--url', url], { stdio: ['ignore','pipe','pipe'] })
    const finished = once(tunnel, 'close')
    timer = setTimeout(() => {
      console.error('No link received. Check Internet access and cloudflared configuration.')
      tunnel.kill()
    }, 60000)
    for (const stream of [tunnel.stderr, tunnel.stdout]) {
      createInterface({ input: stream }).on('line', line => {
        const match = line.match(/https:\/\/([a-z0-9-]+\.trycloudflare\.com)\b/)
        if (!host && match) {
          host = match[1]
          clearTimeout(timer)
          console.log('\nShop: https://' + host + '/\nAdmin: https://' + host + '/#admin')
          console.log('Username: teacher\nPassword: ' + password)
          console.log('Share privately. Changes are saved in MySQL. Press Ctrl+C to stop.')
        }
        if (/\bERR\b/.test(line)) console.error(line)
      })
    }
    const stop = () => tunnel.kill()
    process.once('SIGINT', stop)
    process.once('SIGTERM', stop)
    await finished
    console.log('Tunnel closed.')
  } finally {
    clearTimeout(timer)
    server?.close()
    await pool.end()
  }
}

module.exports = { classroom, buildSite }
if (require.main === module) start().catch(error => {
  console.error('Presentation stopped:', error.code || error.message)
  console.error('Check MySQL, server/.env and cloudflared. No sample database is used.')
  process.exitCode = 1
})

