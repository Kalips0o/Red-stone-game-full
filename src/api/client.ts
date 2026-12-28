import { apiUrl } from './base-url'

export interface AuthUser {
  id: string
  email: string
  username: string
  level: number
  xp: number
  wins: number
  losses: number
  campaignCleared: number
  shards: number
  relics: string[]
  equippedRelics: string[]
  heroId: string | null
  createdAt: string
}

export interface MatchReward {
  id: string
  username: string
  level: number
  xp: number
  wins: number
  losses: number
  xpGained: number
  leveledUp: boolean
  won: boolean
  shards: number
  shardsGained: number
  isFirstClear?: boolean
  campaignCleared?: number
  unlockedStage?: number
}

export interface RoomPreview {
  code: string
  hostName: string
  hostHeroId: string
}

export interface CampaignStageProgress {
  id: number
  title: string
  opponentName: string
  description: string
  unlocked: boolean
  cleared: boolean
}

export interface CampaignProgress {
  campaignCleared: number
  unlockedStage: number
  stages: CampaignStageProgress[]
}

export interface MatchHistoryItem {
  id: string
  mode: 'PVE' | 'PVP'
  winnerId: string | null
  stageId: number | null
  createdAt: string
  playerOne: { id: string; username: string }
  playerTwo: { id: string; username: string } | null
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(apiUrl(path), {
    credentials: 'include',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    ...options,
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = Array.isArray(data.message)
      ? data.message.join(', ')
      : data.message || 'Request failed'
    throw new Error(message)
  }

  return data as T
}

export const api = {
  me: () => request<{ user: AuthUser | null }>('/api/auth/me'),
  register: (payload: { email: string; username: string; password: string; heroId?: string | null }) =>
    request<{ user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string }) =>
    request<{ user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  guest: (payload: { username: string; heroId?: string | null }) =>
    request<{ user: AuthUser }>('/api/auth/guest', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  setHero: (heroId: string) =>
    request<{ user: AuthUser }>('/api/auth/hero', {
      method: 'PUT',
      body: JSON.stringify({ heroId }),
    }),
  setName: (username: string) =>
    request<{ user: AuthUser }>('/api/auth/name', {
      method: 'PUT',
      body: JSON.stringify({ username }),
    }),
  setEmail: (payload: { email: string; password: string }) =>
    request<{ user: AuthUser }>('/api/auth/email', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  setPassword: (payload: { currentPassword: string; newPassword: string }) =>
    request<{ user: AuthUser }>('/api/auth/password', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  claimAccount: (payload: { email: string; password: string }) =>
    request<{ user: AuthUser }>('/api/auth/claim', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  recordPve: (won: boolean, stageId?: number) =>
    request<{ reward: MatchReward }>('/api/matches/pve', {
      method: 'POST',
      body: JSON.stringify({ won, stageId }),
    }),
  history: () => request<MatchHistoryItem[]>('/api/matches/history'),
  campaign: () => request<CampaignProgress>('/api/campaign'),
  myCampaign: () => request<CampaignProgress>('/api/campaign/me'),
  buyRelic: (relicId: string) =>
    request<{ user: AuthUser }>('/api/shop/relics', {
      method: 'POST',
      body: JSON.stringify({ relicId }),
    }),
  equipRelics: (relicIds: string[]) =>
    request<{ user: AuthUser }>('/api/shop/equipped', {
      method: 'PUT',
      body: JSON.stringify({ relicIds }),
    }),
  room: (code: string) => request<RoomPreview>(`/api/rooms/${encodeURIComponent(code)}`),
  socketToken: () => request<{ token: string }>('/api/auth/socket-token'),
}

/** Mirrors `firstClearShards` in `server/src/progression/progression.ts`. */
export function firstClearShards(stageId: number) {
  return 40 + stageId * 10
}

export function xpToNextLevel(level: number) {
  return 100 + (level - 1) * 50
}
