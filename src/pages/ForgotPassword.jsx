import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { Zap, Mail, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try { await base44.auth.resetPasswordRequest(email); } catch {}
    setSent(true);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-primary/10 blur-3xl animate-float" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md mx-4">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 gradient-purple-cyan rounded-xl flex items-center justify-center animate-pulse-glow">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <span className="text-3xl font-space font-bold gradient-text">StudySprint</span>
          </div>
        </div>
        <div className="glass neon-border-purple rounded-2xl p-8">
          {sent ? (
            <div className="text-center">
              <div className="text-5xl mb-4">✉️</div>
              <h2 className="text-2xl font-bold mb-2">Check your email!</h2>
              <p className="text-muted-foreground">If an account exists, we've sent a password reset link.</p>
              <Link to="/login" className="mt-6 inline-block text-primary hover:underline">Back to Login</Link>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-space font-bold mb-2 text-center">Reset Password</h2>
              <p className="text-muted-foreground text-sm text-center mb-6">Enter your email to receive a reset link</p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com"
                    className="w-full bg-secondary/50 border border-border rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-primary/50 transition-all" required />
                </div>
                <button type="submit" disabled={loading} className="w-full gradient-purple-cyan text-white font-semibold py-3 rounded-xl hover:opacity-90 transition-all disabled:opacity-50">
                  {loading ? "Sending..." : "Send Reset Link"}
                </button>
              </form>
              <Link to="/login" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mt-4 justify-center">
                <ArrowLeft className="w-4 h-4" /> Back to Login
              </Link>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}