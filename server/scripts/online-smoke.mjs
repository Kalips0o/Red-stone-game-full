import { io } from 'socket.io-client'

const API = 'http://localhost:3000'

async function register(username) {
  const response = await fetch(`${API}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: `${username}@redstone.test`,
      username,
      password: 'secret1',
    }),
  })
  const cookie = response.headers.getSetCookie?.()[0] ?? response.headers.get('set-cookie')
  if (!response.ok) {
    const login = await fetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: `${username}@redstone.test`,
        password: 'secret1',
      }),
    })
    const loginCookie = login.headers.getSetCookie?.()[0] ?? login.headers.get('set-cookie')
    if (!login.ok) {
      throw new Error(`Auth failed for ${username}`)
    }
    return loginCookie.split(';')[0]
  }
  return cookie.split(';')[0]
}

function connect(cookie) {
  return io(API, {
    transports: ['websocket'],
    extraHeaders: { Cookie: cookie },
  })
}

const cookieA = await register('DuelA')
const cookieB = await register('DuelB')
const a = connect(cookieA)
const b = connect(cookieB)

const waitFor = (socket, event) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout waiting for ${event}`)), 8000)
    socket.once(event, (payload) => {
      clearTimeout(timer)
      resolve(payload)
    })
  })

await Promise.all([
  new Promise((resolve) => a.on('connect', resolve)),
  new Promise((resolve) => b.on('connect', resolve)),
])

const foundA = waitFor(a, 'match:found')
const foundB = waitFor(b, 'match:found')
const stateA = waitFor(a, 'match:state')
a.emit('queue:join')
b.emit('queue:join')

const [matchA, matchB, viewA] = await Promise.all([foundA, foundB, stateA])
if (viewA.you.deck.filter((card) => card.isOnHand).length !== 6) {
  throw new Error('Opening hand is not 6 cards')
}
if (viewA.opponent.board.length !== 0 || viewA.opponent.handCount !== 6) {
  throw new Error('Opponent hidden state is wrong')
}

a.emit('match:surrender')
const ended = await waitFor(a, 'match:ended')
console.log(JSON.stringify({ matchA, matchB, ended, hand: viewA.you.deck.length }, null, 2))
a.close()
b.close()
