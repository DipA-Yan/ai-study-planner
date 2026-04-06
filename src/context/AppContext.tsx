import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, DayPlan, TaskStatus, TaskDifficulty, ChatMessage, WeeklyFeedback } from '../types';
import { supabase } from '../lib/supabase';
import { Session } from '@supabase/supabase-js';

interface AppContextType {
  session: Session | null;
  isLoading: boolean;
  profile: UserProfile | null;
  setProfile: (profile: UserProfile | null) => void;
  studyPlan: DayPlan[];
  setStudyPlan: (plan: DayPlan[]) => void;
  currentDay: number;
  updateTask: (dayNumber: number, taskId: string, status: TaskStatus, difficulty?: TaskDifficulty) => Promise<void>;
  chatHistory: ChatMessage[];
  addChatMessage: (msg: ChatMessage) => void;
  feedback: WeeklyFeedback | null;
  setFeedback: (fb: WeeklyFeedback | null) => void;
  logout: () => Promise<void>;
  deleteJourney: () => Promise<void>;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  refreshData: () => Promise<void>;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Failed';
  isFailed: boolean;
  isFinished: boolean;
  skippedCount: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfileState] = useState<UserProfile | null>(null);
  const [studyPlan, setStudyPlanState] = useState<DayPlan[]>([]);
  const [currentDay, setCurrentDay] = useState<number>(1);
  const [chatHistory, setChatHistoryState] = useState<ChatMessage[]>([]);
  const [feedback, setFeedbackState] = useState<WeeklyFeedback | null>(null);
  const [isFinished, setIsFinished] = useState(false);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const savedTheme = localStorage.getItem('asp_theme');
    if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('asp_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const fetchUserData = async (userId: string) => {
    try {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profileData) {
        setProfileState({
          id: profileData.id,
          name: profileData.name || 'Student',
          goal: profileData.goal || '',
          skillLevel: profileData.skill_level as any || 'Beginner',
          dailyMinutes: profileData.daily_minutes || 60,
          durationDays: profileData.duration_days || 30,
          startDate: profileData.start_date || new Date().toISOString(),
        });

        const { data: plansData } = await supabase
          .from('study_plans')
          .select('*, tasks(*)')
          .eq('user_id', userId)
          .order('day_number', { ascending: true });

          if (plansData && plansData.length > 0) {
            let formattedPlans: DayPlan[] = plansData.map(p => ({
              id: p.id,
              dayNumber: p.day_number,
              date: p.date,
              topic: p.topic,
              tasks: (p.tasks || []).map((t: any) => ({
                id: t.id,
                plan_id: t.plan_id,
                title: t.title,
                estimatedMinutes: t.estimated_minutes,
                status: t.status,
                difficulty: t.difficulty,
                createdAt: t.created_at
              })).sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
            }));

            // 4 AM Reset Point & Current Day Calculation (Handles Local Timezones)
            const getResetPointUTC = (d: Date) => {
              const r = new Date(d);
              if (r.getHours() < 4) r.setDate(r.getDate() - 1);
              r.setHours(4, 0, 0, 0);
              return r.getTime();
            };

            const startResetUTC = getResetPointUTC(new Date(profileData.start_date));
            const nowResetUTC = getResetPointUTC(new Date());

            const msPerDay = 1000 * 60 * 60 * 24;
            const diffDays = Math.round((nowResetUTC - startResetUTC) / msPerDay);

            const calculatedDayNumber = Math.min(
              profileData.duration_days,
              Math.max(1, diffDays + 1)
            );

            const overDeadline = (diffDays + 1 > profileData.duration_days);
            setCurrentDay(calculatedDayNumber);
            setIsFinished(overDeadline);

            // Carry Over Logic: Move pending/skipped tasks from past days to today
            let needsRefetch = false;
            const currentPlan = formattedPlans.find(p => p.dayNumber === calculatedDayNumber);

            if (currentPlan && currentPlan.id) {
              const tasksToUpdate: { id: string, title: string, status: string }[] = [];
              formattedPlans.forEach(plan => {
                if (plan.dayNumber < calculatedDayNumber) {
                  plan.tasks.forEach(t => {
                    if (t.status === 'pending' || t.status === 'skipped') {
                       // Prepend [Missed] if not already present
                       const newTitle = t.title.startsWith('[Missed]') ? t.title : `[Missed] ${t.title}`;
                       tasksToUpdate.push({ id: t.id, title: newTitle, status: 'pending' });
                    }
                  });
                }
              });

              if (tasksToUpdate.length > 0) {
                // Update DB: Push everything to today and update titles/status
                for (const task of tasksToUpdate) {
                  await supabase.from('tasks')
                    .update({ 
                      plan_id: currentPlan.id,
                      title: task.title,
                      status: task.status
                    })
                    .eq('id', task.id);
                }
                needsRefetch = true;
              }
            }

            if (needsRefetch) {
              // Re-fetch to get updated structure
              const { data: refreshedPlans } = await supabase
                .from('study_plans')
                .select('*, tasks(*)')
                .eq('user_id', userId)
                .order('day_number', { ascending: true });

              if (refreshedPlans) {
                formattedPlans = refreshedPlans.map(p => ({
                  id: p.id,
                  dayNumber: p.day_number,
                  date: p.date,
                  topic: p.topic,
                  tasks: (p.tasks || []).map((t: any) => ({
                    id: t.id,
                    plan_id: t.plan_id,
                    title: t.title,
                    estimatedMinutes: t.estimated_minutes,
                    status: t.status,
                    difficulty: t.difficulty,
                    createdAt: t.created_at
                  })).sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
                }));
              }
            }

            setStudyPlanState(formattedPlans);
          } else {
            setStudyPlanState([]);
          }
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchUserData(session.user.id);
      else setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setTimeout(() => {
        if (session) {
          fetchUserData(session.user.id);
        } else {
          setProfileState(null);
          setStudyPlanState([]);
          setIsLoading(false);
        }
      }, 0);
    });

    return () => subscription.unsubscribe();
  }, []);

  const updateTask = async (dayNumber: number, taskId: string, status: TaskStatus, difficulty?: TaskDifficulty) => {
    let currentTaskTitle = '';
    const newPlan = studyPlan.map(day => {
      if (day.dayNumber === dayNumber) {
        return {
          ...day,
          tasks: day.tasks.map(t => {
            if (t.id === taskId) {
              currentTaskTitle = t.title;
              return { ...t, status, difficulty: difficulty !== undefined ? difficulty : t.difficulty };
            }
            return t;
          })
        };
      }
      return day;
    });
    setStudyPlanState(newPlan);

    const updatePayload: any = { status };
    if (difficulty !== undefined) updatePayload.difficulty = difficulty;
    await supabase.from('tasks').update(updatePayload).eq('id', taskId);

    const nextDay = studyPlan.find(d => d.dayNumber === dayNumber + 1);
    if (nextDay && nextDay.id) {
      let newTaskToInsert = null;

      if (difficulty === 'hard' && status === 'completed') {
        newTaskToInsert = { plan_id: nextDay.id, title: `Review: ${currentTaskTitle}`, estimated_minutes: 15, status: 'pending' };
      }

      if (newTaskToInsert) {
        const exists = nextDay.tasks.some(t => t.title === newTaskToInsert.title);
        if (!exists) {
          await supabase.from('tasks').insert(newTaskToInsert);
          await fetchUserData(session!.user.id);
        }
      }
    }
  };

  const deleteJourney = async () => {
    if (!session) return;
    setIsLoading(true);
    try {
      // 1. Find all plan IDs
      const { data: plans } = await supabase.from('study_plans').select('id').eq('user_id', session.user.id);
      if (plans && plans.length > 0) {
        const planIds = plans.map(p => p.id);
        // 2. Delete tasks
        await supabase.from('tasks').delete().in('plan_id', planIds);
      }
      // 3. Delete plans
      await supabase.from('study_plans').delete().eq('user_id', session.user.id);
      // 4. Reset profile
      await supabase.from('profiles').update({ goal: '', start_date: null }).eq('id', session.user.id);

      setStudyPlanState([]);
      setProfileState(prev => prev ? { ...prev, goal: '' } : null);
    } catch (error) {
      console.error("Error deleting journey:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  const { skippedCount, isFailed, riskLevel } = React.useMemo(() => {
    let skipped = 0;
    let completed = 0;
    let pending = 0;
    studyPlan.forEach(day => {
      day.tasks.forEach(t => {
        if (t.status === 'skipped') skipped++;
        if (t.status === 'completed') completed++;
        if (t.status === 'pending') pending++;
      });
    });

    // Failed if finished and there are tasks NOT COMPLETED (both skipped and pending count as failed learning)
    const failed = isFinished && (skipped > 0 || pending > 0);
    
    let level: 'Low' | 'Medium' | 'High' | 'Failed' = 'Low';
    if (failed) level = 'Failed';
    else if (skipped >= 3 || (currentDay > 3 && completed === 0)) level = 'High';
    else if (skipped >= 1) level = 'Medium';

    return { skippedCount: skipped, isFailed: failed, riskLevel: level };
  }, [studyPlan, currentDay, profile, isFinished]);

  return (
    <AppContext.Provider value={{
      session, isLoading,
      profile, setProfile: setProfileState,
      studyPlan, setStudyPlan: setStudyPlanState, currentDay, updateTask,
      chatHistory, addChatMessage: (msg) => setChatHistoryState(prev => [...prev, msg]),
      feedback, setFeedback: setFeedbackState,
      logout, deleteJourney, theme, toggleTheme, 
      refreshData: () => session ? fetchUserData(session.user.id) : Promise.resolve(),
      riskLevel, isFailed, isFinished, skippedCount
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppContext must be used within AppProvider");
  return context;
};
