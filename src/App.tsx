import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';
import { Layout } from './components/Layout';
import { Landing } from './pages/Landing';
import { Auth } from './pages/Auth';
import { GoalSetup } from './pages/GoalSetup';
import { Dashboard } from './pages/Dashboard';
import { MentorChat } from './pages/MentorChat';
import { Feedback } from './pages/Feedback';
import { Loader2 } from 'lucide-react';

import { NotFound } from './pages/NotFound';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { session, studyPlan, isLoading } = useAppContext();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!session) return <Navigate to="/" />;

  // If they have a session but haven't set a goal/plan yet
  if (studyPlan.length === 0 && window.location.pathname !== '/setup') {
    return <Navigate to="/setup" />;
  }

  return <>{children}</>;
};

const AppRoutes = () => {
  const { session, studyPlan, isLoading } = useAppContext();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={session ? <Navigate to={studyPlan.length > 0 ? "/dashboard" : "/setup"} /> : <Landing />} />
      <Route path="/signin" element={session ? <Navigate to={studyPlan.length > 0 ? "/dashboard" : "/setup"} /> : <Auth mode="login" />} />
      <Route path="/signup" element={session ? <Navigate to={studyPlan.length > 0 ? "/dashboard" : "/setup"} /> : <Auth mode="signup" />} />
      <Route path="/setup" element={session && studyPlan.length === 0 ? <GoalSetup /> : <Navigate to={session ? "/dashboard" : "/"} />} />

      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/ai-mentor" element={<MentorChat />} />
        <Route path="/insights" element={<Feedback />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AppProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AppProvider>
  );
}

export default App;
