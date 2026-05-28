import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Gift, Copy, Share2, Users, Zap, Check, ExternalLink } from 'lucide-react';

export default function Referral() {
  const [profile, setProfile] = useState(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  const load = async () => {
    const user = await base44.auth.me();
    const p = await base44.entities.UserProfile.filter({ created_by: user.email });
    if (p.length) setProfile(p[0]);
    setLoading(false);
  };

  const referralLink = `${window.location.origin}/register?ref=${profile?.referral_code || ''}`;

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareWhatsApp = () => {
    const msg = encodeURIComponent(`🚀 Join me on StudySprint - the AI-powered study platform that makes learning fun and competitive! Use my code: ${profile?.referral_code} and get 50 XP bonus! ${referralLink}`);
    window.open(`https://wa.me/?text=${msg}`, '_blank');
  };

  const shareTwitter = () => {
    const msg = encodeURIComponent(`🎮 Studying is now actually fun! Join me on @StudySprint - AI missions, live leaderboards & gamified XP system. Use my code for bonus XP! 🏆 ${referralLink}`);
    window.open(`https://twitter.com/intent/tweet?text=${msg}`, '_blank');
  };

  if (loading) return (
    <div className="flex items-center justify-center h-full p-8">
      <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-4 lg:p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-space gradient-text">Referral Program</h1>
        <p className="text-muted-foreground text-sm">Invite friends and earn XP together</p>
      </div>

      {/* Hero Card */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-6 border border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5 text-center">
        <div className="text-5xl mb-3 animate-float">🎁</div>
        <h2 className="text-xl font-bold text-foreground mb-2">Invite Friends, Earn More!</h2>
        <p className="text-muted-foreground text-sm max-w-sm mx-auto">For every friend who joins with your code, you earn <span className="text-primary font-bold">+100 XP</span> and <span className="text-yellow-400 font-bold">+50 🪙</span>. They get a <span className="text-green-400 font-bold">+50 XP bonus</span> too!</p>
      </motion.div>

      {/* Referral Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Friends Invited', value: profile?.referral_count || 0, icon: '👥', color: 'text-primary' },
          { label: 'XP from Referrals', value: (profile?.referral_count || 0) * 100, icon: '⚡', color: 'text-yellow-400' },
          { label: 'Coins Earned', value: (profile?.referral_count || 0) * 50, icon: '🪙', color: 'text-yellow-500' },
        ].map(({ label, value, icon, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}
            className="glass rounded-2xl p-4 text-center border border-border/50">
            <div className="text-2xl mb-1">{icon}</div>
            <div className={`text-xl font-bold ${color}`}>{value}</div>
            <div className="text-xs text-muted-foreground">{label}</div>
          </motion.div>
        ))}
      </div>

      {/* Your Code */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="glass rounded-2xl p-5 border border-yellow-500/20">
        <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
          <Zap className="w-4 h-4 text-yellow-400" /> Your Referral Code
        </h3>
        <div className="flex items-center gap-3 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
          <span className="text-2xl font-bold font-space tracking-widest text-yellow-400 flex-1 text-center">{profile?.referral_code || 'Loading...'}</span>
          <button onClick={copyLink} className="p-2 bg-yellow-500/20 hover:bg-yellow-500/30 rounded-lg transition-all">
            {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-yellow-400" />}
          </button>
        </div>
      </motion.div>

      {/* Referral Link */}
      <div className="glass rounded-2xl p-5 border border-border/50">
        <h3 className="font-semibold text-foreground mb-3">Invite Link</h3>
        <div className="flex items-center gap-2 p-3 bg-secondary/50 rounded-xl border border-border">
          <span className="text-xs text-muted-foreground flex-1 truncate">{referralLink}</span>
          <button onClick={copyLink} className="flex items-center gap-1 px-3 py-1.5 gradient-purple-cyan rounded-lg text-white text-xs font-semibold hover:opacity-90 transition-all flex-shrink-0">
            {copied ? <><Check className="w-3 h-3" /> Copied!</> : <><Copy className="w-3 h-3" /> Copy</>}
          </button>
        </div>
      </div>

      {/* Share Buttons */}
      <div className="space-y-3">
        <h3 className="font-semibold text-foreground">Share Via</h3>
        <div className="grid grid-cols-1 gap-2">
          <button onClick={shareWhatsApp}
            className="flex items-center gap-3 px-5 py-3 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 font-semibold hover:bg-green-500/20 transition-all">
            <span className="text-xl">📱</span> Share on WhatsApp
          </button>
          <button onClick={shareTwitter}
            className="flex items-center gap-3 px-5 py-3 bg-sky-500/10 border border-sky-500/20 rounded-xl text-sky-400 font-semibold hover:bg-sky-500/20 transition-all">
            <span className="text-xl">𝕏</span> Share on X (Twitter)
          </button>
          <button onClick={copyLink}
            className="flex items-center gap-3 px-5 py-3 bg-secondary/50 border border-border rounded-xl text-foreground font-semibold hover:bg-secondary transition-all">
            <Share2 className="w-5 h-5 text-primary" /> Copy & Share Link
          </button>
        </div>
      </div>

      {/* How it Works */}
      <div className="glass rounded-2xl p-5 border border-border/50">
        <h3 className="font-semibold text-foreground mb-4">How It Works</h3>
        <div className="space-y-3">
          {[
            { step: 1, text: 'Share your referral code or link with friends', icon: '🔗' },
            { step: 2, text: 'Friend signs up using your referral code', icon: '✅' },
            { step: 3, text: 'They complete onboarding and verify email', icon: '📧' },
            { step: 4, text: 'You get +100 XP & +50 🪙 instantly!', icon: '🎉' },
          ].map(({ step, text, icon }) => (
            <div key={step} className="flex items-center gap-3">
              <div className="w-8 h-8 gradient-purple-cyan rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0">{step}</div>
              <span className="text-sm text-muted-foreground">{icon} {text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}