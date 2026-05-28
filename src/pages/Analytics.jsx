import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { Brain, TrendingUp, Clock, Target, Sparkles, AlertTriangle } from 'lucide-react';

const COLORS = ['hsl(263 90% 65%)', 'hsl(189 94% 43%)', 'hsl(330 90% 65%)', 'hsl(48 100% 60%)', 'hsl(142 76% 50%)'];

export default function Analytics() {
  const [profile, setProfile] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [missions, setMissions] = useState([]);
  const [aiInsights, setAiInsights] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  const load = async () => {
    const user = await base44.auth.me();
    const [p, s, m] = await Promise.all([
      base44.entities.UserProfile.filter({ created_by: user.email }),
      base44.entities.StudySession.filter({ user_email: user.email }, '-created_date', 30),
      base44.entities.Mission.filter({ created_by: user.email }, '-created_date', 50),
    ]);
    if (p.length) setProfile(p[0]);
    setSessions(s);
    setMissions(m);
    setLoading(false);
  };

  const getAIInsights = async () => {
    setLoadingInsights(true);
    const p = profile;
    const completedMissions = missions.filter(m => m.status === 'completed');
    const subjectStats = {};
    completedMissions.forEach(m => {
      subjectStats[m.subject] = (subjectStats[m.subject] || 0) + 1;
    });

    const insights = await base44.integrations.Core.InvokeLLM({
      prompt: `Analyze this student's study data and provide personalized AI insights:
      - Name: ${p?.username}
      - Grade: ${p?.grade}
      - Total XP: ${p?.xp}
      - Streak: ${p?.streak} days
      - Total study minutes: ${p?.total_study_minutes}
      - Missions completed: ${p?.missions_completed}
      - Subject performance: ${JSON.stringify(subjectStats)}
      - Sessions in last 30 days: ${sessions.length}
      
      Provide: 1) Weak subjects to focus on, 2) Study pattern analysis, 3) Burnout risk assessment, 4) Best study time recommendation, 5) Personalized action plan (3 specific steps).
      Be encouraging, specific, and use emojis. Keep each point to 1-2 sentences.`,
      response_json_schema: {
        type: "object",
        properties: {
          weak_subjects: { type: "array", items: { type: "string" } },
          study_pattern: { type: "string" },
          burnout_risk: { type: "string" },
          best_time: { type: "string" },
          action_plan: { type: "array", items: { type: "string" } },
          overall_score: { type: "number" },
          overall_message: { type: "string" }
        }
      }
    });
    setAiInsights(insights);
    setLoadingInsights(false);
  };

  // Prepare chart data
  const weeklyData = (profile?.weekly_xp || [0, 0, 0, 0, 0, 0, 0]).map((xp, i) => ({
    day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i], xp
  }));

  const subjectData = (() => {
    const map = {};
    missions.forEach(m => { if (m.status === 'completed') map[m.subject] = (map[m.subject] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  })();

  const sessionData = sessions.slice(0, 14).reverse().map((s, i) => ({
    session: i + 1,
    minutes: s.duration_minutes,
    xp: s.xp_earned,
  }));

  if (loading) return (
    <div className="flex items-center justify-center h-full p-8">
      <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-4 lg:p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-space gradient-text">Analytics</h1>
        <p className="text-muted-foreground text-sm">Your study performance insights</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Total Sessions', value: sessions.length, icon: Clock, color: 'text-primary' },
          { label: 'Avg Session', value: sessions.length ? `${Math.round(sessions.reduce((a, s) => a + s.duration_minutes, 0) / sessions.length)}min` : '0min', icon: Target, color: 'text-accent' },
          { label: 'Completed', value: missions.filter(m => m.status === 'completed').length, icon: TrendingUp, color: 'text-green-400' },
          { label: 'Subjects', value: new Set(missions.map(m => m.subject)).size, icon: Brain, color: 'text-pink-400' },
        ].map(({ label, value, icon: Icon, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="glass rounded-2xl p-4 border border-border/50">
            <Icon className={`w-5 h-5 ${color} mb-2`} />
            <div className="text-xl font-bold text-foreground">{value}</div>
            <div className="text-xs text-muted-foreground">{label}</div>
          </motion.div>
        ))}
      </div>

      {/* Weekly XP Chart */}
      <div className="glass rounded-2xl p-5 border border-border/50">
        <h3 className="font-semibold text-foreground mb-4">Weekly XP Progress</h3>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={weeklyData}>
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'hsl(215 20% 55%)' }} />
            <YAxis hide />
            <Tooltip contentStyle={{ background: 'hsl(222 47% 9%)', border: '1px solid hsl(222 47% 20%)', borderRadius: '12px', fontSize: '12px' }}
              formatter={(v) => [`${v} XP`, '']} />
            <Bar dataKey="xp" fill="url(#analyticsGrad)" radius={[4, 4, 0, 0]} />
            <defs>
              <linearGradient id="analyticsGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(263 90% 65%)" />
                <stop offset="100%" stopColor="hsl(189 94% 43%)" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Subject Distribution */}
      {subjectData.length > 0 && (
        <div className="glass rounded-2xl p-5 border border-border/50">
          <h3 className="font-semibold text-foreground mb-4">Subject Distribution</h3>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie data={subjectData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="value" paddingAngle={3}>
                  {subjectData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {subjectData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="text-sm text-foreground flex-1">{d.name}</span>
                  <span className="text-sm font-bold text-foreground">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Session History */}
      {sessionData.length > 0 && (
        <div className="glass rounded-2xl p-5 border border-border/50">
          <h3 className="font-semibold text-foreground mb-4">Study Sessions (Last 14)</h3>
          <ResponsiveContainer width="100%" height={130}>
            <LineChart data={sessionData}>
              <XAxis dataKey="session" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'hsl(215 20% 55%)' }} />
              <YAxis hide />
              <Tooltip contentStyle={{ background: 'hsl(222 47% 9%)', border: '1px solid hsl(222 47% 20%)', borderRadius: '12px', fontSize: '12px' }}
                formatter={(v, n) => [n === 'minutes' ? `${v} min` : `${v} XP`, n]} />
              <Line type="monotone" dataKey="minutes" stroke="hsl(263 90% 65%)" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="xp" stroke="hsl(189 94% 43%)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* AI Insights */}
      <div className="glass rounded-2xl p-5 border border-primary/20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-foreground">AI Insights</h3>
          </div>
          <button onClick={getAIInsights} disabled={loadingInsights}
            className="flex items-center gap-2 px-4 py-2 gradient-purple-cyan rounded-xl text-white text-xs font-semibold hover:opacity-90 transition-all disabled:opacity-50">
            {loadingInsights ? <><div className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" /> Analyzing...</> : <><Sparkles className="w-3 h-3" /> Get AI Insights</>}
          </button>
        </div>

        {aiInsights ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            {aiInsights.overall_message && (
              <div className="p-4 bg-primary/10 rounded-xl border border-primary/20">
                <p className="text-sm text-foreground font-medium">{aiInsights.overall_message}</p>
                {aiInsights.overall_score && (
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Performance Score:</span>
                    <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                      <div className="xp-bar h-full rounded-full" style={{ width: `${aiInsights.overall_score}%` }} />
                    </div>
                    <span className="text-xs font-bold text-primary">{aiInsights.overall_score}%</span>
                  </div>
                )}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {aiInsights.study_pattern && (
                <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                  <div className="text-xs font-bold text-blue-400 mb-1">📊 Study Pattern</div>
                  <p className="text-xs text-foreground">{aiInsights.study_pattern}</p>
                </div>
              )}
              {aiInsights.burnout_risk && (
                <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                  <div className="text-xs font-bold text-yellow-400 mb-1"><AlertTriangle className="w-3 h-3 inline mr-1" />Burnout Risk</div>
                  <p className="text-xs text-foreground">{aiInsights.burnout_risk}</p>
                </div>
              )}
              {aiInsights.best_time && (
                <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-xl">
                  <div className="text-xs font-bold text-green-400 mb-1">⏰ Best Study Time</div>
                  <p className="text-xs text-foreground">{aiInsights.best_time}</p>
                </div>
              )}
              {aiInsights.weak_subjects?.length > 0 && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                  <div className="text-xs font-bold text-red-400 mb-1">🎯 Focus Areas</div>
                  <div className="flex flex-wrap gap-1">
                    {aiInsights.weak_subjects.map(s => (
                      <span key={s} className="text-xs bg-red-500/20 text-red-300 px-2 py-0.5 rounded-full">{s}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {aiInsights.action_plan?.length > 0 && (
              <div className="p-4 bg-primary/5 border border-primary/15 rounded-xl">
                <div className="text-sm font-bold text-primary mb-2">🚀 Action Plan</div>
                {aiInsights.action_plan.map((step, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-foreground mb-1.5">
                    <span className="text-primary font-bold flex-shrink-0">{i + 1}.</span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <div className="text-center py-6 text-muted-foreground">
            <Brain className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Click "Get AI Insights" for personalized analysis</p>
          </div>
        )}
      </div>
    </div>
  );
}