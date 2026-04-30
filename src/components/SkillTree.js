import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { STATIC_PROJECTS, STATIC_PROGRESS } from '../lib/staticData';
import { Lock, CheckCircle, Zap, Trophy, Flame, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const SkillTree = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setProjects(STATIC_PROJECTS);
      setProgress(STATIC_PROGRESS[user.id] || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getProjectStatus = (projectId, projectOrder) => {
    const projectProgress = progress.find(p => p.project_id === projectId);
    
    if (projectProgress) {
      return projectProgress.status;
    }
    
    // First project should be unlocked by default
    if (projectOrder === 1) {
      return 'current';
    }
    
    // Check if previous project is completed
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
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading your journey...</p>
        </div>
      </div>
    );
  }

  // Group projects by year
  const projectsByYear = projects.reduce((acc, project) => {
    if (!acc[project.year]) {
      acc[project.year] = [];
    }
    acc[project.year].push(project);
    return acc;
  }, {});

  return (
    <div data-testid="skill-tree-container" className="py-8 px-4 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">Your AI Journey</h1>
        <p className="text-lg text-slate-600">Complete projects to unlock new adventures and level up!</p>
      </motion.div>

      {Object.keys(projectsByYear).sort().map((year) => (
        <div key={year} className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-6 py-2 rounded-full font-semibold text-lg">
              Year {year}
            </div>
            <div className="h-px flex-1 bg-gradient-to-r from-slate-300 to-transparent"></div>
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
                  data-testid={`project-card-${project.id}`}
                  onClick={() => handleProjectClick(project)}
                  className={`relative bg-white rounded-2xl border-2 p-6 transition-all cursor-pointer group ${
                    isLocked
                      ? 'border-slate-200 opacity-60 cursor-not-allowed'
                      : isCompleted
                      ? 'border-green-300 hover:border-green-400 hover:shadow-lg'
                      : 'border-indigo-300 hover:border-indigo-400 hover:shadow-xl skill-node-pulse'
                  }`}
                >
                  {/* Status Badge */}
                  <div className="absolute -top-3 -right-3">
                    {isLocked && (
                      <div className="w-10 h-10 rounded-full bg-slate-400 flex items-center justify-center shadow-lg">
                        <Lock className="w-5 h-5 text-white" />
                      </div>
                    )}
                    {isCompleted && (
                      <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center shadow-lg">
                        <CheckCircle className="w-5 h-5 text-white" />
                      </div>
                    )}
                    {isCurrent && (
                      <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center shadow-lg animate-pulse">
                        <Zap className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </div>

                  {/* Project Number */}
                  <div className="text-sm font-bold text-slate-400 mb-2">PROJECT {project.order}</div>

                  {/* Project Title */}
                  <h3 className={`text-xl font-bold mb-3 ${
                    isLocked ? 'text-slate-400' : 'text-slate-900'
                  }`}>
                    {project.title}
                  </h3>

                  {/* Project Description */}
                  <p className={`text-sm mb-4 line-clamp-2 ${
                    isLocked ? 'text-slate-400' : 'text-slate-600'
                  }`}>
                    {project.description}
                  </p>

                  {/* Project Meta */}
                  <div className="flex items-center gap-4 text-xs">
                    <div className={`flex items-center gap-1 ${
                      isLocked ? 'text-slate-400' : 'text-slate-600'
                    }`}>
                      <BookOpen className="w-4 h-4" />
                      <span>{project.estimated_time}</span>
                    </div>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                      project.difficulty === 'Beginner'
                        ? 'bg-green-100 text-green-700'
                        : project.difficulty === 'Intermediate'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {project.difficulty}
                    </div>
                  </div>

                  {isCurrent && (
                    <div className="mt-4 pt-4 border-t border-indigo-100">
                      <div className="text-sm font-semibold text-indigo-600">Start Here →</div>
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

export default SkillTree;