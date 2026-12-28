import React from 'react';
import type { ICard } from '@/card.types';
import type { IGameCard } from '@/store/game/game.types';
import { ABILITIES, getAbility } from '@/constants/game/abilities.constants';
import { getCardDescription, getCardLabel } from '@/i18n/cards.i18n';
import { useI18n } from '@/i18n/use-i18n';
import './Cards.scss';
import { motion } from 'framer-motion';

type CardStatsProps = Pick<ICard | IGameCard, 'imageUrl' | 'type' | 'ability'> & {
  name?: string;
  mana?: number;
  attack?: number;
  health?: number;
  isInHand?: boolean;
  isHovered?: boolean;
  isOnBoard?: boolean;
};

const cardContainerVariants = {
  initial: (isOnBoard: boolean) => ({
    scale: isOnBoard ? 0.8 : 1,
    y: isOnBoard ? 50 : 0,
    opacity: isOnBoard ? 0 : 1,
  }),
  animate: {
    scale: 1,
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.4,
      ease: "easeOut",
    },
  },
};

const statsVariants = {
  initial: { opacity: 0 },
  animate: { 
    opacity: 1,
    transition: {
      delay: 0.2,
      duration: 0.2,
    }
  },
};

export const Card: React.FC<CardStatsProps> = ({ 
  name,
  mana, 
  attack, 
  health, 
  imageUrl, 
  type,
  ability,
  isInHand = false, 
  isHovered = false,
  isOnBoard = false
}) => {
  const { language, t } = useI18n();
  const displayName = name ? getCardLabel(name) : undefined;
  const description = name ? getCardDescription(name, language) : undefined;
  const manaHint = mana !== undefined ? `${t('mana')}: ${mana}` : undefined;
  const attackHint = attack !== undefined ? `${t('attack')}: ${attack}` : undefined;
  const healthHint = health !== undefined ? `${t('health')}: ${health}` : undefined;

  const abilityId = getAbility({ type, ability });
  const mark = abilityId ? ABILITIES[abilityId] : null;
  const isLongName = displayName !== undefined && displayName.length >= 9;

  return (
    <motion.div 
      className='card-root relative w-full h-full overflow-hidden rounded-lg'
      variants={cardContainerVariants}
      initial="initial"
      animate="animate"
      custom={isOnBoard}
    >
      <img 
        src={imageUrl} 
        alt={displayName ?? 'cover'} 
        className='absolute top-0 left-0 w-full h-full object-cover'
      />
      <motion.div 
        className={`absolute top-0 left-0 w-full h-full ${isHovered ? 'z-20' : 'z-10'}`}
        variants={statsVariants}
        initial="initial"
        animate="animate"
      >
        {mana !== undefined && (
          <div 
            className={`mana absolute top-1 ${isInHand ? 'mana-in-hand' : ''}`}
            data-value={mana}
            title={manaHint}
            aria-label={manaHint}
          >
            {mana}
          </div>
        )}
        {attack !== undefined && (
          <div 
            className={`attack absolute bottom-1 ${isInHand ? 'attack-in-hand' : ''}`}
            data-value={attack}
            title={attackHint}
            aria-label={attackHint}
          >
            {attack}
          </div>
        )}
        {health !== undefined && (
          <div
            className={`health absolute bottom-1 right-1 ${isInHand ? 'health-in-hand' : ''}`}
            title={healthHint}
            aria-label={healthHint}
          >
            {health}
          </div>
        )}
        {mark && (
          <div className='card-mark' style={{ color: mark.color }} role='img' aria-label={t(mark.name)}>
            <mark.Icon strokeWidth={2.6} />
          </div>
        )}
        {displayName && (
          <div className={`card-name${isLongName ? ' card-name--long' : ''}`}>
            {displayName}
          </div>
        )}
        {(description || mark) && mana !== undefined && (
          <div
            className={`card-ability${isInHand ? ' card-ability--hand' : ''} ${abilityId ? `card-ability--${abilityId}` : 'card-ability--plain'}`}
          >
            {mark && <strong>{t(mark.name)}</strong>}
            {description && <span>{description}</span>}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};
