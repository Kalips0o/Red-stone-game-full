import type { TPlayer } from "@/store/game/game.types";
import { AnimatePresence, motion } from "framer-motion";
import { useDamageStore } from "@/store/game/actions/damage.store";
import "./DamageList.scss";

interface Props {
    id: string | TPlayer;
    isRight?: boolean;
}

export function DamageList({ id }: Props) {
    const { damages } = useDamageStore();

    return (
      <AnimatePresence>
        {(damages[id] || []).map(({ id: damageId, amount }, index) => (
          <motion.div
            key={damageId}
            initial={{ opacity: 0, y: 8, scale: 0.4 }}
            animate={{ opacity: [0, 1, 1, 0], y: -28 - index * 18, scale: [0.4, 1.35, 1.1, 0.95] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.8, times: [0, 0.12, 0.55, 1] }}
            className="damage-pop"
          >
            -{amount}
          </motion.div>
        ))}
      </AnimatePresence>
    );
  }
