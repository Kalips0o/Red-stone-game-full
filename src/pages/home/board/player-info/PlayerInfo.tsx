import { Badge } from '@/components/ui/Badge';
import { MAX_HP } from '@/constants/game/core.constants';
import { getCampaignStage, getOpponentAvatar, getPlayerAvatar, type HeroMood } from '@/constants/game/campaign.constants';
import { localizeStage } from '@/i18n/campaign.i18n';
import { useSettingsStore } from '@/store/settings/settings.store';
import { getHeroAvatar } from '@/constants/game/characters.constants';
import { getFriendAvatarForOpponent } from '@/constants/game/friends.constants';
import { useHeroStore } from '@/store/hero/hero.store';
import type { IHero, TPlayer } from '@/store/game/game.types';
import cn from 'clsx';
import { useEnemyTarget } from '../board-card/useEnemyTarget';
import { useGameSession } from '@/store/game/use-game-session';
import { useSelectAttacker } from '@/store/game/actions/select-attacker';
import { tauntsOf } from '@/store/game/actions/combat';
import { DamageList } from '../DamageList';
import { useState, useEffect } from 'react';
import { useDisplayName } from '@/store/guest/use-display-name';
import { useMatchModeStore } from '@/store/match-mode.store';
import { useOnlineStore } from '@/store/online/online.store';
import { OpponentTaunt } from './OpponentTaunt';
import { AnimatePresence } from 'framer-motion';
import { EducationalNotice } from '@/components/ui/notification/EducationalNotice/EducationalNotice';


import './Player.scss';
import StunnedAnimation from './StunnedAnimation';

interface Props {
  player: Omit<IHero, 'deck'>;
  typePlayer: TPlayer;
  hint?: string | null;
}

export function PlayerInfo({ player, typePlayer, hint }: Props) {
  const { cardAttackerId } = useSelectAttacker();
  const { handleSelectTarget } = useEnemyTarget();
  const { currentTurn, opponent, opponentName, stageId, isGameOver, rage, player: sessionPlayer } = useGameSession();
  const playerName = useDisplayName();
  const heroId = useHeroStore((state) => state.heroId);
  const mode = useMatchModeStore((state) => state.mode);
  const onlineView = useOnlineStore((state) => state.view);
  const language = useSettingsStore((state) => state.language);
  const [isShaking, setIsShaking] = useState(false);
  const [lastHealth, setLastHealth] = useState(player.health);

  const opponentTaunt = tauntsOf(opponent.deck).length > 0;

  const isPlayer = typePlayer === 'player';
  const isStunned = player.health <= 0;
  const localizedOpponent = mode === 'online'
    ? opponentName
    : localizeStage(getCampaignStage(stageId), language).opponentName;
  const displayName = isPlayer ? playerName : localizedOpponent;
  const onlineOpponentId = onlineView?.opponent.userId;
  const onlineHeroId = onlineView?.opponent.heroId;

  useEffect(() => {
    if (player.health !== lastHealth) {
      setLastHealth(player.health);
      setIsShaking(true);
    }
  }, [player.health, lastHealth]);

  useEffect(() => {
    if (!isShaking) return undefined;
    const timer = window.setTimeout(() => setIsShaking(false), 500);
    return () => window.clearTimeout(timer);
  }, [isShaking, lastHealth]);

  const getAvatar = (mood: HeroMood) => {
    if (isPlayer) {
      if (mode === 'online' && onlineView?.you.heroId) {
        return getHeroAvatar(onlineView.you.heroId, mood);
      }
      return getPlayerAvatar(mood, heroId);
    }
    if (mode !== 'online') return getOpponentAvatar(stageId, false, mood);
    if (onlineHeroId) return getHeroAvatar(onlineHeroId, mood);
    if (onlineOpponentId) return getFriendAvatarForOpponent(onlineOpponentId, mood);
    return getOpponentAvatar(undefined, true, mood);
  };
  const avatar = getAvatar('idle');
  const winAvatar = getAvatar('win');
  const loseAvatar = getAvatar('lose');

  useEffect(() => {
    for (const src of [winAvatar, loseAvatar]) {
      const image = new Image();
      image.src = src;
    }
  }, [winAvatar, loseAvatar]);

  const handleClick = () => {
    if (!isPlayer && cardAttackerId && !opponentTaunt && !isStunned && currentTurn === 'player') {
      handleSelectTarget(typePlayer, true);
    }
  };

  const getHeroMood = (): HeroMood => {
    if (player.health <= 0) {
      return 'lose';
    }
    if (!isGameOver) {
      return 'idle';
    }
    if (mode === 'online' && onlineView) {
      if (!onlineView.winnerId) return 'idle';
      const youWon = onlineView.winnerId === onlineView.you.userId;
      const won = isPlayer ? youWon : !youWon;
      return won ? 'win' : 'lose';
    }
    const otherHealth = isPlayer ? opponent.health : sessionPlayer.health;
    return otherHealth <= 0 ? 'win' : 'lose';
  };

  const mood = getHeroMood();

  return (
    <button
      className={cn(
        'absolute z-[1] border-4 border-transparent transition-colors rounded-full cursor-default player-info',
        {
          'player-info--left': isPlayer,
          'player-info--right': !isPlayer,
          'player-info--raging': !isPlayer && rage !== 'calm' && !isStunned,
          '!border-red-500 !cursor-pointer shadow-[0_0_15px_5px_rgba(255,0,0,0.7)]': !isPlayer && cardAttackerId && !opponentTaunt && !isStunned && currentTurn === 'player',
        }
      )}
      disabled={isPlayer || currentTurn === 'opponent' || isStunned}
      onClick={handleClick}
    >
      {!isPlayer && <OpponentTaunt />}
      {isPlayer && (
        <AnimatePresence>
          {hint ? <EducationalNotice key="player-hint" text={hint} /> : null}
        </AnimatePresence>
      )}
      <div
        className={cn('relative player-image-container', {
          shake: !isPlayer && isShaking,
          'shake-light': isPlayer && isShaking,
        })}
      >
        <img
          className={cn(
            "player-image", 
            { 
              'player-image--player': isPlayer,
              'player-image--opponent': !isPlayer,
              'hit-flash': isShaking,
            }
          )}
          src={mood === 'win' ? winAvatar : mood === 'lose' ? loseAvatar : avatar}
          alt={displayName}
          draggable={false}
        />
        
        {isStunned && <StunnedAnimation isPlayer={isPlayer} />}
      </div>

      <div className={cn('player-name', isPlayer ? 'player-name--player' : 'player-name--opponent')}>
        {displayName}
      </div>
    
      <div
        className={cn(
          'absolute w-full flex justify-center items-center player-health',
          isPlayer ? 'player-health--player' : 'player-health--opponent'
        )}
      >
        <Badge value={player.health} color="red" maxValue={player.maxHealth ?? MAX_HP} />
      </div>
    
      <DamageList id={typePlayer} />
    </button>
  );
}
