import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const GRADES = Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`);
const BOARDS = ['CBSE', 'ICSE', 'State Board', 'IB', 'Other'];
const SUBJECTS = ['Mathematics', 'Science', 'Physics', 'Chemistry', 'Biology', 'English', 'Social Science', 'Computer Science', 'History', 'Geography', 'Economics', 'Hindi'];
const STYLES = [
  { id: 'fast', label: '⚡ Fast Learning', desc: 'Quick concepts' },
  { id: 'visual', label: '👁️ Visual Learning', desc: 'Diagrams & charts' },
  { id: 'revision', label: '🔄 Revision-Focused', desc: 'Review & practice' },
  { id: 'quiz', label: '❓ Quiz-Based', desc: 'Test yourself' },
  { id: 'interactive', label: '🎮 Interactive', desc: 'Hands-on learning' },
  { id: 'audio', label: '🎧 Audio Learning', desc: 'Listen & learn' },
  { id: 'competitive', label: '🏆 Competitive', desc: 'Beat others' },
];

function generateReferralCode(email) {
  return 'SS' + email.split('@')[0].toUpperCase().substring(0, 4) + Math.floor(1000 + Math.random() * 9000);
}

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState({
    username: '', grade: '', school_board: '',
    daily_study_goal_minutes: 60, daily_xp_target: 100, daily_mission_target: 3,
    subjects: [], study_styles: [],
  });

  const steps = [
    { title: 'What\'s your name?', subtitle: 'How should we call you?' },
    { title: 'Your Class & Board', subtitle: 'Help us personalize your content' },
    { title: 'Your Subjects', subtitle: 'Pick the subjects you study' },
    { title: 'Learning Style', subtitle: 'How do you learn best?' },
    { title: 'Daily Goals', subtitle: 'Set your daily targets' },
  ];

  const toggle = (arr, val) => arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val];

  const canNext = () => {
    if (step === 0) return data.username.trim().length >= 2;
    if (step === 1) return data.grade && data.school_board;
    if (step === 2) return data.subjects.length > 0;
    if (step === 3) return data.study_styles.length > 0;
    return true;
  };

  const handleFinish = async () => {
    setSaving(true);
    const user = await base44.auth.me();
    const referral_code = generateReferralCode(user.email);
    const searchParams = new URLSearchParams(window.location.search);
    const referred_by = searchParams.get('ref') || '';

    const existing = await base44.entities.UserProfile.filter({ created_by: user.email });
    const profileData = {
      ...data,
      xp: referred_by ? 50 : 0,
      coins: referred_by ? 20 : 0,
      level: 'Beginner',
      rank: 'Bronze',
      streak: 0,
      longest_streak: 0,
      missions_completed: 0,
      total_study_minutes: 0,
      achievements: [],
      avatar: 'wizard',
      theme: 'default',
      referral_code,
      referred_by,
      referral_count: 0,
      pet_name: 'Sparky',
      pet_level: 1,
      pet_mood: 'happy',
      today_xp: 0,
      today_minutes: 0,
      today_missions: 0,
      weekly_xp: [0, 0, 0, 0, 0, 0, 0],
      onboarding_complete: true,
      last_active_date: new Date().toISOString().split('T')[0],
    };

    if (existing.length > 0) {
      await base44.entities.UserProfile.update(existing[0].id, profileData);
    } else {
      await base44.entities.UserProfile.create(profileData);
    }

    // If referred, give bonus to referrer
    if (referred_by) {
      const referrers = await base44.entities.UserProfile.filter({ referral_code: referred_by });
      if (referrers.length > 0) {
        const r = referrers[0];
        await base44.entities.UserProfile.update(r.id, {
          xp: (r.xp || 0) + 100,
          coins: (r.coins || 0) + 50,
          referral_count: (r.referral_count || 0) + 1,
        });
      }
    }

    setSaving(false);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/3 w-80 h-80 bg-primary/8 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/3 w-80 h-80 bg-accent/8 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-lg z-10">
        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {steps.map((_, i) => (
            <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${i <= step ? 'gradient-purple-cyan' : 'bg-secondary'}`} />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }} className="glass neon-border-purple rounded-2xl p-8">
            
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 gradient-purple-cyan rounded-lg flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm text-muted-foreground">Step {step + 1} of {steps.length}</span>
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-1">{steps[step].title}</h2>
            <p className="text-muted-foreground mb-6">{steps[step].subtitle}</p>

            {step === 0 && (
              <input value={data.username} onChange={e => setData({ ...data, username: e.target.value })}
                placeholder="Enter your name..." autoFocus
                className="w-full py-3 px-4 bg-secondary/50 border border-border rounded-xl text-foreground placeholder-muted-foreground text-lg focus:outline-none focus:border-primary/60 transition-all" />
            )}

            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">Grade</label>
                  <div className="grid grid-cols-4 gap-2">
                    {GRADES.map(g => (
                      <button key={g} onClick={() => setData({ ...data, grade: g })}
                        className={`py-2 px-1 rounded-lg text-sm font-medium transition-all ${data.grade === g ? 'gradient-purple-cyan text-white' : 'bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground'}`}>
                        {g.replace('Grade ', '')}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">School Board</label>
                  <div className="grid grid-cols-3 gap-2">
                    {BOARDS.map(b => (
                      <button key={b} onClick={() => setData({ ...data, school_board: b })}
                        className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${data.school_board === b ? 'gradient-purple-cyan text-white' : 'bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground'}`}>
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="grid grid-cols-2 gap-2">
                {SUBJECTS.map(s => (
                  <button key={s} onClick={() => setData({ ...data, subjects: toggle(data.subjects, s) })}
                    className={`py-2 px-3 rounded-lg text-sm font-medium text-left transition-all flex items-center gap-2 ${data.subjects.includes(s) ? 'bg-primary/20 border border-primary/40 text-primary' : 'bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground'}`}>
                    {data.subjects.includes(s) && <Check className="w-3 h-3 flex-shrink-0" />}
                    {s}
                  </button>
                ))}
              </div>
            )}

            {step === 3 && (
              <div className="grid grid-cols-1 gap-2">
                {STYLES.map(s => (
                  <button key={s.id} onClick={() => setData({ ...data, study_styles: toggle(data.study_styles, s.id) })}
                    className={`py-3 px-4 rounded-xl text-left transition-all flex items-center justify-between ${data.study_styles.includes(s.id) ? 'bg-primary/20 border border-primary/40' : 'bg-secondary/50 hover:bg-secondary'}`}>
                    <div>
                      <div className={`font-medium ${data.study_styles.includes(s.id) ? 'text-primary' : 'text-foreground'}`}>{s.label}</div>
                      <div className="text-xs text-muted-foreground">{s.desc}</div>
                    </div>
                    {data.study_styles.includes(s.id) && <Check className="w-4 h-4 text-primary" />}
                  </button>
                ))}
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                {[
                  { label: '⏱️ Daily Study Time', key: 'daily_study_goal_minutes', min: 15, max: 300, step: 15, unit: 'min' },
                  { label: '⚡ Daily XP Target', key: 'daily_xp_target', min: 50, max: 500, step: 25, unit: 'XP' },
                  { label: '🎯 Daily Missions', key: 'daily_mission_target', min: 1, max: 10, step: 1, unit: 'missions' },
                ].map(({ label, key, min, max, step: s, unit }) => (
                  <div key={key}>
                    <div className="flex justify-between mb-2">
                      <label className="text-sm font-medium text-foreground">{label}</label>
                      <span className="text-sm font-bold text-primary">{data[key]} {unit}</span>
                    </div>
                    <input type="range" min={min} max={max} step={s} value={data[key]}
                      onChange={e => setData({ ...data, [key]: parseInt(e.target.value) })}
                      className="w-full accent-primary cursor-pointer" />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>{min} {unit}</span><span>{max} {unit}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-between mt-6">
          <button onClick={() => setStep(s => s - 1)} disabled={step === 0}
            className="flex items-center gap-2 px-5 py-2.5 bg-secondary rounded-xl text-muted-foreground hover:text-foreground transition-all disabled:opacity-30">
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
          {step < steps.length - 1 ? (
            <button onClick={() => setStep(s => s + 1)} disabled={!canNext()}
              className="flex items-center gap-2 px-6 py-2.5 gradient-purple-cyan rounded-xl font-semibold text-white hover:opacity-90 transition-all disabled:opacity-40">
              Next <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={handleFinish} disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 gradient-purple-cyan rounded-xl font-semibold text-white hover:opacity-90 transition-all disabled:opacity-50">
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : '🚀'} Let's Go!
            </button>
          )}
        </div>
      </div>
    </div>
  );
}