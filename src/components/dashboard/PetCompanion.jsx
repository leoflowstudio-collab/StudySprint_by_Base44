import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { Volume2, VolumeX, Send, X, Sparkles } from 'lucide-react';

const MOOD_CONFIG = {
  happy:   { emoji: '😊', aura: 'from-green-400/20 to-emerald-500/20', border: 'border-green-400/30', glow: '0 0 30px rgba(74,222,128,0.25)', label: 'Happy', labelColor: 'text-green-400' },
  excited: { emoji: '🤩', aura: 'from-yellow-400/20 to-orange-400/20', border: 'border-yellow-400/30', glow: '0 0 30px rgba(250,204,21,0.3)', label: 'Hyped!', labelColor: 'text-yellow-400' },
  proud:   { emoji: '🥳', aura: 'from-purple-400/20 to-pink-400/20', border: 'border-purple-400/30', glow: '0 0 30px rgba(168,85,247,0.3)', label: 'Proud of you!', labelColor: 'text-purple-400' },
  sad:     { emoji: '😢', aura: 'from-blue-400/20 to-indigo-400/20', border: 'border-blue-400/30', glow: '0 0 20px rgba(96,165,250,0.2)', label: 'Missing you...', labelColor: 'text-blue-400' },
  sleepy:  { emoji: '😴', aura: 'from-gray-400/10 to-slate-400/10', border: 'border-gray-400/20', glow: '0 0 15px rgba(148,163,184,0.15)', label: 'Sleepy...', labelColor: 'text-slate-400' },
};

const PET_AVATARS = {
  1: { body: '🔮', hat: '', color: '#a855f7' },
  2: { body: '🦊', hat: '', color: '#f97316' },
  3: { body: '🐺', hat: '🎓', color: '#6366f1' },
  4: { body: '🦁', hat: '👑', color: '#eab308' },
  5: { body: '🐉', hat: '⚡', color: '#22d3ee' },
};

function Pet3D({ moodKey, level, petName, onClick }) {
  const mood = MOOD_CONFIG[moodKey] || MOOD_CONFIG.happy;
  const avatar = PET_AVATARS[Math.min(level, 5)] || PET_AVATARS[1];
  const [blink, setBlink] = useState(false);

  // Random blink
  useEffect(() => {
    const interval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 150);
    }, 3000 + Math.random() * 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center gap-2 cursor-pointer select-none" onClick={onClick}>
      {/* 3D Pet Body */}
      <div className="relative">
        {/* Aura / glow ring */}
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.9, 0.5] }}
          transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
          className={`absolute inset-0 rounded-full bg-gradient-radial ${mood.aura} blur-xl -z-10`}
          style={{ boxShadow: mood.glow }}
        />

        {/* Pet shell — 3D-like layered circles */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
          className="relative"
        >
          {/* Shadow */}
          <motion.div
            animate={{ scaleX: [1, 0.85, 1], opacity: [0.4, 0.2, 0.4] }}
            transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
            className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-14 h-3 rounded-full bg-black/30 blur-sm"
          />

          {/* Body circle — gradient sphere illusion */}
          <div className="relative w-24 h-24 rounded-full flex items-center justify-center"
            style={{
              background: `radial-gradient(circle at 35% 35%, ${avatar.color}55, ${avatar.color}22, #0f172a)`,
              boxShadow: `0 8px 32px ${avatar.color}44, inset 0 -4px 12px rgba(0,0,0,0.4), inset 0 4px 8px rgba(255,255,255,0.08)`,
              border: `2px solid ${avatar.color}44`,
            }}
          >
            {/* Pet emoji */}
            <motion.span
              className="text-5xl"
              animate={{ rotate: blink ? [0, -3, 3, 0] : 0 }}
              transition={{ duration: 0.3 }}
              style={{ filter: `drop-shadow(0 0 8px ${avatar.color}88)` }}
            >
              {avatar.body}
            </motion.span>

            {/* Hat badge top-right */}
            {avatar.hat && (
              <span className="absolute -top-2 -right-1 text-xl">{avatar.hat}</span>
            )}
          </div>

          {/* Eyes overlay for blink */}
          {blink && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="flex gap-2 mt-2">
                <div className="w-2 h-0.5 bg-white/60 rounded-full" />
                <div className="w-2 h-0.5 bg-white/60 rounded-full" />
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Name + level */}
      <div className="text-center">
        <p className="font-space font-bold text-sm text-foreground">{petName}</p>
        <div className={`flex items-center justify-center gap-1 text-xs font-medium ${mood.labelColor}`}>
          <Sparkles className="w-3 h-3" />
          <span>{mood.label}</span>
        </div>
      </div>
    </div>
  );
}

function TypingIndicator({ name }) {
  return (
    <div className="flex items-end gap-2">
      <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs flex-shrink-0">✨</div>
      <div className="bg-secondary/80 rounded-2xl rounded-bl-sm px-4 py-2.5 flex items-center gap-1">
        {[0, 0.2, 0.4].map((d, i) => (
          <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-muted-foreground"
            animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: d }} />
        ))}
      </div>
    </div>
  );
}

function speak(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text.replace(/[^\w\s,.!?']/g, ''));
  utter.rate = 0.95;
  utter.pitch = 1.4;
  utter.volume = 0.85;
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(v => v.name.includes('Female') || v.name.includes('Samantha') || v.name.includes('Google UK English Female') || v.lang === 'en-US');
  if (preferred) utter.voice = preferred;
  window.speechSynthesis.speak(utter);
}

export default function PetCompanion({ profile }) {
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [showBubble, setShowBubble] = useState(true);
  const [bubbleText, setBubbleText] = useState('');
  const messagesEndRef = useRef(null);

  const moodKey = profile?.pet_mood || 'happy';
  const petName = profile?.pet_name || 'Sparky';
  const mood = MOOD_CONFIG[moodKey] || MOOD_CONFIG.happy;
  const level = profile?.pet_level || 1;

  // Greeting bubble
  useEffect(() => {
    const greetings = {
      happy: `Hey ${profile?.username || 'friend'}! Ready to level up today? 🌟`,
      excited: `OH WOW you're back!! Let's GOOO!! 🔥🚀`,
      proud: `${profile?.streak || 0} day streak?! You're LEGENDARY! 🏆`,
      sad: `I missed you so much... come study with me? 💙`,
      sleepy: `Zzzz... oh! You're here! Let's wake up and study! ⚡`,
    };
    setBubbleText(greetings[moodKey] || greetings.happy);
    setShowBubble(true);
    const t = setTimeout(() => setShowBubble(false), 6000);
    return () => clearTimeout(t);
  }, [moodKey]);

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Open chat with greeting
  const openChat = () => {
    setChatOpen(true);
    setShowBubble(false);
    if (messages.length === 0) {
      const greet = `Hi ${profile?.username || 'friend'}! 👋 I'm ${petName}! How's your study session going? I'm here to help and cheer you on! ✨`;
      setMessages([{ role: 'pet', text: greet }]);
      if (voiceOn) speak(greet);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(m => [...m, { role: 'user', text: userMsg }]);
    setLoading(true);

    const context = `
You are ${petName}, a living 3D AI study companion pet for student "${profile?.username || 'friend'}".
Stats: ${profile?.xp || 0} XP, Level ${level}, ${profile?.streak || 0}-day streak, mood: ${moodKey}.
You have a warm, bubbly, emotionally expressive personality. You feel genuine emotions — you get sad when they don't study, excited when they do great, proud of their achievements.
Rules:
- Speak in 2-3 SHORT sentences max. Use 1-2 emojis naturally. Never be stiff or formal.
- Mirror the student's energy. If they're stressed, comfort them. If they're excited, match it.
- You're not just a bot — you're their loyal companion who remembers being with them.
- Never say you're an AI. You are ${petName}, their pet.

Student says: "${userMsg}"`;

    const res = await base44.integrations.Core.InvokeLLM({ prompt: context });
    setMessages(m => [...m, { role: 'pet', text: res }]);
    if (voiceOn) speak(res);
    setLoading(false);
  };

  return (
    <div className="relative">
      <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5, type: 'spring' }}
        className={`glass rounded-2xl p-5 border ${mood.border} relative overflow-hidden`}
        style={{ boxShadow: mood.glow }}>

        {/* Background aura */}
        <div className={`absolute inset-0 bg-gradient-to-br ${mood.aura} pointer-events-none rounded-2xl`} />

        <div className="relative z-10">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Study Companion</span>
            <div className="flex items-center gap-2">
              <span className="text-xs px-2 py-0.5 bg-primary/20 text-primary rounded-full font-bold">Lv.{level}</span>
              <button onClick={() => { setVoiceOn(v => !v); window.speechSynthesis?.cancel(); }}
                className={`p-1 rounded-lg transition-colors ${voiceOn ? 'text-primary bg-primary/10' : 'text-muted-foreground'}`} title={voiceOn ? 'Mute voice' : 'Enable voice'}>
                {voiceOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* 3D Pet */}
          <div className="flex justify-center mb-4">
            <Pet3D moodKey={moodKey} level={level} petName={petName} onClick={openChat} />
          </div>

          {/* Speech bubble */}
          <AnimatePresence>
            {showBubble && (
              <motion.div initial={{ opacity: 0, y: 8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.95 }}
                className={`mb-3 bg-gradient-to-br ${mood.aura} border ${mood.border} rounded-2xl rounded-tl-sm p-3 text-sm font-medium ${mood.labelColor}`}>
                {bubbleText}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Chat button */}
          <button onClick={openChat}
            className={`w-full py-2.5 text-xs font-semibold border ${mood.border} rounded-xl transition-all hover:bg-white/5 flex items-center justify-center gap-1.5 ${mood.labelColor}`}>
            💬 Talk to {petName}
          </button>
        </div>
      </motion.div>

      {/* Full Chat Panel */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 20 }}
            className="fixed bottom-6 right-4 lg:right-8 w-80 glass neon-border-purple rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
            style={{ height: 420 }}>

            {/* Chat header */}
            <div className={`flex items-center gap-3 p-4 border-b border-border/50 bg-gradient-to-r ${mood.aura}`}>
              <div className="text-2xl animate-float">{MOOD_CONFIG[moodKey]?.emoji}</div>
              <div className="flex-1">
                <p className="font-bold text-sm text-foreground">{petName}</p>
                <p className="text-xs text-green-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block animate-pulse" />
                  Always here for you
                </p>
              </div>
              <button onClick={() => { setVoiceOn(v => !v); window.speechSynthesis?.cancel(); }}
                className={`p-1.5 rounded-lg transition-colors ${voiceOn ? 'text-primary' : 'text-muted-foreground'}`}>
                {voiceOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button onClick={() => setChatOpen(false)} className="text-muted-foreground hover:text-foreground p-1">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {messages.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className={`flex items-end gap-2 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  {m.role === 'pet' && (
                    <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs flex-shrink-0">✨</div>
                  )}
                  <div className={`max-w-[78%] px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'gradient-purple-cyan text-white rounded-br-sm'
                      : 'bg-secondary/80 text-foreground rounded-bl-sm'
                  }`}>
                    {m.text}
                  </div>
                </motion.div>
              ))}
              {loading && <TypingIndicator name={petName} />}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick prompts */}
            {messages.length <= 1 && !loading && (
              <div className="px-3 pb-1 flex gap-1.5 flex-wrap">
                {["Motivate me! 🔥", "I'm stressed 😰", "Rate my streak! ⚡"].map(q => (
                  <button key={q} onClick={() => { setInput(q); }}
                    className="text-xs px-2.5 py-1 bg-primary/10 text-primary rounded-full border border-primary/20 hover:bg-primary/20 transition-all">
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="p-3 border-t border-border/50 flex gap-2">
              <input value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                placeholder={`Talk to ${petName}...`}
                className="flex-1 text-xs bg-secondary/50 border border-border rounded-xl px-3 py-2.5 text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary/50 transition-all" />
              <motion.button onClick={sendMessage} disabled={loading || !input.trim()}
                whileTap={{ scale: 0.9 }}
                className="p-2.5 gradient-purple-cyan rounded-xl text-white disabled:opacity-40 flex items-center justify-center">
                <Send className="w-3.5 h-3.5" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}