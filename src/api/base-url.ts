const PRODUCTION_SOCKET = 'https://red-stone-game-full-production.up.railway.app'

export function apiUrl(path: string) {
	return path
}

/** Sockets go straight to Railway. Vercel cannot proxy a live WebSocket well. */
export function socketUrl() {
	const fromEnv = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')
	if (fromEnv) {
		return fromEnv
	}
	if (import.meta.env.PROD) {
		return PRODUCTION_SOCKET
	}
	return undefined
}
