import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { Medal, Star, Flame, Zap, Trophy, Target, Sparkles, Crown, Download, Award, Clock, FileCheck } from 'lucide-react';
import { API, fetchWithAuth } from '../lib/api';

const AchievementsPage = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [certificates, setCertificates] = useState([]);
  const [certsLoading, setCertsLoading] = useState(true);

  useEffect(() => {
    const fetchCerts = async () => {
      try {
        const res = await API.student.getCertificates();
        const json = await res.json();
        if (json.success) setCertificates(json.data || []);
      } catch (err) {
        console.error('Failed to fetch certificates:', err);
      } finally {
        setCertsLoading(false);
      }
    };
    fetchCerts();
  }, []);

  const handleDownload = async (certId, title) => {
    try {
      // Typically the download endpoint might return a file directly
      // If it's a PDF, we can use fetchWithAuth to get the blob
      const res = await API.student.getCertificateById(certId);
      if (!res.ok) throw new Error('Download failed');
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title.replace(/\s+/g, '_')}_Certificate.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Download error:', err);
    }
  };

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
      <div className="max-w-5xl mx-auto space-y-10">
        
        {/* Achievements Section */}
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

        {/* Certificates Section */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="flex items-center gap-3 mb-6">
            <Award className={`w-8 h-8 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
            <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Certificates</h2>
          </div>

          {certsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map(i => (
                <div key={i} className={`h-32 rounded-xl animate-pulse ${isDark ? 'bg-slate-900' : 'bg-slate-200'}`} />
              ))}
            </div>
          ) : certificates.length === 0 ? (
            <div className={`rounded-2xl border-2 border-dashed p-10 text-center ${
              isDark ? 'border-slate-800 bg-slate-900/20' : 'border-slate-200 bg-white'
            }`}>
              <FileCheck className={`w-12 h-12 mx-auto mb-3 opacity-20 ${isDark ? 'text-slate-400' : 'text-slate-600'}`} />
              <p className={`text-lg font-medium ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                No certificates earned yet. Complete your projects to unlock them!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {certificates.map((cert, index) => (
                <motion.div
                  key={cert.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                  className={`rounded-xl border p-5 group transition-all ${
                    isDark 
                      ? 'bg-slate-900/50 border-slate-700 hover:border-emerald-500/30' 
                      : 'bg-white border-slate-200 hover:border-emerald-500/30 shadow-sm hover:shadow-md'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-16 h-16 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      isDark ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-600'
                    }`}>
                      <Award className="w-9 h-9" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-bold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {cert.title || 'Course Certificate'}
                      </h3>
                      <p className={`text-sm mb-3 truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {cert.programName || 'AI Training Program'}
                      </p>
                      
                      <div className="flex items-center gap-4 text-xs font-medium">
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(cert.issuedAt || cert.createdAt).toLocaleDateString()}
                        </div>
                        <button
                          onClick={() => handleDownload(cert.id, cert.title)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                            isDark 
                              ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30' 
                              : 'bg-emerald-600 text-white hover:bg-emerald-700'
                          }`}
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

      </div>
    </div>
  );
};

export default AchievementsPage;
