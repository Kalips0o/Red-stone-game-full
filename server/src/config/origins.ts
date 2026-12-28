const DEFAULT_ORIGINS = [
  'http://localhost:5173',
  'https://red-stone-game-full.vercel.app',
]

export function clientOrigins() {
  const fromEnv = (process.env.CLIENT_ORIGIN ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
  return [...new Set([...DEFAULT_ORIGINS, ...fromEnv])]
}
