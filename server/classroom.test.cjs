const test = require('node:test')
const assert = require('node:assert/strict')
const { Duplex } = require('node:stream')
const { classroom } = require('./classroom.cjs')

test('classroom protects the page and API before allowing reads or writes', async () => {
  const host = 'test.trycloudflare.com'
  const auth = 'Basic ' + Buffer.from('teacher:test-only').toString('base64')
  const site = classroom((req, res) => res.sendStatus(200), __dirname + '/missing', 'test-only', () => host)
  const server = require('node:http').createServer(site)
  function check(path, method = 'GET', headers = {}) {
    return new Promise((resolve, reject) => {
      let response = ''
      const socket = new Duplex({
        read() {},
        write(chunk, encoding, done) { response += chunk.toString(); done() },
      })
      socket.on('error', reject)
      socket.on('finish', () => resolve(Number(response.split(' ')[1])))
      server.emit('connection', socket)
      const fields = { host, 'x-forwarded-proto': 'https', ...headers }
      socket.push([
        method + ' ' + path + ' HTTP/1.1', 'Connection: close', 'Content-Length: 0',
        ...Object.entries(fields).map(([key, value]) => key + ': ' + value), '', '',
      ].join('\r\n'))
    })
  }
  const login = { authorization: auth }
  for (const route of ['/', '/api/menu', '/api/orders']) {
    assert.equal(await check(route), 401)
    assert.equal(await check(route, 'GET', { authorization: 'Basic wrong' }), 401)
    assert.equal(await check(route, 'GET', login), 200)
  }
  assert.equal(await check('/', 'GET', { ...login, 'x-forwarded-proto': 'http' }), 403)
  assert.equal(await check('/', 'GET', { ...login, host: 'other.example' }), 403)
  assert.equal(await check('/api/orders', 'POST', login), 403)
  assert.equal(await check('/api/orders', 'POST', { ...login, origin: 'https://other.example' }), 403)
  assert.equal(await check('/api/orders', 'POST', { ...login, origin: 'https://' + host }), 200)
})

