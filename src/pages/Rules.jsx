import { motion } from 'framer-motion';
import { Shield, Zap, Flame, Trophy, Users, AlertTriangle, Star, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

const RULES = [
  {
    icon: '⚡',
    title: 'XP Gain Rules',
    color: 'border-primary/30 bg-primary/5',
    headerColor: 'text-primary',
    items: [
      { icon: '📖', text: 'Complete Learning Book: +10 XP' },
      { icon: '❓', text: 'Complete MCQ Quiz (10Q): +5–20 XP based on score' },
      { icon: '✅', text: 'Complete True/False Quiz: +5–20 XP based on score' },
      { icon: '⚡', text: 'Complete Rapid Fire Quiz: +5–20 XP based on score' },
      { icon: '✏️', text: 'Complete Fill-in-the-Blank Quiz: +5–20 XP based on score' },
      { icon: '🎯', text: 'Full Mission (all 5 parts): Up to +100 XP' },
      { icon: '⏱️', text: 'Focus Timer Session: +1.5 XP per minute' },
      { icon: '🔥', text: 'Daily Streak: Bonus multiplier on daily XP' },
      { icon: '✔️', text: 'Daily Tasks Completion: +20–50 XP each' },
      { icon: '👥', text: 'Successful Referral: +100 XP per real user' },
    ]
  },
  {
    icon: '📉',
    title: 'Negative XP Rules',
    color: 'border-red-500/30 bg-red-500/5',
    headerColor: 'text-red-400',
    items: [
      { icon: '😴', text: 'Missing daily study goal: Streak resets to 0' },
      { icon: '❌', text: 'Skipping a study day: Lose streak bonuses' },
      { icon: '📉', text: 'Failed missions contribute 0 XP (no loss, but no gain)' },
      { icon: '⚠️', text: 'Multiple missed goals may trigger burnout warning' },
    ]
  },
  {
    icon: '🔥',
    title: 'Streak Rules',
    color: 'border-orange-500/30 bg-orange-500/5',
    headerColor: 'text-orange-400',
    items: [
      { icon: '✅', text: 'Study for at least 15 minutes to maintain streak' },
      { icon: '📅', text: 'Streaks reset after a missed day (no grace period)' },
      { icon: '🏆', text: 'Streak bonuses increase at 7, 30, 100 day milestones' },
      { icon: '🌟', text: 'Longest streak is permanently recorded on profile' },
    ]
  },
  {
    icon: '🏆',
    title: 'Leaderboard Rules',
    color: 'border-yellow-500/30 bg-yellow-500/5',
    headerColor: 'text-yellow-400',
    items: [
      { icon: '📊', text: 'Rankings are based on total XP accumulated' },
      { icon: '🌍', text: 'Global, Grade, Board, and Subject leaderboards exist' },
      { icon: '👑', text: 'World No.1 title goes to the user with highest XP' },
      { icon: '🔄', text: 'World No.1 transfers instantly when someone surpasses them' },
      { icon: '⏰', text: 'Rankings update in real-time' },
    ]
  },
  {
    icon: '👥',
    title: 'Referral Rules',
    color: 'border-green-500/30 bg-green-500/5',
    headerColor: 'text-green-400',
    items: [
      { icon: '✅', text: 'Referral bonus only triggers when invitee completes onboarding' },
      { icon: '🚫', text: 'Self-referrals are strictly prohibited' },
      { icon: '🤖', text: 'Fake accounts are automatically detected and removed' },
      { icon: '💎', text: 'No limit on valid referrals — invite as many as you want!' },
      { icon: '🎁', text: 'Invitee gets +50 XP bonus on signup' },
    ]
  },
  {
    icon: '🛡️',
    title: 'Anti-Cheat Rules',
    color: 'border-blue-500/30 bg-blue-500/5',
    headerColor: 'text-blue-400',
    items: [
      { icon: '🤖', text: 'Bots and automated answers are prohibited' },
      { icon: '🔒', text: 'One account per person — duplicate accounts will be banned' },
      { icon: '⚖️', text: 'XP manipulation attempts result in permanent ban' },
      { icon: '👁️', text: 'Unusual activity patterns are automatically monitored' },
      { icon: '✉️', text: 'All accounts must be email-verified to participate' },
    ]
  },
  {
    icon: '📅',
    title: 'Daily Mission Rules',
    color: 'border-purple-500/30 bg-purple-500/5',
    headerColor: 'text-purple-400',
    items: [
      { icon: '🆕', text: 'Daily tasks refresh every 24 hours at midnight' },
      { icon: '⏰', text: 'Expired tasks cannot be completed for rewards' },
      { icon: '📋', text: '5 unique tasks are generated each day per user' },
      { icon: '🎯', text: 'Task difficulty scales with your current level' },
      { icon: '🔄', text: 'Uncompleted tasks expire and cannot be carried over' },
    ]
  },
];

const RANKS = [
  { name: 'Bronze', icon: '🏅', req: '0–499 XP', desc: 'Starting rank for all new sprinters' },
  { name: 'Silver', icon: '🥈', req: '500–1499 XP', desc: 'Consistent learners building momentum' },
  { name: 'Gold', icon: '🥇', req: '1500–3499 XP', desc: 'Dedicated students with strong discipline' },
  { name: 'Diamond', icon: '💎', req: '3500+ XP', desc: 'Elite learners pushing the limit' },
  { name: 'World No.1', icon: '👑', req: 'Highest XP globally', desc: 'The singular champion of all of StudySprint' },
];

export default function Rules() {
  const [expanded, setExpanded] = useState({});

  const toggle = (i) => setExpanded(prev => ({ ...prev, [i]: !prev[i] }));

  return (
    <div className="p-4 lg:p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-space gradient-text">Rules & Rewards</h1>
        <p className="text-muted-foreground text-sm">Understanding the StudySprint system</p>
      </div>

      {/* Ranks Section */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-5 border border-yellow-500/20">
        <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-400" /> Ranks & Levels
        </h2>
        <div className="space-y-2">
          {RANKS.map((r, i) => (
            <div key={r.name} className={`flex items-center gap-3 p-3 rounded-xl ${r.name === 'World No.1' ? 'bg-yellow-500/10 border border-yellow-500/30' : 'bg-secondary/40'}`}>
              <span className="text-2xl">{r.icon}</span>
              <div className="flex-1">
                <div className="font-semibold text-foreground text-sm">{r.name}</div>
                <div className="text-xs text-muted-foreground">{r.desc}</div>
              </div>
              <span className="text-xs font-bold text-primary text-right">{r.req}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 p-3 bg-primary/5 rounded-xl border border-primary/15">
          <p className="text-xs text-muted-foreground">
            <span className="text-primary font-semibold">Levels</span>: Beginner → Focus Learner → Study Pro → Master → Legend (based on XP thresholds: 0, 500, 1500, 3500, 7500)
          </p>
        </div>
      </motion.div>

      {/* Rules Cards */}
      <div className="space-y-3">
        {RULES.map((section, i) => (
          <motion.div key={section.title} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            className={`glass rounded-2xl border ${section.color} overflow-hidden`}>
            <button onClick={() => toggle(i)} className="w-full flex items-center justify-between p-5">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{section.icon}</span>
                <h3 className={`font-bold ${section.headerColor}`}>{section.title}</h3>
              </div>
              {expanded[i] ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
            </button>
            {expanded[i] && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-5 pb-5 space-y-2 border-t border-border/30 pt-3">
                {section.items.map((item, j) => (
                  <div key={j} className="flex items-center gap-2.5 text-sm">
                    <span className="text-base flex-shrink-0">{item.icon}</span>
                    <span className="text-foreground">{item.text}</span>
                  </div>
                ))}
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Quick Reference */}
      <div className="glass rounded-2xl p-5 border border-accent/20">
        <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
          <Star className="w-4 h-4 text-accent" /> Quick XP Reference
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {[
            ['📖 Read Lesson', '+10 XP'],
            ['✅ Perfect Quiz', '+20 XP'],
            ['⏱️ 25min Timer', '+37 XP'],
            ['🎯 Full Mission', '+100 XP'],
            ['🔥 7-Day Streak', 'Bonus x1.5'],
            ['👥 Referral', '+100 XP'],
          ].map(([action, reward]) => (
            <div key={action} className="flex items-center justify-between p-2.5 bg-secondary/40 rounded-xl">
              <span className="text-xs text-muted-foreground">{action}</span>
              <span className="text-xs font-bold text-primary">{reward}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}