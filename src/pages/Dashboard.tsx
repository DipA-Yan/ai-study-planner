import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { CheckCircle2, Circle, XCircle, Flame, Lock, CalendarCheck, ChevronRight, Trash2 } from 'lucide-react';
import { TaskStatus, TaskDifficulty } from '../types';
import { AnimatePresence, motion } from 'framer-motion';

export const Dashboard: React.FC = () => {
  const { profile, studyPlan, updateTask, currentDay, deleteJourney, isFailed, isFinished } = useAppContext();
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const navigate = useNavigate();

  const displayDayNumber = selectedDay || currentDay;
  const displayPlan = studyPlan.find(d => d.dayNumber === displayDayNumber);
  const isLocked = displayDayNumber > currentDay;
  const isPast = displayDayNumber < currentDay;

  // Filter tasks: on past days, only show finished tasks (pending must have moved)
  const displayTasks = useMemo(() => {
    if (!displayPlan) return [];
    if (isFailed && displayDayNumber === currentDay) return []; // Hide all on failure final day
    if (isPast) {
      return displayPlan.tasks.filter(t => t.status !== 'pending');
    }
    // On current/future days, show all. If it's today, sort missed tasks first.
    if (displayDayNumber === currentDay) {
       return [...displayPlan.tasks].sort((a: any, b: any) => {
         const aMissed = a.title.startsWith('[Missed]');
         const bMissed = b.title.startsWith('[Missed]');
         if (aMissed && !bMissed) return -1;
         if (!aMissed && bMissed) return 1;
         return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
       });
    }
    return displayPlan.tasks;
  }, [displayPlan, isPast, displayDayNumber, currentDay, isFailed]);

  const stats = useMemo(() => {
    let totalTasks = 0;
    let completedTasks = 0;
    let skippedTasks = 0;
    let streak = 0;

    // Calculate overall progress across ALL days
    studyPlan.forEach(day => {
      day.tasks.forEach(t => {
        totalTasks++;
        if (t.status === 'completed') completedTasks++;
        if (t.status === 'skipped') skippedTasks++;
      });
    });

    // Calculate Streak: Consecutive days counting backwards from yesterday
    for (let i = currentDay - 1; i >= 1; i--) {
      const day = studyPlan.find(d => d.dayNumber === i);
      // If a day has 0 completed tasks (e.g. missed day where tasks carried over), streak breaks
      if (day && day.tasks.some(t => t.status === 'completed')) {
        streak++;
      } else {
        break;
      }
    }

    // Add today to streak if at least one task is completed today
    const todayPlan = studyPlan.find(d => d.dayNumber === currentDay);
    if (todayPlan && todayPlan.tasks.some(t => t.status === 'completed')) {
      streak++;
    }

    const progressPercent = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
    return { progressPercent, completedTasks, skippedTasks, totalTasks, streak };
  }, [studyPlan, currentDay]);

  const confirmDelete = async () => {
    await deleteJourney();
    setShowDeleteModal(false);
    navigate('/setup');
  };

  if (!profile || !displayPlan) return <div className="p-8 text-slate-500 dark:text-slate-400 flex justify-center items-center h-full">Loading your journey...</div>;

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-8">
      {/* Custom Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowDeleteModal(false)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }} 
              animate={{ scale: 1, opacity: 1, y: 0 }} 
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl p-8 border border-slate-200 dark:border-slate-800"
            >
              <div className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-[2rem] flex items-center justify-center mx-auto mb-6 border border-red-100 dark:border-red-900/30">
                <Trash2 className="w-10 h-10 text-red-500 dark:text-red-400" />
              </div>
              <h3 className="text-2xl font-bold text-center text-slate-900 dark:text-white mb-2">Are you sure?</h3>
              <p className="text-center text-slate-500 dark:text-slate-400 mb-8 text-sm leading-relaxed px-2">
                This will delete your entire learning journey and erase all progress. This action cannot be undone.
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={confirmDelete}
                  className="w-full py-4 bg-red-500 hover:bg-red-600 text-white font-bold rounded-2xl transition-all shadow-lg shadow-red-500/20"
                >
                  Yes, Delete Journey
                </button>
                <button 
                  onClick={() => setShowDeleteModal(false)}
                  className="w-full py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all border border-slate-200 dark:border-slate-700"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Header Overview */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Your Journey</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium flex items-center gap-2">
            {profile.goal} <ChevronRight className="w-4 h-4" /> Day {currentDay}
          </p>
          {/* Debug Info */}
          <div className="mt-2 text-[10px] font-mono text-slate-400 flex gap-4">
             <span>Start: {new Date(profile.startDate).toLocaleString()}</span>
             <span>Now: {new Date().toLocaleString()}</span>
             <span>Current: Day {currentDay}</span>
          </div>
        </div>
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="bg-gradient-to-r from-orange-500 to-red-500 px-5 py-3 rounded-2xl flex items-center gap-3 shadow-lg shadow-orange-500/20 w-full sm:w-auto justify-center">
            <Flame className="w-6 h-6 text-white" />
            <span className="font-bold text-white text-lg">{stats.streak} Day Streak</span>
          </div>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="p-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors border border-red-200 dark:border-red-900/50"
            title="Reset Journey"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex justify-between text-sm font-bold mb-4">
          <span className="text-slate-700 dark:text-slate-300">Overall Course Completion</span>
          <span className="text-blue-600 dark:text-blue-400">{stats.progressPercent}%</span>
        </div>
        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-4 overflow-hidden shadow-inner">
          <div className="bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 h-4 rounded-full transition-all duration-1000 ease-out relative" style={{ width: `${stats.progressPercent}%` }}>
            <div className="absolute inset-0 bg-white/20 w-full h-full animate-pulse"></div>
          </div>
        </div>
        <div className="flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mt-4">
          <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg">{stats.completedTasks} / {stats.totalTasks} Tasks Done</span>
          <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg">{profile.durationDays - currentDay} Days Left</span>
        </div>
      </div>

      {/* Streak Calendar System */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Timeline</h2>
          <span className="text-xs text-slate-400 dark:text-slate-500">Scroll to view all days</span>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide snap-x transition-all">
          {studyPlan.map((day) => {
            const isDayPast = day.dayNumber < currentDay;
            const isDayActive = day.dayNumber === currentDay;
            const isSelected = displayDayNumber === day.dayNumber;

            return (
              <button
                key={day.dayNumber}
                onClick={() => setSelectedDay(day.dayNumber)}
                className={`snap-start flex flex-col items-center justify-center min-w-[80px] p-4 rounded-2xl border transition-all duration-200 ${isSelected ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-950 border-transparent scale-105' : 'border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700'
                  } ${isDayActive && !isFailed ? 'bg-gradient-to-b from-blue-50 to-white dark:from-blue-900/40 dark:to-slate-900 text-blue-700 dark:text-blue-300 shadow-md' :
                    (isDayPast || (isDayActive && isFailed)) ? (day.tasks.some(t => t.status === 'completed') ? 'bg-gradient-to-b from-green-50 to-white dark:from-green-900/20 dark:to-slate-900 text-green-700 dark:text-green-400' : 'bg-gradient-to-b from-red-50 to-white dark:from-red-900/20 dark:to-slate-900 text-red-700 dark:text-red-400') :
                      'bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-600 opacity-80'
                  }`}
              >
                <span className="text-xs font-bold mb-2">Day {day.dayNumber}</span>
                {isDayPast || (isDayActive && isFinished && isFailed) ? (day.tasks.some(t => t.status === 'completed') ? <CalendarCheck className="w-6 h-6" /> : <XCircle className="w-6 h-6" />) :
                  isDayActive ? <Circle className="w-6 h-6 fill-current" /> :
                    <Lock className="w-5 h-5" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tasks Section */}
      <div className="bg-slate-100/50 dark:bg-slate-900/50 p-6 rounded-3xl border border-slate-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center flex-wrap gap-2">
            <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-400 px-3 py-1 rounded-lg text-sm">Day {displayDayNumber}</span>
            {(!isFailed || displayDayNumber !== currentDay) && 
             (!isPast || displayPlan.tasks.some(t => t.status === 'completed')) && 
             displayPlan.topic}
          </h2>
          {isLocked && <span className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-lg flex items-center gap-1.5 w-fit"><Lock className="w-3.5 h-3.5" /> Locked</span>}
          {isPast && (displayPlan.tasks.some(t => t.status === 'completed') ? 
            <span className="px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold rounded-lg flex items-center gap-1.5 w-fit"><CalendarCheck className="w-3.5 h-3.5" /> Completed Day</span> :
            <span className="px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-bold rounded-lg flex items-center gap-1.5 w-fit"><XCircle className="w-3.5 h-3.5" /> Missed Day</span>
          )}
        </div>

        <div className="space-y-6">
          {displayTasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              isLocked={isLocked || isPast}
              onUpdate={(status, diff) => updateTask(displayDayNumber, task.id, status, diff)}
            />
          ))}

          {displayTasks.length === 0 && !isFailed && (
            <div className="text-center p-6 text-slate-500 dark:text-slate-400">No tasks for this day. (Pending tasks were carried over to your active day).</div>
          )}

          {isFinished && isFailed && displayDayNumber === currentDay && (
            <div className="bg-red-50 dark:bg-red-900/10 border-2 border-dashed border-red-200 dark:border-red-900/30 p-10 rounded-[2.5rem] text-center space-y-4 shadow-sm">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
              </div>
              <h2 className="text-2xl font-black text-red-600 dark:text-red-400 uppercase">Mission Failed</h2>
              <p className="text-slate-600 dark:text-slate-400 max-w-sm mx-auto text-sm font-medium">
                JOURNEY FAILED: You reached the final deadline with pending tasks. Momentum lost.
              </p>
              <button 
                onClick={() => setShowDeleteModal(true)}
                className="mt-4 px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-red-500/30 active:scale-95"
              >
                Reset & Restart
              </button>
            </div>
          )}

          {isFinished && !isFailed && displayDayNumber === currentDay && (
            <div className="bg-green-50 dark:bg-green-900/10 border-2 border-dashed border-green-200 dark:border-green-900/30 p-10 rounded-[2.5rem] text-center space-y-4 shadow-sm">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <CalendarCheck className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <h2 className="text-2xl font-black text-green-600 dark:text-green-400 uppercase">Mission Accomplished</h2>
              <p className="text-slate-600 dark:text-slate-400 max-w-sm mx-auto text-sm font-medium">
                NICE! You completed all objectives before the deadline.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button 
                  onClick={() => setShowDeleteModal(true)}
                  className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-95"
                >
                  Start Next Journey
                </button>
                <button 
                  onClick={() => navigate('/insights')}
                  className="px-8 py-3 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 transition-all font-mono text-xs tracking-tighter"
                >
                  Final Insights
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const TaskCard = ({ task, isLocked, onUpdate }: { task: any, isLocked: boolean, onUpdate: (s: TaskStatus, d?: TaskDifficulty) => void }) => {
  const isFinalized = task.status === 'completed' || task.status === 'skipped';

  const handleAction = (newStatus: TaskStatus) => {
    if (isLocked || isFinalized) return;
    onUpdate(newStatus);
  };

  const isMissed = task.title.startsWith('[Missed]');
  const cleanTitle = task.title.replace(/^\[Missed\]\s*/, '');

  return (
    <div className={`bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border transition-all duration-300 ${task.status === 'completed' ? 'border-green-200 dark:border-green-900/50 bg-green-50/50 dark:bg-green-900/10 shadow-sm' :
        task.status === 'skipped' ? 'border-red-100 dark:border-red-900/20 bg-red-50/30 dark:bg-red-900/5 opacity-80' :
          'border-slate-200 dark:border-slate-700 shadow-md hover:shadow-lg dark:hover:shadow-slate-800/50 hover:-translate-y-0.5'
      } ${isLocked ? 'opacity-70 pointer-events-none' : ''}`}>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1">
          {isMissed && (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-[10px] font-black uppercase tracking-wider rounded-md mb-2">
              Missed Task
            </span>
          )}
          <h3 className={`font-bold text-lg ${task.status === 'completed' ? 'text-slate-500 dark:text-slate-400 line-through' : task.status === 'skipped' ? 'text-red-400 dark:text-red-500 line-through' : 'text-slate-800 dark:text-slate-100'}`}>
            {cleanTitle}
          </h3>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1.5 flex items-center gap-2">
            <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-xs">{task.estimatedMinutes} mins</span>
          </p>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          {task.status === 'skipped' ? (
            <div className="p-2 text-red-600 dark:text-red-500 scale-110" title="Task Skipped">
              <XCircle className="w-8 h-8" />
            </div>
          ) : task.status === 'completed' ? (
            <div className="p-2 text-green-600 dark:text-green-500 scale-110" title="Task Completed">
              <CheckCircle2 className="w-8 h-8" />
            </div>
          ) : (
            <>
              <button 
                onClick={() => handleAction('skipped')} 
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors" 
                title="Skip Task"
              >
                <XCircle className="w-7 h-7" />
              </button>
              <button
                onClick={() => handleAction('completed')}
                className="p-2 rounded-xl transition-all text-slate-300 dark:text-slate-600 hover:text-green-500 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20"
                title="Mark Complete"
              >
                <Circle className="w-8 h-8" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Difficulty Feedback */}
      {task.status === 'completed' && !task.difficulty && !isLocked && (
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2">
          <span className="text-sm font-bold text-slate-600 dark:text-slate-400">How was this task?</span>
          <div className="flex gap-2">
            <button onClick={() => onUpdate('completed', 'easy')} className="flex-1 sm:flex-none px-4 py-2 text-xs font-bold rounded-xl bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors">Easy</button>
            <button onClick={() => onUpdate('completed', 'medium')} className="flex-1 sm:flex-none px-4 py-2 text-xs font-bold rounded-xl bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 hover:bg-amber-200 dark:hover:bg-amber-900/50 transition-colors">Medium</button>
            <button onClick={() => onUpdate('completed', 'hard')} className="flex-1 sm:flex-none px-4 py-2 text-xs font-bold rounded-xl bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors">Hard</button>
          </div>
        </div>
      )}

      {task.difficulty && (
        <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 capitalize">
          Rated: <span className={task.difficulty === 'hard' ? 'text-red-500' : task.difficulty === 'medium' ? 'text-amber-500' : 'text-green-500'}>{task.difficulty}</span>
        </div>
      )}
    </div>
  );
};
