import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Zap, Flame, Trophy, BookOpen, Timer, Plus, TrendingUp, Star } from 'lucide-react';
import StatsCard from '@/components/dashboard/StatsCard';
import PetCompanion from '@/components/dashboard/PetCompanion';
import WeeklyChart from '@/components/dashboard/WeeklyChart';
import { getLevelInfo, getRankFromXP } from '@/lib/rankUtils';

export default function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [missions, setMissions] = useState([]);
  const [dailyTasks, setDailyTasks] = useState([]);
  const [quote, setQuote] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const isAuth = await base44.auth.isAuthenticated();
    if (!isAuth) { navigate('/login'); return; }
    const user = await base44.auth.me();
    const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
    if (!profiles.length || !profiles[0].onboarding_complete) {
      navigate('/onboarding');
      return;
    }
    const p = profiles[0];
    
    // Check daily reset
    const today = new Date().toISOString().split('T')[0];
    if (p.last_active_date !== today) {
      const yesterday = p.last_active_date;
      const dayDiff = yesterday ? Math.floor((new Date(today) - new Date(yesterday)) / 86400000) : 999;
      const newStreak = dayDiff === 1 ? (p.streak || 0) + 1 : (dayDiff === 0 ? p.streak : 0);
      const weeklyXp = [...(p.weekly_xp || [0, 0, 0, 0, 0, 0, 0])];
      const dayIdx = new Date().getDay(); // 0=sun
      const adjustedIdx = dayIdx === 0 ? 6 : dayIdx - 1;
      weeklyXp[adjustedIdx] = 0;
      
      const updatedP = await base44.entities.UserProfile.update(p.id, {
        last_active_date: today, streak: newStreak,
        longest_streak: Math.max(newStreak, p.longest_streak || 0),
        today_xp: 0, today_minutes: 0, today_missions: 0,
        weekly_xp: weeklyXp,
        rank: getRankFromXP(p.xp || 0),
        pet_mood: newStreak > 0 ? 'happy' : 'sad',
      });
      setProfile({ ...p, ...updatedP, streak: newStreak });
    } else {
      setProfile(p);
    }

    // Load missions
    const m = await base44.entities.Mission.filter({ created_by: user.email, status: 'active' }, '-created_date', 5);
    setMissions(m);

    // Load daily tasks
    const dt = await base44.entities.DailyTask.filter({ created_by: user.email, date: today });
    setDailyTasks(dt);

    setLoading(false);
    fetchQuote(p);
  };

  const fetchQuote = async (p) => {
    const name = p?.username || 'student';
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Generate ONE short (max 12 words) motivational quote for student ${name} with ${p?.streak || 0} day streak. Return just the quote, no attribution.`,
    });
    setQuote(res);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <div className="w-12 h-12 gradient-purple-cyan rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
          <Zap className="w-7 h-7 text-white" />
        </div>
        <p className="text-muted-foreground text-sm">Loading your dashboard...</p>
      </div>
    </div>
  );

  const levelInfo = getLevelInfo(profile?.xp || 0);
  const todayXpPct = Math.min(((profile?.today_xp || 0) / (profile?.daily_xp_target || 100)) * 100, 100);
  const todayMinPct = Math.min(((profile?.today_minutes || 0) / (profile?.daily_study_goal_minutes || 60)) * 100, 100);
  const isWorldNo1 = profile?.rank === 'World No.1';

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            {isWorldNo1 && <span className="text-2xl animate-bounce">👑</span>}
            <h1 className="text-2xl font-bold font-space text-foreground">
              Hey, <span className="gradient-text">{profile?.username || 'Sprinter'}!</span>
            </h1>
          </div>
          <p className="text-muted-foreground text-sm mt-0.5">
            {isWorldNo1 ? '🌟 You are the World No.1!' : `${levelInfo.name} • ${profile?.grade || 'Student'}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="glass rounded-xl px-3 py-2 flex items-center gap-1.5 border border-yellow-500/20">
            <span className="text-yellow-400 text-sm">🪙</span>
            <span className="text-sm font-bold text-yellow-400">{profile?.coins || 0}</span>
          </div>
        </div>
      </motion.div>

      {/* AI Quote */}
      {quote && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          className="glass rounded-xl p-4 border border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5">
          <p className="text-sm text-center text-foreground font-medium italic">"{quote}"</p>
        </motion.div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatsCard icon="⚡" label="Total XP" value={profile?.xp?.toLocaleString() || '0'} sub={`Level ${levelInfo.lvl + 1}`} color="purple" delay={0.1} />
        <StatsCard icon="🔥" label="Day Streak" value={`${profile?.streak || 0} days`} sub={`Best: ${profile?.longest_streak || 0}`} color="yellow" delay={0.15} />
        <StatsCard icon="🎯" label="Missions Done" value={profile?.missions_completed || 0} sub="All time" color="cyan" delay={0.2} />
        <StatsCard icon="⏱️" label="Study Time" value={`${Math.round((profile?.total_study_minutes || 0) / 60)}h`} sub={`${profile?.total_study_minutes || 0} min total`} color="green" delay={0.25} />
      </div>

      {/* Level Progress */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="glass rounded-2xl p-5 border border-primary/20">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-primary" />
            <span className="font-semibold text-foreground">{levelInfo.name}</span>
            <span className="text-xs px-2 py-0.5 bg-primary/20 text-primary rounded-full">{profile?.rank || 'Bronze'}</span>
          </div>
          <span className="text-sm text-muted-foreground">{profile?.xp || 0} / {levelInfo.next} XP</span>
        </div>
        <div className="h-3 bg-secondary rounded-full overflow-hidden">
          <motion.div initial={{ width: 0 }} animate={{ width: `${levelInfo.pct}%` }} transition={{ duration: 1, delay: 0.5 }}
            className="xp-bar h-full rounded-full" />
        </div>
        <p className="text-xs text-muted-foreground mt-2">{Math.round(levelInfo.next - (profile?.xp || 0))} XP until next level</p>
      </motion.div>

      {/* Daily Goals */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
        className="glass rounded-2xl p-5 border border-border/50">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-accent" /> Today's Progress
        </h3>
        <div className="space-y-4">
          {[
            { label: 'XP Goal', value: profile?.today_xp || 0, target: profile?.daily_xp_target || 100, unit: 'XP', pct: todayXpPct, color: 'from-primary to-accent' },
            { label: 'Study Time', value: profile?.today_minutes || 0, target: profile?.daily_study_goal_minutes || 60, unit: 'min', pct: todayMinPct, color: 'from-green-500 to-cyan-400' },
            { label: 'Missions', value: profile?.today_missions || 0, target: profile?.daily_mission_target || 3, unit: 'done', pct: Math.min(((profile?.today_missions || 0) / (profile?.daily_mission_target || 3)) * 100, 100), color: 'from-yellow-400 to-orange-400' },
          ].map(({ label, value, target, unit, pct, color }) => (
            <div key={label}>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-semibold text-foreground">{value}/{target} {unit}</span>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, delay: 0.4 }}
                  className={`h-full rounded-full bg-gradient-to-r ${color}`} />
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Weekly Chart */}
        <div className="lg:col-span-2">
          <WeeklyChart weeklyXp={profile?.weekly_xp || []} />
        </div>

        {/* Pet */}
        <PetCompanion profile={profile} />
      </div>

      {/* Active Missions */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-primary" /> Active Missions
          </h3>
          <button onClick={() => navigate('/missions')} className="text-xs text-primary hover:text-primary/80 transition-colors font-medium">View All →</button>
        </div>
        {missions.length > 0 ? (
          <div className="space-y-2">
            {missions.slice(0, 3).map((m, i) => (
              <motion.div key={m.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 * i }}
                onClick={() => navigate(`/mission/${m.id}`)}
                className="glass rounded-xl p-4 border border-border/50 hover:border-primary/30 cursor-pointer transition-all hover:scale-[1.01] flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-lg flex-shrink-0">
                  📚
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-foreground text-sm truncate">{m.topic}</div>
                  <div className="text-xs text-muted-foreground">{m.subject} • {m.chapter}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-xs font-bold text-primary">+{m.xp_reward} XP</span>
                  <span className="text-xs text-yellow-400">+{m.coins_reward} 🪙</span>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="glass rounded-xl p-8 border border-dashed border-border/50 text-center">
            <div className="text-3xl mb-2">🚀</div>
            <p className="text-muted-foreground text-sm">No missions yet. Generate your first mission!</p>
            <button onClick={() => navigate('/missions')} className="mt-3 px-4 py-2 gradient-purple-cyan rounded-lg text-white text-sm font-semibold hover:opacity-90 transition-all">
              Start Mission
            </button>
          </div>
        )}
      </motion.div>

      {/* Start Sprint FAB */}
      <div className="fixed bottom-6 right-6 lg:bottom-8 lg:right-8 z-30">
        <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.8, type: 'spring' }}
          onClick={() => navigate('/timer')}
          className="flex items-center gap-2 px-5 py-3 gradient-purple-cyan rounded-full font-bold text-white shadow-lg hover:opacity-90 transition-all hover:scale-105 active:scale-95 animate-glow-pulse">
          <Timer className="w-4 h-4" />
          Start Sprint
        </motion.button>
      </div>
    </div>
  );
}