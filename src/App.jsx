import { Toaster } from "@/components/ui/toaster"
import { Toaster as Sonner } from "@/components/ui/sonner"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import ProtectedRoute from '@/components/ProtectedRoute';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';

// Auth Pages
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';

// App Pages
import Onboarding from '@/pages/Onboarding';
import Dashboard from '@/pages/Dashboard';
import Missions from '@/pages/Missions';
import MissionDetail from '@/pages/MissionDetail';
import Timer from '@/pages/Timer';
import Leaderboard from '@/pages/Leaderboard';
import Analytics from '@/pages/Analytics';
import DailyTasks from '@/pages/DailyTasks';
import Referral from '@/pages/Referral';
import Rules from '@/pages/Rules';
import Settings from '@/pages/Settings';

// Layout
import AppLayout from '@/components/layout/AppLayout';

const Loader = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-background">
    <div className="text-center space-y-4">
      <div className="relative mx-auto w-16 h-16">
        <div className="w-16 h-16 gradient-purple-cyan rounded-2xl flex items-center justify-center animate-pulse-glow">
          <span className="text-3xl">⚡</span>
        </div>
        <div className="absolute inset-0 rounded-2xl border-2 border-primary/40 animate-ping" />
      </div>
      <p className="text-muted-foreground text-sm font-medium">Loading StudySprint...</p>
    </div>
  </div>
);

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) return <Loader />;

  if (authError) {
    if (authError.type === 'user_not_registered') return <UserNotRegisteredError />;
    if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/onboarding" element={<Onboarding />} />

      {/* Protected App Routes */}
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/missions" element={<Missions />} />
          <Route path="/mission/:id" element={<MissionDetail />} />
          <Route path="/timer" element={<Timer />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/daily-tasks" element={<DailyTasks />} />
          <Route path="/referral" element={<Referral />} />
          <Route path="/rules" element={<Rules />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
        <Sonner position="top-center" />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App