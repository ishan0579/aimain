import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { STATIC_PROJECTS, STATIC_PROGRESS } from '../lib/staticData';
import { Lock, CheckCircle, Zap, BookOpen, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const StudentDashboard = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  const isDark = theme === 'dark';

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    setProjects(STATIC_PROJECTS);
    setProgress(STATIC_PROGRESS[user.id] || []);
    setLoading(false);
  };

  const getProjectStatus = (projectId, projectOrder) => {
    const projectProgress = progress.find(p => p.project_id === projectId);
    
    if (projectProgress) {
      return projectProgress.status;
    }
    
    if (projectOrder === 1) {
      return 'current';
    }
    
    const previousProject = projects.find(p => p.order === projectOrder - 1);
    if (previousProject) {
      const prevProgress = progress.find(p => p.project_id === previousProject.id);
      if (prevProgress && prevProgress.status === 'completed') {
        return 'current';
      }
    }
    
    return 'locked';
  };

  const handleProjectClick = (project) => {
    const status = getProjectStatus(project.id, project.order);
    
    if (status === 'locked') {
      toast.error('Complete the previous project to unlock this one!');
      return;
    }
    
    navigate(`/student/project/${project.id}`);
  };

  if (loading) {
    return (
      <div className={`flex items-center justify-center h-full ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>Loading your journey...</p>
        </div>
      </div>
    );
  }

  const projectsByYear = projects.reduce((acc, project) => {
    if (!acc[project.year]) {
      acc[project.year] = [];
    }
    acc[project.year].push(project);
    return acc;
  }, {});

  return (
    <div data-testid="student-dashboard" className={`min-h-full py-8 px-8 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="flex items-center justify-center gap-2 mb-4">
          <Sparkles className={`w-8 h-8 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
          <h1 className={`text-4xl md:text-5xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Your AI Journey
          </h1>
        </div>
        <p className={`text-lg ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          Complete projects to unlock new adventures and level up!
        </p>
      </motion.div>

      {Object.keys(projectsByYear).sort().map((year) => (
        <div key={year} className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <div className={`px-6 py-2 rounded-full font-semibold text-lg ${
              isDark 
                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30' 
                : 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-200'
            }`}>
              Year {year}
            </div>
            <div className={`h-px flex-1 ${isDark ? 'bg-gradient-to-r from-slate-700 to-transparent' : 'bg-gradient-to-r from-slate-300 to-transparent'}`}></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {projectsByYear[year].map((project, index) => {
              const status = getProjectStatus(project.id, project.order);
              const isLocked = status === 'locked';
              const isCompleted = status === 'completed';
              const isCurrent = status === 'current' || status === 'in_progress';

              return (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: isLocked ? 1 : 1.02, y: isLocked ? 0 : -4 }}
                  data-testid={`project-card-${project.id}`}
                  onClick={() => handleProjectClick(project)}
                  className={`relative rounded-2xl border-2 p-6 transition-all cursor-pointer group ${
                    isLocked
                      ? isDark 
                        ? 'bg-slate-900/50 border-slate-800 opacity-60 cursor-not-allowed'
                        : 'bg-slate-100 border-slate-200 opacity-60 cursor-not-allowed'
                      : isCompleted
                      ? isDark
                        ? 'bg-emerald-500/10 border-emerald-500/30 hover:border-emerald-400/50 hover:shadow-lg hover:shadow-emerald-500/10'
                        : 'bg-emerald-50 border-emerald-300 hover:border-emerald-400 hover:shadow-lg'
                      : isDark
                        ? 'bg-indigo-500/10 border-indigo-500/30 hover:border-indigo-400/50 hover:shadow-xl hover:shadow-indigo-500/20 skill-node-pulse'
                        : 'bg-indigo-50 border-indigo-300 hover:border-indigo-400 hover:shadow-xl skill-node-pulse'
                  }`}
                >
                  {/* Status Badge */}
                  <div className="absolute -top-3 -right-3">
                    {isLocked && (
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg ${
                        isDark ? 'bg-slate-700' : 'bg-slate-400'
                      }`}>
                        <Lock className="w-5 h-5 text-white" />
                      </div>
                    )}
                    {isCompleted && (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg">
                        <CheckCircle className="w-5 h-5 text-white" />
                      </div>
                    )}
                    {isCurrent && (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-600 flex items-center justify-center shadow-lg animate-pulse">
                        <Zap className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </div>

                  {/* Project Number */}
                  <div className={`text-sm font-bold mb-2 ${
                    isLocked 
                      ? isDark ? 'text-slate-600' : 'text-slate-400'
                      : isDark ? 'text-slate-500' : 'text-slate-400'
                  }`}>
                    PROJECT {project.order}
                  </div>

                  {/* Project Title */}
                  <h3 className={`text-xl font-bold mb-3 ${
                    isLocked 
                      ? isDark ? 'text-slate-500' : 'text-slate-400'
                      : isDark ? 'text-white' : 'text-slate-900'
                  }`}>
                    {project.title}
                  </h3>

                  {/* Project Description */}
                  <p className={`text-sm mb-4 line-clamp-2 ${
                    isLocked 
                      ? isDark ? 'text-slate-600' : 'text-slate-400'
                      : isDark ? 'text-slate-400' : 'text-slate-600'
                  }`}>
                    {project.description}
                  </p>

                  {/* Project Meta */}
                  <div className="flex items-center gap-4 text-xs">
                    <div className={`flex items-center gap-1 ${
                      isLocked 
                        ? isDark ? 'text-slate-600' : 'text-slate-400'
                        : isDark ? 'text-slate-400' : 'text-slate-600'
                    }`}>
                      <BookOpen className="w-4 h-4" />
                      <span>{project.estimated_time}</span>
                    </div>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                      project.difficulty === 'Beginner'
                        ? isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-700'
                        : project.difficulty === 'Intermediate'
                        ? isDark ? 'bg-amber-500/20 text-amber-400' : 'bg-yellow-100 text-yellow-700'
                        : isDark ? 'bg-rose-500/20 text-rose-400' : 'bg-red-100 text-red-700'
                    }`}>
                      {project.difficulty}
                    </div>
                  </div>

                  {isCurrent && (
                    <div className={`mt-4 pt-4 border-t ${isDark ? 'border-indigo-500/20' : 'border-indigo-100'}`}>
                      <div className={`text-sm font-semibold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                        Start Here →
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default StudentDashboard;
