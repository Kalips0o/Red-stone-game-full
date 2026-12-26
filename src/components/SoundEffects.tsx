import React, { useEffect, useRef } from 'react';
import useSound from 'use-sound';
import { getCharacter } from '@/constants/game/characters.constants';
import { getFriend, isFriendId } from '@/constants/game/friends.constants';
import { useHeroStore } from '@/store/hero/hero.store';
import { useOnlineStore } from '@/store/online/online.store';
import { useSettingsStore } from '@/store/settings/settings.store';
import { useSoundStore } from '../store/game/actions/hero-attack';

function playIfEnabled(play: () => void) {
  if (!useSettingsStore.getState().soundEnabled) {
    return;
  }
  play();
}

function pickRandom(plays: Array<() => void>) {
  const play = plays[Math.floor(Math.random() * plays.length)];
  play?.();
}

export const SoundEffects: React.FC = () => {
  const soundEnabled = useSettingsStore((state) => state.soundEnabled);
  const volume = soundEnabled ? 0.35 : 0;
  const [playPlayerScream1] = useSound('/assets/music/screamPlayer/womanScream1.mp3', { volume });
  const [playPlayerScream2] = useSound('/assets/music/screamPlayer/womanScream2.mp3', { volume });
  const [playMaleHit] = useSound('/assets/music/screamPlayer/bol-ot-udara.mp3', { volume });
  const [playOpponentScream1] = useSound('/assets/music/screamOpponent/aaaay-bol.mp3', { volume });
  const [playOpponentScream3] = useSound('/assets/music/screamOpponent/scream1.mp3', { volume });
  const [playOpponentScream4] = useSound('/assets/music/screamOpponent/scream2.mp3', { volume });
  const [playCardDeal] = useSound('/assets/music/cardsPlay/mb_card_deal.mp3', { volume: soundEnabled ? 0.2 : 0 });
  const [playCardOnTable] = useSound('/assets/music/cardsPlay/card-on-the-table.mp3', { volume: soundEnabled ? 0.2 : 0 });
  const [playCardAttack] = useSound('/assets/music/cardsPlay/play-card.mp3', { volume: soundEnabled ? 0.2 : 0 });
  const [playWin] = useSound('/assets/music/endGame/win.mp3', { volume: soundEnabled ? 0.25 : 0 });
  const [playLose] = useSound('/assets/music/endGame/lose.mp3', { volume: soundEnabled ? 0.25 : 0 });

  const initialized = useRef(false);

  useEffect(() => {
    const initializeAudio = () => {
      useSoundStore.setState({
        playPlayerScream: () => {
          const onlineHeroId = useOnlineStore.getState().view?.you.heroId;
          const gender = isFriendId(onlineHeroId)
            ? getFriend(onlineHeroId).gender
            : getCharacter(useHeroStore.getState().heroId).gender;
          if (gender === 'male') {
            playIfEnabled(() => playMaleHit());
            return;
          }
          playIfEnabled(() => (Math.random() < 0.5 ? playPlayerScream1() : playPlayerScream2()));
        },
        playOpponentScream: () =>
          playIfEnabled(() =>
            pickRandom([playOpponentScream1, playOpponentScream3, playOpponentScream4]),
          ),
        playCardDeal: () => playIfEnabled(() => playCardDeal()),
        playCardOnTable: () => playIfEnabled(() => playCardOnTable()),
        playCardAttack: () => playIfEnabled(() => playCardAttack()),
        playWin: () => playIfEnabled(() => playWin()),
        playLose: () => playIfEnabled(() => playLose()),
      });
      initialized.current = true;
    };

    initializeAudio();
    document.addEventListener('click', initializeAudio);

    return () => {
      document.removeEventListener('click', initializeAudio);
    };
  }, [
    playPlayerScream1,
    playPlayerScream2,
    playMaleHit,
    playOpponentScream1,
    playOpponentScream3,
    playOpponentScream4,
    playCardDeal,
    playCardOnTable,
    playCardAttack,
    playWin,
    playLose,
    soundEnabled,
  ]);

  return null;
};
