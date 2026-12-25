import { motion } from 'framer-motion';
import './EducationalNotice.scss';

interface EducationalNoticeProps {
  text: string;
}

export function EducationalNotice({ text }: EducationalNoticeProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      transition={{ duration: 0.28 }}
      key="player-hint"
      className="dialog-cloud dialog-cloud--player"
    >
      {text}
    </motion.div>
  );
}
