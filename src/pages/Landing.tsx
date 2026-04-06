import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { BookOpen, BrainCircuit, TrendingUp, Sun, Moon, Star } from 'lucide-react';

export const Landing: React.FC = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useAppContext();

  const testimonials = [
    { name: "Sarah K.", role: "Frontend Dev", text: "The adaptive scheduling saved me when I missed a day! It automatically adjusted my workload." },
    { name: "David M.", role: "Student", text: "Finally learned React in 30 days without burning out. The daily tasks are perfectly sized." },
    { name: "Elena R.", role: "Data Analyst", text: "The AI mentor feels like having a real tutor right beside me. Explanations are crystal clear." },
    { name: "James T.", role: "Career Switcher", text: "Best study planner I've ever used. The streak system keeps me incredibly motivated." }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 flex flex-col font-sans selection:bg-blue-200 dark:selection:bg-blue-900 transition-colors duration-300">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-6 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/30">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight hidden sm:block">StudyPilot</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={toggleTheme} className="p-2.5 rounded-full bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-sm">
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            onClick={() => navigate('/signin')}
            className="px-6 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-medium rounded-full hover:scale-105 transition-transform shadow-md"
          >
            Sign In
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 mt-8 sm:mt-12 mb-20">
        <div className="text-center max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium text-sm border border-blue-100 dark:border-blue-800/50 mb-4 shadow-sm">
            <BrainCircuit className="w-4 h-4" />
            <span>AI-Powered Learning Journeys</span>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight leading-tight">
            Master any skill with a plan that <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500">adapts to you.</span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed px-4">
            Stop following rigid tutorials. Our AI generates a personalized daily curriculum and dynamically adjusts it based on your progress, struggles and schedule.
          </p>
          <div className="pt-4">
            <button
              onClick={() => navigate('/signup')}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white text-lg font-semibold rounded-full shadow-xl shadow-blue-500/30 hover:scale-105 transition-all flex items-center gap-2 mx-auto"
            >
              Start Your Journey
              <TrendingUp className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Video Showcase */}
        <div className="mt-16 sm:mt-20 w-full max-w-5xl mx-auto px-4 relative group">
          {/* Very subtle accent glow behind the video */}
          <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600/50 to-indigo-600/50 rounded-2xl blur-md opacity-10 group-hover:opacity-20 transition duration-500"></div>
          
          <div className="relative rounded-2xl overflow-hidden shadow-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 aspect-video">
            <video
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
            >
              {/* Using a high quality free Pixabay video of a girl reading a book */}
              <source src="https://cdn.pixabay.com/video/2020/03/28/34474-402606890_large.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      </main>

      {/* Marquee Testimonials */}
      <div className="w-full overflow-hidden py-16">
        <div className="flex w-[200%] animate-marquee hover:[animation-play-state:paused]">
          {/* Double the array for seamless infinite scrolling */}
          {[...testimonials, ...testimonials].map((t, i) => (
            <div key={i} className="w-80 sm:w-96 flex-shrink-0 mx-4 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="flex items-center gap-1 mb-3 text-yellow-400">
                {[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 fill-current" />)}
              </div>
              <p className="text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed mb-4">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-white text-sm">{t.name}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row justify-between items-center gap-6 mt-auto">
        <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-bold">
          <BookOpen className="w-5 h-5 text-blue-600" />
          StudyPilot
        </div>
        <div className="flex flex-wrap justify-center gap-6 text-sm text-slate-500 dark:text-slate-400">
          <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">About</a>
          <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Contact</a>
          <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Terms of Service</a>
        </div>
        <div className="text-sm text-slate-400">
          © 2026 StudyPilot.
        </div>
      </footer>
    </div>
  );
};
