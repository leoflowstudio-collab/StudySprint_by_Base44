import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, RotateCcw, Zap, Volume2, VolumeX, Maximize2, Minimize2 } from "lucide-react";

const DURATIONS = [
  { label: "15 min", value: 15 },
  { label: "25 min", value: 25 },
  { label: "45 min", value: 45 },
  { label: "60 min", value: 60 },
  { label: "90 min", value: 90 },
];

const MODES = [
  { id: "focus", label: "🎯 Deep Focus", color: "from-purple-500 to-cyan-500" },
  { id: "chill", label: "🌊 Chill Study", color: "from-cyan-500 to-blue-500" },
  { id: "power", label: "⚡ Power Sprint", color: "from-orange-500 to-red-500" },
  { id: "zen", label: "🧘 Zen Mode", color: "from-green-500 to-teal-500" },
];

export default function Timer() {
  const [duration, setDuration] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [mode, setMode] = useState(MODES[0]);
  const [fullscreen, setFullscreen] = useState(false);
  const [xpEarned, setXpEarned] = useState(0);
  const [sessionCount, setSessionCount] = useState(0);
  const [focusScore, setFocusScore] = useState(100);
  const [muted, setMuted] = useState(false);
  const [profile, setProfile] = useState(null);
  const intervalRef = useRef(null);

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

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(intervalRef.current);
            handleComplete();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const handleComplete = async () => {
    setRunning(false);
    setCompleted(true);
    const xp = Math.round(duration * 1.5);
    setXpEarned(xp);
    setSessionCount(s => s + 1);
    try {
      const user = await base44.auth.me();
      await base44.entities.StudySession.create({
        user_email: user.email,
        duration_minutes: duration,
        mode: mode.id,
        xp_earned: xp,
        focus_score: focusScore,
        date: new Date().toISOString(),
      });
      if (profile) {
        await base44.entities.UserProfile.update(profile.id, {
          xp: (profile.xp || 0) + xp,
          total_study_minutes: (profile.total_study_minutes || 0) + duration,
          today_minutes: (profile.today_minutes || 0) + duration,
          today_xp: (profile.today_xp || 0) + xp,
        });
      }
    } catch {}
  };

  const reset = () => {
    clearInterval(intervalRef.current);
    setRunning(false);
    setCompleted(false);
    setTimeLeft(duration * 60);
    setFocusScore(100);
  };

  const setDur = (d) => {
    setDuration(d);
    setTimeLeft(d * 60);
    setRunning(false);
    setCompleted(false);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = ((duration * 60 - timeLeft) / (duration * 60)) * 100;
  const circumference = 2 * Math.PI * 120;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const timerContent = (
    <div className={`${fullscreen ? "fixed inset-0 z-50 bg-background flex flex-col items-center justify-center p-8" : "min-h-screen p-4 md:p-6"}`}>
      <div className={`${fullscreen ? "w-full max-w-lg" : "max-w-lg mx-auto"}`}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-space font-bold gradient-text">Study Sprint</h1>
            <p className="text-muted-foreground text-sm">Sessions: {sessionCount} completed</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setMuted(!muted)} className="glass-light p-2 rounded-xl">
              {muted ? <VolumeX className="w-5 h-5 text-muted-foreground" /> : <Volume2 className="w-5 h-5 text-primary" />}
            </button>
            <button onClick={() => setFullscreen(!fullscreen)} className="glass-light p-2 rounded-xl">
              {fullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
          {MODES.map(m => (
            <button key={m.id} onClick={() => setMode(m)}
              className={`py-2 px-3 rounded-xl text-xs font-medium transition-all ${mode.id === m.id ? `bg-gradient-to-r ${m.color} text-white` : "glass-light hover:bg-secondary"}`}>
              {m.label}
            </button>
          ))}
        </div>

        {/* Timer Circle */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <svg width="280" height="280" className="-rotate-90">
              <circle cx="140" cy="140" r="120" fill="none" stroke="hsl(222,47%,13%)" strokeWidth="10" />
              <circle cx="140" cy="140" r="120" fill="none" stroke={`url(#timerGrad)`} strokeWidth="10"
                strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
                strokeLinecap="round" style={{ transition: "stroke-dashoffset 1s linear" }} />
              <defs>
                <linearGradient id="timerGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop stopColor="hsl(263,90%,65%)" /><stop offset="100%" stopColor="hsl(189,94%,43%)" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <AnimatePresence mode="wait">
                {completed ? (
                  <motion.div key="done" initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center">
                    <div className="text-5xl mb-2">🎉</div>
                    <p className="text-primary font-bold">+{xpEarned} XP!</p>
                  </motion.div>
                ) : (
                  <motion.div key="timer" className="text-center">
                    <div className="text-5xl font-space font-bold gradient-text tabular-nums">
                      {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{mode.label}</p>
                    <div className="flex items-center gap-1 mt-2 justify-center">
                      <div className="w-2 h-2 rounded-full bg-green-400" />
                      <span className="text-xs text-green-400">Focus: {focusScore}%</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Duration Selector */}
        {!running && !completed && (
          <div className="flex justify-center gap-2 mb-6 flex-wrap">
            {DURATIONS.map(d => (
              <button key={d.value} onClick={() => setDur(d.value)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${duration === d.value ? "gradient-purple-cyan text-white" : "glass-light hover:bg-secondary"}`}>
                {d.label}
              </button>
            ))}
          </div>
        )}

        {/* Controls */}
        <div className="flex justify-center gap-4 mb-6">
          <button onClick={reset} className="glass-light p-4 rounded-2xl hover:bg-secondary/80 transition-all">
            <RotateCcw className="w-6 h-6" />
          </button>
          <button onClick={() => setRunning(!running)} disabled={completed}
            className="gradient-purple-cyan text-white p-5 rounded-2xl animate-pulse-glow hover:opacity-90 transition-all disabled:opacity-50 shadow-xl">
            {running ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8" />}
          </button>
          <div className="glass-light p-4 rounded-2xl flex flex-col items-center justify-center">
            <Zap className="w-5 h-5 text-primary" />
            <span className="text-xs text-primary font-bold">+{Math.round(duration * 1.5)}</span>
          </div>
        </div>

        {/* Session Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Duration", value: `${duration} min` },
            { label: "XP/Session", value: `+${Math.round(duration * 1.5)}` },
            { label: "Focus", value: `${focusScore}%` },
          ].map(s => (
            <div key={s.label} className="glass-light rounded-xl p-3 text-center">
              <p className="text-lg font-bold gradient-text">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return timerContent;
}