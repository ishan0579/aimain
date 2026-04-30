import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { User, Bell, Shield, Palette, Sun, Moon, Globe, Mail } from 'lucide-react';

const SettingsPage = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const sections = [
    {
      title: 'Profile',
      icon: User,
      items: [
        { label: 'Name', value: user?.name || 'Alex Johnson' },
        { label: 'Email', value: user?.email || 'student@test.com' },
        { label: 'Class', value: user?.class_name || 'AI Lab 2024' },
        { label: 'Grade', value: user?.grade || 'Grade 8' }
      ]
    },
    {
      title: 'Notifications',
      icon: Bell,
      items: [
        { label: 'Email Notifications', value: 'Enabled', toggle: true },
        { label: 'Push Notifications', value: 'Enabled', toggle: true },
        { label: 'Weekly Summary', value: 'Enabled', toggle: true }
      ]
    }
  ];

  return (
    <div data-testid="settings-page" className={`min-h-full p-6 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className={`text-3xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>Settings</h1>

          {/* Theme Toggle Card */}
          <div className={`rounded-xl border p-5 mb-4 ${
            isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600'
                }`}>
                  <Palette className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Appearance</h3>
                  <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    {isDark ? 'Dark mode enabled' : 'Light mode enabled'}
                  </p>
                </div>
              </div>
              <button
                onClick={toggleTheme}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  isDark 
                    ? 'bg-slate-800 hover:bg-slate-700 text-white' 
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-900'
                }`}
              >
                {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                <span className="text-sm font-medium">{isDark ? 'Dark' : 'Light'}</span>
              </button>
            </div>
          </div>

          {/* Other Settings Sections */}
          {sections.map((section, sectionIndex) => {
            const Icon = section.icon;
            return (
              <motion.div
                key={section.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: sectionIndex * 0.1 }}
                className={`rounded-xl border p-5 mb-4 ${
                  isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-500'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {section.title}
                  </h2>
                </div>

                <div className="space-y-3">
                  {section.items.map((item, index) => (
                    <div key={index} className={`flex items-center justify-between py-2 ${
                      index !== section.items.length - 1 
                        ? isDark ? 'border-b border-slate-800' : 'border-b border-slate-100'
                        : ''
                    }`}>
                      <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>{item.label}</span>
                      {item.toggle ? (
                        <div className={`w-10 h-5 rounded-full relative cursor-pointer ${
                          isDark ? 'bg-indigo-500' : 'bg-indigo-500'
                        }`}>
                          <div className="absolute right-0.5 top-0.5 w-4 h-4 rounded-full bg-white shadow" />
                        </div>
                      ) : (
                        <span className={`font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>{item.value}</span>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
};

export default SettingsPage;
