import { useState, useEffect, useCallback, useRef, type CSSProperties } from "react";
import { useGameSession } from "../../../store/game/use-game-session";
import { GridBoardCards } from "./board-card/GridBoardCard";
import { HandCard } from "./hand-card/HandCard";
import { PlayerInfo } from "./player-info/PlayerInfo";
import { PlayerMana } from "./player-info/PlayerMana";
import { EndTurnButton } from "./EndTurnButton";
import { OpeningHandButton } from "./OpeningHandButton";
import { SectionSide } from "./SectionSide";
import { RageBanner } from "./RageBanner";
import { BattleActions } from "./BattleActions";
import { canUseHeroPower } from "@/store/game/actions/hero-power";
import { useGameStore } from "@/store/game/game.store";
import { MAX_BOARD_CARDS } from "@/constants/game/core.constants";
import { boardOf, tauntsOf } from "@/store/game/actions/combat";
import { useSelectAttacker } from "@/store/game/actions/select-attacker";
import { DragonAnimation } from "@/components/DragonAnimation";
import { BoardAtmosphere } from "@/components/board/BoardAtmosphere";
import { Loader } from "@/components/ui/loader/Loader";
import { ExitToMenuButton } from "./ExitToMenuButton";
import { LeaveBattleGuard } from "./LeaveBattleGuard";
import { usePauseStore } from "@/store/pause.store";
import { getBoardAtmosphere, getBoardBackground } from "@/constants/game/campaign.constants";
import { useMatchModeStore } from "@/store/match-mode.store";
import { useOnlineStore } from "@/store/online/online.store";
import { useI18n } from "@/i18n/use-i18n";
import { getArena } from "@/constants/game/arena.constants";
import "./board.scss";
import "@/components/board/board-atmosphere.scss";

const IDLE_HINT_MS = 5000;

export function GameBoard() {
  const { player, opponent, playCard, currentTurn, turn, stageId, isGameOver } = useGameSession();
  const mode = useMatchModeStore((state) => state.mode);
  const matchId = useOnlineStore((state) => state.view?.matchId);
  const { language, t } = useI18n();
  const isOnline = mode === "online";
  const boardBackground = getBoardBackground(stageId, isOnline);
  const atmosphere = getBoardAtmosphere(stageId, isOnline);
  const arena = getArena(atmosphere, language);
  const [loadedBoard, setLoadedBoard] = useState<string>();
  const [idleReadyKey, setIdleReadyKey] = useState<string | null>(null);
  const [boardHit, setBoardHit] = useState(false);
  const opponentHealthRef = useRef(opponent.health);
  const canPlayCard = player.deck.some((card) => card.isOnHand && card.mana <= player.mana);
  const canUsePower = useGameStore((state) => !isOnline && canUseHeroPower(state));
  const isPaused = usePauseStore((state) => state.isPaused);
  const cardAttackerId = useSelectAttacker((state) => state.cardAttackerId);
  const isPlayerActing = !isGameOver && currentTurn === "player" && !isPaused;
  const playerBoardCount = boardOf(player.deck).length;
  const playerHandCount = player.deck.filter((card) => card.isOnHand).length;
  const opponentBoardCount = boardOf(opponent.deck).length;
  const isBoardFull = playerBoardCount >= MAX_BOARD_CARDS;
  const hasPlayedCard = boardOf(player.deck).some((card) => card.isPlayedThisTurn);
  const idleActionKey = [
    isPlayerActing,
    turn,
    player.mana,
    playerHandCount,
    playerBoardCount,
    opponent.health,
    opponentBoardCount,
    cardAttackerId ?? "",
  ].join(":");
  const isIdleHint = isPlayerActing && idleReadyKey === idleActionKey;

  const getPlayerHint = () => {
    if (!isIdleHint) return null;
    if (cardAttackerId && tauntsOf(opponent.deck).length > 0) return t("tauntBlocks");
    if (isBoardFull && canPlayCard) return t("boardFull");
    if (canUsePower && !canPlayCard) return t("powerReady");
    return t(hasPlayedCard ? "endYourTurn" : canPlayCard ? "playOrEnd" : "noPlayable");
  };
  const playerHint = getPlayerHint();

  useEffect(() => {
    const image = new Image();
    image.onload = image.onerror = () => setLoadedBoard(boardBackground);
    image.src = boardBackground;
    return () => { image.onload = image.onerror = null; };
  }, [boardBackground]);

  useEffect(() => {
    setIdleReadyKey(null);
    if (!isPlayerActing) return undefined;
    const timer = window.setTimeout(() => setIdleReadyKey(idleActionKey), IDLE_HINT_MS);
    return () => window.clearTimeout(timer);
  }, [idleActionKey, isPlayerActing]);

  const handleEndTurn = useCallback(() => {
    setIdleReadyKey(null);
  }, []);

  const handlePlayCard = useCallback((cardId: string) => {
    playCard(cardId);
  }, [playCard]);

  useEffect(() => {
    if (opponent.health < opponentHealthRef.current) {
      setBoardHit(true);
      const timer = window.setTimeout(() => setBoardHit(false), 350);
      opponentHealthRef.current = opponent.health;
      return () => window.clearTimeout(timer);
    }
    opponentHealthRef.current = opponent.health;
  }, [opponent.health]);

  const boardStyle = { backgroundImage: `url("${boardBackground}")`, "--arena": arena.accent } as CSSProperties;

  if (loadedBoard !== boardBackground) {
    return (
      <div className={`board-theme board-theme--${atmosphere} flex items-center justify-center h-screen w-full overflow-clip`} style={boardStyle}>
        <BoardAtmosphere theme={atmosphere} />
        <ExitToMenuButton />
        <LeaveBattleGuard />
        <Loader />
      </div>
    );
  }

  return (
    <div className={`board-theme board-theme--${atmosphere}${boardHit ? " board-theme--hit" : ""} relative h-screen w-full overflow-clip`} style={boardStyle}>
      <BoardAtmosphere theme={atmosphere} />
      {isOnline && !isGameOver && <DragonAnimation key={matchId ?? "online"} />}
      <ExitToMenuButton />
      <LeaveBattleGuard />
      {!isOnline && <OpeningHandButton />}
      {!isOnline && <RageBanner />}
      {!isOnline && <BattleActions />}
      <div className="board-arena">
        <arena.Icon size={18} aria-hidden="true" />
        <div>
          <strong>{arena.name}</strong>
          <span>{t("roundNumber", { count: turn })}</span>
        </div>
      </div>
      <div className="board-stat-legend" aria-label={t("statLegend")}>
        <span><i className="board-stat-legend__mana" />{t("mana")}</span>
        <span><i className="board-stat-legend__attack" />{t("attack")}</span>
        <span><i className="board-stat-legend__health" />{t("health")}</span>
      </div>
      <SectionSide isPlayer={false}>
        <div>
          <PlayerInfo player={opponent} typePlayer="opponent" />
          <PlayerMana currentMana={opponent.mana} maxMana={opponent.maxMana} typePlayer={"opponent"} />
          <div className="-top-12 absolute w-full">
            <div className="flex items-center justify-center">
              {opponent.deck
                .filter(card => card.isOnHand)
                .map((card, index, array) => (
                  <HandCard
                    key={card.id}
                    card={card}
                    arrayLength={array.length}
                    index={index}
                    isHided
                    isOpponent={true}
                  />
                ))}
            </div>
          </div>
        </div>
        <GridBoardCards deck={opponent.deck} isPlayerSide={false} />
      </SectionSide>

      <div className="board-end-turn">
        <EndTurnButton isFirstTurn={turn === 1} noPlayableCards={isIdleHint} onEndTurn={handleEndTurn} />
      </div>

      <SectionSide isPlayer>
        <GridBoardCards deck={player.deck} isPlayerSide={true} />
        <PlayerInfo player={player} typePlayer="player" hint={playerHint} />
        <PlayerMana currentMana={player.mana} maxMana={player.maxMana} typePlayer={"player"} />
        <div className="-bottom-10 absolute w-full">
          <div className="flex items-center justify-center">
            {player.deck
              .filter(card => card.isOnHand)
              .map((card, index, array) => (
                <HandCard
                  key={card.id}
                  card={card}
                  arrayLength={array.length}
                  index={index}
                  onClick={() => handlePlayCard(card.id)}
                  isDisabled={player.mana < card.mana || isBoardFull}
                  isOpponent={false}
                />
              ))}
          </div>
        </div>
      </SectionSide>
    </div>
  );
}
