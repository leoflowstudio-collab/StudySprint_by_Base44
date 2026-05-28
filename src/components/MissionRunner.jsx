import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Zap, BookOpen, CheckCircle, XCircle, Trophy, Star } from "lucide-react";
import ReactMarkdown from "react-markdown";

const PARTS = [
  { id: "book", label: "📚 Learning Book", icon: "📚" },
  { id: "mcq", label: "🎯 MCQ Test", icon: "🎯" },
  { id: "tf", label: "✅ True/False", icon: "✅" },
  { id: "rapid", label: "⚡ Rapid Fire", icon: "⚡" },
  { id: "fill", label: "✏️ Fill Blanks", icon: "✏️" },
];

function parseJSON(str) {
  if (!str) return [];
  try { return typeof str === "string" ? JSON.parse(str) : str; } catch { return []; }
}

function LearningBook({ content }) {
  return (
    <div className="prose prose-invert prose-sm max-w-none">
      <ReactMarkdown>{content || "Loading content..."}</ReactMarkdown>
    </div>
  );
}

function MCQQuiz({ questions, onDone }) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState([]);
  const [showResult, setShowResult] = useState(false);

  const q = questions[current];
  const isCorrect = selected === q?.answer;

  const next = () => {
    if (selected !== null) {
      setAnswered(a => [...a, isCorrect]);
      if (current === questions.length - 1) setShowResult(true);
      else { setCurrent(c => c + 1); setSelected(null); }
    }
  };

  if (showResult) {
    const score = answered.filter(Boolean).length;
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="text-center py-8">
        <div className="text-6xl mb-4">{pct >= 70 ? "🎉" : "💪"}</div>
        <h3 className="text-2xl font-bold gradient-text mb-2">{score}/{questions.length} Correct</h3>
        <p className="text-muted-foreground mb-6">{pct >= 70 ? "Excellent work!" : "Keep practicing!"}</p>
        <div className="w-32 h-32 mx-auto relative mb-6">
          <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="hsl(222,47%,15%)" strokeWidth="3" />
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="url(#scoreGrad)" strokeWidth="3"
              strokeDasharray={`${pct} ${100 - pct}`} strokeLinecap="round" />
            <defs><linearGradient id="scoreGrad"><stop stopColor="hsl(263,90%,65%)" /><stop offset="100%" stopColor="hsl(189,94%,43%)" /></linearGradient></defs>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center"><span className="text-2xl font-bold">{pct}%</span></div>
        </div>
        <button onClick={() => onDone(pct)} className="gradient-purple-cyan text-white font-bold px-8 py-3 rounded-xl">Continue →</button>
      </div>
    );
  }

  if (!q) return null;
  const opts = typeof q.options === "string" ? JSON.parse(q.options) : (q.options || []);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-muted-foreground">Question {current + 1}/{questions.length}</span>
        <div className="h-1.5 flex-1 mx-4 bg-secondary rounded-full overflow-hidden">
          <div className="h-full xp-bar rounded-full" style={{ width: `${((current + 1) / questions.length) * 100}%` }} />
        </div>
      </div>
      <h3 className="text-base font-semibold mb-4">{q.q || q.question}</h3>
      <div className="space-y-2 mb-6">
        {opts.map((opt, i) => {
          let style = "bg-secondary hover:bg-secondary/80";
          if (selected !== null) {
            if (opt === q.answer || opt === q.correct) style = "bg-green-500/20 border border-green-500/50 text-green-400";
            else if (opt === selected) style = "bg-red-500/20 border border-red-500/50 text-red-400";
          } else if (selected === opt) style = "bg-primary/20 border border-primary/50";
          return (
            <button key={i} onClick={() => selected === null && setSelected(opt)} className={`w-full text-left px-4 py-3 rounded-xl text-sm transition-all ${style}`}>
              <span className="font-bold mr-2">{["A","B","C","D"][i]}.</span> {opt}
            </button>
          );
        })}
      </div>
      {selected && <p className="text-xs text-muted-foreground mb-4 glass-light p-3 rounded-lg">{q.explanation}</p>}
      <button onClick={next} disabled={!selected} className="w-full gradient-purple-cyan text-white font-semibold py-3 rounded-xl disabled:opacity-40">
        {current === questions.length - 1 ? "Finish" : "Next →"}
      </button>
    </div>
  );
}

function TrueFalseQuiz({ questions, onDone }) {
  const [current, setCurrent] = useState(0);
  const [answered, setAnswered] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showResult, setShowResult] = useState(false);

  const q = questions[current];
  const handleAnswer = (val) => {
    if (selected !== null) return;
    setSelected(val);
    const correct = val === q.answer || (typeof q.answer === "boolean" ? val === q.answer : val === (q.answer === "true" || q.answer === true));
    setTimeout(() => {
      setAnswered(a => [...a, correct]);
      if (current === questions.length - 1) setShowResult(true);
      else { setCurrent(c => c + 1); setSelected(null); }
    }, 1000);
  };

  if (showResult) {
    const score = answered.filter(Boolean).length;
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="text-center py-8">
        <div className="text-6xl mb-4">{pct >= 70 ? "🎉" : "💪"}</div>
        <h3 className="text-2xl font-bold gradient-text mb-2">{score}/{questions.length} Correct — {pct}%</h3>
        <button onClick={() => onDone(pct)} className="gradient-purple-cyan text-white font-bold px-8 py-3 rounded-xl mt-4">Continue →</button>
      </div>
    );
  }

  if (!q) return null;
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <span className="text-sm text-muted-foreground">Question {current + 1}/{questions.length}</span>
        <div className="h-1.5 flex-1 mx-4 bg-secondary rounded-full"><div className="h-full xp-bar" style={{ width: `${((current + 1) / questions.length) * 100}%` }} /></div>
      </div>
      <h3 className="text-lg font-semibold mb-8 text-center">{q.q || q.question}</h3>
      <div className="grid grid-cols-2 gap-4">
        {[true, false].map(val => {
          const isAnswer = val === q.answer || (typeof q.answer === "string" ? String(val) === q.answer : val === q.answer);
          let style = "border-2 border-border hover:border-primary/50";
          if (selected !== null) {
            if (isAnswer) style = "border-2 border-green-500 bg-green-500/20";
            else if (selected === val) style = "border-2 border-red-500 bg-red-500/20";
          }
          return (
            <button key={String(val)} onClick={() => handleAnswer(val)} className={`py-8 rounded-2xl text-2xl font-bold transition-all ${style} ${val ? "text-green-400" : "text-red-400"}`}>
              {val ? "✅ TRUE" : "❌ FALSE"}
            </button>
          );
        })}
      </div>
      {selected !== null && q.explanation && <p className="text-xs text-muted-foreground mt-4 glass-light p-3 rounded-lg">{q.explanation}</p>}
    </div>
  );
}

function RapidFire({ questions, onDone }) {
  const [current, setCurrent] = useState(0);
  const [input, setInput] = useState("");
  const [answered, setAnswered] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const q = questions[current];
  const submit = () => {
    const correct = input.toLowerCase().trim().includes((q.answer || "").toLowerCase().trim());
    setFeedback(correct);
    setAnswered(a => [...a, correct]);
    setTimeout(() => {
      setFeedback(null);
      setInput("");
      if (current === questions.length - 1) setShowResult(true);
      else setCurrent(c => c + 1);
    }, 1200);
  };

  if (showResult) {
    const score = answered.filter(Boolean).length;
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="text-center py-8">
        <div className="text-6xl mb-4">⚡</div>
        <h3 className="text-2xl font-bold gradient-text mb-2">Rapid Fire Complete!</h3>
        <p className="text-muted-foreground mb-4">{score}/{questions.length} — {pct}%</p>
        <button onClick={() => onDone(pct)} className="gradient-purple-cyan text-white font-bold px-8 py-3 rounded-xl">Continue →</button>
      </div>
    );
  }

  if (!q) return null;
  return (
    <div>
      <div className="flex justify-between mb-4">
        <span className="text-sm text-muted-foreground">⚡ {current + 1}/{questions.length}</span>
        <div className="h-1.5 flex-1 mx-4 bg-secondary rounded-full"><div className="h-full xp-bar" style={{ width: `${((current + 1) / questions.length) * 100}%` }} /></div>
      </div>
      <h3 className="text-xl font-bold mb-8 text-center gradient-text">{q.q || q.question}</h3>
      <div className={`p-1 rounded-xl mb-4 ${feedback === true ? "bg-green-500/20 border border-green-500/50" : feedback === false ? "bg-red-500/20 border border-red-500/50" : "border border-border"}`}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && submit()} placeholder="Type your answer..."
          className="w-full bg-transparent px-4 py-3 text-sm focus:outline-none" autoFocus />
      </div>
      {feedback !== null && <p className="text-xs text-center mb-2 font-bold">{feedback ? "✅ Correct!" : `❌ Answer: ${q.answer}`}</p>}
      <button onClick={submit} className="w-full gradient-purple-cyan text-white font-semibold py-3 rounded-xl">Submit →</button>
    </div>
  );
}

function FillBlank({ questions, onDone }) {
  const [current, setCurrent] = useState(0);
  const [input, setInput] = useState("");
  const [answered, setAnswered] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const q = questions[current];
  const submit = () => {
    const correct = input.toLowerCase().trim().includes((q.answer || "").toLowerCase().trim());
    setFeedback(correct);
    setAnswered(a => [...a, correct]);
    setTimeout(() => {
      setFeedback(null);
      setInput("");
      if (current === questions.length - 1) setShowResult(true);
      else setCurrent(c => c + 1);
    }, 1200);
  };

  if (showResult) {
    const score = answered.filter(Boolean).length;
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="text-center py-8">
        <div className="text-6xl mb-4">✏️</div>
        <h3 className="text-2xl font-bold gradient-text mb-2">Fill Blanks Done!</h3>
        <p className="text-muted-foreground mb-4">{score}/{questions.length} — {pct}%</p>
        <button onClick={() => onDone(pct)} className="gradient-purple-cyan text-white font-bold px-8 py-3 rounded-xl">Finish Mission! 🎉</button>
      </div>
    );
  }

  if (!q) return null;
  const parts = (q.q || q.question || "").split("___");

  return (
    <div>
      <div className="flex justify-between mb-4">
        <span className="text-sm text-muted-foreground">✏️ {current + 1}/{questions.length}</span>
        <div className="h-1.5 flex-1 mx-4 bg-secondary rounded-full"><div className="h-full xp-bar" style={{ width: `${((current + 1) / questions.length) * 100}%` }} /></div>
      </div>
      <div className="text-center mb-6 text-lg font-semibold">
        {parts[0]} <span className="border-b-2 border-primary px-4 text-primary">{input || "____"}</span> {parts[1]}
      </div>
      {q.hint && <p className="text-xs text-muted-foreground text-center mb-4">💡 Hint: {q.hint}</p>}
      <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && submit()} placeholder="Fill in the blank..."
        className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50 mb-4 text-center" autoFocus />
      {feedback !== null && <p className="text-xs text-center mb-2 font-bold">{feedback ? "✅ Correct!" : `❌ Answer: ${q.answer}`}</p>}
      <button onClick={submit} className="w-full gradient-purple-cyan text-white font-semibold py-3 rounded-xl">Submit →</button>
    </div>
  );
}

export default function MissionRunner({ mission, onComplete, onClose }) {
  const [currentPart, setCurrentPart] = useState(0);
  const [completedParts, setCompletedParts] = useState(mission.completed_parts || []);
  const [scores, setScores] = useState({});
  const [showCompletion, setShowCompletion] = useState(false);

  const mcqQs = parseJSON(mission.mcq_questions);
  const tfQs = parseJSON(mission.tf_questions);
  const rapidQs = parseJSON(mission.rapid_fire_questions);
  const fillQs = parseJSON(mission.fill_blank_questions);

  const handlePartDone = (partId, score) => {
    const newScores = { ...scores, [partId]: score };
    setScores(newScores);
    setCompletedParts(p => [...new Set([...p, partId])]);
    if (currentPart === PARTS.length - 1) {
      const avgScore = Object.values(newScores).reduce((a, b) => a + b, 0) / Object.values(newScores).length;
      const xpEarned = Math.round((mission.xp_reward || 75) * (avgScore / 100));
      base44.entities.Mission.update(mission.id, { status: "completed", completed_parts: [...new Set([...completedParts, partId])], score: Math.round(avgScore) });
      setShowCompletion(true);
      onComplete(mission.id, Math.round(avgScore), xpEarned);
    } else {
      setCurrentPart(p => p + 1);
    }
  };

  const avgScore = Object.values(scores).length > 0 ? Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / Object.values(scores).length) : 0;
  const xpEarned = Math.round((mission.xp_reward || 75) * (avgScore / 100));

  if (showCompletion) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center glass neon-border-purple rounded-3xl p-10 max-w-md w-full">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }} className="text-8xl mb-6">🏆</motion.div>
          <h2 className="text-3xl font-space font-bold gradient-text mb-2">Mission Complete!</h2>
          <p className="text-muted-foreground mb-6">{mission.topic}</p>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="glass-light rounded-xl p-3 text-center"><p className="text-2xl font-bold text-primary">{avgScore}%</p><p className="text-xs text-muted-foreground">Score</p></div>
            <div className="glass-light rounded-xl p-3 text-center"><p className="text-2xl font-bold text-neon-yellow">+{xpEarned}</p><p className="text-xs text-muted-foreground">XP</p></div>
            <div className="glass-light rounded-xl p-3 text-center"><p className="text-2xl font-bold text-yellow-400">+30</p><p className="text-xs text-muted-foreground">Coins</p></div>
          </div>
          <button onClick={onClose} className="w-full gradient-purple-cyan text-white font-bold py-3 rounded-xl">Back to Missions</button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-space font-bold gradient-text">{mission.topic}</h2>
            <p className="text-xs text-muted-foreground">{mission.subject}</p>
          </div>
          <button onClick={onClose} className="glass-light p-2 rounded-xl"><X className="w-5 h-5" /></button>
        </div>

        {/* Part tabs */}
        <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
          {PARTS.map((p, i) => (
            <button key={p.id} onClick={() => completedParts.includes(p.id) && setCurrentPart(i)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex-shrink-0
                ${i === currentPart ? "gradient-purple-cyan text-white" : completedParts.includes(p.id) ? "bg-green-500/20 text-green-400" : "glass-light text-muted-foreground"}`}>
              {completedParts.includes(p.id) ? "✅" : p.icon} {p.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <motion.div key={currentPart} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass rounded-2xl p-6">
          {currentPart === 0 && (
            <div>
              <div className="max-h-[60vh] overflow-y-auto mb-4">
                <LearningBook content={mission.learning_content} />
              </div>
              <button onClick={() => handlePartDone("book", 100)} className="w-full gradient-purple-cyan text-white font-semibold py-3 rounded-xl">
                I've Read This — Take Tests! ⚡
              </button>
            </div>
          )}
          {currentPart === 1 && mcqQs.length > 0 && <MCQQuiz questions={mcqQs} onDone={(s) => handlePartDone("mcq", s)} />}
          {currentPart === 2 && tfQs.length > 0 && <TrueFalseQuiz questions={tfQs} onDone={(s) => handlePartDone("tf", s)} />}
          {currentPart === 3 && rapidQs.length > 0 && <RapidFire questions={rapidQs} onDone={(s) => handlePartDone("rapid", s)} />}
          {currentPart === 4 && fillQs.length > 0 && <FillBlank questions={fillQs} onDone={(s) => handlePartDone("fill", s)} />}
        </motion.div>
      </div>
    </div>
  );
}