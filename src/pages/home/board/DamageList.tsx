import type { TPlayer } from "@/store/game/game.types";
import cn from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import { Gem } from "lucide-react";
import { useDamageStore } from "@/store/game/actions/damage.store";
import "./DamageList.scss";

interface Props {
    id: string | TPlayer;
}

export function DamageList({ id }: Props) {
    const entries = useDamageStore((state) => state.damages[id]);

    return (
      <AnimatePresence>
        {(entries ?? []).map(({ id: damageId, amount, kind }, index) => (
          <motion.div
            key={damageId}
            initial={{ opacity: 0, y: 8, scale: 0.4 }}
            animate={{ opacity: [0, 1, 1, 0], y: -28 - index * 34, scale: [0.4, 1.35, 1.1, 0.95] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.8, times: [0, 0.12, 0.55, 1] }}
            className={cn("damage-pop", `damage-pop--${kind}`)}
          >
            {kind === 'block' ? <Gem size={26} strokeWidth={2.6} aria-hidden="true" /> : `${kind === 'heal' ? '+' : '-'}${amount}`}
          </motion.div>
        ))}
      </AnimatePresence>
    );
  }
