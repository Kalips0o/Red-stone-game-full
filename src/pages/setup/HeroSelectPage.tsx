import { useMemo, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Droplets, Heart, Shield, Sparkles, Swords } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { Heading } from '@/components/ui/heading/Heading'
import { LeaveBattleDialog } from '@/components/ui/leave-battle/LeaveBattleDialog'
import { abandonBattle, useBattleSession } from '@/hooks/use-battle-session'
import { useGameStore } from '@/store/game/game.store'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import {
  PLAYER_CHARACTERS,
  type HeroId,
  type PlayerCharacter,
} from '@/constants/game/characters.constants'
import { getHeroPower } from '@/constants/game/powers.constants'
import { localizeHero } from '@/i18n/heroes.i18n'
import { useI18n } from '@/i18n/use-i18n'
import { useAuthStore } from '@/store/auth/auth.store'
import { getDestination, useOnboarding } from './use-onboarding'
import '../auth/auth.scss'
import './hero-select.scss'

const MAX_HEALTH_SCALE = 30
const MAX_MANA_SCALE = 7

const ROLE_ICONS: Record<HeroId, typeof Sparkles> = {
  astra: Sparkles,
  mira: Heart,
  kai: Swords,
  bran: Shield,
}

function HeroStat({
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

function HeroSpotlight({ hero }: { hero: PlayerCharacter }) {
  const { language, t } = useI18n()
  const RoleIcon = ROLE_ICONS[hero.id]
  const power = getHeroPower(hero.id)

  const formatBonus = (value: number, kind: 'health' | 'mana') => {
    if (value === 0) {
      return kind === 'health' ? t('noHealthBonus') : t('noManaBonus')
    }
    const signed = `${value > 0 ? '+' : ''}${value}`
    return kind === 'health' ? t('healthBonus', { value: signed }) : t('manaBonus', { value: signed })
  }

  return (
    <motion.aside
      key={hero.id}
      className="hero-spotlight"
      style={{ ['--hero-accent' as string]: hero.accent }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
    >
      <div className="hero-spotlight__portrait">
        <img src={hero.avatarUrl} alt={hero.name} />
      </div>
      <div className="hero-spotlight__copy">
        <p className="hero-spotlight__kicker">
          <RoleIcon size={16} />
          {hero.role} · {hero.gender === 'female' ? t('heroine') : t('hero')}
        </p>
        <h2>{hero.name}</h2>
        <p className="hero-spotlight__title">{hero.title}</p>
        <p className="hero-spotlight__quote">«{hero.quote}»</p>
        <p className="hero-spotlight__lore">{hero.description}</p>
        <p className="hero-spotlight__power">
          <strong>{t('heroPower')}: {language === 'en' ? power.nameEn : power.name}.</strong>{' '}
          {language === 'en' ? power.hintEn : power.hint}
        </p>
        <div className="hero-spotlight__stats">
          <HeroStat label={t('health')} value={hero.health} max={MAX_HEALTH_SCALE} tone="health" />
          <HeroStat label={t('mana')} value={hero.maxMana} max={MAX_MANA_SCALE} tone="mana" />
        </div>
        <div className="hero-spotlight__chips">
          <span>
            <Heart size={14} />
            {formatBonus(hero.healthBonus, 'health')}
          </span>
          <span>
            <Droplets size={14} />
            {formatBonus(hero.manaBonus, 'mana')}
          </span>
        </div>
      </div>
    </motion.aside>
  )
}

export function HeroSelectPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const destination = getDestination(state?.from)
  const { needsName, heroId } = useOnboarding()
  const rememberHero = useAuthStore((state) => state.rememberHero)
  const [selectedId, setSelectedId] = useState<HeroId | null>(heroId)
  const { battleInProgress, onlineInProgress } = useBattleSession()
  const stageId = useGameStore((state) => state.stageId)
  const [confirmLeave, setConfirmLeave] = useState(battleInProgress)
  const { language, t } = useI18n()

  const heroes = useMemo(
    () => PLAYER_CHARACTERS.map((hero) => localizeHero(hero, language)),
    [language],
  )

  const selected = useMemo(
    () => heroes.find((hero) => hero.id === selectedId) ?? null,
    [heroes, selectedId],
  )

  if (needsName) {
    return <Navigate to="/setup/name" replace state={{ from: destination }} />
  }

  return (
    <div className="campaign-screen hero-select-screen">
      <div className="hero-select-shell">
        <header className="hero-select-header">
          <div className="friends-head">
            <p className="hero-select-kicker">RED STONE</p>
            <LanguageSwitcher />
          </div>
          <Heading>{t(heroId ? 'changeHero' : 'heroSelectTitle')}</Heading>
          <p>{t(heroId ? 'heroChangeLead' : 'heroSelectLead')}</p>
        </header>

        <div className="hero-roster" role="listbox" aria-label={t('heroes')}>
          {heroes.map((hero) => {
            const isSelected = selectedId === hero.id
            const RoleIcon = ROLE_ICONS[hero.id]

            return (
              <button
                key={hero.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`hero-pick${isSelected ? ' hero-pick--selected' : ''}`}
                style={{ ['--hero-accent' as string]: hero.accent }}
                onClick={() => setSelectedId(hero.id)}
              >
                <span className="hero-pick__badge">
                  <RoleIcon size={14} />
                  {hero.role}
                </span>
                <img src={hero.avatarUrl} alt="" />
                <strong>{hero.name}</strong>
                <span className="hero-pick__title">{hero.title}</span>
                <span className="hero-pick__meta">
                  {hero.health} HP · {hero.maxMana} {t('manaShort')}
                </span>
              </button>
            )
          })}
        </div>

        {selected ? (
          <HeroSpotlight hero={selected} />
        ) : (
          <div className="hero-spotlight hero-spotlight--empty">
            <p>{t('pickPortrait')}</p>
          </div>
        )}

        {confirmLeave && (
          <LeaveBattleDialog
            onCancel={() => {
              setConfirmLeave(false)
              navigate(onlineInProgress ? '/online' : stageId ? `/play/${stageId}` : '/play')
            }}
            onConfirm={() => {
              abandonBattle()
              setConfirmLeave(false)
            }}
          />
        )}

        <div className="hero-select-actions">
          <Button
            disabled={!selectedId}
            onClick={() => {
              if (!selectedId) {
                return
              }
              void rememberHero(selectedId).then(() => navigate(destination))
            }}
          >
            {destination.startsWith('/play') ? t('toFirstDuel') : destination === '/campaign' ? t('campaign') : destination !== '/lobby' ? t('next') : selected ? t('toLobbyAs', { name: selected.name }) : t('toLobby')}
          </Button>
          <Button variant="secondary" onClick={() => navigate('/')}>
            {t('back')}
          </Button>
        </div>
      </div>
    </div>
  )
}
