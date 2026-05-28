import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Zap, Flame, Trophy, BookOpen, Timer, TrendingUp, Star, Target, ChevronRight, Plus } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, Tooltip } from "recharts";
import PetCompanion from "@/components/PetCompanion";
import XPBar from "@/components/XPBar";

const LEVEL_THRESHOLDS = [
  { name: "Beginner", min: 0, max: 499 },
  { name: "Focus Learner", min: 500, max: 1499 },
  { name: "Study Pro", min: 1500, max: 2999 },
  { name: "Master", min: 3000, max: 5999 },
  { name: "Legend", min: 6000, max: Infinity },
];

const RANK_THRESHOLDS = [
  { name: "Bronze", min: 0, max: 999 },
  { name: "Silver", min: 1000, max: 2999 },
  { name: "Gold", min: 3000, max: 5999 },
  { name: "Diamond", min: 6000, max: Infinity },
];

function getLevel(xp) { return LEVEL_THRESHOLDS.find(l => xp >= l.min && xp <= l.max)?.name || "Beginner"; }
function getRank(xp) { return RANK_THRESHOLDS.find(r => xp >= r.min && xp <= r.max)?.name || "Bronze"; }

const MOTIVATIONAL_QUOTES = [
  "Every expert was once a beginner. Keep sprinting! ⚡",
  "Your future self is cheering you on. Study hard today! 🚀",
  "Small steps daily lead to massive results! 💪",
  "Be the student today that you want to be proud of tomorrow! 🌟",
  "Consistency beats perfection every time. Keep going! 🔥",
];

export default function Home() {
  const [profile, setProfile] = useState(null);
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quote] = useState(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);

  useEffect(() => {
    const load = async () => {
      try {
        const user = await base44.auth.me();
        const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
        if (profiles.length > 0) {
          const p = profiles[0];
          // Check and update streak
          const today = new Date().toDateString();
          const lastActive = p.last_active_date ? new Date(p.last_active_date).toDateString() : null;
          const yesterday = new Date(Date.now() - 86400000).toDateString();
          let updates = {};
          if (lastActive !== today) {
            if (lastActive === yesterday) {
              updates.streak = (p.streak || 0) + 1;
              updates.longest_streak = Math.max(p.longest_streak || 0, updates.streak);
            } else if (lastActive !== today) {
              updates.streak = lastActive === null ? 1 : 0;
            }
            updates.last_active_date = new Date().toISOString();
            updates.today_xp = 0;
            updates.today_minutes = 0;
            updates.today_missions = 0;
          }
          if (Object.keys(updates).length > 0) {
            await base44.entities.UserProfile.update(p.id, updates);
            setProfile({ ...p, ...updates });
          } else {
            setProfile(p);
          }
        }
        const userMissions = await base44.entities.Mission.filter({ user_email: user.email });
        setMissions(userMissions.slice(0, 5));
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center"><div className="w-16 h-16 gradient-purple-cyan rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse-glow"><Zap className="w-8 h-8 text-white" /></div><p className="text-muted-foreground">Loading your universe...</p></div>
    </div>
  );

  const xp = profile?.xp || 0;
  const level = getLevel(xp);
  const rank = getRank(xp);
  const currentLevelData = LEVEL_THRESHOLDS.find(l => l.name === level);
  const xpInLevel = xp - currentLevelData.min;
  const xpNeeded = currentLevelData.max === Infinity ? xpInLevel + 1000 : currentLevelData.max - currentLevelData.min;
  const xpPct = Math.min((xpInLevel / xpNeeded) * 100, 100);
  const weeklyData = (profile?.weekly_xp || [0,0,0,0,0,0,0]).map((v, i) => ({ day: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i], xp: v }));

  const goalProgress = [
    { label: "Study Time", current: profile?.today_minutes || 0, target: profile?.daily_study_goal_minutes || 60, suffix: "min", color: "from-purple-500 to-cyan-500" },
    { label: "XP Earned", current: profile?.today_xp || 0, target: profile?.daily_xp_target || 100, suffix: "XP", color: "from-pink-500 to-purple-500" },
    { label: "Missions", current: profile?.today_missions || 0, target: profile?.daily_mission_target || 3, suffix: "", color: "from-cyan-500 to-green-500" },
  ];

  return (
    <div className="min-h-screen p-4 md:p-6 space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <p className="text-muted-foreground text-sm">Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"} 👋</p>
          <h1 className="text-2xl font-space font-bold gradient-text">{profile?.username || "Student"}</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="glass-light rounded-xl px-3 py-2 flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-400 streak-fire" />
            <span className="font-bold text-orange-400">{profile?.streak || 0}</span>
          </div>
          <div className="glass-light rounded-xl px-3 py-2 flex items-center gap-2">
            <span className="text-yellow-400">🪙</span>
            <span className="font-bold text-yellow-400">{profile?.coins || 0}</span>
          </div>
        </div>
      </motion.div>

      {/* XP & Level Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass neon-border-purple rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Level</p>
            <p className="text-lg font-space font-bold gradient-text">{level}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Rank</p>
            <p className="text-lg font-bold text-neon-cyan">{rank}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Total XP</p>
            <p className="text-lg font-bold text-primary">{xp.toLocaleString()}</p>
          </div>
        </div>
        <XPBar percent={xpPct} current={xpInLevel} needed={xpNeeded} />
      </motion.div>

      {/* AI Quote */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="glass-light rounded-xl p-4 border-l-4 border-primary/50">
        <p className="text-sm italic text-foreground/80">{quote}</p>
        <p className="text-xs text-primary mt-1">— AI Mentor</p>
      </motion.div>

      {/* Daily Goals */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h2 className="text-lg font-space font-semibold mb-3 flex items-center gap-2"><Target className="w-5 h-5 text-primary" /> Daily Goals</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {goalProgress.map((g, i) => {
            const pct = Math.min((g.current / g.target) * 100, 100);
            return (
              <motion.div key={g.label} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 * i + 0.2 }} className="glass-light rounded-xl p-4">
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-muted-foreground">{g.label}</span>
                  <span className="text-sm font-bold text-foreground">{g.current}/{g.target}{g.suffix}</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <motion.div className={`h-full bg-gradient-to-r ${g.color} rounded-full`} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, delay: 0.3 + i * 0.1 }} />
                </div>
                <p className="text-xs text-muted-foreground mt-1">{Math.round(pct)}% complete</p>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="lg:col-span-2 glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-space font-semibold flex items-center gap-2"><TrendingUp className="w-5 h-5 text-accent" /> Weekly XP</h2>
          </div>
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="xpGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(263,90%,65%)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="hsl(263,90%,65%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Tooltip contentStyle={{ background: "hsl(222,47%,9%)", border: "1px solid hsl(222,47%,20%)", borderRadius: "8px" }} />
              <Area type="monotone" dataKey="xp" stroke="hsl(263,90%,65%)" fill="url(#xpGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pet */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <PetCompanion pet={{ name: profile?.pet_name || "Sparky", level: profile?.pet_level || 1, mood: profile?.pet_mood || "happy" }} xp={xp} />
        </motion.div>
      </div>

      {/* Recent Missions */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-space font-semibold flex items-center gap-2"><BookOpen className="w-5 h-5 text-primary" /> Recent Missions</h2>
          <Link to="/missions" className="text-sm text-primary hover:underline flex items-center gap-1">View all <ChevronRight className="w-4 h-4" /></Link>
        </div>
        <div className="space-y-2">
          {missions.length === 0 && (
            <div className="glass-light rounded-xl p-6 text-center">
              <div className="text-4xl mb-2">🎯</div>
              <p className="text-muted-foreground text-sm">No missions yet. Start your first one!</p>
              <Link to="/missions" className="mt-3 inline-block gradient-purple-cyan text-white text-sm font-semibold px-4 py-2 rounded-lg">Create Mission</Link>
            </div>
          )}
          {missions.map((m, i) => (
            <motion.div key={m.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              className="glass-light rounded-xl p-3 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white text-sm font-bold gradient-purple-cyan`}>
                {m.subject?.[0] || "?"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{m.topic || m.chapter}</p>
                <p className="text-xs text-muted-foreground">{m.subject} • {m.status}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-primary">+{m.xp_reward} XP</p>
                <p className={`text-xs font-medium ${m.status === "completed" ? "text-green-400" : m.status === "failed" ? "text-destructive" : "text-neon-cyan"}`}>
                  {m.status}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Start Sprint FAB */}
      <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5, type: "spring" }} className="fixed bottom-6 right-6">
        <Link to="/timer" className="flex items-center gap-2 gradient-purple-cyan text-white font-bold px-6 py-4 rounded-2xl shadow-2xl animate-pulse-glow hover:scale-105 transition-transform">
          <Zap className="w-5 h-5" /> Start Sprint
        </Link>
      </motion.div>
    </div>
  );
}