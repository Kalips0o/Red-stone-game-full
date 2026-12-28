import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button/Button'
import { Card } from '@/components/ui/cards/Card'
import { Heading } from '@/components/ui/heading/Heading'
import { LeaveBattleDialog } from '@/components/ui/leave-battle/LeaveBattleDialog'
import { abandonBattle, useBattleSession } from '@/hooks/use-battle-session'
import { ABILITIES } from '@/constants/game/abilities.constants'
import { CARDS } from '@/constants/game/cards.constants'
import { POWER_COST } from '@/constants/game/powers.constants'
import { useI18n } from '@/i18n/use-i18n'
import { useGameStore } from '@/store/game/game.store'
import { usePauseStore } from '@/store/pause.store'
import './rules.scss'

const DEMO_CARD = CARDS.find((card) => card.name === 'React') ?? CARDS[0]

const SECTIONS = [
  ['goal', 'rulesGoal'],
  ['start', 'rulesStart'],
  ['turn', 'rulesTurn'],
  ['cards', 'rulesCards'],
  ['combat', 'rulesCombat'],
  ['abilities', 'rulesAbilities'],
  ['power', 'rulesPower'],
  ['relics', 'rulesRelics'],
  ['table', 'rulesTable'],
] as const

export function RulesPage() {
  const navigate = useNavigate()
  const { t } = useI18n()
  const { stageId } = useGameStore()
  const resume = usePauseStore((state) => state.resume)
  const pause = usePauseStore((state) => state.pause)
  const { onlineInProgress, battleInProgress } = useBattleSession()
  const canReturnToGame = battleInProgress
  const [confirmLeave, setConfirmLeave] = useState(false)

  useEffect(() => {
    if (battleInProgress) {
      pause()
    }
  }, [battleInProgress, pause])

  const returnToGame = () => {
    resume()
    if (onlineInProgress) {
      navigate('/online')
      return
    }
    navigate(stageId ? `/play/${stageId}` : '/play')
  }

  return (
    <div className="rules-screen">
      <div className="rules-shell">
        <div className="rules-head">
          <p className="rules-kicker">{t('lobbyKicker')}</p>
          <Heading>{t('rulesTitle')}</Heading>
          <p className="rules-lead">{t('rulesLead')}</p>
        </div>

        <nav className="rules-toc" aria-label={t('rulesTitle')}>
          {SECTIONS.map(([id, key]) => (
            <a key={id} href={`#${id}`}>{t(key)}</a>
          ))}
        </nav>

        <section className="rules-block" id="goal">
          <h2>{t('rulesGoal')}</h2>
          <p>{t('rulesGoalText')}</p>
        </section>

        <section className="rules-block" id="start">
          <h2>{t('rulesStart')}</h2>
          <p>{t('rulesStartText')}</p>
        </section>

        <section className="rules-block" id="turn">
          <h2>{t('rulesTurn')}</h2>
          <ol className="rules-steps">
            <li>{t('rulesTurnStep1')}</li>
            <li>{t('rulesTurnStep2')}</li>
            <li>{t('rulesTurnStep3')}</li>
            <li>{t('rulesTurnStep4')}</li>
          </ol>
        </section>

        <section className="rules-block" id="cards">
          <h2>{t('rulesCards')}</h2>
          <p>{t('rulesCardsText')}</p>
          <div className="rules-card-demo">
            <div className="rules-card-art">
              <Card {...DEMO_CARD} />
              <span className="rules-callout rules-callout--mana">{t('mana')}</span>
              <span className="rules-callout rules-callout--attack">{t('attack')}</span>
              <span className="rules-callout rules-callout--health">{t('health')}</span>
            </div>
            <ul className="rules-legend">
              <li>
                <span className="rules-orb rules-orb--mana" />
                <div>
                  <strong>{t('mana')}</strong>
                  <span>{t('rulesManaOrb')}</span>
                </div>
              </li>
              <li>
                <span className="rules-orb rules-orb--attack" />
                <div>
                  <strong>{t('attack')}</strong>
                  <span>{t('rulesAttackOrb')}</span>
                </div>
              </li>
              <li>
                <span className="rules-orb rules-orb--health" />
                <div>
                  <strong>{t('health')}</strong>
                  <span>{t('rulesHealthOrb')}</span>
                </div>
              </li>
            </ul>
          </div>
          <p>{t('rulesManaPool')}</p>
        </section>

        <section className="rules-block" id="combat">
          <h2>{t('rulesCombat')}</h2>
          <p>{t('rulesCombatText')}</p>
          <p>{t('rulesTauntText')}</p>
        </section>

        <section className="rules-block" id="abilities">
          <h2>{t('rulesAbilities')}</h2>
          <p>{t('rulesAbilitiesText')}</p>
          <ul className="rules-legend">
            {Object.values(ABILITIES).map(({ Icon, color, name, text }) => (
              <li key={name}>
                <Icon size={21} style={{ color }} aria-hidden="true" />
                <div>
                  <strong>{t(name)}</strong>
                  <span>{t(text)}</span>
                </div>
              </li>
            ))}
          </ul>
          <p>{t('rulesRageText')}</p>
        </section>

        <section className="rules-block" id="power">
          <h2>{t('rulesPower')}</h2>
          <p>{t('rulesPowerText', { cost: POWER_COST })}</p>
        </section>

        <section className="rules-block" id="relics">
          <h2>{t('rulesRelics')}</h2>
          <p>{t('rulesRelicsText')}</p>
        </section>

        <section className="rules-block" id="table">
          <h2>{t('rulesTable')}</h2>
          <p>{t('rulesTableText')}</p>
        </section>

        <div className="rules-actions">
          {canReturnToGame && (
            <Button onClick={returnToGame}>{t('backToGame')}</Button>
          )}
          <Button variant="secondary" onClick={() => navigate(-1)}>
            {t('back')}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              if (battleInProgress) {
                setConfirmLeave(true)
                return
              }
              navigate('/lobby')
            }}
          >
            {t('toLobby')}
          </Button>
        </div>
      </div>
      {confirmLeave && (
        <LeaveBattleDialog
          onCancel={() => setConfirmLeave(false)}
          onConfirm={() => {
            abandonBattle()
            navigate('/lobby')
          }}
        />
      )}
    </div>
  )
}
