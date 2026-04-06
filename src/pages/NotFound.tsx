import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, AlertCircle } from 'lucide-react';

export const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 transition-colors duration-300">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 mb-4 animate-bounce">
          <AlertCircle className="w-12 h-12" />
        </div>
        
        <h1 className="text-6xl font-black text-slate-900 dark:text-white">404</h1>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Page Not Found</h2>
        <p className="text-slate-600 dark:text-slate-400">
          The page you are looking for doesn't exist or has been moved.
        </p>

        <button 
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-8 py-3 rounded-2xl transition-all shadow-lg shadow-blue-500/30 active:scale-95"
        >
          <Home className="w-5 h-5" />
          Back to Home
        </button>
      </div>
    </div>
  );
};
