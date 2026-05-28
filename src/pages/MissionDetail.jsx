import { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Check, X, Zap, Trophy, Star, Clock, Target, BookOpen, HelpCircle, Flame, Award } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { toast } from 'sonner';

const TABS = [
  { id: 'learn', label: 'Learn', icon: '📖', desc: 'Study the material' },
  { id: 'mcq', label: 'MCQ', icon: '🎯', desc: '10 questions' },
  { id: 'tf', label: 'True/False', icon: '✅', desc: '10 statements' },
  { id: 'rapid', label: 'Rapid Fire', icon: '⚡', desc: 'Speed quiz' },
  { id: 'fill', label: 'Fill Blanks', icon: '✏️', desc: 'Complete sentences' },
];

function XPBurst({ amount }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.5, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.5, y: -40 }}
      className="fixed top-24 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
      <div className="gradient-purple-cyan rounded-2xl px-8 py-4 shadow-2xl flex items-center gap-3">
        <Zap className="w-6 h-6 text-white animate-bounce" />
        <div className="text-white">
          <div className="text-2xl font-black">+{amount} XP!</div>
          <div className="text-xs opacity-80">Added to your profile</div>
        </div>
      </div>
    </motion.div>
  );
}

function AnswerResult({ correct, explanation, correctAnswer, userAnswer }) {
  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="overflow-hidden mt-3">
      <div className={`p-4 rounded-xl border ${correct ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
        <div className="flex items-center gap-2 mb-2">
          {correct
            ? <><Check className="w-4 h-4 text-green-400" /><span className="text-green-400 font-bold text-sm">Correct! 🎉</span></>
            : <><X className="w-4 h-4 text-red-400" /><span className="text-red-400 font-bold text-sm">Not quite!</span></>
          }
        </div>
        {!correct && <p className="text-sm text-foreground mb-1">✅ Correct answer: <span className="font-semibold text-green-400">{String(correctAnswer)}</span></p>}
        {explanation && <p className="text-xs text-muted-foreground italic">💡 {explanation}</p>}
      </div>
    </motion.div>
  );
}

export default function MissionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [mission, setMission] = useState(null);
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('learn');
  const [loading, setLoading] = useState(true);

  // Quiz state
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [quizDone, setQuizDone] = useState(false);
  const [score, setScore] = useState(0);
  const [lastResult, setLastResult] = useState(null); // {correct, explanation, correctAnswer}
  const [userInput, setUserInput] = useState('');
  const [showXP, setShowXP] = useState(null);
  const [rapidTimer, setRapidTimer] = useState(10);
  const timerRef = useRef(null);

  useEffect(() => { load(); }, [id]);

  // Rapid fire timer
  useEffect(() => {
    if (activeTab === 'rapid' && !quizDone && !lastResult) {
      setRapidTimer(10);
      timerRef.current = setInterval(() => {
        setRapidTimer(t => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            handleAnswer('__timeout__');
            return 0;
          }
          return t - 1;
        });
      }, 1000);
      return () => clearInterval(timerRef.current);
    }
  }, [qIdx, activeTab, lastResult, quizDone]);

  const load = async () => {
    const isAuth = await base44.auth.isAuthenticated();
    if (!isAuth) { navigate('/login'); return; }
    const user = await base44.auth.me();
    const [missions, profiles] = await Promise.all([
      base44.entities.Mission.filter({ id }),
      base44.entities.UserProfile.filter({ created_by: user.email }),
    ]);
    if (missions.length) setMission(missions[0]);
    if (profiles.length) setProfile(profiles[0]);
    setLoading(false);
  };

  const getQuestions = (tab) => {
    if (!mission) return [];
    const map = { mcq: 'mcq_questions', tf: 'tf_questions', rapid: 'rapid_fire_questions', fill: 'fill_blank_questions' };
    const key = map[tab];
    if (!key || !mission[key]) return [];
    try { return JSON.parse(mission[key]).questions || []; } catch { return []; }
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setQIdx(0); setAnswers([]); setQuizDone(false);
    setScore(0); setLastResult(null); setUserInput('');
    clearInterval(timerRef.current);
  };

  const handleAnswer = async (answer) => {
    clearInterval(timerRef.current);
    const questions = getQuestions(activeTab);
    const q = questions[qIdx];
    if (!q) return;

    let correct = false;
    const timeout = answer === '__timeout__';

    if (!timeout) {
      if (activeTab === 'mcq') correct = answer === q.answer || answer?.startsWith(q.answer);
      else if (activeTab === 'tf') correct = answer === q.answer;
      else correct = answer.trim().toLowerCase() === q.answer.trim().toLowerCase()
        || q.answer.toLowerCase().includes(answer.trim().toLowerCase());
    }

    setLastResult({ correct, explanation: q.explanation, correctAnswer: q.answer, timeout });
    const newAnswers = [...answers, { answer: timeout ? 'Timed out' : answer, correct, q }];
    const newScore = newAnswers.filter(a => a.correct).length;

    // After 1.5s, advance
    setTimeout(async () => {
      setLastResult(null);
      const isLast = qIdx === questions.length - 1;

      if (isLast) {
        const xpEarned = Math.round((newScore / 10) * 25) + (correct ? 5 : 0);
        const completedParts = [...(mission.completed_parts || [])];
        if (!completedParts.includes(activeTab)) completedParts.push(activeTab);
        const allDone = ['learn', 'mcq', 'tf', 'rapid', 'fill'].every(t => completedParts.includes(t));

        await base44.entities.Mission.update(mission.id, {
          completed_parts: completedParts,
          score: Math.max(mission.score || 0, newScore),
          status: allDone ? 'completed' : 'active',
        });

        if (profile && xpEarned > 0) {
          const rankThresholds = [0, 500, 1500, 3500, 7500];
          const rankNames = ['Bronze', 'Silver', 'Gold', 'Diamond', 'World No.1'];
          const newXp = (profile.xp || 0) + xpEarned;
          const newRankIdx = rankThresholds.reduce((acc, t, i) => newXp >= t ? i : acc, 0);
          const newRank = rankNames[Math.min(newRankIdx, rankNames.length - 1)];
          await base44.entities.UserProfile.update(profile.id, {
            xp: newXp,
            coins: (profile.coins || 0) + Math.round(xpEarned / 2),
            today_xp: (profile.today_xp || 0) + xpEarned,
            today_missions: allDone ? (profile.today_missions || 0) + 1 : (profile.today_missions || 0),
            missions_completed: (profile.missions_completed || 0) + (allDone ? 1 : 0),
            rank: newRank,
            total_study_minutes: (profile.total_study_minutes || 0) + 5,
          });
          setProfile(p => ({ ...p, xp: newXp, rank: newRank }));
          if (newRank !== profile.rank) toast.success(`🏆 Rank up! You're now ${newRank}!`);
        }

        setMission(prev => ({ ...prev, completed_parts: completedParts, status: allDone ? 'completed' : 'active' }));
        setAnswers(newAnswers);
        setScore(newScore);
        setQuizDone(true);
        if (xpEarned > 0) {
          setShowXP(xpEarned);
          setTimeout(() => setShowXP(null), 3000);
        }
      } else {
        setQIdx(qIdx + 1);
        setAnswers(newAnswers);
        setScore(newScore);
        setUserInput('');
        if (activeTab === 'rapid') setRapidTimer(10);
      }
    }, activeTab === 'rapid' ? 800 : 1500);
  };

  const markLearnDone = async () => {
    const completedParts = [...(mission.completed_parts || [])];
    if (!completedParts.includes('learn')) completedParts.push('learn');
    await base44.entities.Mission.update(mission.id, { completed_parts: completedParts });
    if (profile) {
      await base44.entities.UserProfile.update(profile.id, {
        xp: (profile.xp || 0) + 10,
        today_xp: (profile.today_xp || 0) + 10,
      });
    }
    setMission(prev => ({ ...prev, completed_parts: completedParts }));
    setShowXP(10);
    setTimeout(() => setShowXP(null), 2500);
    toast.success('📖 Reading complete! +10 XP');
    switchTab('mcq');
  };

  if (loading) return (
    <div className="flex items-center justify-center h-full p-8">
      <div className="text-center space-y-4">
        <div className="relative w-16 h-16 mx-auto">
          <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
          <div className="absolute inset-0 border-4 border-t-primary rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center text-2xl">📚</div>
        </div>
        <p className="text-muted-foreground font-medium">Loading mission...</p>
      </div>
    </div>
  );

  if (!mission) return (
    <div className="p-6 text-center">
      <div className="text-5xl mb-3">😕</div>
      <p className="text-muted-foreground">Mission not found.</p>
      <button onClick={() => navigate('/missions')} className="mt-4 px-5 py-2.5 gradient-purple-cyan rounded-xl text-white text-sm font-bold">Back to Missions</button>
    </div>
  );

  const questions = getQuestions(activeTab);
  const currentQ = questions[qIdx];
  const partsCount = mission.completed_parts?.length || 0;

  return (
    <div className="min-h-full">
      {/* XP Burst */}
      <AnimatePresence>{showXP && <XPBurst amount={showXP} />}</AnimatePresence>

      {/* Sticky Header */}
      <div className="sticky top-0 z-30 glass border-b border-border/50 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <button onClick={() => navigate('/missions')} className="text-muted-foreground hover:text-foreground transition-colors p-1 -ml-1">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-foreground text-sm truncate">{mission.topic}</h1>
            <p className="text-xs text-muted-foreground">{mission.subject} • {mission.grade}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5">
              {TABS.map(t => (
                <div key={t.id} className={`w-2 h-2 rounded-full transition-all ${mission.completed_parts?.includes(t.id) ? 'bg-green-400' : 'bg-secondary'}`} title={t.label} />
              ))}
            </div>
            <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-lg">{partsCount}/5</span>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto p-4 lg:p-6 space-y-4">
        {/* Tab Navigation */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {TABS.map(t => {
            const isDone = mission.completed_parts?.includes(t.id);
            const isActive = activeTab === t.id;
            return (
              <button key={t.id} onClick={() => switchTab(t.id)}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex-shrink-0 ${
                  isActive ? 'gradient-purple-cyan text-white shadow-lg scale-105'
                  : isDone ? 'bg-green-500/15 text-green-400 border border-green-500/30'
                  : 'bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary'
                }`}>
                <span>{t.icon}</span>
                <span>{t.label}</span>
                {isDone && !isActive && <Check className="w-3 h-3" />}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>

            {/* LEARN TAB */}
            {activeTab === 'learn' && (
              <div className="glass rounded-2xl border border-border/50 overflow-hidden">
                <div className="bg-gradient-to-r from-primary/10 to-accent/10 px-6 py-4 border-b border-border/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 gradient-purple-cyan rounded-xl flex items-center justify-center text-xl">📖</div>
                    <div>
                      <h2 className="font-bold text-foreground">Learning Book</h2>
                      <p className="text-xs text-muted-foreground">Read carefully — quizzes are based on this!</p>
                    </div>
                    {mission.completed_parts?.includes('learn') && (
                      <div className="ml-auto flex items-center gap-1.5 text-green-400 text-xs font-bold bg-green-500/10 px-3 py-1.5 rounded-lg border border-green-500/20">
                        <Check className="w-3.5 h-3.5" /> Completed
                      </div>
                    )}
                  </div>
                </div>
                <div className="p-6">
                  <div className="prose prose-invert prose-sm max-w-none prose-headings:text-foreground prose-headings:font-bold prose-p:text-muted-foreground prose-strong:text-foreground prose-li:text-muted-foreground prose-h1:text-xl prose-h2:text-lg prose-h3:text-base">
                    <ReactMarkdown>{mission.learning_content || 'Content is being loaded...'}</ReactMarkdown>
                  </div>
                  {!mission.completed_parts?.includes('learn') ? (
                    <motion.button whileTap={{ scale: 0.98 }} onClick={markLearnDone}
                      className="mt-8 w-full py-4 gradient-purple-cyan rounded-2xl font-bold text-white text-base hover:opacity-90 transition-all shadow-lg flex items-center justify-center gap-2">
                      <Check className="w-5 h-5" /> I've Read It! +10 XP → Start Quizzes
                    </motion.button>
                  ) : (
                    <button onClick={() => switchTab('mcq')}
                      className="mt-6 w-full py-3 bg-secondary/60 hover:bg-secondary rounded-xl text-sm font-semibold text-muted-foreground hover:text-foreground transition-all">
                      Go to Quizzes →
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* QUIZ TABS */}
            {['mcq', 'tf', 'rapid', 'fill'].includes(activeTab) && (
              <div className="space-y-4">
                {questions.length === 0 ? (
                  <div className="glass rounded-2xl p-12 text-center border border-border/50">
                    <div className="text-4xl mb-3">🤔</div>
                    <p className="text-muted-foreground">Questions not available. Try regenerating this mission.</p>
                  </div>
                ) : quizDone ? (
                  /* Results Screen */
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
                    <div className="glass rounded-2xl p-8 border border-border/50 text-center relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 pointer-events-none" />
                      <div className="relative z-10">
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }}
                          className="text-6xl mb-4">{score >= 8 ? '🏆' : score >= 6 ? '🎉' : score >= 4 ? '👏' : '💪'}</motion.div>
                        <h3 className="text-3xl font-black text-foreground mb-1">{score}/{questions.length}</h3>
                        <p className="text-muted-foreground mb-2">{score >= 8 ? 'Outstanding! You crushed it!' : score >= 6 ? 'Great job! Keep it up!' : score >= 4 ? 'Good effort! Review and retry.' : 'Keep practicing!'}</p>
                        <div className="flex justify-center gap-4 mt-4 mb-6">
                          <div className="text-center">
                            <div className="text-2xl font-black text-green-400">{score}</div>
                            <div className="text-xs text-muted-foreground">Correct</div>
                          </div>
                          <div className="w-px bg-border" />
                          <div className="text-center">
                            <div className="text-2xl font-black text-red-400">{questions.length - score}</div>
                            <div className="text-xs text-muted-foreground">Wrong</div>
                          </div>
                          <div className="w-px bg-border" />
                          <div className="text-center">
                            <div className="text-2xl font-black text-primary">{Math.round((score / questions.length) * 100)}%</div>
                            <div className="text-xs text-muted-foreground">Accuracy</div>
                          </div>
                        </div>
                        <div className="flex gap-3 justify-center">
                          <button onClick={() => { setQIdx(0); setAnswers([]); setQuizDone(false); setScore(0); setLastResult(null); }}
                            className="px-5 py-2.5 bg-secondary hover:bg-secondary/80 rounded-xl text-sm font-bold text-foreground transition-all">
                            🔄 Retry
                          </button>
                          <button onClick={() => {
                            const tabs = ['mcq', 'tf', 'rapid', 'fill'];
                            const next = tabs[tabs.indexOf(activeTab) + 1];
                            switchTab(next || 'learn');
                          }} className="px-5 py-2.5 gradient-purple-cyan rounded-xl text-sm font-bold text-white hover:opacity-90 transition-all">
                            Next Quiz →
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Answer Review */}
                    <div className="glass rounded-2xl p-4 border border-border/50">
                      <h4 className="font-bold text-sm mb-3 flex items-center gap-2"><Star className="w-4 h-4 text-primary" /> Answer Review</h4>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {answers.map((a, i) => (
                          <div key={i} className={`flex items-start gap-3 p-3 rounded-xl text-xs ${a.correct ? 'bg-green-500/8 border border-green-500/20' : 'bg-red-500/8 border border-red-500/20'}`}>
                            <span className="flex-shrink-0 mt-0.5">{a.correct ? '✅' : '❌'}</span>
                            <div className="flex-1 min-w-0">
                              <p className="text-foreground font-medium">{a.q.q}</p>
                              {!a.correct && <p className="text-green-400 mt-1">Answer: {String(a.q.answer)}</p>}
                              {a.q.explanation && <p className="text-muted-foreground mt-0.5 italic">{a.q.explanation}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  /* Active Quiz */
                  <div className="glass rounded-2xl border border-border/50 overflow-hidden">
                    {/* Quiz Header */}
                    <div className="px-6 py-4 border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{TABS.find(t => t.id === activeTab)?.icon}</span>
                          <span className="font-bold text-sm text-foreground">{TABS.find(t => t.id === activeTab)?.label}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          {activeTab === 'rapid' && (
                            <div className={`flex items-center gap-1 text-sm font-black px-3 py-1 rounded-lg ${rapidTimer <= 3 ? 'text-red-400 bg-red-500/10 animate-pulse' : 'text-yellow-400 bg-yellow-500/10'}`}>
                              <Clock className="w-3.5 h-3.5" />
                              {rapidTimer}s
                            </div>
                          )}
                          <span className="text-sm font-bold text-primary">{score}/{questions.length}</span>
                        </div>
                      </div>
                      {/* Progress */}
                      <div className="h-2 bg-secondary rounded-full overflow-hidden">
                        <motion.div animate={{ width: `${(qIdx / questions.length) * 100}%` }}
                          className="h-full xp-bar rounded-full" />
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground mt-1.5">
                        <span>Question {qIdx + 1} of {questions.length}</span>
                        <span>{questions.length - qIdx - 1} remaining</span>
                      </div>
                    </div>

                    <div className="p-6">
                      <AnimatePresence mode="wait">
                        <motion.div key={qIdx} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.2 }}>
                          <h3 className="text-lg font-bold text-foreground mb-5 leading-relaxed">{currentQ?.q}</h3>

                          {/* MCQ */}
                          {activeTab === 'mcq' && !lastResult && (
                            <div className="space-y-3">
                              {currentQ?.options?.map((opt, i) => (
                                <motion.button key={i} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                                  onClick={() => handleAnswer(opt)}
                                  className="w-full text-left px-5 py-4 bg-secondary/50 hover:bg-primary/10 hover:border-primary/50 border border-border/50 rounded-xl text-sm text-foreground transition-all font-medium flex items-center gap-3 group">
                                  <span className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center text-xs font-bold text-muted-foreground group-hover:bg-primary/20 group-hover:text-primary transition-all flex-shrink-0">
                                    {['A','B','C','D'][i]}
                                  </span>
                                  {opt.replace(/^[A-D]\)\s*/, '')}
                                </motion.button>
                              ))}
                            </div>
                          )}

                          {/* True/False */}
                          {activeTab === 'tf' && !lastResult && (
                            <div className="grid grid-cols-2 gap-4">
                              {[{ label: '✅ True', val: true, color: 'hover:border-green-500/50 hover:bg-green-500/10' },
                                { label: '❌ False', val: false, color: 'hover:border-red-500/50 hover:bg-red-500/10' }].map(({ label, val, color }) => (
                                <motion.button key={String(val)} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                  onClick={() => handleAnswer(val)}
                                  className={`py-6 bg-secondary/50 border border-border/50 rounded-2xl font-bold text-foreground text-lg transition-all ${color}`}>
                                  {label}
                                </motion.button>
                              ))}
                            </div>
                          )}

                          {/* Rapid Fire / Fill Blank */}
                          {(activeTab === 'rapid' || activeTab === 'fill') && !lastResult && (
                            <div className="space-y-3">
                              {activeTab === 'fill' && currentQ?.hint && (
                                <div className="flex items-center gap-2 text-xs text-muted-foreground bg-secondary/50 px-3 py-2 rounded-lg">
                                  <HelpCircle className="w-3.5 h-3.5 flex-shrink-0" /> Hint: {currentQ.hint}
                                </div>
                              )}
                              <input value={userInput} onChange={e => setUserInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && userInput.trim() && handleAnswer(userInput)}
                                placeholder={activeTab === 'rapid' ? 'Type your answer quickly...' : 'Type the missing word...'}
                                autoFocus
                                className="w-full px-5 py-4 bg-secondary/50 border border-border rounded-2xl text-foreground text-base focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition-all placeholder-muted-foreground" />
                              <motion.button whileTap={{ scale: 0.98 }} onClick={() => userInput.trim() && handleAnswer(userInput)}
                                disabled={!userInput.trim()}
                                className="w-full py-4 gradient-purple-cyan rounded-2xl font-bold text-white text-base hover:opacity-90 transition-all disabled:opacity-40 shadow-lg">
                                Submit Answer ⚡
                              </motion.button>
                            </div>
                          )}

                          {/* Answer Result */}
                          {lastResult && (
                            <AnswerResult {...lastResult} />
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Mission Progress Footer */}
        <div className="glass rounded-2xl p-4 border border-border/50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-bold text-foreground">Mission Progress</span>
            <span className="text-sm font-bold text-primary">{partsCount}/5 complete</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {TABS.map(t => {
              const done = mission.completed_parts?.includes(t.id);
              const active = activeTab === t.id;
              return (
                <button key={t.id} onClick={() => switchTab(t.id)}
                  className={`flex flex-col items-center gap-1 py-2 px-1 rounded-xl transition-all text-xs font-medium ${
                    active ? 'bg-primary/20 text-primary border border-primary/30'
                    : done ? 'bg-green-500/10 text-green-400'
                    : 'bg-secondary/40 text-muted-foreground hover:bg-secondary'
                  }`}>
                  <span className="text-base">{t.icon}</span>
                  <span className="hidden sm:block">{t.label}</span>
                  {done && <Check className="w-3 h-3" />}
                </button>
              );
            })}
          </div>
          {partsCount === 5 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="mt-3 p-3 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-xl text-center">
              <p className="text-green-400 font-bold text-sm">🎉 Mission Complete! Full XP earned!</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}