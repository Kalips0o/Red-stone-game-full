import { useNavigate } from 'react-router-dom'
import { LeaveBattleDialog } from '@/components/ui/leave-battle/LeaveBattleDialog'
import { abandonBattle, useBattleSession } from '@/hooks/use-battle-session'
import { useLeaveBattleGuard } from '@/hooks/use-leave-battle-guard'

export function LeaveBattleGuard() {
  const navigate = useNavigate()
  const { battleInProgress } = useBattleSession()
  const { isPromptOpen, closePrompt } = useLeaveBattleGuard(battleInProgress)

  if (!isPromptOpen) {
    return null
  }

  return (
    <LeaveBattleDialog
      onCancel={closePrompt}
      onConfirm={() => {
        abandonBattle()
        navigate('/lobby')
      }}
    />
  )
}
