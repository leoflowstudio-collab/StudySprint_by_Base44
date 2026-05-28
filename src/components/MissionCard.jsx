import { motion } from "framer-motion";
import { Play, CheckCircle, XCircle, Zap } from "lucide-react";

const subjectColors = {
  Mathematics: "from-blue-500 to-cyan-500",
  Science: "from-green-500 to-emerald-500",
  Physics: "from-purple-500 to-blue-500",
  Chemistry: "from-orange-500 to-red-500",
  Biology: "from-green-400 to-teal-500",
  English: "from-yellow-500 to-orange-500",
  default: "from-primary to-accent",
};

export default function MissionCard({ mission, onStart }) {
  const color = subjectColors[mission.subject] || subjectColors.default;
  const completedCount = mission.completed_parts?.length || 0;
  const totalParts = 5;
  const progress = (completedCount / totalParts) * 100;

  return (
    <div className="glass rounded-2xl overflow-hidden hover:scale-[1.02] transition-all duration-300 cursor-pointer group" onClick={onStart}>
      <div className={`h-1.5 bg-gradient-to-r ${color}`} />
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
            {mission.subject?.[0] || "?"}
          </div>
          <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${mission.status === "completed" ? "bg-green-500/20 text-green-400" : mission.status === "failed" ? "bg-red-500/20 text-red-400" : "bg-primary/20 text-primary"}`}>
            {mission.status === "completed" ? <CheckCircle className="w-3 h-3" /> : mission.status === "failed" ? <XCircle className="w-3 h-3" /> : <Zap className="w-3 h-3" />}
            {mission.status}
          </div>
        </div>

        <h3 className="font-space font-semibold text-sm mb-1 line-clamp-1">{mission.topic}</h3>
        <p className="text-xs text-muted-foreground mb-1">{mission.subject}</p>
        {mission.chapter && <p className="text-xs text-muted-foreground mb-3">{mission.chapter}</p>}

        {/* Progress */}
        <div className="mb-3">
          <div className="flex justify-between text-xs text-muted-foreground mb-1">
            <span>{completedCount}/{totalParts} parts</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
            <div className={`h-full bg-gradient-to-r ${color} rounded-full transition-all`} style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex gap-3 text-xs">
            <span className="text-primary font-bold flex items-center gap-1"><Zap className="w-3 h-3" /> {mission.xp_reward} XP</span>
            <span className="text-yellow-400 font-bold">🪙 {mission.coins_reward}</span>
          </div>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-xs text-primary">
            <Play className="w-3 h-3" /> {mission.status === "active" ? "Continue" : "Review"}
          </div>
        </div>
      </div>
    </div>
  );
}