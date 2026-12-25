import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, xpToNextLevel, type MatchHistoryItem } from '@/api/client'
import { Button } from '@/components/ui/button/Button'
import { Heading } from '@/components/ui/heading/Heading'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { getCampaignStage, getOpponentAvatar } from '@/constants/game/campaign.constants'
import { getFriendAvatarForOpponent } from '@/constants/game/friends.constants'
import { localizeStage } from '@/i18n/campaign.i18n'
import { useI18n } from '@/i18n/use-i18n'
import { useAuthStore } from '@/store/auth/auth.store'
import '../auth/auth.scss'

export function ProfilePage() {
  const { user } = useAuthStore()
  const [history, setHistory] = useState<MatchHistoryItem[]>([])
  const { language, t } = useI18n()

  useEffect(() => {
    api.history()
      .then((items) => setHistory(Array.isArray(items) ? items : []))
      .catch(() => setHistory([]))
  }, [])

  if (!user) {
    return (
      <div className="profile-screen">
        <div className="profile-card">
          <div className="friends-head">
            <Heading>{t('profile')}</Heading>
            <LanguageSwitcher />
          </div>
          <p className="profile-meta">{t('profileNeedLogin')}</p>
          <Link to="/login">{t('login')}</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="profile-screen">
      <div className="profile-card">
        <div className="friends-head">
          <div>
            <p className="auth-kicker">{t('profile')}</p>
            <Heading>{user.username}</Heading>
          </div>
          <LanguageSwitcher />
        </div>
        <p className="profile-meta">{t('level', { level: user.level })}</p>
        <div className="xp-bar">
          <span style={{ width: `${Math.min(100, (user.xp / xpToNextLevel(user.level)) * 100)}%` }} />
        </div>
        <p className="profile-meta">
          XP {user.xp}/{xpToNextLevel(user.level)}
        </p>
        <p className="profile-meta">
          {user.wins} {t('win').toLowerCase()} · {user.losses} {t('loss').toLowerCase()}
        </p>
        <Heading>{t('history')}</Heading>
        <div className="match-history">
          {history.length === 0 && <p className="profile-meta">{t('noMatches')}</p>}
          {history.map((match) => {
            const won = match.winnerId === user.id
            const isPve = match.mode === 'PVE'
            const stage = isPve ? localizeStage(getCampaignStage(match.stageId ?? 0), language) : null
            const opponentName = isPve
              ? stage?.opponentName ?? t('training')
              : match.playerOne.id === user.id
                ? match.playerTwo?.username
                : match.playerOne.username
            const opponentAvatar = isPve
              ? getOpponentAvatar(match.stageId ?? 0, false, won ? 'lose' : 'win')
              : getFriendAvatarForOpponent(
                  match.playerOne.id === user.id ? match.playerTwo?.id : match.playerOne.id,
                  won ? 'lose' : 'win',
                )
            const modeLabel = isPve
              ? (match.stageId ? `${t('campaign')} · ${stage?.title}` : t('training'))
              : t('online')
            const playedAt = new Date(match.createdAt).toLocaleString(language === 'en' ? 'en-GB' : 'ru-RU', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })

            return (
              <article className={`match-history-item ${won ? 'is-win' : 'is-loss'}`} key={match.id}>
                <img src={opponentAvatar} alt={opponentName ?? t('onlineOpponent')} />
                <div className="match-history-copy">
                  <strong>{opponentName ?? t('onlineOpponent')}</strong>
                  <span>
                    {modeLabel} · {playedAt}
                  </span>
                </div>
                <em>{won ? t('win') : t('loss')}</em>
              </article>
            )
          })}
        </div>
        <div className="profile-actions">
          <Link to="/lobby">
            <Button>{t('backToLobby')}</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
