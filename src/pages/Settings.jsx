import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, User, Target, BookOpen, Save, LogOut, Check } from 'lucide-react';

const SUBJECTS = ['Mathematics', 'Science', 'Physics', 'Chemistry', 'Biology', 'English', 'Social Science', 'Computer Science', 'History', 'Geography', 'Economics', 'Hindi'];
const GRADES = Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`);
const BOARDS = ['CBSE', 'ICSE', 'State Board', 'IB', 'Other'];

export default function Settings() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  const load = async () => {
    const user = await base44.auth.me();
    const p = await base44.entities.UserProfile.filter({ created_by: user.email });
    if (p.length) {
      setProfile(p[0]);
      setForm(p[0]);
    }
    setLoading(false);
  };

  const save = async () => {
    if (!profile) return;
    setSaving(true);
    await base44.entities.UserProfile.update(profile.id, {
      username: form.username,
      grade: form.grade,
      school_board: form.school_board,
      daily_study_goal_minutes: form.daily_study_goal_minutes,
      daily_xp_target: form.daily_xp_target,
      daily_mission_target: form.daily_mission_target,
      subjects: form.subjects,
      pet_name: form.pet_name,
    });
    setProfile(prev => ({ ...prev, ...form }));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const addSubject = () => {
    if (!newSubject.trim() || form.subjects?.includes(newSubject.trim())) return;
    setForm(prev => ({ ...prev, subjects: [...(prev.subjects || []), newSubject.trim()] }));
    setNewSubject('');
  };

  const removeSubject = (s) => setForm(prev => ({ ...prev, subjects: prev.subjects?.filter(x => x !== s) || [] }));
  const toggleSubject = (s) => {
    const subjects = form.subjects || [];
    setForm(prev => ({ ...prev, subjects: subjects.includes(s) ? subjects.filter(x => x !== s) : [...subjects, s] }));
  };

  if (loading) return (
    <div className="flex items-center justify-center h-full p-8">
      <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-4 lg:p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-space gradient-text">Settings</h1>
        <p className="text-muted-foreground text-sm">Customize your StudySprint experience</p>
      </div>

      {/* Profile */}
      <div className="glass rounded-2xl p-5 border border-border/50 space-y-4">
        <h2 className="font-semibold text-foreground flex items-center gap-2"><User className="w-4 h-4 text-primary" /> Profile</h2>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Display Name</label>
            <input value={form.username || ''} onChange={e => setForm({ ...form, username: e.target.value })}
              className="w-full px-3 py-2.5 bg-secondary/50 border border-border rounded-xl text-foreground text-sm focus:outline-none focus:border-primary/60 transition-all" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Pet Name</label>
            <input value={form.pet_name || 'Sparky'} onChange={e => setForm({ ...form, pet_name: e.target.value })}
              className="w-full px-3 py-2.5 bg-secondary/50 border border-border rounded-xl text-foreground text-sm focus:outline-none focus:border-primary/60 transition-all" placeholder="Your pet's name" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Grade</label>
              <select value={form.grade || ''} onChange={e => setForm({ ...form, grade: e.target.value })}
                className="w-full px-3 py-2.5 bg-secondary/50 border border-border rounded-xl text-foreground text-sm focus:outline-none focus:border-primary/60">
                {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">School Board</label>
              <select value={form.school_board || ''} onChange={e => setForm({ ...form, school_board: e.target.value })}
                className="w-full px-3 py-2.5 bg-secondary/50 border border-border rounded-xl text-foreground text-sm focus:outline-none focus:border-primary/60">
                {BOARDS.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Goals */}
      <div className="glass rounded-2xl p-5 border border-border/50 space-y-4">
        <h2 className="font-semibold text-foreground flex items-center gap-2"><Target className="w-4 h-4 text-accent" /> Daily Goals</h2>
        {[
          { label: 'Daily Study Time', key: 'daily_study_goal_minutes', min: 15, max: 300, step: 15, unit: 'min' },
          { label: 'Daily XP Target', key: 'daily_xp_target', min: 50, max: 500, step: 25, unit: 'XP' },
          { label: 'Daily Missions', key: 'daily_mission_target', min: 1, max: 10, step: 1, unit: 'missions' },
        ].map(({ label, key, min, max, step, unit }) => (
          <div key={key}>
            <div className="flex justify-between mb-1.5">
              <label className="text-sm text-foreground">{label}</label>
              <span className="text-sm font-bold text-primary">{form[key] || 0} {unit}</span>
            </div>
            <input type="range" min={min} max={max} step={step} value={form[key] || min}
              onChange={e => setForm({ ...form, [key]: parseInt(e.target.value) })}
              className="w-full accent-primary cursor-pointer" />
          </div>
        ))}
      </div>

      {/* Subjects */}
      <div className="glass rounded-2xl p-5 border border-border/50 space-y-4">
        <h2 className="font-semibold text-foreground flex items-center gap-2"><BookOpen className="w-4 h-4 text-primary" /> Subjects</h2>
        <div className="grid grid-cols-3 gap-2">
          {SUBJECTS.map(s => (
            <button key={s} onClick={() => toggleSubject(s)}
              className={`py-2 px-2 rounded-lg text-xs font-medium text-left transition-all flex items-center gap-1.5 ${(form.subjects || []).includes(s) ? 'bg-primary/20 border border-primary/40 text-primary' : 'bg-secondary/50 text-muted-foreground hover:text-foreground'}`}>
              {(form.subjects || []).includes(s) && <Check className="w-3 h-3 flex-shrink-0" />}
              {s}
            </button>
          ))}
        </div>
        {/* Custom subjects */}
        {(form.subjects || []).filter(s => !SUBJECTS.includes(s)).map(s => (
          <div key={s} className="flex items-center gap-2 p-2 bg-accent/10 border border-accent/20 rounded-lg">
            <span className="text-xs text-accent flex-1">{s}</span>
            <button onClick={() => removeSubject(s)} className="text-muted-foreground hover:text-destructive text-xs">✕</button>
          </div>
        ))}
        <div className="flex gap-2">
          <input value={newSubject} onChange={e => setNewSubject(e.target.value)} onKeyDown={e => e.key === 'Enter' && addSubject()}
            placeholder="Add custom subject..." className="flex-1 text-xs px-3 py-2 bg-secondary/50 border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary/40" />
          <button onClick={addSubject} className="px-3 py-2 gradient-purple-cyan rounded-lg text-white text-xs font-semibold">Add</button>
        </div>
      </div>

      {/* Save */}
      <div className="flex gap-3">
        <button onClick={save} disabled={saving}
          className="flex-1 flex items-center justify-center gap-2 py-3 gradient-purple-cyan rounded-xl font-semibold text-white hover:opacity-90 transition-all disabled:opacity-50">
          {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : saved ? <><Check className="w-4 h-4" /> Saved!</> : <><Save className="w-4 h-4" /> Save Changes</>}
        </button>
        <button onClick={() => base44.auth.logout()}
          className="flex items-center gap-2 px-5 py-3 bg-destructive/10 border border-destructive/20 rounded-xl text-destructive font-semibold hover:bg-destructive/20 transition-all">
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </div>
  );
}