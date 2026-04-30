import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { Bell, Trophy, Sparkles, CheckCircle, Clock } from 'lucide-react';

const NotificationsPage = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const notifications = [
    { id: 1, type: 'achievement', title: 'Achievement Unlocked!', message: 'You earned "Week Warrior" for your 7-day streak!', time: '2 hours ago', read: false },
    { id: 2, type: 'project', title: 'Project Graded', message: 'Your "If-Then Robot" project received an A!', time: '1 day ago', read: false },
    { id: 3, type: 'unlock', title: 'New Project Available', message: '"Quick, Draw! Challenge" is now unlocked!', time: '1 day ago', read: false },
    { id: 4, type: 'reminder', title: 'Continue Learning', message: 'You\'re on a roll! Keep your streak going.', time: '2 days ago', read: true },
    { id: 5, type: 'achievement', title: 'Level Up!', message: 'Congratulations! You reached Level 5!', time: '3 days ago', read: true }
  ];

  const getIcon = (type) => {
    switch (type) {
      case 'achievement': return Trophy;
      case 'project': return CheckCircle;
      case 'unlock': return Sparkles;
      default: return Clock;
    }
  };

  const getIconColor = (type) => {
    switch (type) {
      case 'achievement': return isDark ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-600';
      case 'project': return isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600';
      case 'unlock': return isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600';
      default: return isDark ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500';
    }
  };

  return (
    <div data-testid="notifications-page" className={`min-h-full p-6 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-6">
            <h1 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Notifications</h1>
            <button className={`text-sm font-medium ${isDark ? 'text-indigo-400 hover:text-indigo-300' : 'text-indigo-600 hover:text-indigo-700'}`}>
              Mark all as read
            </button>
          </div>

          <div className="space-y-3">
            {notifications.map((notification, index) => {
              const Icon = getIcon(notification.type);
              return (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`rounded-xl border p-4 transition-all ${
                    notification.read
                      ? isDark
                        ? 'bg-slate-900/30 border-slate-800'
                        : 'bg-slate-50 border-slate-200'
                      : isDark
                        ? 'bg-slate-900/50 border-slate-700'
                        : 'bg-white border-slate-200 shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${getIconColor(notification.type)}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className={`font-semibold ${
                          notification.read
                            ? isDark ? 'text-slate-400' : 'text-slate-500'
                            : isDark ? 'text-white' : 'text-slate-900'
                        }`}>
                          {notification.title}
                        </h3>
                        {!notification.read && (
                          <div className="w-2 h-2 rounded-full bg-indigo-500" />
                        )}
                      </div>
                      <p className={`text-sm mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        {notification.message}
                      </p>
                      <span className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        {notification.time}
                      </span>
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

export default NotificationsPage;
