import cn from "clsx";
import { Badge } from "@/components/ui/Badge";
import { useI18n } from "@/i18n/use-i18n";
import type { TPlayer } from "@/store/game/game.types";
import "./player-mana.scss";

interface Props {
  currentMana: number;
  maxMana: number;
  typePlayer: TPlayer;
}

export function PlayerMana ({currentMana, maxMana, typePlayer}:Props){
  const { t } = useI18n();
  const isPlayer = typePlayer === 'player';

  return (
    <div
      className={cn("player-mana", {
        "player-mana--player": isPlayer,
        "player-mana--opponent": !isPlayer,
      })}
      title={`${t("mana")}: ${currentMana}/${maxMana}`}
      aria-label={`${t("mana")}: ${currentMana}/${maxMana}`}
    >
      <Badge value={currentMana} maxValue={maxMana} color="blue" />
      <div className="player-mana__orbs">
        {new Array(maxMana).fill(null).map((_, index) => (
          <span
            key={index}
            className={cn("player-mana__orb", {
              "player-mana__orb--full": index < currentMana,
            })}
          />
        ))}
      </div>
    </div>
  );
}
