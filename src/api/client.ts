export interface AuthUser {
  id: string
  email: string
  username: string
  level: number
  xp: number
  wins: number
  losses: number
  campaignCleared: number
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
  campaignCleared?: number
  unlockedStage?: number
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
  const response = await fetch(path, {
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
  register: (payload: { email: string; username: string; password: string }) =>
    request<{ user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string }) =>
    request<{ user: AuthUser }>('/api/auth/login', {
      method: 'POST',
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
}

export function xpToNextLevel(level: number) {
  return 100 + (level - 1) * 50
}
