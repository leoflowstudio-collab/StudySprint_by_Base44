import { motion } from 'framer-motion';

export default function StatsCard({ icon, label, value, sub, color = 'purple', delay = 0 }) {
  const colors = {
    purple: { bg: 'bg-primary/10', border: 'border-primary/20', icon: 'text-primary', glow: 'shadow-[0_0_20px_hsl(263_90%_65%/0.15)]' },
    cyan: { bg: 'bg-accent/10', border: 'border-accent/20', icon: 'text-accent', glow: 'shadow-[0_0_20px_hsl(189_94%_43%/0.15)]' },
    yellow: { bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', icon: 'text-yellow-400', glow: 'shadow-[0_0_20px_rgba(234,179,8,0.15)]' },
    green: { bg: 'bg-green-500/10', border: 'border-green-500/20', icon: 'text-green-400', glow: 'shadow-[0_0_20px_rgba(34,197,94,0.15)]' },
    pink: { bg: 'bg-pink-500/10', border: 'border-pink-500/20', icon: 'text-pink-400', glow: 'shadow-[0_0_20px_rgba(236,72,153,0.15)]' },
  };
  const c = colors[color] || colors.purple;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.4 }}
      className={`glass rounded-2xl p-5 border ${c.border} ${c.glow} hover:scale-[1.02] transition-all duration-300`}>
      <div className={`w-10 h-10 ${c.bg} rounded-xl flex items-center justify-center mb-3 text-xl`}>
        {typeof icon === 'string' ? <span>{icon}</span> : <span className={c.icon}>{icon}</span>}
      </div>
      <div className="text-2xl font-bold font-space text-foreground">{value}</div>
      <div className="text-sm font-medium text-foreground mt-0.5">{label}</div>
      {sub && <div className="text-xs text-muted-foreground mt-1">{sub}</div>}
    </motion.div>
  );
}