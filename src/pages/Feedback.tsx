import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { generateFeedback } from '../services/aiService';
import { Loader2, TrendingUp, TrendingDown, Lightbulb, RefreshCw, AlertCircle, Bookmark } from 'lucide-react';

const RiskCard = ({ risk, skipped }: { risk: string, skipped: number }) => {
  const getColors = () => {
    if (risk === 'Failed') return 'bg-red-600 text-white shadow-xl shadow-red-500/20 ring-4 ring-red-500/10';
    if (risk === 'High') return 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400 border-red-200 dark:border-red-800';
    if (risk === 'Medium') return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800';
    return 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400 border-green-200 dark:border-green-800';
  };

  return (
    <div className={`p-6 rounded-[2rem] border-2 mb-8 transition-all hover:scale-[1.01] ${getColors()}`}>
      <div className="flex items-center gap-5">
        <div className={`p-4 rounded-2xl ${risk === 'Failed' ? 'bg-white/20' : 'bg-white dark:bg-slate-900 shadow-sm'}`}>
          <AlertCircle className={`w-8 h-8 ${risk === 'Failed' ? 'text-white' : risk === 'High' ? 'text-red-500' : risk === 'Medium' ? 'text-yellow-500' : 'text-green-500'}`} />
        </div>
        <div>
          <h3 className="text-xl font-black uppercase tracking-tight">System Status: {risk} Risk</h3>
          <p className="text-sm opacity-90 font-semibold leading-relaxed">
            {risk === 'Failed' && "CRITICAL: Journey timeline expired with zero progress. Recommendation: Full Reset."}
            {risk === 'High' && `WARNING: You've skipped ${skipped} tasks. Your journey is in High Risk of failure.`}
            {risk === 'Medium' && `CAUTION: ${skipped} task(s) skipped. Your learning momentum is slowing down.`}
            {risk === 'Low' && "OPTIMAL: Your progress is steady. You are in the safe zone!"}
          </p>
        </div>
      </div>
    </div>
  );
};

export const Feedback: React.FC = () => {
  const { studyPlan, feedback, setFeedback, riskLevel, skippedCount } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  // Check for any hard tasks to give revision advice
  const hasHardTasks = useMemo(() => 
    studyPlan.some(d => d.tasks.some(t => t.difficulty === 'hard')), 
  [studyPlan]);

  const fetchFeedback = async () => {
    setLoading(true);
    setHasAnalyzed(true);
    // Get non-pending tasks
    const recentDays = studyPlan.filter(d => d.tasks.some(t => t.status !== 'pending')).slice(-7);
    const newFeedback = await generateFeedback(recentDays);
    if (newFeedback) setFeedback(newFeedback);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
        <p className="text-slate-500 dark:text-slate-400 font-bold text-lg animate-pulse">Analyzing Habits...</p>
      </div>
    );
  }

  // Initial Empty State
  if (!feedback && !hasAnalyzed) {
    return (
      <div className="p-8 max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[70vh] text-center">
        <div className="bg-yellow-100 dark:bg-yellow-900/30 p-8 rounded-[2.5rem] mb-6 shadow-xl shadow-yellow-500/10">
          <Lightbulb className="w-16 h-16 text-yellow-500 dark:text-yellow-400" />
        </div>
        <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Insights Radar</h2>
        <p className="text-lg text-slate-500 dark:text-slate-400 mb-8 max-w-md font-medium">
          Do your work for a few days so we can map your learning patterns and risks.
        </p>
        <button 
          onClick={fetchFeedback}
          className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-5 rounded-2xl font-black transition-all shadow-xl shadow-blue-500/40 flex items-center gap-2 active:scale-95"
        >
          <RefreshCw className="w-6 h-6" />
          START ANALYSIS
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8 max-w-4xl mx-auto space-y-8">
      <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Performance Statistics</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Daily health & risk monitoring.</p>
        </div>
        <button 
          onClick={fetchFeedback}
          className="p-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-2xl border border-slate-200 dark:border-slate-700 transition-all active:scale-95"
        >
          <RefreshCw className="w-6 h-6 text-slate-600 dark:text-slate-300" />
        </button>
      </div>

      <RiskCard risk={riskLevel} skipped={skippedCount} />

      {hasHardTasks && (
        <div className="bg-indigo-50 dark:bg-indigo-900/20 border-2 border-indigo-200 dark:border-indigo-800 p-6 rounded-3xl flex items-start gap-4">
          <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-600/20 shrink-0">
            <Bookmark className="w-6 h-6 text-white" />
          </div>
          <div>
            <h4 className="font-black text-indigo-900 dark:text-indigo-100 text-lg uppercase tracking-tight">Revision Needed!</h4>
            <p className="text-indigo-700 dark:text-indigo-300 font-medium leading-relaxed">
              You marked some tasks as <b>Hard</b> recently. Our AI recommends taking time specifically to revise these concepts.
            </p>
          </div>
        </div>
      )}

      {!feedback ? (
        <div className="bg-white dark:bg-slate-900 p-12 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 text-center space-y-4">
          <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">Pulse check complete: Not enough trend data.</p>
          <p className="text-sm text-slate-400">Mark at least 3 tasks as completed to unlock deeper trend analysis.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-green-100 dark:border-green-900/30 shadow-sm hover:shadow-lg transition-shadow">
            <h2 className="text-xl font-black text-green-700 dark:text-green-400 flex items-center gap-2 mb-6 uppercase tracking-wider">
              <TrendingUp className="w-6 h-6" />
              Wins
            </h2>
            <ul className="space-y-4">
              {feedback.strengths.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-700 dark:text-slate-300 font-medium bg-green-50/50 dark:bg-green-900/10 p-4 rounded-2xl border border-green-50 dark:border-green-900/20">
                  <div className="w-2 h-2 rounded-full bg-green-500 mt-2 shrink-0"></div>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-red-100 dark:border-red-900/30 shadow-sm hover:shadow-lg transition-shadow">
            <h2 className="text-xl font-black text-red-700 dark:text-red-400 flex items-center gap-2 mb-6 uppercase tracking-wider">
              <TrendingDown className="w-6 h-6" />
              Leaks
            </h2>
            <ul className="space-y-4">
              {feedback.weaknesses.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-700 dark:text-slate-300 font-medium bg-red-50/50 dark:bg-red-900/10 p-4 rounded-2xl border border-red-50 dark:border-red-900/20">
                  <div className="w-2 h-2 rounded-full bg-red-500 mt-2 shrink-0"></div>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 bg-gradient-to-br from-slate-900 to-black p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <Lightbulb className="w-32 h-32 text-yellow-400" />
            </div>
            <h2 className="text-2xl font-black text-white flex items-center gap-3 mb-8 uppercase tracking-widest relative z-10">
              <Lightbulb className="w-8 h-8 text-yellow-400" />
              AI Battlefield Strategy
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
              {feedback.suggestions.map((item, i) => (
                <li key={i} className="flex flex-col gap-2 bg-white/5 hover:bg-white/10 p-6 rounded-[1.5rem] border border-white/10 transition-colors">
                  <span className="text-yellow-400 font-black text-2xl">0{i + 1}</span>
                  <span className="text-slate-200 font-bold leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
