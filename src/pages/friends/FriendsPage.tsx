import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, Copy, Share2 } from 'lucide-react'
import { Shards } from '@/components/relics/Shards'
import { Button } from '@/components/ui/button/Button'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { getCharacter, getHeroAvatar } from '@/constants/game/characters.constants'
import { localizeHero } from '@/i18n/heroes.i18n'
import { useI18n } from '@/i18n/use-i18n'
import { useAuthStore } from '@/store/auth/auth.store'
import { useDisplayName } from '@/store/guest/use-display-name'
import { useGuestStore } from '@/store/guest/guest.store'
import { useHeroStore } from '@/store/hero/hero.store'
import { useOnlineStore } from '@/store/online/online.store'
import { JoinByCode } from './JoinByCode'
import { inviteLink, readOwnRoom, roomPath, saveOwnRoom } from './room-code'
import './friends.scss'

export function FriendsPage() {
  const navigate = useNavigate()
  const { language, t } = useI18n()
  const userId = useAuthStore((state) => state.user?.id)
  const ensureGuest = useAuthStore((state) => state.ensureGuest)
  const guestName = useGuestStore((state) => state.guestName)
  const heroId = useHeroStore((state) => state.heroId)
  const displayName = useDisplayName()
  const { createRoom, enterRoom, leaveQueue, roomCode, roomError, error } = useOnlineStore()
  const isMatchLive = useOnlineStore((state) => Boolean(state.view && !state.isGameOver))
  const [isCopied, setIsCopied] = useState(false)
  const linkRef = useRef<HTMLInputElement>(null)
  const hero = localizeHero(getCharacter(heroId), language)
  const link = roomCode ? inviteLink(roomCode) : ''

  useEffect(() => {
    if (!userId) {
      if (guestName) {
        void ensureGuest(guestName)
      }
      return undefined
    }
    const saved = readOwnRoom()
    if (saved) {
      enterRoom(saved, heroId)
    } else {
      createRoom(heroId)
    }
    return () => {
      if (!useOnlineStore.getState().view) leaveQueue()
    }
  }, [createRoom, ensureGuest, enterRoom, guestName, heroId, leaveQueue, userId])

  // The saved table has expired or belongs to another account: set up a new one.
  useEffect(() => {
    if (!roomError) return
    saveOwnRoom(null)
    createRoom(heroId)
  }, [createRoom, heroId, roomError])

  useEffect(() => {
    if (roomCode) saveOwnRoom(roomCode)
  }, [roomCode])

  useEffect(() => {
    if (!isMatchLive) return
    const code = readOwnRoom()
    navigate(code ? roomPath(code, true) : '/online')
  }, [isMatchLive, navigate])

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setIsCopied(true)
      window.setTimeout(() => setIsCopied(false), 2200)
    } catch {
      // No clipboard access: leave the link selected for a manual copy.
      linkRef.current?.select()
    }
  }

  const shareLink = () => {
    navigator.share({ title: 'Red Stone', text: t('shareText'), url: link }).catch(() => undefined)
  }

  return (
    <div className="table-screen">
      <header className="table-top">
        <button type="button" className="table-back" onClick={() => navigate('/lobby')}>
          <ArrowLeft size={18} aria-hidden="true" />
          {t('toLobby')}
        </button>
        <LanguageSwitcher />
      </header>

      <main className="table-stage">
        <h1>{t('friendsTitle')}</h1>
        <p className="table-lead">{t('friendsLead')}</p>

        <div className="table-seats">
          <div className="table-seat">
            <img src={getHeroAvatar(hero.id)} alt="" />
            <strong>{displayName}</strong>
            <button type="button" onClick={() => navigate('/setup/hero', { state: { from: '/friends' } })}>
              {hero.name} · {t('changeHeroShort')}
            </button>
          </div>
          <span className="table-versus" aria-hidden="true">VS</span>
          <div className="table-seat table-seat--empty">
            <span className="table-seat__shade" aria-hidden="true">?</span>
            <strong>{t('friendSeat')}</strong>
            <span role="status">{t(roomCode ? 'friendSeatWaiting' : 'connecting')}</span>
          </div>
        </div>

        <section className="table-invite" aria-busy={!roomCode}>
          <p>{t('tableCode')}</p>
          <output className="table-code">{roomCode ?? '······'}</output>
          <input ref={linkRef} readOnly value={link} aria-label={t('inviteLink')} onFocus={(event) => event.target.select()} />
          <div className="table-invite__actions">
            <Button disabled={!roomCode} onClick={copyLink}>
              {isCopied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
              {t(isCopied ? 'inviteCopied' : 'copyInvite')}
            </Button>
            {'share' in navigator && (
              <Button variant="secondary" disabled={!roomCode} onClick={shareLink}>
                <Share2 size={18} aria-hidden="true" />
                {t('shareInvite')}
              </Button>
            )}
          </div>
          {error && <p className="table-error" role="alert">{error}</p>}
        </section>

        <div className="table-footer">
          <p className="table-bounty">
            <Shards amount="+60" />
            {t('friendBounty')}
          </p>
          <JoinByCode />
        </div>
      </main>
    </div>
  )
}
