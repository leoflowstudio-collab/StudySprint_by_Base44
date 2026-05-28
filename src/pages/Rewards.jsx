import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, Zap, Star, Users, Copy, Check, ExternalLink, RefreshCw } from "lucide-react";

const ACHIEVEMENTS = [
  { id: "first_mission", icon: "🎯", title: "First Mission", desc: "Complete your first mission", xp: 50 },
  { id: "streak_7", icon: "🔥", title: "Week Warrior", desc: "7-day study streak", xp: 100 },
  { id: "streak_30", icon: "💫", title: "Month Master", desc: "30-day study streak", xp: 500 },
  { id: "xp_500", icon: "⚡", title: "XP Collector", desc: "Earn 500 XP", xp: 75 },
  { id: "xp_1000", icon: "💎", title: "Diamond Student", desc: "Earn 1000 XP", xp: 150 },
  { id: "missions_10", icon: "🏆", title: "Mission Master", desc: "Complete 10 missions", xp: 200 },
  { id: "social_1", icon: "👥", title: "Recruiter", desc: "Refer 1 friend", xp: 100 },
  { id: "study_hour", icon: "⏰", title: "Hour Scholar", desc: "Study for 60 minutes", xp: 75 },
];

const DAILY_SPIN_REWARDS = [
  { label: "+25 XP", color: "from-purple-500 to-blue-500", value: { xp: 25 } },
  { label: "+50 XP", color: "from-cyan-500 to-teal-500", value: { xp: 50 } },
  { label: "+100 XP", color: "from-yellow-500 to-orange-500", value: { xp: 100 } },
  { label: "+30 Coins", color: "from-yellow-400 to-amber-500", value: { coins: 30 } },
  { label: "+50 Coins", color: "from-orange-500 to-red-500", value: { coins: 50 } },
  { label: "2x XP (1hr)", color: "from-pink-500 to-purple-500", value: { xp: 75 } },
  { label: "+10 XP", color: "from-blue-400 to-cyan-400", value: { xp: 10 } },
  { label: "+75 XP", color: "from-green-500 to-emerald-500", value: { xp: 75 } },
];

export default function Rewards() {
  const [profile, setProfile] = useState(null);
  const [user, setUser] = useState(null);
  const [copied, setCopied] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState(null);
  const [spinAngle, setSpinAngle] = useState(0);
  const [spunToday, setSpunToday] = useState(false);
  const [activeTab, setActiveTab] = useState("achievements");

  useEffect(() => {
    const load = async () => {
      try {
        const u = await base44.auth.me();
        setUser(u);
        const profiles = await base44.entities.UserProfile.filter({ created_by: u.email });
        if (profiles.length > 0) {
          const p = profiles[0];
          setProfile(p);
          const today = new Date().toDateString();
          const lastSpin = localStorage.getItem(`spin_${u.email}`);
          setSpunToday(lastSpin === today);
        }
      } catch {}
    };
    load();
  }, []);

  const copyReferral = () => {
    const code = profile?.referral_code || "STUDY123";
    const link = `${window.location.origin}/register?ref=${code}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpin = async () => {
    if (spunToday || spinning) return;
    setSpinning(true);
    setSpinResult(null);
    const winIdx = Math.floor(Math.random() * DAILY_SPIN_REWARDS.length);
    const extraSpins = 3 + Math.floor(Math.random() * 3);
    const targetAngle = spinAngle + (360 * extraSpins) + (360 / DAILY_SPIN_REWARDS.length) * winIdx;
    setSpinAngle(targetAngle);
    await new Promise(r => setTimeout(r, 4000));
    const reward = DAILY_SPIN_REWARDS[winIdx];
    setSpinResult(reward);
    setSpinning(false);
    setSpunToday(true);
    localStorage.setItem(`spin_${user?.email}`, new Date().toDateString());
    if (profile) {
      const updates = {};
      if (reward.value.xp) updates.xp = (profile.xp || 0) + reward.value.xp;
      if (reward.value.coins) updates.coins = (profile.coins || 0) + reward.value.coins;
      await base44.entities.UserProfile.update(profile.id, updates);
    }
  };

  const earnedAchievements = profile?.achievements || [];
  const xp = profile?.xp || 0;
  const streak = profile?.streak || 0;
  const missions = profile?.missions_completed || 0;

  const hasAchievement = (id) => {
    if (earnedAchievements.includes(id)) return true;
    if (id === "first_mission" && missions >= 1) return true;
    if (id === "streak_7" && streak >= 7) return true;
    if (id === "streak_30" && streak >= 30) return true;
    if (id === "xp_500" && xp >= 500) return true;
    if (id === "xp_1000" && xp >= 1000) return true;
    if (id === "missions_10" && missions >= 10) return true;
    if (id === "social_1" && (profile?.referral_count || 0) >= 1) return true;
    return false;
  };

  const segmentAngle = 360 / DAILY_SPIN_REWARDS.length;

  return (
    <div className="min-h-screen p-4 md:p-6 space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-space font-bold gradient-text">Rewards & Achievements</h1>
        <p className="text-muted-foreground text-sm">Your hard work, rewarded</p>
      </motion.div>

      {/* Stats Strip */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total XP", value: (profile?.xp || 0).toLocaleString(), icon: "⚡" },
          { label: "Coins", value: profile?.coins || 0, icon: "🪙" },
          { label: "Referrals", value: profile?.referral_count || 0, icon: "👥" },
        ].map(s => (
          <div key={s.label} className="glass rounded-xl p-4 text-center">
            <p className="text-2xl mb-1">{s.icon}</p>
            <p className="text-xl font-bold gradient-text">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {["achievements", "spin", "referral"].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${activeTab === tab ? "gradient-purple-cyan text-white" : "glass-light hover:bg-secondary"}`}>
            {tab === "achievements" ? "🏆 Achievements" : tab === "spin" ? "🎰 Daily Spin" : "👥 Referral"}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "achievements" && (
          <motion.div key="ach" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {ACHIEVEMENTS.map((a, i) => {
                const earned = hasAchievement(a.id);
                return (
                  <motion.div key={a.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
                    className={`glass rounded-xl p-4 transition-all ${earned ? "neon-border-purple" : "opacity-50"}`}>
                    <div className={`text-4xl mb-3 ${earned ? "" : "grayscale"}`}>{a.icon}</div>
                    <h3 className="font-semibold text-sm">{a.title}</h3>
                    <p className="text-xs text-muted-foreground mb-2">{a.desc}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-primary font-bold">+{a.xp} XP</span>
                      {earned ? <span className="text-xs text-green-400 font-medium">✅ Earned</span> : <span className="text-xs text-muted-foreground">Locked</span>}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {activeTab === "spin" && (
          <motion.div key="spin" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="flex flex-col items-center">
            <div className="glass rounded-2xl p-8 text-center w-full max-w-md mx-auto">
              <h3 className="text-xl font-space font-bold gradient-text mb-2">Daily Spin Wheel</h3>
              <p className="text-muted-foreground text-sm mb-6">One spin per day — win amazing rewards!</p>

              {/* Wheel */}
              <div className="relative w-64 h-64 mx-auto mb-6">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-10 text-2xl">▼</div>
                <div className="w-full h-full rounded-full overflow-hidden border-4 border-primary/30 relative"
                  style={{ transform: `rotate(${spinAngle}deg)`, transition: spinning ? "transform 4s cubic-bezier(0.17,0.67,0.12,0.99)" : "none" }}>
                  {DAILY_SPIN_REWARDS.map((r, i) => (
                    <div key={i} className="absolute inset-0 flex items-center justify-start" style={{ transform: `rotate(${i * segmentAngle}deg)`, clipPath: "polygon(50% 50%, 100% 0, 100% 50%)", transformOrigin: "50% 50%" }}>
                      <div className={`w-full h-full bg-gradient-to-r ${r.color} opacity-90`} />
                    </div>
                  ))}
                  <div className="absolute inset-0 flex items-center justify-center z-10">
                    <div className="w-12 h-12 bg-background rounded-full border-4 border-primary/30 flex items-center justify-center">
                      <Star className="w-5 h-5 text-primary" />
                    </div>
                  </div>
                </div>
              </div>

              {spinResult && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="mb-4 glass-light rounded-xl p-4">
                  <p className="text-xl font-bold gradient-text">🎉 You won: {spinResult.label}!</p>
                </motion.div>
              )}

              <button onClick={handleSpin} disabled={spunToday || spinning} className="w-full gradient-purple-cyan text-white font-bold py-3 rounded-xl hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                {spinning ? <><RefreshCw className="w-5 h-5 animate-spin" /> Spinning...</> : spunToday ? "✅ Come back tomorrow!" : <><Star className="w-5 h-5" /> Spin Now!</>}
              </button>
            </div>
          </motion.div>
        )}

        {activeTab === "referral" && (
          <motion.div key="ref" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            <div className="glass rounded-2xl p-6 max-w-md">
              <div className="text-center mb-6">
                <div className="text-5xl mb-3">🎁</div>
                <h3 className="text-xl font-bold gradient-text">Invite Friends</h3>
                <p className="text-muted-foreground text-sm mt-1">Earn 100 XP for every friend who joins!</p>
              </div>
              <div className="glass-light rounded-xl p-4 mb-4">
                <p className="text-xs text-muted-foreground mb-1">Your Referral Code</p>
                <div className="flex items-center justify-between">
                  <p className="text-2xl font-space font-bold gradient-text tracking-widest">{profile?.referral_code || "LOADING..."}</p>
                  <button onClick={copyReferral} className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-all">
                    {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Link</>}
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center glass-light rounded-xl p-3">
                  <span className="text-sm text-muted-foreground">Friends Referred</span>
                  <span className="font-bold text-primary">{profile?.referral_count || 0}</span>
                </div>
                <div className="flex justify-between items-center glass-light rounded-xl p-3">
                  <span className="text-sm text-muted-foreground">XP from Referrals</span>
                  <span className="font-bold text-primary">{(profile?.referral_count || 0) * 100} XP</span>
                </div>
              </div>
              <div className="mt-4 glass-light rounded-xl p-3 border border-primary/20">
                <p className="text-xs text-muted-foreground"><span className="text-primary font-semibold">How it works:</span> Share your unique link. When a friend registers using your code, you both get 100 XP and 50 coins instantly. No fake accounts allowed!</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}