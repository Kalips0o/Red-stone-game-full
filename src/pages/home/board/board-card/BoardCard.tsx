import { useState, useEffect, useRef } from "react";
import type { IGameCard } from "@/store/game/game.types";
import { motion, useIsPresent } from "framer-motion";
import cn from 'clsx';
import { Snowflake } from "lucide-react";
import { useGameSession } from "@/store/game/use-game-session";
import { useSelectAttacker } from "@/store/game/actions/select-attacker";
import { canBeAttacked } from "@/store/game/actions/combat";
import { DamageList } from "../DamageList";
import { Card } from "@/components/ui/cards/Card";
import { AbilityNote } from "@/components/ui/cards/AbilityNote";
import { useNotificationStore } from "@/store/notiffication/notification.store";
import { useAttackedCardStore } from '@/store/game/actions/attacked-card';

interface Props {
  card: IGameCard; 
  isPlayerSide: boolean; 
}

export function BoardCard({ card, isPlayerSide }: Props) {
  const { returnCard, currentTurn, isPlayerTurnNotified, attackCard, opponent } = useGameSession();
  const { setCardAttackerId, cardAttackerId } = useSelectAttacker();
  const [isHovered, setIsHovered] = useState(false);
  const { message } = useNotificationStore();
  const isAttacked = useAttackedCardStore((state) => state.attackedCardId === card.id);
  const [isShaking, setIsShaking] = useState(false);
  const lastHealth = useRef(card.health);
  // A dead card has already left the deck and stays only for its last animation.
  const isPresent = useIsPresent();

  useEffect(() => {
    const isHurt = card.health < lastHealth.current;
    lastHealth.current = card.health;
    if (!isHurt) return undefined;
    setIsShaking(true);
    const timer = window.setTimeout(() => setIsShaking(false), 700);
    return () => window.clearTimeout(timer);
  }, [card.health]);

  const isPlayerTurn = currentTurn === "player";
  const isOpponentDefeated = opponent.health <= 0;
  const isAttacking = cardAttackerId === card.id;
  const isReady = isPlayerSide && isPlayerTurn && card.isCanAttack && !isOpponentDefeated;
  const isTarget = !isPlayerSide && isPlayerTurn && !isOpponentDefeated
    && cardAttackerId !== null && canBeAttacked(card, opponent.deck);

  const handleClick = () => {
    if (!isPresent || !isPlayerTurn || isOpponentDefeated) return;
    if (isPlayerSide) {
      if (card.isCanAttack) {
        setCardAttackerId(isAttacking ? null : card.id);
      } else if (card.isPlayedThisTurn) {
        returnCard(card.id);
      }
    } else if (isTarget && cardAttackerId) {
      attackCard(cardAttackerId, card.id);
      setCardAttackerId(null);
    }
  };

  const cardVariants = {
    initial: { 
      scale: 0.5, 
      rotate: isPlayerSide ? 15 : -15, 
      y: isPlayerSide ? 200 : -200, 
      opacity: 0 
    },
    animate: {
      scale: 1,
      rotate: 0,
      y: 0,
      opacity: 1,
      transition: { 
        type: 'spring', 
        stiffness: 150, 
        damping: 20, 
        mass: 1,
        duration: 0.5
      }
    },
    lunge: {
      scale: 1.12,
      y: isPlayerSide ? -26 : 26,
      transition: { type: 'spring', stiffness: 320, damping: 16 }
    },
    hover: {
      scale: 1.5,
      zIndex: 20,
      transition: { duration: 0.2 }
    },
    attacked: {
      x: [-5, 5, -5, 5, -5, 5, 0],
      transition: {
        duration: 0.5,
        ease: "easeInOut"
      }
    },
    exit: {
      x: [0, -7, 7, -7, 7, 0, 0],
      scale: [1, 1.06, 1.06, 1.06, 1.06, 1, 0.55],
      rotate: [0, 0, 0, 0, 0, 0, isPlayerSide ? -14 : 14],
      opacity: [1, 1, 1, 1, 1, 1, 0],
      filter: ['brightness(1.7)', 'brightness(1)', 'brightness(1)', 'brightness(1)', 'grayscale(0.6)', 'grayscale(1)', 'grayscale(1) brightness(0.4)'],
      transition: { duration: 0.95, ease: 'easeInOut' }
    }
  };

  const canEnlarge = isPresent && isPlayerTurn && isPlayerTurnNotified && !message && !isOpponentDefeated;

  return (
    <motion.div
      className={cn("h-[13.4rem] aspect-[836/1194] rounded-lg border-2 border-transparent border-solid transition-colors relative no-drag pointer-events-auto board-card",
        {
          'shake-animation hit-flash': isShaking,
          'cursor-pointer border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.7)] bg-green-400/80': isReady && !isAttacking,
          'border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.5)] bg-yellow-400/80': isReady && isAttacking,
          'cursor-pointer border-red-400 shadow-[0_0_15px_rgba(248,113,113,0.5)] bg-red-400/80': isTarget || (!isPlayerSide && isAttacking),
          'cursor-not-allowed': !isPlayerTurn || isOpponentDefeated,
        }
      )}
      variants={cardVariants}
      initial="initial"
      animate={isAttacking ? ["animate", "lunge"] : isAttacked ? ["animate", "attacked"] : "animate"}
      exit="exit"
      whileHover={canEnlarge ? "hover" : undefined}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Card
        name={card.name}
        mana={card.mana}
        attack={card.attack}
        health={card.health}
        imageUrl={card.imageUrl}
        type={card.type}
        ability={card.ability}
        isHovered={isHovered && canEnlarge}
      />
      {card.hasWard && <span className="card-ward" aria-hidden="true" />}
      {card.isFrozen && <span className="card-frost" aria-hidden="true"><Snowflake /></span>}
      {isHovered && canEnlarge && isPlayerSide && <AbilityNote card={card} />}
      <DamageList id={card.id} />
    </motion.div>
  );
}
