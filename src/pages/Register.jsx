import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Eye, EyeOff, Mail, Lock, User } from "lucide-react";
import { Link } from "react-router-dom";

export default function Register() {
  const [step, setStep] = useState(1); // 1=form, 2=otp
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) { setError("Passwords do not match"); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters"); return; }
    setLoading(true);
    setError("");
    try {
      await base44.auth.register({ email, password });
      setStep(2);
    } catch (err) {
      setError(err.message || "Registration failed");
    }
    setLoading(false);
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await base44.auth.verifyOtp({ email, otpCode: otp });
      base44.auth.setToken(res.access_token);
      window.location.href = "/onboarding";
    } catch (err) {
      setError(err.message || "Invalid OTP");
    }
    setLoading(false);
  };

  const handleResend = async () => {
    try { await base44.auth.resendOtp(email); } catch {}
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background">
      <div className="absolute top-20 right-20 w-64 h-64 rounded-full bg-primary/10 blur-3xl animate-float" />
      <div className="absolute bottom-20 left-20 w-80 h-80 rounded-full bg-accent/10 blur-3xl animate-float" style={{ animationDelay: "1s" }} />

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md mx-4">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 gradient-purple-cyan rounded-xl flex items-center justify-center animate-pulse-glow">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <span className="text-3xl font-space font-bold gradient-text">StudySprint</span>
          </div>
          <p className="text-muted-foreground">Join 10,000+ students leveling up! 🚀</p>
        </div>

        <div className="glass neon-border-purple rounded-2xl p-8">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div key="register" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                <h2 className="text-2xl font-space font-bold mb-6 text-center">Create Account</h2>
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Username</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="CoolStudent99"
                        className="w-full bg-secondary/50 border border-border rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-primary/50 transition-all" required />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com"
                        className="w-full bg-secondary/50 border border-border rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-primary/50 transition-all" required />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
                        className="w-full bg-secondary/50 border border-border rounded-xl pl-10 pr-10 py-3 text-sm focus:outline-none focus:border-primary/50 transition-all" required />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Confirm Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••"
                        className="w-full bg-secondary/50 border border-border rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-primary/50 transition-all" required />
                    </div>
                  </div>
                  {error && <div className="text-destructive text-sm text-center bg-destructive/10 rounded-lg py-2">{error}</div>}
                  <button type="submit" disabled={loading} className="w-full gradient-purple-cyan text-white font-semibold py-3 rounded-xl hover:opacity-90 transition-all disabled:opacity-50">
                    {loading ? "Creating..." : "Create Account 🚀"}
                  </button>
                </form>
                <div className="mt-6 text-center text-sm text-muted-foreground">
                  Already have an account? <Link to="/login" className="text-primary font-semibold hover:underline">Sign In</Link>
                </div>
              </motion.div>
            ) : (
              <motion.div key="otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="text-center mb-6">
                  <div className="text-4xl mb-3">📧</div>
                  <h2 className="text-2xl font-space font-bold">Verify Email</h2>
                  <p className="text-muted-foreground text-sm mt-2">We sent a code to <span className="text-primary">{email}</span></p>
                </div>
                <form onSubmit={handleVerify} className="space-y-4">
                  <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter 6-digit code"
                    className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 text-center text-lg tracking-widest focus:outline-none focus:border-primary/50 transition-all" required />
                  {error && <div className="text-destructive text-sm text-center bg-destructive/10 rounded-lg py-2">{error}</div>}
                  <button type="submit" disabled={loading} className="w-full gradient-purple-cyan text-white font-semibold py-3 rounded-xl hover:opacity-90 transition-all disabled:opacity-50">
                    {loading ? "Verifying..." : "Verify & Start ⚡"}
                  </button>
                  <button type="button" onClick={handleResend} className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors">
                    Resend Code
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}