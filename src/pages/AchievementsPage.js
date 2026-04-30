import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { Medal, Star, Flame, Zap, Trophy, Target, Sparkles, Crown } from 'lucide-react';

const AchievementsPage = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const achievements = [
    { id: 1, title: 'First Steps', description: 'Complete your first project', icon: Target, color: 'indigo', unlocked: true, xp: 50 },
    { id: 2, title: 'Quick Learner', description: 'Complete 5 projects', icon: Zap, color: 'amber', unlocked: true, xp: 100 },
    { id: 3, title: 'Rising Star', description: 'Reach Level 5', icon: Star, color: 'yellow', unlocked: true, xp: 150 },
    { id: 4, title: 'Week Warrior', description: 'Maintain a 7-day streak', icon: Flame, color: 'orange', unlocked: true, xp: 200 },
    { id: 5, title: 'Knowledge Seeker', description: 'Pass all assessments', icon: Medal, color: 'purple', unlocked: false, xp: 250 },
    { id: 6, title: 'AI Master', description: 'Complete 10 projects', icon: Trophy, color: 'emerald', unlocked: false, xp: 300 },
    { id: 7, title: 'Perfectionist', description: 'Score 100% on an assessment', icon: Sparkles, color: 'pink', unlocked: false, xp: 150 },
    { id: 8, title: 'Legend', description: 'Complete all Year 1 projects', icon: Crown, color: 'amber', unlocked: false, xp: 500 }
  ];

  const getColorClasses = (color, unlocked) => {
    if (!unlocked) return isDark ? 'bg-slate-800/50 text-slate-600' : 'bg-slate-100 text-slate-400';
    
    const colors = {
      indigo: isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600',
      amber: isDark ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-600',
      yellow: isDark ? 'bg-yellow-500/20 text-yellow-400' : 'bg-yellow-100 text-yellow-600',
      orange: isDark ? 'bg-orange-500/20 text-orange-400' : 'bg-orange-100 text-orange-600',
      purple: isDark ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-600',
      emerald: isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600',
      pink: isDark ? 'bg-pink-500/20 text-pink-400' : 'bg-pink-100 text-pink-600'
    };
    return colors[color];
  };

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <div data-testid="achievements-page" className={`min-h-full p-6 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-6">
            <h1 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Achievements</h1>
            <div className={`px-4 py-2 rounded-full text-sm font-semibold ${
              isDark ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-600'
            }`}>
              {unlockedCount} / {achievements.length} Unlocked
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {achievements.map((achievement, index) => {
              const Icon = achievement.icon;
              return (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`rounded-xl border p-5 transition-all ${
                    achievement.unlocked
                      ? isDark
                        ? 'bg-slate-900/50 border-slate-700 hover:border-slate-600'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-md'
                      : isDark
                        ? 'bg-slate-900/30 border-slate-800 opacity-50'
                        : 'bg-slate-50 border-slate-200 opacity-50'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${getColorClasses(achievement.color, achievement.unlocked)}`}>
                      <Icon className="w-7 h-7" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className={`font-semibold ${
                          achievement.unlocked
                            ? isDark ? 'text-white' : 'text-slate-900'
                            : isDark ? 'text-slate-500' : 'text-slate-400'
                        }`}>
                          {achievement.title}
                        </h3>
                        <span className={`text-xs font-bold ${
                          achievement.unlocked
                            ? isDark ? 'text-indigo-400' : 'text-indigo-600'
                            : isDark ? 'text-slate-600' : 'text-slate-400'
                        }`}>
                          +{achievement.xp} XP
                        </span>
                      </div>
                      <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {achievement.description}
                      </p>
                      {!achievement.unlocked && (
                        <div className={`mt-2 text-xs font-medium ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                          🔒 Locked
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AchievementsPage;
