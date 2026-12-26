import { useNotificationStore } from '@/store/notiffication/notification.store'
import cn from 'clsx'
import { motion, AnimatePresence } from 'framer-motion'
import './Notification.scss'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { WinConfetti } from '../confetti'
import { useI18n } from '@/i18n/use-i18n'
import { usePauseStore } from '@/store/pause.store'

export function Notification() {
	const { message, type } = useNotificationStore()
	const { t } = useI18n()
	const { pathname } = useLocation()
	const isPaused = usePauseStore((state) => state.isPaused)
	const onBattleScreen = pathname.startsWith('/play') || pathname === '/online'
	const [isVisible, setIsVisible] = useState(false)
	const [currentMessage, setCurrentMessage] = useState('')
	const [currentType, setCurrentType] = useState<'win' | 'lose' | 'draw' | 'info'>('info')

	useEffect(() => {
		if (message) {
			setCurrentMessage(message)
			setCurrentType(type)
			setIsVisible(true)
		} else {
			setIsVisible(false)
		}
	}, [message, type])

	const turnLabel =
		currentMessage === 'opponent-turn' ? t('opponentTurn') : t('yourTurn')
	const isOpponentTurn = currentMessage === 'opponent-turn'
	const bannerSrc =
		currentType === 'win'
			? '/assets/win-banner.png?v=3'
			: currentType === 'lose'
				? '/assets/lose-banner.png?v=3'
				: currentType === 'draw'
					? '/assets/draw-banner.png?v=3'
					: currentType === 'info' && isOpponentTurn
						? '/assets/turn-opponent.png'
						: currentType === 'info'
							? '/assets/turn-player.png'
							: null

	const showNotice = isVisible && onBattleScreen && !(isPaused && currentType === 'info')

	return (
		<AnimatePresence>
			{showNotice && (
				<motion.div
					className='fixed w-full h-full left-0 top-0 z-50 flex items-center justify-center bg-[#071110]/88 '
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					transition={{ duration: 0.35 }}
				>
					<motion.div
						className={cn(
							'rounded-lg py-2 px-4 w-max font-semibold text-[2rem] shadow-2xl text-gray-800 turn block ',
							{
								'win': currentType === 'win',
								'lose': currentType === 'lose',
								'draw': currentType === 'draw',
								'turn': currentType === 'info',
								'turn-opponent': currentType === 'info' && isOpponentTurn,
							}
						)}
						initial={{ opacity: 1, scale: 0.92 }}
						animate={{ opacity: 1, scale: 1 }}
						exit={{ opacity: 1, scale: 1.04 }}
						transition={{ duration: 0.28 }}
					>
						{bannerSrc && (
							<img className="turn-art" src={bannerSrc} alt="" draggable={false} />
						)}
						{currentType === 'info' && (
							<span className="turn-caption">{turnLabel}</span>
						)}
						{currentType === 'win' && (
							<>
								<span className="turn-caption">{t('victory')}</span>
								<WinConfetti />
							</>
						)}
						{currentType === 'lose' && (
							<span className="turn-caption">{t('defeat')}</span>
						)}
						{currentType === 'draw' && (
							<span className="turn-caption">{t('draw')}</span>
						)}
					</motion.div>
				</motion.div>
			)}
		</AnimatePresence>
	)
}
