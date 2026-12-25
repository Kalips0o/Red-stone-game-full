import { useState, type CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowDownRight, ArrowRight, BookOpen, Diamond, Settings2, Swords } from 'lucide-react'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { getCharacter, getHeroAvatar } from '@/constants/game/characters.constants'
import { CAMPAIGN_STAGES, getCampaignStage } from '@/constants/game/campaign.constants'
import { getArena } from '@/constants/game/arena.constants'
import { localizeStage } from '@/i18n/campaign.i18n'
import { localizeHero } from '@/i18n/heroes.i18n'
import { useI18n } from '@/i18n/use-i18n'
import { useAuthStore } from '@/store/auth/auth.store'
import { useDisplayName } from '@/store/guest/use-display-name'
import { useOnboarding } from './use-onboarding'
import './welcome-cinematic.scss'

const FEATURED_FOES = [3, 2, 7, 8].map(getCampaignStage)

export function WelcomePage() {
  const navigate = useNavigate()
  const [featuredId, setFeaturedId] = useState(FEATURED_FOES[0].id)
  const logout = useAuthStore((state) => state.logout)
  const displayName = useDisplayName()
  const { user, heroId, isReady } = useOnboarding()
  const { language, t } = useI18n()
  const hero = heroId ? localizeHero(getCharacter(heroId), language) : null
  const foe = localizeStage(getCampaignStage(featuredId), language)
  const arena = getArena(foe.atmosphere, language)

  return (
    <main className="welcome-screen">
      <div className="welcome-sky" aria-hidden="true" />
      <div className="welcome-embers" aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => (
          <span
            key={index}
            style={{ '--x': `${(index * 47 + 23) % 100}%`, '--delay': `${-index * 1.7}s`, '--duration': `${10 + index % 6}s` } as CSSProperties}
          />
        ))}
      </div>
      <div className="welcome-layout">
        <header className="welcome-bar">
          <span className="welcome-brand"><Diamond aria-hidden="true" /> RED STONE</span>
          <div className="welcome-tools">
            <LanguageSwitcher />
            <Link to="/rules" className="welcome-tool" aria-label={t('rules')} title={t('rules')}>
              <BookOpen aria-hidden="true" size={18} />
            </Link>
            <Link to="/settings" className="welcome-tool" aria-label={t('settings')} title={t('settings')}>
              <Settings2 aria-hidden="true" size={18} />
            </Link>
          </div>
        </header>

        <div className="welcome-stage">
          <section className="welcome-hero-copy">
            <p className="welcome-eyebrow">{t('welcomeKicker')}</p>
            <h1 className="welcome-title"><span>RED</span>{' '}<span>STONE</span></h1>
            <p className="welcome-lead">{t('welcomeLead')}</p>
            <button type="button" className="welcome-play" onClick={() => navigate('/campaign')}>
              <Swords size={21} aria-hidden="true" />
              {t('welcomePlay')}
              <ArrowRight size={20} aria-hidden="true" />
            </button>
            {isReady ? (
              <Link to="/lobby" className="welcome-quiet">{t('toLobby')} <ArrowDownRight aria-hidden="true" size={16} /></Link>
            ) : (
              <small className="welcome-quiet">{t('welcomeGuestHint')}</small>
            )}
          </section>

          <section className="welcome-showcase" style={{ '--foil': arena.accent } as CSSProperties}>
            <div className="welcome-showcase-head">
              <p className="welcome-eyebrow">{t('welcomeRoster')}</p>
              <span>{String(FEATURED_FOES.findIndex((item) => item.id === featuredId) + 1).padStart(2, '0')} / 0{FEATURED_FOES.length}</span>
            </div>
            <div className="welcome-foil" style={{ backgroundImage: `linear-gradient(180deg, #130d10aa, #100c10bb 60%, #100c10), url("${foe.boardBackground}")` }}>
              <img key={foe.id} src={foe.avatarUrl} alt="" />
            </div>
            <div className="welcome-foe-copy" aria-live="polite">
              <p><arena.Icon size={15} aria-hidden="true" /> {foe.title} · {arena.name}</p>
              <h2>{foe.opponentName}</h2>
              <p>«{arena.quote}»</p>
            </div>
            <div className="welcome-roster" role="group" aria-label={t('welcomeRoster')}>
              {FEATURED_FOES.map((item) => {
                const details = localizeStage(item, language)
                return (
                  <button type="button" key={item.id} aria-pressed={item.id === featuredId} onClick={() => setFeaturedId(item.id)}>
                    <img src={item.avatarUrl} alt="" />
                    <span>{details.title}</span>
                  </button>
                )
              })}
            </div>
          </section>
        </div>

        <footer className="welcome-bar welcome-footer">
          <span className="welcome-eyebrow"><Diamond size={12} aria-hidden="true" /> {t('welcomeBattles', { count: CAMPAIGN_STAGES.length })}</span>
          {hero && (
            <Link className="welcome-profile" to={isReady ? '/lobby' : '/setup/name'}>
              <img src={getHeroAvatar(hero.id)} alt="" />
              <span><strong>{displayName}</strong><small>{hero.name} · {hero.title}</small></span>
            </Link>
          )}
          <div className="welcome-account">
            {user ? (
              <button type="button" onClick={() => logout()}>{t('logout')}</button>
            ) : (
              <>
                <Link to="/login">{t('login')}</Link>
                <Link to="/register">{t('register')}</Link>
              </>
            )}
          </div>
        </footer>
      </div>
    </main>
  )
}
