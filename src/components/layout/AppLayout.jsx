import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, Zap, Trophy, BookOpen, Timer, BarChart3, 
  Star, Settings, Menu, LogOut, Gift, Shield, X
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Outlet } from 'react-router-dom';

const navItems = [
  { icon: Home, label: 'Dashboard', path: '/' },
  { icon: BookOpen, label: 'Missions', path: '/missions' },
  { icon: Timer, label: 'Focus Timer', path: '/timer' },
  { icon: Trophy, label: 'Leaderboard', path: '/leaderboard' },
  { icon: BarChart3, label: 'Analytics', path: '/analytics' },
  { icon: Star, label: 'Daily Tasks', path: '/daily-tasks' },
  { icon: Gift, label: 'Referral', path: '/referral' },
  { icon: Shield, label: 'Rules', path: '/rules' },
];

export default function AppLayout() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const user = await base44.auth.me();
        const p = await base44.entities.UserProfile.filter({ created_by: user.email });
        if (p.length) setProfile(p[0]);
      } catch {}
    };
    loadProfile();
  }, []);

  const xpPct = (() => {
    const xp = profile?.xp || 0;
    const thresholds = [0, 500, 1500, 3500, 7500, 15000];
    let lvl = 0;
    for (let i = 0; i < thresholds.length - 1; i++) { if (xp >= thresholds[i]) lvl = i; }
    const current = thresholds[lvl] || 0;
    const next = thresholds[lvl + 1] || (xp + 1000);
    return Math.min(((xp - current) / (next - current)) * 100, 100);
  })();

  const isWorldNo1 = profile?.rank === 'World No.1';

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-border/50">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 gradient-purple-cyan rounded-xl flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-space font-bold gradient-text">StudySprint</span>
        </Link>
      </div>

      {profile && (
        <div className={`mx-3 mt-4 p-3 rounded-xl glass-light ${isWorldNo1 ? 'world-no1-border' : ''}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 gradient-purple-cyan rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {(profile.username || 'U')[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1">
                {isWorldNo1 && <span className="text-yellow-400 text-xs">👑</span>}
                <span className="font-semibold text-sm text-foreground truncate">{profile.username || 'Sprinter'}</span>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-xs text-yellow-400 font-bold">⚡ {profile.xp || 0}</span>
                <span className="text-xs text-muted-foreground">•</span>
                <span className="text-xs text-orange-400">🔥 {profile.streak || 0}</span>
              </div>
            </div>
          </div>
          <div className="mt-2.5">
            <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
              <div className="xp-bar h-full rounded-full transition-all duration-500" style={{ width: `${xpPct}%` }} />
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ icon: Icon, label, path }) => {
          const active = location.pathname === path || (path !== '/' && location.pathname.startsWith(path));
          return (
            <Link key={path} to={path} onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${active ? 'gradient-purple-cyan text-white shadow-lg' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}>
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="font-medium text-sm">{label}</span>
              {active && <div className="ml-auto w-1.5 h-1.5 bg-white/70 rounded-full" />}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border/50 space-y-0.5">
        <Link to="/settings" onClick={() => setMobileOpen(false)} 
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-muted-foreground hover:bg-secondary hover:text-foreground transition-all ${location.pathname === '/settings' ? 'gradient-purple-cyan text-white' : ''}`}>
          <Settings className="w-4 h-4" />
          <span className="text-sm font-medium">Settings</span>
        </Link>
        <button onClick={() => base44.auth.logout()} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all">
          <LogOut className="w-4 h-4" />
          <span className="text-sm font-medium">Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-60 flex-col bg-sidebar border-r border-border/50 flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
            <motion.aside initial={{ x: -240 }} animate={{ x: 0 }} exit={{ x: -240 }} transition={{ type: 'spring', damping: 25 }}
              className="fixed left-0 top-0 bottom-0 w-60 bg-sidebar border-r border-border/50 z-50 lg:hidden overflow-y-auto">
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-border/50 bg-sidebar flex-shrink-0">
          <button onClick={() => setMobileOpen(true)} className="text-muted-foreground hover:text-foreground transition-colors p-1">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-primary" />
            <span className="font-space font-bold gradient-text text-sm">StudySprint</span>
          </div>
          <div className="flex items-center gap-1 text-xs font-bold text-yellow-400">
            <span>⚡</span><span>{profile?.xp || 0}</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}