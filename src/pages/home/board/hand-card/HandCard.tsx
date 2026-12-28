import cn from 'clsx';
import { motion } from 'framer-motion';
import type { CSSProperties } from 'react';
import { useState } from 'react';

import { getStyleRotation } from '@/pages/home/board/hand-card/get-style-rotation.ts';
import type { ICard } from '@/card.types';
import { useGameSession } from '@/store/game/use-game-session';
import { Card } from '@/components/ui/cards/Card';
import { AbilityNote } from '@/components/ui/cards/AbilityNote';
import { getCardBack } from '@/constants/game/campaign.constants';
import { useMatchModeStore } from '@/store/match-mode.store';

interface Props {
  card: ICard;
  onClick?: () => void;
  isDisabled?: boolean;
  isHided?: boolean;
  isOpponent?: boolean; 
  style?: CSSProperties;
  index: number;
  arrayLength: number;
}

export function HandCard({
  card,
  onClick,
  isDisabled,
  isHided,
  isOpponent,
  style,
  index,
  arrayLength,
}: Props) {
  const { currentTurn, player, stageId } = useGameSession();
  const isOnline = useMatchModeStore((state) => state.mode === 'online');
  const [isHovered, setIsHovered] = useState(false);

  const { rotate, translateY } = getStyleRotation(index, arrayLength, !isHided);

  const isDisabledButton = isDisabled || (currentTurn !== 'player' && !isHided);

  const initialAnimation = {
    scale: 1,
    zIndex: 0,
    y: translateY,
    rotate,
  };

  return (
    <motion.button
      className={cn(
        'h-[10.4rem] aspect-[836/1194] inline-block -ml-6 rounded-lg will-change-transform relative pointer-events-auto',
        {
          'shadow -ml-7': !isHided,
          '-ml-[2.15rem]': isHided,
          'cursor-pointer': !isHided && !isDisabledButton,
          'border-green-400':
            !isHided && currentTurn === 'player' && player.mana >= card.mana,
        }
      )}
      style={style as never}
      disabled={isDisabledButton}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      initial={{ scale: 1, zIndex: 0, y: 0 }}
      animate={
        isHovered && !isHided
          ? {
              scale: 1.3,
              zIndex: 10,
              y: -95,
            }
          : initialAnimation
      }
      transition={{ type: 'spring', stiffness: 230, damping: 32 }}
    >
      {isDisabledButton && (
        <div className='absolute top-0 left-0 w-full h-full bg-black/60 z-[1] rounded-lg' />
      )}
    
      <Card
        name={isHided ? undefined : card.name}
        mana={isOpponent ? undefined : card.mana}
        attack={isOpponent ? undefined : card.attack}
        health={isOpponent ? undefined : card.health}
        imageUrl={isHided ? getCardBack(stageId, isOnline) : card.imageUrl}
        type={isHided ? undefined : card.type}
        ability={isHided ? undefined : card.ability}
        isInHand={true}
        isHovered={isHovered}
      />
      {isHovered && !isHided && !isOpponent && <AbilityNote card={card} />}
    </motion.button>
  );
}
