import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { TrendingUp, Target, Clock, Zap, Trophy, Flame, Calendar, BarChart3 } from 'lucide-react';

const ProgressPage = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Mock data for progress visualization
  const weeklyProgress = [
    { day: 'Mon', hours: 2 },
    { day: 'Tue', hours: 1.5 },
    { day: 'Wed', hours: 3 },
    { day: 'Thu', hours: 2 },
    { day: 'Fri', hours: 1 },
    { day: 'Sat', hours: 4 },
    { day: 'Sun', hours: 2.5 }
  ];

  const maxHours = Math.max(...weeklyProgress.map(d => d.hours));

  return (
    <div data-testid="progress-page" className={`min-h-full p-6 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className={`text-3xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Progress Tracker
          </h1>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className={`rounded-xl p-4 ${isDark ? 'bg-slate-900/50 border border-slate-800' : 'bg-white border border-slate-200'}`}>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${isDark ? 'bg-indigo-500/20' : 'bg-indigo-100'}`}>
                <Zap className={`w-5 h-5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
              </div>
              <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{user?.xp || 450}</div>
              <div className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>Total XP</div>
            </div>
            <div className={`rounded-xl p-4 ${isDark ? 'bg-slate-900/50 border border-slate-800' : 'bg-white border border-slate-200'}`}>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${isDark ? 'bg-emerald-500/20' : 'bg-emerald-100'}`}>
                <Trophy className={`w-5 h-5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
              </div>
              <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{user?.completed_projects?.length || 1}</div>
              <div className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>Completed</div>
            </div>
            <div className={`rounded-xl p-4 ${isDark ? 'bg-slate-900/50 border border-slate-800' : 'bg-white border border-slate-200'}`}>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${isDark ? 'bg-orange-500/20' : 'bg-orange-100'}`}>
                <Flame className={`w-5 h-5 ${isDark ? 'text-orange-400' : 'text-orange-600'}`} />
              </div>
              <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{user?.streak || 7}</div>
              <div className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>Day Streak</div>
            </div>
            <div className={`rounded-xl p-4 ${isDark ? 'bg-slate-900/50 border border-slate-800' : 'bg-white border border-slate-200'}`}>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${isDark ? 'bg-purple-500/20' : 'bg-purple-100'}`}>
                <Clock className={`w-5 h-5 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
              </div>
              <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>16h</div>
              <div className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>This Week</div>
            </div>
          </div>

          {/* Weekly Activity */}
          <div className={`rounded-xl p-6 mb-6 ${isDark ? 'bg-slate-900/50 border border-slate-800' : 'bg-white border border-slate-200'}`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Weekly Activity</h2>
              <div className="flex items-center gap-1">
                <BarChart3 className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                <span className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>Hours studied</span>
              </div>
            </div>
            <div className="flex items-end justify-between gap-2 h-32">
              {weeklyProgress.map((day, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${(day.hours / maxHours) * 100}%` }}
                    transition={{ delay: i * 0.1, duration: 0.5 }}
                    className={`w-full rounded-t-lg ${
                      i === 5 
                        ? 'bg-gradient-to-t from-indigo-500 to-purple-500' 
                        : isDark ? 'bg-slate-700' : 'bg-slate-200'
                    }`}
                  />
                  <span className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>{day.day}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Level Progress */}
          <div className={`rounded-xl p-6 ${isDark ? 'bg-slate-900/50 border border-slate-800' : 'bg-white border border-slate-200'}`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Level Progress</h2>
              <div className={`px-3 py-1 rounded-full text-sm font-bold ${isDark ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-600'}`}>
                Level {user?.level || 5}
              </div>
            </div>
            <div className={`h-3 rounded-full overflow-hidden mb-2 ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '90%' }}
                transition={{ duration: 1 }}
                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
              />
            </div>
            <div className="flex justify-between text-xs">
              <span className={isDark ? 'text-slate-500' : 'text-slate-500'}>450 / 500 XP</span>
              <span className={isDark ? 'text-indigo-400' : 'text-indigo-600'}>50 XP to Level 6</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProgressPage;
