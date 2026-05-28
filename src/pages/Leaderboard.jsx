import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Zap, Flame, Filter, Crown, Star, TrendingUp, Medal } from "lucide-react";

const GRADES = ["All Grades", ...Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`)];
const BOARDS = ["All Boards", "CBSE", "ICSE", "State Board", "IB", "Other"];

const RANK_CONFIG = {
  "World No.1": { bg: "from-yellow-400/20 to-orange-400/20", border: "border-yellow-400/40", text: "text-yellow-400", badge: "👑" },
  Diamond: { bg: "from-cyan-400/20 to-blue-400/20", border: "border-cyan-400/40", text: "text-cyan-400", badge: "💎" },
  Gold: { bg: "from-yellow-400/15 to-amber-400/15", border: "border-yellow-400/30", text: "text-yellow-400", badge: "🥇" },
  Silver: { bg: "from-slate-400/15 to-gray-400/15", border: "border-slate-400/30", text: "text-slate-300", badge: "🥈" },
  Bronze: { bg: "from-orange-600/15 to-amber-700/15", border: "border-orange-600/30", text: "text-orange-400", badge: "🥉" },
};

const LEVEL_THRESHOLDS = [0, 500, 1500, 3500, 7500, 15000];
function getLevel(xp) {
  let lvl = 0;
  for (let i = 0; i < LEVEL_THRESHOLDS.length - 1; i++) { if (xp >= LEVEL_THRESHOLDS[i]) lvl = i; }
  return lvl + 1;
}

function TopThreeCard({ user, rank, isMe }) {
  const rankConfig = RANK_CONFIG[user.rank] || RANK_CONFIG.Bronze;
  const sizes = { 1: 'w-20 h-20 text-4xl', 2: 'w-16 h-16 text-3xl', 3: 'w-16 h-16 text-3xl' };
  const heights = { 1: 'pt-0', 2: 'pt-8', 3: 'pt-8' };
  const medals = { 1: '👑', 2: '🥈', 3: '🥉' };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: rank * 0.1 }}
      className={`flex flex-col items-center ${heights[rank]}`}>
      <div className="relative mb-2">
        <div className={`${sizes[rank]} rounded-full bg-gradient-to-br ${rankConfig.bg} border-2 ${rankConfig.border} flex items-center justify-center font-black text-white ${isMe ? 'ring-4 ring-primary/50' : ''}`}
          style={{ boxShadow: rank === 1 ? '0 0 30px rgba(250,204,21,0.3)' : undefined }}>
          {(user.username || 'U')[0].toUpperCase()}
        </div>
        <div className="absolute -top-2 -right-1 text-xl">{medals[rank]}</div>
      </div>
      <p className={`font-bold text-sm text-center max-w-[80px] truncate ${isMe ? 'text-primary' : 'text-foreground'}`}>
        {user.username || 'Student'}{isMe ? ' (You)' : ''}
      </p>
      <div className={`text-xs font-bold ${rankConfig.text} flex items-center gap-0.5 mt-0.5`}>
        <Zap className="w-3 h-3" />{(user.xp || 0).toLocaleString()}
      </div>
      <div className="text-xs text-muted-foreground">{user.grade}</div>
    </motion.div>
  );
}

export default function Leaderboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ grade: "All Grades", board: "All Boards" });
  const [currentUser, setCurrentUser] = useState(null);
  const [myProfile, setMyProfile] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [tab, setTab] = useState('global'); // global | grade

  useEffect(() => {
    const load = async () => {
      const isAuth = await base44.auth.isAuthenticated();
      if (!isAuth) return;
      const user = await base44.auth.me();
      setCurrentUser(user);
      const allProfiles = await base44.entities.UserProfile.list("-xp", 200);
      const myP = allProfiles.find(p => p.created_by === user.email);
      setMyProfile(myP);
      // Auto-set grade filter for "my grade" tab
      if (myP?.grade) setFilter(f => ({ ...f, myGrade: myP.grade }));
      setUsers(allProfiles);
      setLoading(false);
    };
    load();

    const unsub = base44.entities.UserProfile.subscribe((event) => {
      if (event.type === "update" || event.type === "create") {
        setUsers(prev => {
          const exists = prev.find(u => u.id === event.id);
          const updated = exists
            ? prev.map(u => u.id === event.id ? event.data : u)
            : [...prev, event.data];
          return updated.sort((a, b) => (b.xp || 0) - (a.xp || 0));
        });
      }
    });
    return () => unsub();
  }, []);

  const allFiltered = users.filter(u => {
    if (filter.grade !== "All Grades" && u.grade !== filter.grade) return false;
    if (filter.board !== "All Boards" && u.school_board !== filter.board) return false;
    return true;
  });

  const gradeFiltered = myProfile?.grade ? users.filter(u => u.grade === myProfile.grade) : [];

  const displayed = tab === 'grade' ? gradeFiltered : allFiltered;
  const top3 = displayed.slice(0, 3);
  const rest = displayed.slice(3);
  const myRank = displayed.findIndex(u => u.created_by === currentUser?.email) + 1;
  const worldNo1 = users[0];

  return (
    <div className="min-h-full p-4 lg:p-6 max-w-3xl mx-auto space-y-5">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-space font-black gradient-text">Leaderboard</h1>
        <p className="text-muted-foreground text-sm mt-1 flex items-center gap-1.5">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse inline-block" />
          Live global rankings • {users.length} students competing
        </p>
      </motion.div>

      {/* World No.1 Hero Banner */}
      {worldNo1 && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
          className="relative overflow-hidden rounded-2xl p-[2px]"
          style={{ background: "linear-gradient(135deg, #ffd700, #ff8c00, #c026d3, #0891b2, #ffd700)", backgroundSize: "300% 300%", animation: "worldno1-rotate 3s linear infinite" }}>
          <div className="glass rounded-2xl p-5 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/5 to-orange-500/5 pointer-events-none" />
            <div className="relative flex items-center gap-4">
              <div className="relative flex-shrink-0">
                <div className="w-16 h-16 rounded-2xl gradient-purple-cyan flex items-center justify-center text-2xl font-black text-white shadow-lg">
                  {(worldNo1.username || "S")[0].toUpperCase()}
                </div>
                <div className="absolute -top-2 -right-2 text-2xl animate-bounce">👑</div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-xs font-black text-yellow-400 bg-yellow-400/10 border border-yellow-400/20 px-2.5 py-1 rounded-full uppercase tracking-wider">🌍 World No.1</span>
                  <span className="text-xs text-muted-foreground">{worldNo1.grade} • {worldNo1.school_board}</span>
                </div>
                <h3 className="text-xl font-space font-black text-yellow-300 truncate">{worldNo1.username}</h3>
                <div className="flex gap-4 mt-1">
                  <span className="flex items-center gap-1 text-sm font-bold text-primary"><Zap className="w-3.5 h-3.5" />{(worldNo1.xp || 0).toLocaleString()} XP</span>
                  <span className="flex items-center gap-1 text-sm font-bold text-orange-400"><Flame className="w-3.5 h-3.5" />{worldNo1.streak || 0} streak</span>
                  <span className="flex items-center gap-1 text-sm text-muted-foreground"><Trophy className="w-3.5 h-3.5" />{worldNo1.missions_completed || 0} missions</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* My Rank Card */}
      {myProfile && myRank > 0 && (
        <div className="glass neon-border-purple rounded-xl p-4 flex items-center gap-4">
          <div className="w-10 h-10 gradient-purple-cyan rounded-xl flex items-center justify-center font-black text-white">
            {(myProfile.username || 'U')[0].toUpperCase()}
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-foreground">{myProfile.username} <span className="text-primary">(You)</span></p>
            <p className="text-xs text-muted-foreground">{myProfile.grade} • {myProfile.school_board}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-black gradient-text">#{myRank}</div>
            <div className="text-xs text-primary font-bold">{(myProfile.xp || 0).toLocaleString()} XP</div>
          </div>
          <div className="text-right">
            <div className="text-lg">{RANK_CONFIG[myProfile.rank]?.badge || '🥉'}</div>
            <div className={`text-xs font-bold ${RANK_CONFIG[myProfile.rank]?.text || 'text-orange-400'}`}>{myProfile.rank}</div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'global', label: '🌍 Global' },
          { id: 'grade', label: `🏫 My Grade (${myProfile?.grade || '...'})`  },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${tab === t.id ? 'gradient-purple-cyan text-white shadow-lg' : 'bg-secondary/60 text-muted-foreground hover:text-foreground'}`}>
            {t.label}
          </button>
        ))}
        <button onClick={() => setShowFilters(!showFilters)}
          className="ml-auto flex items-center gap-1.5 px-3 py-2 bg-secondary/60 hover:bg-secondary rounded-xl text-sm text-muted-foreground hover:text-foreground transition-all">
          <Filter className="w-3.5 h-3.5" /> Filter
        </button>
      </div>

      {/* Filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="glass rounded-xl p-4 grid sm:grid-cols-2 gap-3 overflow-hidden">
            {[{ key: "grade", options: GRADES }, { key: "board", options: BOARDS }].map(({ key, options }) => (
              <select key={key} value={filter[key]} onChange={e => setFilter(f => ({ ...f, [key]: e.target.value }))}
                className="bg-secondary border border-border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-primary/50 text-foreground capitalize">
                {options.map(o => <option key={o}>{o}</option>)}
              </select>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top 3 Podium */}
      {!loading && top3.length >= 3 && (
        <div className="glass rounded-2xl p-6 border border-border/50">
          <h3 className="text-center text-sm font-bold text-muted-foreground mb-6 flex items-center justify-center gap-2">
            <Crown className="w-4 h-4 text-yellow-400" /> Top Champions
          </h3>
          <div className="flex items-end justify-center gap-4">
            <TopThreeCard user={top3[1]} rank={2} isMe={top3[1]?.created_by === currentUser?.email} />
            <TopThreeCard user={top3[0]} rank={1} isMe={top3[0]?.created_by === currentUser?.email} />
            <TopThreeCard user={top3[2]} rank={3} isMe={top3[2]?.created_by === currentUser?.email} />
          </div>
          <div className="flex items-end justify-center gap-4 mt-3">
            <div className="w-20 h-8 bg-slate-500/20 rounded-t-lg" />
            <div className="w-20 h-16 gradient-purple-cyan rounded-t-lg opacity-30" />
            <div className="w-20 h-6 bg-orange-500/20 rounded-t-lg" />
          </div>
        </div>
      )}

      {/* Full Leaderboard Table */}
      <div className="glass rounded-2xl border border-border/50 overflow-hidden">
        <div className="px-4 py-3 border-b border-border/50 flex items-center justify-between">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            {tab === 'grade' ? `${myProfile?.grade} Rankings` : 'Global Rankings'}
          </h3>
          <span className="text-xs text-muted-foreground">{displayed.length} students</span>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          </div>
        ) : displayed.length === 0 ? (
          <div className="text-center py-16">
            <Trophy className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="text-muted-foreground">No players found</p>
          </div>
        ) : (
          <div className="divide-y divide-border/20">
            {displayed.map((user, idx) => {
              const isMe = user.created_by === currentUser?.email;
              const rankCfg = RANK_CONFIG[user.rank] || RANK_CONFIG.Bronze;
              const isTop3 = idx < 3;
              return (
                <motion.div key={user.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.015 }}
                  className={`flex items-center gap-3 px-4 py-3.5 transition-all ${isMe ? "bg-primary/10 border-l-2 border-primary" : isTop3 ? "bg-secondary/20" : "hover:bg-secondary/10"}`}>
                  
                  {/* Rank Number */}
                  <div className="w-8 text-center flex-shrink-0">
                    {idx === 0 ? <span className="text-xl">👑</span>
                    : idx === 1 ? <span className="text-xl">🥈</span>
                    : idx === 2 ? <span className="text-xl">🥉</span>
                    : <span className={`text-sm font-black ${isMe ? 'text-primary' : 'text-muted-foreground'}`}>{idx + 1}</span>}
                  </div>

                  {/* Avatar */}
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black text-white flex-shrink-0 bg-gradient-to-br ${rankCfg.bg} border ${rankCfg.border}`}>
                    {(user.username || "S")[0].toUpperCase()}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className={`text-sm font-bold truncate ${isMe ? "text-primary" : "text-foreground"}`}>
                        {user.username || "Student"}{isMe && " (You)"}
                      </p>
                      <span className="text-sm flex-shrink-0">{rankCfg.badge}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{user.grade}</span>
                      <span>•</span>
                      <span className="text-orange-400 flex items-center gap-0.5"><Flame className="w-3 h-3" />{user.streak || 0}</span>
                      <span>•</span>
                      <span>{user.missions_completed || 0} missions</span>
                    </div>
                  </div>

                  {/* XP */}
                  <div className="text-right flex-shrink-0">
                    <div className={`text-sm font-black flex items-center gap-1 justify-end ${isTop3 ? 'gradient-text' : 'text-foreground'}`}>
                      <Zap className="w-3.5 h-3.5 text-primary" />
                      {(user.xp || 0).toLocaleString()}
                    </div>
                    <div className={`text-xs font-bold ${rankCfg.text}`}>Lv.{getLevel(user.xp || 0)}</div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Rank Guide */}
      <div className="glass rounded-2xl p-4 border border-border/50">
        <h4 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2"><Medal className="w-4 h-4 text-primary" /> Rank Thresholds</h4>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {[
            { rank: 'Bronze', xp: '0', ...RANK_CONFIG.Bronze },
            { rank: 'Silver', xp: '500', ...RANK_CONFIG.Silver },
            { rank: 'Gold', xp: '1,500', ...RANK_CONFIG.Gold },
            { rank: 'Diamond', xp: '3,500', ...RANK_CONFIG.Diamond },
            { rank: 'World No.1', xp: '7,500+', ...RANK_CONFIG['World No.1'] },
          ].map(({ rank, xp, badge, text, bg, border }) => (
            <div key={rank} className={`text-center p-2.5 rounded-xl bg-gradient-to-br ${bg} border ${border}`}>
              <div className="text-xl mb-1">{badge}</div>
              <div className={`text-xs font-bold ${text}`}>{rank}</div>
              <div className="text-xs text-muted-foreground">{xp} XP</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}