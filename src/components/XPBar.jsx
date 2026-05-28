import { motion } from "framer-motion";

export default function XPBar({ percent, current, needed }) {
  return (
    <div>
      <div className="h-3 bg-secondary rounded-full overflow-hidden relative">
        <motion.div
          className="h-full xp-bar rounded-full relative"
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(percent, 100)}%` }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        >
          <div className="absolute inset-0 animate-shimmer opacity-50 rounded-full" />
        </motion.div>
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-xs text-muted-foreground">{current} XP</span>
        <span className="text-xs text-muted-foreground">{needed} XP to next level</span>
      </div>
    </div>
  );
}