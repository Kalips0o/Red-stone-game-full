import { useGameSession } from "@/store/game/use-game-session";
import styles from '@/components/ui/button/Button.module.scss';
import cn from 'clsx';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useI18n } from '@/i18n/use-i18n';

interface EndTurnButtonProps {
    isFirstTurn: boolean;
    noPlayableCards: boolean;
    onEndTurn: () => void;
}

export function EndTurnButton({ isFirstTurn, noPlayableCards, onEndTurn }: EndTurnButtonProps) {
    const {endTurn, currentTurn, isGameOver, player, opponent} = useGameSession();
    const [isHovered, setIsHovered] = useState(false);
    const { t } = useI18n();

    const isOpponentTurn = currentTurn === "opponent";
    const isGameEnded = isGameOver || player.health <= 0 || opponent.health <= 0;
    const isDisabled = isOpponentTurn || isGameEnded || player.health <= 0;

    const getButtonText = () => {
        if (isOpponentTurn) return t('opponentTurn');
        if (isGameEnded) return t('gameOver');
        if (player.health <= 0) return t('youLost');
        return isHovered || (isFirstTurn && noPlayableCards) ? t('endTurn') : t('yourTurn');
    };

    const buttonVariants = {
        highlight: {
            boxShadow: ['0 0 0 rgba(255,255,255,0)', '0 0 20px rgba(255,255,255,0.8)', '0 0 0 rgba(255,255,255,0)'],
            transition: {
                duration: 1.5,
                repeat: Infinity,
                repeatType: 'reverse' as const,
            },
        },
    };

    const handleClick = () => {
        if (!isDisabled) {
            endTurn();
            onEndTurn();
        }
    };

    return (
        <motion.button 
            className={cn(styles.button, styles.endTurn, {
                [styles.disabled]: isDisabled
            })}
            style={{
                position: 'relative',
                zIndex: 10
            }}
            disabled={isDisabled}
            onClick={handleClick}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            variants={buttonVariants}
            animate={isFirstTurn && noPlayableCards ? 'highlight' : 'initial'}
        >
            <span>{getButtonText()}</span>
            <span>{getButtonText()}</span>
        </motion.button>
    );
}
