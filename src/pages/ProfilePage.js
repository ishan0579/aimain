import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { Mail, GraduationCap, Award, Calendar, Zap, Trophy, Flame, Star } from 'lucide-react';

const ProfilePage = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const achievements = [
    { id: 1, title: 'First Steps', description: 'Completed your first project', icon: '🎯', unlocked: true },
    { id: 2, title: 'Fast Learner', description: 'Completed 5 projects', icon: '⚡', unlocked: true },
    { id: 3, title: 'Rising Star', description: 'Reached Level 5', icon: '⭐', unlocked: true },
    { id: 4, title: 'Week Warrior', description: '7-day streak', icon: '🔥', unlocked: true },
    { id: 5, title: 'Master Coder', description: 'Completed 10 projects', icon: '💻', unlocked: false },
    { id: 6, title: 'AI Expert', description: 'Completed all assessments', icon: '🧠', unlocked: false }
  ];

  return (
    <div data-testid="profile-page" className={`min-h-full p-8 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className={`text-4xl font-bold mb-8 ${isDark ? 'text-white' : 'text-slate-900'}`}>Profile</h1>

          {/* Profile Card */}
          <div className={`rounded-2xl border p-8 mb-6 ${
            isDark 
              ? 'bg-slate-900/50 border-slate-800' 
              : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-start gap-6">
              <div className={`w-24 h-24 rounded-2xl flex items-center justify-center text-white font-bold text-4xl ${
                isDark 
                  ? 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30' 
                  : 'bg-gradient-to-br from-indigo-500 to-purple-500 shadow-lg shadow-indigo-200'
              }`}>
                {user?.name?.charAt(0) || 'S'}
              </div>
              <div className="flex-1">
                <h2 className={`text-3xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {user?.name || 'Student'}
                </h2>
                <div className={`space-y-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  <div className="flex items-center gap-2">
                    <Mail className="w-5 h-5" />
                    <span>{user?.email || 'student@test.com'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-5 h-5" />
                    <span>{user?.grade || 'Grade 8'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    <span>{user?.class_name || 'AI Lab 2024'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className={`grid grid-cols-1 md:grid-cols-4 gap-4 mt-8 pt-8 border-t ${
              isDark ? 'border-slate-800' : 'border-slate-200'
            }`}>
              <div className={`rounded-xl p-6 text-center ${
                isDark ? 'bg-indigo-500/10' : 'bg-indigo-50'
              }`}>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Zap className={`w-6 h-6 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
                  <div className={`text-3xl font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                    {user?.xp || 0}
                  </div>
                </div>
                <div className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Experience Points
                </div>
              </div>
              <div className={`rounded-xl p-6 text-center ${
                isDark ? 'bg-purple-500/10' : 'bg-purple-50'
              }`}>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Star className={`w-6 h-6 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
                  <div className={`text-3xl font-bold ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
                    {user?.level || 1}
                  </div>
                </div>
                <div className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Current Level
                </div>
              </div>
              <div className={`rounded-xl p-6 text-center ${
                isDark ? 'bg-orange-500/10' : 'bg-orange-50'
              }`}>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Flame className={`w-6 h-6 ${isDark ? 'text-orange-400' : 'text-orange-600'}`} />
                  <div className={`text-3xl font-bold ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>
                    {user?.streak || 0}
                  </div>
                </div>
                <div className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Day Streak
                </div>
              </div>
              <div className={`rounded-xl p-6 text-center ${
                isDark ? 'bg-emerald-500/10' : 'bg-green-50'
              }`}>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Trophy className={`w-6 h-6 ${isDark ? 'text-emerald-400' : 'text-green-600'}`} />
                  <div className={`text-3xl font-bold ${isDark ? 'text-emerald-400' : 'text-green-600'}`}>
                    {user?.completed_projects?.length || 0}
                  </div>
                </div>
                <div className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Projects Completed
                </div>
              </div>
            </div>
          </div>

          {/* Achievements */}
          <div className={`rounded-2xl border p-8 ${
            isDark 
              ? 'bg-slate-900/50 border-slate-800' 
              : 'bg-white border-slate-200'
          }`}>
            <h2 className={`text-2xl font-semibold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Achievements
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {achievements.map((achievement) => (
                <motion.div
                  key={achievement.id}
                  whileHover={{ scale: achievement.unlocked ? 1.05 : 1 }}
                  className={`p-6 rounded-xl border-2 transition-all ${
                    achievement.unlocked
                      ? isDark
                        ? 'bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-500/30'
                        : 'bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200'
                      : isDark
                        ? 'bg-slate-800/50 border-slate-700 opacity-50'
                        : 'bg-slate-50 border-slate-200 opacity-50'
                  }`}
                >
                  <div className="text-4xl mb-3">{achievement.icon}</div>
                  <h3 className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {achievement.title}
                  </h3>
                  <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    {achievement.description}
                  </p>
                  {!achievement.unlocked && (
                    <div className={`mt-2 text-xs font-medium ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                      🔒 Locked
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProfilePage;
