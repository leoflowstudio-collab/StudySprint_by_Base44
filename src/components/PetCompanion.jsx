import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X } from "lucide-react";

const PET_MESSAGES = {
  happy: [
    "You're doing amazing! Keep it up! 🌟",
    "I'm so proud of you today! Let's crush those goals! 💪",
    "Your dedication inspires me! Ready for the next challenge? ⚡",
  ],
  excited: [
    "WOW! You're on FIRE today! 🔥🔥🔥",
    "Level up incoming! You're unstoppable! 🚀",
    "This is incredible! Let's go go GO! ⭐",
  ],
  sad: [
    "Hey... I miss studying with you. Come back? 😢",
    "Don't give up! Even 10 minutes helps. I believe in you! 💙",
    "Let's get back on track together. One step at a time! 🌱",
  ],
  sleepy: [
    "Zzz... Oh! You're here! Let's study! 😴➡️😊",
    "Wake me up when you're ready to sprint! ⚡",
  ],
};

const getPetEmoji = (mood, level) => {
  if (level >= 5) return mood === "happy" ? "🦄" : mood === "excited" ? "🐉" : "🦊";
  if (level >= 3) return mood === "happy" ? "🐺" : mood === "excited" ? "🦁" : "🐼";
  return mood === "happy" ? "🐱" : mood === "excited" ? "🐶" : "🐻";
};

export default function PetCompanion({ pet, xp }) {
  const [showChat, setShowChat] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  const mood = xp > 500 ? "excited" : xp > 100 ? "happy" : "sad";
  const petEmoji = getPetEmoji(mood, pet.level);
  const moodMessages = PET_MESSAGES[mood] || PET_MESSAGES.happy;
  const randomMsg = moodMessages[Math.floor(Math.random() * moodMessages.length)];

  const handleChat = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatInput("");
    setMessages(m => [...m, { role: "user", text: userMsg }]);
    setIsTyping(true);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `You are ${pet.name}, an AI study companion pet for a student. You are ${mood} mood. Level ${pet.level}. Be encouraging, friendly, and use emojis. Keep response to 2-3 sentences max. Student says: "${userMsg}"`
      });
      setMessages(m => [...m, { role: "pet", text: res }]);
    } catch {
      setMessages(m => [...m, { role: "pet", text: "Woof! I'm here for you! Keep studying! 🐾" }]);
    }
    setIsTyping(false);
  };

  return (
    <div className="glass rounded-2xl p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-space font-semibold text-sm">Study Companion</h2>
        <span className="text-xs text-primary bg-primary/20 px-2 py-0.5 rounded-full">Lv.{pet.level}</span>
      </div>

      {/* Pet Display */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
          className="text-7xl mb-3 cursor-pointer select-none"
          onClick={() => setShowChat(true)}
        >
          {petEmoji}
        </motion.div>
        <p className="font-space font-bold text-sm">{pet.name}</p>
        <div className={`text-xs mt-1 px-2 py-0.5 rounded-full ${mood === "happy" || mood === "excited" ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}>
          {mood === "excited" ? "⚡ Excited!" : mood === "happy" ? "😊 Happy" : "💙 Missing you"}
        </div>
        <p className="text-xs text-muted-foreground text-center mt-3 italic">"{randomMsg}"</p>
      </div>

      <button onClick={() => setShowChat(!showChat)} className="mt-3 w-full flex items-center justify-center gap-2 py-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-lg text-sm font-medium transition-all">
        <MessageCircle className="w-4 h-4" /> Chat with {pet.name}
      </button>

      {/* Chat Panel */}
      <AnimatePresence>
        {showChat && (
          <motion.div initial={{ opacity: 0, y: 20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-24 right-4 w-80 glass neon-border-purple rounded-2xl p-4 z-50 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{petEmoji}</span>
                <div><p className="text-sm font-bold">{pet.name}</p><p className="text-xs text-green-400">● Online</p></div>
              </div>
              <button onClick={() => setShowChat(false)} className="text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>
            </div>
            <div className="h-48 overflow-y-auto space-y-2 mb-3">
              {messages.length === 0 && <p className="text-xs text-muted-foreground text-center py-4">Start chatting with {pet.name}!</p>}
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] text-xs px-3 py-2 rounded-xl ${m.role === "user" ? "gradient-purple-cyan text-white" : "bg-secondary"}`}>{m.text}</div>
                </div>
              ))}
              {isTyping && <div className="flex justify-start"><div className="bg-secondary text-xs px-3 py-2 rounded-xl">typing...</div></div>}
            </div>
            <div className="flex gap-2">
              <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleChat()}
                placeholder="Ask your pet..." className="flex-1 bg-secondary/50 border border-border rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary/50" />
              <button onClick={handleChat} className="gradient-purple-cyan text-white px-3 py-2 rounded-lg text-xs font-bold">Send</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}