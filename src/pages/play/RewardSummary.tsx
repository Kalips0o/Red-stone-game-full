import { Link } from 'react-router-dom'
import type { MatchReward } from '@/api/client'
import { Shards } from '@/components/relics/Shards'
import { RELIC_SLOT_LEVELS, RELICS } from '@/constants/game/relics.constants'
import { useI18n } from '@/i18n/use-i18n'
import { useAuthStore } from '@/store/auth/auth.store'

interface Props {
  reward: MatchReward
  isStageUnlocked?: boolean
}

export function RewardSummary({ reward, isStageUnlocked }: Props) {
  const { t } = useI18n()
  const relics = useAuthStore((state) => state.user?.relics)
  const canShop = RELICS.some(
    (relic) => !relics?.includes(relic.id) && relic.level <= reward.level && relic.price <= reward.shards,
  )
  const news = [
    reward.isFirstClear && t('firstClear'),
    reward.leveledUp && t('levelReached', { level: reward.level }),
    reward.leveledUp && RELIC_SLOT_LEVELS.includes(reward.level) && t('slotOpened'),
    isStageUnlocked && t('nextUnlocked'),
  ].filter(Boolean)

  return (
    <div className="reward">
      <div className="reward__gains">
        {reward.shardsGained > 0 && <Shards amount={`+${reward.shardsGained}`} />}
        <span>{t('xpReward', { xp: reward.xpGained })}</span>
      </div>
      {news.length > 0 && <p>{news.join(' · ')}</p>}
      {canShop && <Link to="/shop">{t('shopInvite')}</Link>}
    </div>
  )
}
