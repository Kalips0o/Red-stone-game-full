import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button/Button'
import { Heading } from '@/components/ui/heading/Heading'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { useI18n } from '@/i18n/use-i18n'
import { FRIEND_CHARACTERS } from '@/constants/game/friends.constants'
import { useAuthStore } from '@/store/auth/auth.store'
import { useMatchModeStore } from '@/store/match-mode.store'
import '../auth/auth.scss'
import './friends.scss'

export function FriendsPage() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const setMode = useMatchModeStore((state) => state.setMode)
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)
  const inviteLink = useMemo(() => `${window.location.origin}/online`, [])

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  const startOnline = () => {
    if (!user) {
      navigate('/login')
      return
    }
    setMode('online')
    navigate('/online')
  }

  return (
    <div className="lobby-screen">
      <div className="friends-shell">
        <div className="friends-head">
          <div>
            <p className="lobby-kicker">{t('lobbyKicker')}</p>
            <Heading>{t('friendsTitle')}</Heading>
          </div>
          <LanguageSwitcher />
        </div>
        <p className="lobby-meta">{t('friendsLead')}</p>
        <div className="friends-grid">
          {FRIEND_CHARACTERS.map((friend) => (
            <article key={friend.id} className="friend-card">
              <img src={friend.avatarUrl} alt={t(friend.nameKey)} />
              <strong>{t(friend.nameKey)}</strong>
              <span>{friend.ready ? t(friend.gender === 'female' ? 'friendReadyFemale' : 'friendReady') : t('friendWaiting')}</span>
            </article>
          ))}
        </div>
        <label className="friends-link">
          {t('inviteLink')}
          <input readOnly value={inviteLink} />
        </label>
        <p className="lobby-meta">{t('inviteHint')}</p>
        <Button onClick={copyInvite}>{copied ? t('inviteCopied') : t('copyInvite')}</Button>
        <Button variant="secondary" onClick={startOnline}>
          {t('startOnline')}
        </Button>
        <Button variant="gray" onClick={() => navigate('/lobby')}>
          {t('toLobby')}
        </Button>
      </div>
    </div>
  )
}
