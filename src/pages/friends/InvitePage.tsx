import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Droplets, Heart, Shield, Sparkles, Swords } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { Heading } from '@/components/ui/heading/Heading'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import {
  FRIEND_CHARACTERS,
  type FriendCharacter,
  type FriendId,
} from '@/constants/game/friends.constants'
import { localizeFriend } from '@/i18n/friends.i18n'
import { useI18n } from '@/i18n/use-i18n'
import { useAuthStore } from '@/store/auth/auth.store'
import { useFriendStore } from '@/store/friend/friend.store'
import { useMatchModeStore } from '@/store/match-mode.store'
import '../auth/auth.scss'
import '../setup/hero-select.scss'
import './invite.scss'

const MAX_HEALTH_SCALE = 30
const MAX_MANA_SCALE = 7

const ROLE_ICONS: Record<FriendId, typeof Sparkles> = {
  mage: Sparkles,
  margo: Heart,
  rogue: Swords,
  smith: Shield,
}

function FriendStat({
  label,
  value,
  max,
  tone,
}: {
  label: string
  value: number
  max: number
  tone: 'health' | 'mana'
}) {
  return (
    <div className={`hero-stat hero-stat--${tone}`}>
      <div className="hero-stat__head">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <div className="hero-stat__track">
        <span style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
      </div>
    </div>
  )
}

function FriendSpotlight({ friend, name }: { friend: FriendCharacter; name: string }) {
  const { t } = useI18n()
  const RoleIcon = ROLE_ICONS[friend.id]

  const formatBonus = (value: number, kind: 'health' | 'mana') => {
    if (value === 0) {
      return kind === 'health' ? t('noHealthBonus') : t('noManaBonus')
    }
    const signed = `${value > 0 ? '+' : ''}${value}`
    return kind === 'health' ? t('healthBonus', { value: signed }) : t('manaBonus', { value: signed })
  }

  return (
    <motion.aside
      key={friend.id}
      className="hero-spotlight"
      style={{ ['--hero-accent' as string]: friend.accent }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
    >
      <div className="hero-spotlight__portrait">
        <img src={friend.avatarUrl} alt={name} />
      </div>
      <div className="hero-spotlight__copy">
        <p className="hero-spotlight__kicker">
          <RoleIcon size={16} />
          {friend.role} · {friend.gender === 'female' ? t('heroine') : t('hero')}
        </p>
        <h2>{name}</h2>
        <p className="hero-spotlight__title">{friend.title}</p>
        <p className="hero-spotlight__quote">«{friend.quote}»</p>
        <p className="hero-spotlight__lore">{friend.description}</p>
        <div className="hero-spotlight__stats">
          <FriendStat label={t('health')} value={friend.health} max={MAX_HEALTH_SCALE} tone="health" />
          <FriendStat label={t('mana')} value={friend.maxMana} max={MAX_MANA_SCALE} tone="mana" />
        </div>
        <div className="hero-spotlight__chips">
          <span>
            <Heart size={14} />
            {formatBonus(friend.healthBonus, 'health')}
          </span>
          <span>
            <Droplets size={14} />
            {formatBonus(friend.manaBonus, 'mana')}
          </span>
        </div>
      </div>
    </motion.aside>
  )
}

export function InvitePage() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const setMode = useMatchModeStore((state) => state.setMode)
  const storedFriendId = useFriendStore((state) => state.friendId)
  const setFriendId = useFriendStore((state) => state.setFriendId)
  const { language, t } = useI18n()
  const [selectedId, setSelectedId] = useState<FriendId | null>(storedFriendId)

  const friends = useMemo(
    () =>
      FRIEND_CHARACTERS.map((friend) => ({
        ...localizeFriend(friend, language),
        name: t(friend.nameKey),
      })),
    [language, t],
  )

  const selected = useMemo(
    () => friends.find((friend) => friend.id === selectedId) ?? null,
    [friends, selectedId],
  )

  const startOnline = () => {
    if (!selectedId) {
      return
    }
    setFriendId(selectedId)
    if (!user) {
      navigate('/login', { state: { from: '/invite' } })
      return
    }
    setMode('online')
    navigate('/online?party=friends')
  }

  return (
    <div className="campaign-screen hero-select-screen">
      <div className="hero-select-shell invite-shell">
        <header className="hero-select-header">
          <div className="friends-head">
            <p className="hero-select-kicker">{t('lobbyKicker')}</p>
            <LanguageSwitcher />
          </div>
          <Heading>{t('inviteSelectTitle')}</Heading>
          <p>{t('inviteSelectLead')}</p>
        </header>

        <div className="hero-roster" role="listbox" aria-label={t('friendsRoster')}>
          {friends.map((friend) => {
            const isSelected = selectedId === friend.id
            const RoleIcon = ROLE_ICONS[friend.id]

            return (
              <button
                key={friend.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`hero-pick${isSelected ? ' hero-pick--selected' : ''}`}
                style={{ ['--hero-accent' as string]: friend.accent }}
                onClick={() => setSelectedId(friend.id)}
              >
                <span className="hero-pick__badge">
                  <RoleIcon size={14} />
                  {friend.role}
                </span>
                <img src={friend.avatarUrl} alt="" />
                <strong>{friend.name}</strong>
                <span className="hero-pick__title">{friend.title}</span>
                <span className="hero-pick__meta">
                  {friend.health} HP · {friend.maxMana} {t('manaShort')}
                </span>
              </button>
            )
          })}
        </div>

        {selected ? (
          <FriendSpotlight friend={selected} name={selected.name} />
        ) : (
          <div className="hero-spotlight hero-spotlight--empty">
            <p>{t('pickFriend')}</p>
          </div>
        )}

        <div className="hero-select-actions">
          <Button disabled={!selectedId} onClick={startOnline}>
            {selected ? t('toArenaAs', { name: selected.name }) : t('startOnline')}
          </Button>
          <Button variant="secondary" onClick={() => navigate('/')}>
            {t('toHome')}
          </Button>
        </div>
      </div>
    </div>
  )
}
