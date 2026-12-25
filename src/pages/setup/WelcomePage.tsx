import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, BookOpen, Settings2, Swords } from 'lucide-react'
import { Card } from '@/components/ui/cards/Card'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { CARDS } from '@/constants/game/cards.constants'
import { getCharacter, getHeroAvatar } from '@/constants/game/characters.constants'
import { useBattleSession } from '@/hooks/use-battle-session'
import { localizeHero } from '@/i18n/heroes.i18n'
import { useI18n } from '@/i18n/use-i18n'
import { useAuthStore } from '@/store/auth/auth.store'
import { useGameStore } from '@/store/game/game.store'
import { useDisplayName } from '@/store/guest/use-display-name'
import { TitleEmbers } from './title/TitleEmbers'
import { TitleVillains } from './title/TitleVillains'
import { useOnboarding } from './use-onboarding'
import './welcome-cinematic.scss'

const LAUNCH_MS = 620
const MIN_BATTLE_WIDTH = 768

const FAN = [
  ['Svelte', 'svelte'],
  ['JavaScript', 'js'],
  ['TypeScript', 'ts'],
  ['React', 'react'],
  ['Node.js', 'node'],
].flatMap(([name, file]) => {
  const card = CARDS.find((item) => item.name === name)
  return card ? [{ ...card, imageUrl: `/assets/title/card-${file}.png` }] : []
})

const prefersStillness = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function WelcomePage() {
  const navigate = useNavigate()
  const screen = useRef<HTMLElement>(null)
  const [isLaunching, setIsLaunching] = useState(false)
  const logout = useAuthStore((state) => state.logout)
  const stageId = useGameStore((state) => state.stageId)
  const { battleInProgress, onlineInProgress } = useBattleSession()
  const displayName = useDisplayName()
  const { user, heroId, isReady } = useOnboarding()
  const { language, t } = useI18n()
  const hero = heroId ? localizeHero(getCharacter(heroId), language) : null

  const getDestination = () => {
    if (onlineInProgress) return '/online'
    if (battleInProgress) return stageId ? `/play/${stageId}` : '/play'
    // The duel needs a wide screen, so phones start from the atlas.
    return isReady || window.innerWidth < MIN_BATTLE_WIDTH ? '/campaign' : '/play/1'
  }

  const launch = () => {
    if (prefersStillness()) {
      navigate(getDestination())
      return
    }
    setIsLaunching(true)
  }

  const destination = getDestination()
  useEffect(() => {
    if (!isLaunching) return
    const timer = window.setTimeout(() => navigate(destination), LAUNCH_MS)
    return () => window.clearTimeout(timer)
  }, [destination, isLaunching, navigate])

  useEffect(() => {
    if (prefersStillness() || !window.matchMedia('(pointer: fine)').matches) return
    let frame = 0
    const follow = (event: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        screen.current?.style.setProperty('--mx', (event.clientX / window.innerWidth - 0.5).toFixed(3))
        screen.current?.style.setProperty('--my', (event.clientY / window.innerHeight - 0.5).toFixed(3))
      })
    }
    window.addEventListener('pointermove', follow)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', follow)
    }
  }, [])

  const playLabel = t(battleInProgress ? 'continueMatch' : isReady ? 'continuePath' : 'welcomePlay')

  return (
    <main ref={screen} className={`title-screen${isLaunching ? ' title-screen--launching' : ''}`}>
      <div className="title-backdrop" aria-hidden="true">
        <div className="title-sky" />
        <div className="title-rays" />
      </div>

      <header className="title-bar">
        {hero ? (
          <Link className="title-profile" to={isReady ? '/lobby' : '/setup/name'}>
            <img src={getHeroAvatar(hero.id)} alt="" />
            <span><strong>{displayName}</strong><small>{hero.name} · {hero.title}</small></span>
          </Link>
        ) : <span />}
        <nav className="title-tools">
          {user ? (
            <button type="button" onClick={() => logout()}>{t('logout')}</button>
          ) : (
            <>
              <Link to="/login">{t('login')}</Link>
              <Link to="/register">{t('register')}</Link>
            </>
          )}
          <LanguageSwitcher />
          <Link to="/rules" className="title-tool" aria-label={t('rules')} title={t('rules')}>
            <BookOpen aria-hidden="true" size={18} />
          </Link>
          <Link to="/settings" className="title-tool" aria-label={t('settings')} title={t('settings')}>
            <Settings2 aria-hidden="true" size={18} />
          </Link>
        </nav>
      </header>

      <div className="title-stone" aria-hidden="true">
        <span className="title-stone__halo" />
        <span className="title-stone__wave" />
        <span className="title-stone__wave title-stone__wave--late" />
        <div className="title-stone__body">
          <img src="/assets/title/stone.png" alt="" />
          <span className="title-stone__heart" />
        </div>
      </div>

      <TitleEmbers />

      <section className="title-call">
        <h1 className="title-logo" data-text="RED STONE">RED STONE</h1>
        <p className="title-lead">{t('welcomeLead')}</p>
        <button type="button" className="title-play" onClick={launch} disabled={isLaunching}>
          <Swords size={25} aria-hidden="true" />
          {playLabel}
        </button>
        {isReady ? (
          <Link to="/lobby" className="title-hint">{t('toLobby')} <ArrowRight aria-hidden="true" size={15} /></Link>
        ) : (
          <small className="title-hint">{t('welcomeGuestHint')}</small>
        )}
      </section>

      <TitleVillains />

      <div className="title-fan" aria-hidden="true">
        {FAN.map((card, index) => (
          <div key={card.name} className="title-fan__card" style={{ '--i': index - (FAN.length - 1) / 2, '--d': Math.abs(index - (FAN.length - 1) / 2) } as CSSProperties}>
            <Card {...card} />
          </div>
        ))}
      </div>

      <div className="title-flash" aria-hidden="true" />
    </main>
  )
}
