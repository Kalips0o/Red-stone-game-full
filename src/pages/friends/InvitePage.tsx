import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api, type RoomPreview } from '@/api/client'
import { Button } from '@/components/ui/button/Button'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { getCharacter, getHeroAvatar } from '@/constants/game/characters.constants'
import { localizeHero } from '@/i18n/heroes.i18n'
import { useI18n } from '@/i18n/use-i18n'
import { useAuthStore } from '@/store/auth/auth.store'
import { useGuestStore } from '@/store/guest/guest.store'
import { useHeroStore } from '@/store/hero/hero.store'
import { JoinByCode } from './JoinByCode'
import { parseRoomCode, roomPath } from './room-code'
import '../auth/auth.scss'
import '../setup/hero-select.scss'
import './friends.scss'
import './invite.scss'

export function InvitePage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const code = parseRoomCode(params.get('room') ?? '')
  const user = useAuthStore((state) => state.user)
  const guestName = useGuestStore((state) => state.guestName)
  const heroId = useHeroStore((state) => state.heroId)
  const { language, t } = useI18n()
  const [room, setRoom] = useState<RoomPreview | null>(null)
  const [isMissing, setIsMissing] = useState(!code)
  const hero = heroId ? localizeHero(getCharacter(heroId), language) : null
  const from = `/invite?room=${code}`

  useEffect(() => {
    if (!code) {
      setIsMissing(true)
      return undefined
    }
    let active = true
    setIsMissing(false)
    setRoom(null)
    api.room(code)
      .then((preview) => { if (active) setRoom(preview) })
      .catch(() => { if (active) setIsMissing(true) })
    return () => { active = false }
  }, [code])

  useEffect(() => {
    if (room && user && room.hostName === user.username) {
      navigate('/friends', { replace: true })
    }
  }, [navigate, room, user])

  const takeSeat = () => {
    if (!guestName && !user) {
      navigate('/setup/name', { state: { from } })
      return
    }
    if (!heroId) {
      navigate('/setup/hero', { state: { from } })
      return
    }
    navigate(roomPath(code, false))
  }

  return (
    <div className="campaign-screen hero-select-screen">
      <div className="hero-select-shell invite-shell">
        <header className="invite-head">
          {room && <img src={getHeroAvatar(room.hostHeroId)} alt="" />}
          <div>
            <h1>
              {isMissing
                ? t(code ? 'tableMissing' : 'inviteNoCode')
                : room ? t('inviteFrom', { name: room.hostName }) : t('connecting')}
            </h1>
            <p>{t(isMissing ? 'tableMissingHint' : 'inviteSelectLead')}</p>
          </div>
          <LanguageSwitcher />
        </header>

        {isMissing ? (
          <JoinByCode />
        ) : hero ? (
          <div className="invite-hero">
            <img src={hero.avatarUrl} alt="" />
            <div>
              <strong>{hero.name}</strong>
              <p>{hero.title} · {hero.role}</p>
              <button type="button" onClick={() => navigate('/setup/hero', { state: { from } })}>
                {t('changeHero')}
              </button>
            </div>
          </div>
        ) : null}

        <div className="hero-select-actions">
          {!isMissing && (
            <Button disabled={!room} onClick={takeSeat}>
              {t(!guestName && !user ? 'inviteNeedName' : !heroId ? 'chooseHero' : 'takeSeat')}
            </Button>
          )}
          <Button variant="secondary" onClick={() => navigate('/')}>
            {t('toHome')}
          </Button>
        </div>
      </div>
    </div>
  )
}
