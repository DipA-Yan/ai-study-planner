import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { generateStudyPlan } from '../services/aiService';
import { supabase } from '../lib/supabase';
import { Loader2, Target, Clock, Calendar, Zap, Sun, Moon, LogOut } from 'lucide-react';

export const GoalSetup: React.FC = () => {
  const { session, profile, refreshData, theme, toggleTheme, logout } = useAppContext();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    goal: '',
    skillLevel: 'Beginner' as const,
    dailyMinutes: 60,
    durationDays: 30,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !profile) return;
    setLoading(true);

    try {
      // 1. Update Profile in DB
      const startDate = new Date().toISOString();
      await supabase.from('profiles').update({
        goal: formData.goal,
        skill_level: formData.skillLevel,
        daily_minutes: formData.dailyMinutes,
        duration_days: formData.durationDays,
        start_date: startDate
      }).eq('id', session.user.id);

      // 2. Generate Plan using AI
      const updatedProfile = { ...profile, ...formData, startDate };
      const plan = await generateStudyPlan(updatedProfile);

      // 3. Insert Plans and Tasks into DB
      for (const day of plan) {
        const { data: planData } = await supabase.from('study_plans').insert({
          user_id: session.user.id,
          day_number: day.dayNumber,
          date: day.date,
          topic: day.topic
        }).select().single();

        if (planData && day.tasks.length > 0) {
          const tasksToInsert = day.tasks.map(t => ({
            plan_id: planData.id,
            title: t.title,
            estimated_minutes: t.estimatedMinutes,
            status: 'pending'
          }));
          await supabase.from('tasks').insert(tasksToInsert);
        }
      }

      // 4. Refresh global state and navigate
      await refreshData();
      navigate('/dashboard');

    } catch (error) {
      console.error("Setup Error:", error);
      alert("Failed to generate and save plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 transition-colors">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
        <h2 className="text-xl font-semibold text-slate-800 dark:text-white">Crafting your personalized plan...</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-2 text-center max-w-md">Our AI is analyzing your goals and saving your day-by-day roadmap securely.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center transition-colors relative">
      <div className="absolute top-6 right-6 flex items-center gap-3">
        <button 
          onClick={toggleTheme} 
          className="p-3 rounded-2xl bg-white dark:bg-slate-900 shadow-lg border border-slate-100 dark:border-slate-800 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-all"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
        <button 
          onClick={logout}
          className="p-3 rounded-2xl bg-white dark:bg-slate-900 shadow-lg border border-slate-100 dark:border-slate-800 text-red-500 hover:text-red-700 dark:hover:text-red-400 transition-all flex items-center gap-2 font-medium"
          title="Sign Out"
        >
          <LogOut className="w-5 h-5" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>

      <div className="max-w-2xl w-full bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-black/50 border border-slate-200 dark:border-slate-800 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Set Your Learning Goal</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Tell us what you want to achieve and we'll handle the planning.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-5">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                <Target className="w-4 h-4 text-blue-500" />
                What do you want to learn?
              </label>
              <input 
                type="text" 
                required
                value={formData.goal}
                onChange={(e) => setFormData({...formData, goal: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="e.g. Learn MERN Stack, Master Python etc."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  Current Skill Level
                </label>
                <select 
                  value={formData.skillLevel}
                  onChange={(e) => setFormData({...formData, skillLevel: e.target.value as any})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  <Calendar className="w-4 h-4 text-purple-500" />
                  Target Duration (Days)
                </label>
                <input 
                  type="number" 
                  min="1" max="365" required
                  value={formData.durationDays}
                  onChange={(e) => setFormData({...formData, durationDays: parseInt(e.target.value)})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                <Clock className="w-4 h-4 text-green-500" />
                Daily Study Time (Minutes)
              </label>
              <input 
                type="range" 
                min="15" max="240" step="15"
                value={formData.dailyMinutes}
                onChange={(e) => setFormData({...formData, dailyMinutes: parseInt(e.target.value)})}
                className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="text-right mt-2 text-sm font-semibold text-blue-600 dark:text-blue-400">
                {formData.dailyMinutes} mins / day
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
            <button 
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-4 rounded-xl transition-all shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2"
            >
              Generate AI Plan
              <Zap className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
