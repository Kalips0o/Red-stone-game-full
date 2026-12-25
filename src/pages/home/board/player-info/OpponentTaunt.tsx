import { useEffect, useRef, useState } from 'react'
import { pickTaunt, type TauntContext } from '@/constants/game/taunts.constants'
import { useMatchModeStore } from '@/store/match-mode.store'
import { useDisplayName } from '@/store/guest/use-display-name'
import { useGameSession } from '@/store/game/use-game-session'
import { useSettingsStore } from '@/store/settings/settings.store'
import { getCampaignStage } from '@/constants/game/campaign.constants'
import { localizeStage } from '@/i18n/campaign.i18n'
import { useOpponentLineStore } from '@/store/game/actions/opponent-line.store'
import '@/components/ui/notification/EducationalNotice/EducationalNotice.scss'

export function OpponentTaunt() {
  const mode = useMatchModeStore((state) => state.mode)
  const { isGameOver, isGameStarted, player, opponent, turn, stageId } = useGameSession()
  const playerName = useDisplayName()
  const language = useSettingsStore((state) => state.language)
  const localizedOpponent = localizeStage(getCampaignStage(stageId), language).opponentName
  const [text, setText] = useState<string | null>(null)
  const power = useOpponentLineStore((state) => state.power)

  const contextRef = useRef<TauntContext>({
    playerName,
    opponentName: localizedOpponent,
    playerHealth: player.health,
    playerMaxHealth: player.maxHealth,
    opponentHealth: opponent.health,
    opponentMaxHealth: opponent.maxHealth,
    playerBoardCount: 0,
    opponentBoardCount: 0,
    turn,
    stageId,
  })

  contextRef.current = {
    playerName,
    opponentName: localizedOpponent,
    playerHealth: player.health,
    playerMaxHealth: player.maxHealth,
    opponentHealth: opponent.health,
    opponentMaxHealth: opponent.maxHealth,
    playerBoardCount: player.deck.filter((card) => card.isOnBoard).length,
    opponentBoardCount: opponent.deck.filter((card) => card.isOnBoard).length,
    turn,
    stageId,
  }

  useEffect(() => {
    if (mode !== 'pve' || !isGameStarted || isGameOver) {
      setText(null)
      return
    }

    let hideTimer = 0
    let nextTimer = 0
    let lastLine = ''

    const speak = () => {
      lastLine = pickTaunt(contextRef.current, lastLine, language)
      setText(lastLine)
      hideTimer = window.setTimeout(() => setText(null), 5600)
      nextTimer = window.setTimeout(speak, 12000 + Math.random() * 6000)
    }

    nextTimer = window.setTimeout(speak, 4500)

    return () => {
      window.clearTimeout(hideTimer)
      window.clearTimeout(nextTimer)
    }
  }, [isGameOver, isGameStarted, language, mode])

  if (power && mode === 'pve' && !isGameOver) {
    return (
      <div className="opponent-taunt dialog-cloud dialog-cloud--opponent">
        <strong>{language === 'en' ? power.nameEn : power.name}</strong>
        <br />
        {language === 'en' ? power.hintEn : power.hint}
      </div>
    )
  }

  if (!text) {
    return null
  }

  return <div className="opponent-taunt dialog-cloud dialog-cloud--opponent">{text}</div>
}
