import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { STATIC_PROJECTS, STATIC_PROGRESS } from '../lib/staticData';
import { Sparkles, Play, BookOpen, CheckCircle, ArrowRight, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const CurrentProjectPage = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [currentProject, setCurrentProject] = useState(null);
  const [loading, setLoading] = useState(true);

  const isDark = theme === 'dark';

  useEffect(() => {
    fetchCurrentProject();
  }, []);

  const fetchCurrentProject = () => {
    try {
      const projects = STATIC_PROJECTS;
      const progress = STATIC_PROGRESS[user.id] || [];

      // Find current project
      let current = null;
      for (const project of projects) {
        const projectProgress = progress.find(p => p.project_id === project.id);
        if (projectProgress && (projectProgress.status === 'current' || projectProgress.status === 'in_progress')) {
          current = project;
          break;
        }
      }

      // If no current from progress, find first unlocked
      if (!current) {
        for (const project of projects) {
          const projectProgress = progress.find(p => p.project_id === project.id);
          if (!projectProgress || projectProgress.status !== 'completed') {
            if (project.order === 1) {
              current = project;
              break;
            }
            const prev = projects.find(p => p.order === project.order - 1);
            if (prev) {
              const prevProgress = progress.find(p => p.project_id === prev.id);
              if (prevProgress && prevProgress.status === 'completed') {
                current = project;
                break;
              }
            }
          }
        }
      }

      setCurrentProject(current || projects[1]); // Default to second project for demo
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to load current project');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`flex items-center justify-center h-full ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>Loading...</p>
        </div>
      </div>
    );
  }

  if (!currentProject) {
    return (
      <div className={`flex items-center justify-center h-full ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
        <div className={`text-center p-8 rounded-xl ${isDark ? 'bg-slate-900/50' : 'bg-white'}`}>
          <CheckCircle className={`w-16 h-16 mx-auto mb-4 ${isDark ? 'text-emerald-400' : 'text-emerald-500'}`} />
          <h2 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>All Caught Up!</h2>
          <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>You've completed all available projects.</p>
        </div>
      </div>
    );
  }

  return (
    <div data-testid="current-project-page" className={`min-h-full p-6 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className={`w-5 h-5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
            <span className={`text-sm font-semibold uppercase tracking-wider ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
              Current Project
            </span>
          </div>
          <h1 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {currentProject.title}
          </h1>
        </motion.div>

        {/* Project Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`rounded-xl border overflow-hidden ${
            isDark 
              ? 'bg-gradient-to-br from-indigo-500/10 to-purple-500/5 border-indigo-500/20' 
              : 'bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200'
          }`}
        >
          {/* Mission */}
          <div className="p-6 border-b border-indigo-500/10">
            <div className={`text-sm font-medium mb-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Mission</div>
            <p className={`text-lg ${isDark ? 'text-white' : 'text-slate-900'}`}>{currentProject.mission}</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 divide-x divide-indigo-500/10">
            <div className="p-4 text-center">
              <Clock className={`w-5 h-5 mx-auto mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
              <div className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>{currentProject.estimated_time}</div>
              <div className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Duration</div>
            </div>
            <div className="p-4 text-center">
              <BookOpen className={`w-5 h-5 mx-auto mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
              <div className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>{currentProject.difficulty}</div>
              <div className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Level</div>
            </div>
            <div className="p-4 text-center">
              <Sparkles className={`w-5 h-5 mx-auto mb-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
              <div className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>Year {currentProject.year}</div>
              <div className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Phase</div>
            </div>
          </div>

          {/* Key Concepts */}
          <div className="p-6 border-t border-indigo-500/10">
            <div className={`text-sm font-medium mb-3 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Key Concepts</div>
            <div className="flex flex-wrap gap-2">
              {currentProject.key_concepts.map((concept, i) => (
                <span key={i} className={`px-3 py-1 rounded-full text-sm font-medium ${
                  isDark ? 'bg-indigo-500/20 text-indigo-300' : 'bg-indigo-100 text-indigo-700'
                }`}>
                  {concept}
                </span>
              ))}
            </div>
          </div>

          {/* Action */}
          <div className="p-6 border-t border-indigo-500/10">
            <button
              data-testid="start-project-button"
              onClick={() => navigate(`/student/project/${currentProject.id}`)}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-6 py-4 font-semibold transition-all"
            >
              <Play className="w-5 h-5" />
              Start Project
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </motion.div>

        {/* Learning Objectives */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={`mt-6 rounded-xl border p-6 ${
            isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            What You'll Learn
          </h3>
          <div className="space-y-3">
            {currentProject.learning_objectives.map((objective, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                  isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600'
                }`}>
                  <span className="text-xs font-bold">{i + 1}</span>
                </div>
                <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>{objective}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CurrentProjectPage;
