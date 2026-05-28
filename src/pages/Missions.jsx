import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Plus, Sparkles, Trash2, ChevronRight, Check, Zap, Clock, Target, Star } from 'lucide-react';
import { toast } from 'sonner';

const SUBJECTS = ['Mathematics', 'Science', 'Physics', 'Chemistry', 'Biology', 'English', 'Social Science', 'Computer Science', 'History', 'Geography', 'Economics', 'Hindi'];

const SUBJECT_ICONS = {
  Mathematics: '🔢', Science: '🔬', Physics: '⚛️', Chemistry: '🧪', Biology: '🌿',
  English: '📝', 'Social Science': '🌍', 'Computer Science': '💻', History: '📜',
  Geography: '🗺️', Economics: '📊', Hindi: '🇮🇳',
};

const STATUS_CONFIG = {
  active: { label: 'In Progress', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20', dot: 'bg-blue-400' },
  completed: { label: 'Completed', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20', dot: 'bg-green-400' },
  failed: { label: 'Incomplete', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20', dot: 'bg-red-400' },
};

export default function Missions() {
  const [missions, setMissions] = useState([]);
  const [profile, setProfile] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genStep, setGenStep] = useState(0);
  const [form, setForm] = useState({ subject: '', chapter: '', topic: '' });
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  const GEN_STEPS = ['📚 Building your learning book...', '❓ Crafting MCQ questions...', '✅ Creating True/False quiz...', '⚡ Preparing Rapid Fire round...', '✏️ Generating Fill in the Blanks...'];

  useEffect(() => { load(); }, []);

  const load = async () => {
    const isAuth = await base44.auth.isAuthenticated();
    if (!isAuth) { navigate('/login'); return; }
    const user = await base44.auth.me();
    const [p, m] = await Promise.all([
      base44.entities.UserProfile.filter({ created_by: user.email }),
      base44.entities.Mission.filter({ created_by: user.email }, '-created_date', 50),
    ]);
    if (p.length) setProfile(p[0]);
    setMissions(m);
  };

  const generateMission = async () => {
    if (!form.subject || !form.topic) return;
    setGenerating(true);
    setGenStep(0);
    const user = await base44.auth.me();
    const grade = profile?.grade || 'Grade 8';

    const stepInterval = setInterval(() => setGenStep(s => Math.min(s + 1, 4)), 3000);

    const [learningContent, mcqData, tfData, rapidData, fillData] = await Promise.all([
      base44.integrations.Core.InvokeLLM({
        prompt: `Create an engaging, interactive learning book for ${grade} student on: ${form.subject} > ${form.chapter || form.topic} > ${form.topic}. 
Include: 
1) 🎯 Hook/Introduction - grab attention with a surprising fact or question
2) 📖 Core Concept - explain like a friendly tutor, step by step
3) 🌟 Real-world examples (2-3 relatable examples)
4) 📐 Key formulas/rules with breakdown (if applicable)
5) 💡 Pro Tips & Common Mistakes to avoid
6) 🔑 Summary & Key Takeaways
Use markdown with headers, bold, bullet points and emojis. Be exciting and student-friendly. Max 600 words.`,
      }),
      base44.integrations.Core.InvokeLLM({
        prompt: `Generate exactly 10 MCQ questions for ${grade} on "${form.topic}" (${form.subject}). Mix easy (3), medium (5), hard (2). Return valid JSON: {"questions":[{"q":"question text","options":["A) option","B) option","C) option","D) option"],"answer":"A","explanation":"why this is correct"}]}`,
        response_json_schema: { type: "object", properties: { questions: { type: "array", items: { type: "object", properties: { q: { type: "string" }, options: { type: "array", items: { type: "string" } }, answer: { type: "string" }, explanation: { type: "string" } } } } } }
      }),
      base44.integrations.Core.InvokeLLM({
        prompt: `Generate exactly 10 True/False questions for ${grade} on "${form.topic}" (${form.subject}). Mix true (5) and false (5). Return JSON: {"questions":[{"q":"statement","answer":true,"explanation":"explanation"}]}`,
        response_json_schema: { type: "object", properties: { questions: { type: "array", items: { type: "object", properties: { q: { type: "string" }, answer: { type: "boolean" }, explanation: { type: "string" } } } } } }
      }),
      base44.integrations.Core.InvokeLLM({
        prompt: `Generate exactly 10 rapid-fire short answer questions for ${grade} on "${form.topic}" (${form.subject}). Keep answers to 1-3 words. Return JSON: {"questions":[{"q":"question","answer":"short answer"}]}`,
        response_json_schema: { type: "object", properties: { questions: { type: "array", items: { type: "object", properties: { q: { type: "string" }, answer: { type: "string" } } } } } }
      }),
      base44.integrations.Core.InvokeLLM({
        prompt: `Generate exactly 10 fill-in-the-blank sentences for ${grade} on "${form.topic}" (${form.subject}). Use ___ for blank. Return JSON: {"questions":[{"q":"sentence with ___","answer":"word","hint":"helpful hint"}]}`,
        response_json_schema: { type: "object", properties: { questions: { type: "array", items: { type: "object", properties: { q: { type: "string" }, answer: { type: "string" }, hint: { type: "string" } } } } } }
      }),
    ]);

    clearInterval(stepInterval);

    const xp_reward = 50 + Math.floor(Math.random() * 50);
    const coins_reward = 20 + Math.floor(Math.random() * 30);

    const newMission = await base44.entities.Mission.create({
      user_email: user.email,
      subject: form.subject,
      chapter: form.chapter || form.topic,
      topic: form.topic,
      grade,
      status: 'active',
      xp_reward,
      coins_reward,
      learning_content: learningContent,
      mcq_questions: JSON.stringify(mcqData),
      tf_questions: JSON.stringify(tfData),
      rapid_fire_questions: JSON.stringify(rapidData),
      fill_blank_questions: JSON.stringify(fillData),
      completed_parts: [],
      score: 0,
    });

    setMissions(prev => [newMission, ...prev]);
    setShowCreate(false);
    setForm({ subject: '', chapter: '', topic: '' });
    setGenerating(false);
    toast.success(`Mission created! +${xp_reward} XP available 🚀`);
    navigate(`/mission/${newMission.id}`);
  };

  const deleteMission = async (id, e) => {
    e.stopPropagation();
    await base44.entities.Mission.delete(id);
    setMissions(prev => prev.filter(m => m.id !== id));
    toast.success('Mission deleted');
  };

  const filtered = missions.filter(m => filter === 'all' || m.status === filter);
  const completedCount = missions.filter(m => m.status === 'completed').length;
  const totalXP = missions.filter(m => m.status === 'completed').reduce((s, m) => s + (m.xp_reward || 0), 0);

  return (
    <div className="p-4 lg:p-6 max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-space gradient-text">Missions</h1>
          <p className="text-muted-foreground text-sm mt-1">AI-generated personalized learning quests</p>
        </div>
        <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-2 px-5 py-2.5 gradient-purple-cyan rounded-xl font-bold text-white shadow-lg hover:opacity-90 transition-all text-sm flex-shrink-0">
          <Plus className="w-4 h-4" /> New Mission
        </motion.button>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: Target, label: 'Total', value: missions.length, color: 'text-primary', bg: 'bg-primary/10' },
          { icon: Check, label: 'Completed', value: completedCount, color: 'text-green-400', bg: 'bg-green-500/10' },
          { icon: Zap, label: 'XP Earned', value: totalXP, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className={`glass rounded-xl p-3 border border-border/50 flex items-center gap-3`}>
            <div className={`w-9 h-9 ${bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <div>
              <p className={`text-lg font-bold ${color}`}>{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Create Mission Panel */}
      <AnimatePresence>
        {showCreate && (
          <motion.div initial={{ opacity: 0, y: -20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20, scale: 0.97 }}
            className="glass rounded-2xl p-6 border border-primary/30 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 gradient-purple-cyan rounded-lg flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-bold text-lg text-foreground">Generate AI Mission</h3>
                <span className="ml-auto text-xs text-muted-foreground">AI creates a full learning bundle for you</span>
              </div>

              {generating ? (
                <div className="text-center py-8 space-y-5">
                  <div className="relative w-20 h-20 mx-auto">
                    <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
                    <div className="absolute inset-0 border-4 border-t-primary rounded-full animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center text-2xl">🤖</div>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-primary animate-pulse">{GEN_STEPS[genStep]}</p>
                    <p className="text-xs text-muted-foreground mt-1">Building: Learning Book + MCQ + True/False + Rapid Fire + Fill Blanks</p>
                  </div>
                  <div className="flex justify-center gap-1.5">
                    {GEN_STEPS.map((_, i) => (
                      <div key={i} className={`h-1.5 w-8 rounded-full transition-all duration-500 ${i <= genStep ? 'gradient-purple-cyan' : 'bg-secondary'}`} />
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1.5 block font-medium">Subject *</label>
                      <select value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}
                        className="w-full px-3 py-2.5 bg-secondary/50 border border-border rounded-xl text-foreground text-sm focus:outline-none focus:border-primary/60 transition-all">
                        <option value="">Choose subject...</option>
                        {[...SUBJECTS, ...(profile?.subjects || []).filter(s => !SUBJECTS.includes(s))].map(s => (
                          <option key={s} value={s}>{SUBJECT_ICONS[s] || '📚'} {s}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1.5 block font-medium">Chapter <span className="opacity-50">(optional)</span></label>
                      <input value={form.chapter} onChange={e => setForm({ ...form, chapter: e.target.value })}
                        placeholder="e.g. Chapter 5, Unit 3" className="w-full px-3 py-2.5 bg-secondary/50 border border-border rounded-xl text-foreground text-sm focus:outline-none focus:border-primary/60 transition-all" />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1.5 block font-medium">Topic *</label>
                      <input value={form.topic} onChange={e => setForm({ ...form, topic: e.target.value })}
                        placeholder="e.g. Photosynthesis, Quadratic Equations"
                        className="w-full px-3 py-2.5 bg-secondary/50 border border-border rounded-xl text-foreground text-sm focus:outline-none focus:border-primary/60 transition-all" />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setShowCreate(false)} className="px-4 py-2.5 bg-secondary rounded-xl text-muted-foreground hover:text-foreground text-sm transition-all">
                      Cancel
                    </button>
                    <motion.button whileTap={{ scale: 0.97 }} onClick={generateMission} disabled={!form.subject || !form.topic}
                      className="flex items-center gap-2 px-6 py-2.5 gradient-purple-cyan rounded-xl text-white font-bold text-sm hover:opacity-90 transition-all disabled:opacity-40 shadow-lg">
                      <Sparkles className="w-4 h-4" /> Generate Full Mission Bundle
                    </motion.button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'all', label: `All (${missions.length})` },
          { id: 'active', label: `Active (${missions.filter(m => m.status === 'active').length})` },
          { id: 'completed', label: `Done (${completedCount})` },
        ].map(f => (
          <button key={f.id} onClick={() => setFilter(f.id)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${filter === f.id ? 'gradient-purple-cyan text-white shadow-lg' : 'bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Mission Cards */}
      <div className="space-y-3">
        <AnimatePresence>
          {filtered.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
              <div className="text-6xl mb-4">🚀</div>
              <h3 className="font-bold text-foreground mb-2">No missions yet!</h3>
              <p className="text-muted-foreground text-sm mb-4">Create your first AI-powered learning mission</p>
              <button onClick={() => setShowCreate(true)} className="px-5 py-2.5 gradient-purple-cyan rounded-xl text-white font-bold text-sm hover:opacity-90">
                Create Mission
              </button>
            </motion.div>
          ) : filtered.map((m, i) => {
            const s = STATUS_CONFIG[m.status] || STATUS_CONFIG.active;
            const parts = m.completed_parts?.length || 0;
            const pct = (parts / 5) * 100;
            const subjectIcon = SUBJECT_ICONS[m.subject] || '📚';
            return (
              <motion.div key={m.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => navigate(`/mission/${m.id}`)}
                className="glass rounded-2xl p-4 border border-border/40 hover:border-primary/40 cursor-pointer transition-all hover:scale-[1.01] group relative overflow-hidden">
                
                {/* Background glow on hover */}
                <div className="absolute inset-0 bg-gradient-to-r from-primary/0 to-primary/0 group-hover:from-primary/3 group-hover:to-accent/3 transition-all pointer-events-none rounded-2xl" />

                <div className="relative flex items-center gap-4">
                  {/* Subject Icon */}
                  <div className="w-14 h-14 bg-gradient-to-br from-primary/20 to-accent/10 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 border border-primary/20">
                    {subjectIcon}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-foreground text-sm truncate">{m.topic}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border flex items-center gap-1 flex-shrink-0 ${s.bg} ${s.color}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                        {s.label}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{m.subject} {m.chapter ? `• ${m.chapter}` : ''} • {m.grade}</p>
                    
                    {/* Progress bar */}
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 bg-secondary rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                          className={`h-full rounded-full ${m.status === 'completed' ? 'bg-green-400' : 'xp-bar'}`} />
                      </div>
                      <span className="text-xs text-muted-foreground flex-shrink-0 font-medium">{parts}/5</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <div className="text-right">
                      <div className="text-xs font-bold text-primary">+{m.xp_reward} XP</div>
                      <div className="text-xs text-yellow-400">+{m.coins_reward} 🪙</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={(e) => deleteMission(m.id, e)}
                        className="text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100 p-1">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}