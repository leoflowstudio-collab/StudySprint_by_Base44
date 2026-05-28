import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, CheckCircle, RefreshCw, Zap, Clock } from 'lucide-react';

const TASK_TEMPLATES = [
  { title: '🎯 Complete a Mission', desc: 'Finish any active mission', type: 'mission', xp: 50, coins: 20 },
  { title: '⏱️ 25-min Focus Sprint', desc: 'Complete one Pomodoro session', type: 'timer', xp: 30, coins: 15 },
  { title: '🔥 Keep Your Streak', desc: 'Study for at least 15 minutes', type: 'streak', xp: 25, coins: 10 },
  { title: '📚 Learn a New Topic', desc: 'Complete the learning section of a mission', type: 'learn', xp: 20, coins: 10 },
  { title: '❓ Take a Quiz', desc: 'Complete any quiz section', type: 'quiz', xp: 30, coins: 12 },
  { title: '🏆 Earn 50 XP Today', desc: 'Accumulate 50 XP in one day', type: 'xp', xp: 25, coins: 10 },
  { title: '⚡ Rapid Fire Challenge', desc: 'Complete a Rapid Fire quiz', type: 'rapid', xp: 35, coins: 15 },
  { title: '📖 Read and Summarize', desc: 'Complete 2 learning sections', type: 'learn2', xp: 40, coins: 18 },
];

export default function DailyTasks() {
  const [tasks, setTasks] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(null);

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  useEffect(() => { load(); }, []);

  const load = async () => {
    const user = await base44.auth.me();
    const p = await base44.entities.UserProfile.filter({ created_by: user.email });
    if (p.length) setProfile(p[0]);

    let existingTasks = await base44.entities.DailyTask.filter({ created_by: user.email, date: today });

    if (existingTasks.length === 0) {
      // Generate today's tasks
      const shuffled = [...TASK_TEMPLATES].sort(() => 0.5 - Math.random()).slice(0, 5);
      const created = await Promise.all(shuffled.map(t =>
        base44.entities.DailyTask.create({
          user_email: user.email,
          title: t.title,
          description: t.desc,
          xp_reward: t.xp,
          coins_reward: t.coins,
          task_type: t.type,
          completed: false,
          expires_at: tomorrow,
          date: today,
        })
      ));
      existingTasks = created;
    }

    setTasks(existingTasks);
    setLoading(false);
  };

  const completeTask = async (task) => {
    if (task.completed || completing) return;
    setCompleting(task.id);
    await base44.entities.DailyTask.update(task.id, { completed: true });
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, completed: true } : t));

    if (profile) {
      const newXp = (profile.xp || 0) + task.xp_reward;
      const newCoins = (profile.coins || 0) + task.coins_reward;
      await base44.entities.UserProfile.update(profile.id, {
        xp: newXp,
        coins: newCoins,
        today_xp: (profile.today_xp || 0) + task.xp_reward,
      });
      setProfile(prev => ({ ...prev, xp: newXp, coins: newCoins }));
    }
    setCompleting(null);
  };

  const completed = tasks.filter(t => t.completed).length;
  const pct = tasks.length ? (completed / tasks.length) * 100 : 0;

  return (
    <div className="p-4 lg:p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-space gradient-text">Daily Tasks</h1>
        <p className="text-muted-foreground text-sm">Complete tasks to earn bonus rewards</p>
      </div>

      {/* Progress */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-5 border border-primary/20">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-primary" />
            <span className="font-semibold text-foreground">Today's Progress</span>
          </div>
          <span className="text-sm font-bold text-primary">{completed}/{tasks.length} Done</span>
        </div>
        <div className="h-3 bg-secondary rounded-full overflow-hidden">
          <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1 }}
            className="xp-bar h-full rounded-full" />
        </div>
        <div className="flex items-center gap-2 mt-3">
          <Clock className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">Resets at midnight</span>
        </div>
      </motion.div>

      {/* Bonus Banner */}
      {completed === tasks.length && tasks.length > 0 && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="glass rounded-2xl p-4 border border-yellow-500/40 bg-yellow-500/5 text-center">
          <div className="text-3xl mb-1">🎉</div>
          <p className="font-bold text-yellow-400">All Daily Tasks Completed!</p>
          <p className="text-xs text-muted-foreground mt-1">Amazing work! Come back tomorrow for new challenges.</p>
        </motion.div>
      )}

      {/* Tasks */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="glass rounded-xl p-4 border border-border/50 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-secondary rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-secondary rounded w-40" />
                  <div className="h-2 bg-secondary rounded w-24" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <AnimatePresence>
          <div className="space-y-3">
            {tasks.map((task, i) => (
              <motion.div key={task.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                className={`glass rounded-xl p-4 border transition-all ${task.completed ? 'border-green-500/30 bg-green-500/5 opacity-70' : 'border-border/50 hover:border-primary/30 cursor-pointer hover:scale-[1.01]'}`}
                onClick={() => completeTask(task)}>
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0 transition-all ${task.completed ? 'bg-green-500/20' : 'bg-primary/10'}`}>
                    {task.completed ? '✅' : task.title.split(' ')[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={`font-semibold text-sm ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                      {task.title}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">{task.description}</div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs font-bold text-primary">+{task.xp_reward} XP</span>
                      <span className="text-xs text-yellow-400">+{task.coins_reward} 🪙</span>
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    {task.completed ? (
                      <CheckCircle className="w-6 h-6 text-green-400" />
                    ) : completing === task.id ? (
                      <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                    ) : (
                      <div className="w-6 h-6 border-2 border-border rounded-full hover:border-primary/60 transition-colors" />
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}

      {/* XP Summary */}
      {tasks.length > 0 && (
        <div className="glass rounded-2xl p-4 border border-border/50">
          <h3 className="text-sm font-semibold text-foreground mb-3">Task Rewards Summary</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="text-center p-3 bg-primary/10 rounded-xl">
              <div className="text-lg font-bold text-primary">{tasks.reduce((a, t) => a + t.xp_reward, 0)}</div>
              <div className="text-xs text-muted-foreground">Total XP Available</div>
            </div>
            <div className="text-center p-3 bg-yellow-500/10 rounded-xl">
              <div className="text-lg font-bold text-yellow-400">{tasks.filter(t => t.completed).reduce((a, t) => a + t.xp_reward, 0)}</div>
              <div className="text-xs text-muted-foreground">XP Earned Today</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}