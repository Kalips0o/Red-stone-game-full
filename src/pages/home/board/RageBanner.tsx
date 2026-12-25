import { AnimatePresence, motion } from 'framer-motion'
import { getCampaignStage } from '@/constants/game/campaign.constants'
import { getBossRage } from '@/constants/game/rage.constants'
import { localizeStage } from '@/i18n/campaign.i18n'
import { useI18n } from '@/i18n/use-i18n'
import { useGameStore } from '@/store/game/game.store'
import { usePauseStore } from '@/store/pause.store'
import './RageBanner.scss'

export function RageBanner() {
  const { language, t } = useI18n()
  const isRoaring = useGameStore((state) => state.rage === 'roaring')
  const stageId = useGameStore((state) => state.stageId)
  const isPaused = usePauseStore((state) => state.isPaused)
  const stage = localizeStage(getCampaignStage(stageId), language)
  const rage = getBossRage(stageId, language)

  return (
    <AnimatePresence>
      {isRoaring && rage && !isPaused && (
        <motion.div
          className="rage-banner"
          role="status"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <motion.img
            src={stage.avatarWinUrl}
            alt=""
            initial={{ scale: 2.1, opacity: 0, rotate: -10 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 210, damping: 17 }}
          />
          <motion.div
            className="rage-banner__copy"
            initial={{ x: 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.18, duration: 0.35, ease: 'easeOut' }}
          >
            <p>{t('rageKicker', { name: stage.opponentName })}</p>
            <h2>{rage.name}</h2>
            <span>{rage.effect}</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
