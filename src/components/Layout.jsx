import { Outlet, Link, useLocation } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Home, Zap, Trophy, BookOpen, Timer, BarChart3, Star, Gift, Menu, X, LogOut, Settings } from "lucide-react";

const navItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/missions", icon: BookOpen, label: "Missions" },
  { path: "/timer", icon: Timer, label: "Sprint" },
  { path: "/leaderboard", icon: Trophy, label: "Ranks" },
  { path: "/analytics", icon: BarChart3, label: "Analytics" },
  { path: "/rewards", icon: Gift, label: "Rewards" },
  { path: "/rules", icon: Star, label: "Rules" },
];

export default function Layout() {
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const user = await base44.auth.me();
        const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
        if (profiles.length > 0) setProfile(profiles[0]);
      } catch {}
    };
    load();
  }, []);

  const xpToNextLevel = () => {
    const xp = profile?.xp || 0;
    const levels = [0, 500, 1500, 3000, 6000, 10000];
    for (let i = 0; i < levels.length - 1; i++) {
      if (xp < levels[i + 1]) return { current: xp - levels[i], needed: levels[i + 1] - levels[i], pct: ((xp - levels[i]) / (levels[i + 1] - levels[i])) * 100 };
    }
    return { current: xp, needed: xp, pct: 100 };
  };

  const lvl = xpToNextLevel();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 glass border-r border-border/50 z-30">
        <div className="p-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 gradient-purple-cyan rounded-xl flex items-center justify-center animate-pulse-glow">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-space font-bold gradient-text">StudySprint</span>
          </Link>
        </div>

        {/* Profile mini */}
        {profile && (
          <div className="mx-4 mb-4 glass-light rounded-xl p-3">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 gradient-purple-cyan rounded-full flex items-center justify-center text-white font-bold text-sm">
                {(profile.username || "U")[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{profile.username || "Student"}</p>
                <p className="text-xs text-primary">{profile.level || "Beginner"} • {profile.rank || "Bronze"}</p>
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{profile.xp || 0} XP</span>
                <span>{Math.round(lvl.pct)}%</span>
              </div>
              <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                <motion.div className="h-full xp-bar rounded-full" initial={{ width: 0 }} animate={{ width: `${lvl.pct}%` }} transition={{ duration: 1 }} />
              </div>
            </div>
            <div className="flex gap-3 mt-2 text-xs">
              <span className="text-neon-yellow">🔥 {profile.streak || 0} streak</span>
              <span className="text-neon-cyan">🪙 {profile.coins || 0}</span>
            </div>
          </div>
        )}

        <nav className="flex-1 px-4 space-y-1">
          {navItems.map(item => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group ${isActive ? "gradient-purple-cyan text-white shadow-lg" : "hover:bg-secondary/80 text-muted-foreground hover:text-foreground"}`}>
                <item.icon className={`w-5 h-5 ${isActive ? "text-white" : "group-hover:text-primary"}`} />
                <span className="font-medium text-sm">{item.label}</span>
                {isActive && <div className="ml-auto w-1.5 h-1.5 bg-white rounded-full" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-4">
          <button onClick={() => base44.auth.logout("/")} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-all w-full">
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 glass border-b border-border/50 px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 gradient-purple-cyan rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="font-space font-bold gradient-text">StudySprint</span>
        </Link>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 rounded-lg bg-secondary">
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 25 }}
            className="lg:hidden fixed inset-0 z-40 pt-14">
            <div className="absolute inset-0 bg-background/95 backdrop-blur-xl" onClick={() => setMobileOpen(false)} />
            <nav className="relative z-10 p-6 space-y-2">
              {navItems.map(item => (
                <Link key={item.path} to={item.path} onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location.pathname === item.path ? "gradient-purple-cyan text-white" : "bg-secondary/50 hover:bg-secondary text-foreground"}`}>
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              ))}
              <button onClick={() => base44.auth.logout("/")} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-secondary/50 text-muted-foreground w-full">
                <LogOut className="w-5 h-5" /><span className="font-medium">Logout</span>
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pt-14 lg:pt-0">
        <Outlet />
      </main>
    </div>
  );
}