import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { BookOpen, Video, Lightbulb, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';

const TrainingPage = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const resources = [
    {
      id: 1,
      title: 'Introduction to AI',
      type: 'Video',
      duration: '15 min',
      icon: Video,
      color: 'red',
      url: '#'
    },
    {
      id: 2,
      title: 'Machine Learning Basics',
      type: 'Article',
      duration: '10 min read',
      icon: BookOpen,
      color: 'blue',
      url: '#'
    },
    {
      id: 3,
      title: 'Neural Networks Explained',
      type: 'Video',
      duration: '20 min',
      icon: Video,
      color: 'red',
      url: '#'
    },
    {
      id: 4,
      title: 'AI Ethics Guide',
      type: 'Article',
      duration: '12 min read',
      icon: BookOpen,
      color: 'blue',
      url: '#'
    },
    {
      id: 5,
      title: 'Quick Tips: Debugging AI Models',
      type: 'Tips',
      duration: '5 min read',
      icon: Lightbulb,
      color: 'yellow',
      url: '#'
    },
    {
      id: 6,
      title: 'Python for AI: Crash Course',
      type: 'Video',
      duration: '30 min',
      icon: Video,
      color: 'red',
      url: '#'
    }
  ];

  const getColorClasses = (color) => {
    const colors = {
      red: isDark ? 'bg-red-500/10 text-red-400' : 'bg-red-100 text-red-600',
      blue: isDark ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-100 text-blue-600',
      yellow: isDark ? 'bg-yellow-500/10 text-yellow-400' : 'bg-yellow-100 text-yellow-600'
    };
    return colors[color];
  };

  return (
    <div data-testid="training-page" className={`min-h-full p-8 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className={`text-4xl font-bold mb-8 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Training Resources
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources.map((resource, index) => {
              const Icon = resource.icon;
              return (
                <motion.div
                  key={resource.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02, y: -4 }}
                  className={`rounded-2xl border p-6 cursor-pointer transition-all group ${
                    isDark 
                      ? 'bg-slate-900/50 border-slate-800 hover:border-slate-700 hover:shadow-lg hover:shadow-indigo-500/5' 
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-lg'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors ${getColorClasses(resource.color)}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {resource.title}
                  </h3>
                  <div className="flex items-center justify-between text-sm">
                    <span className={`font-medium ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                      {resource.type}
                    </span>
                    <span className={isDark ? 'text-slate-500' : 'text-slate-500'}>
                      {resource.duration}
                    </span>
                  </div>
                  
                  <div className={`mt-4 pt-4 border-t flex items-center justify-between ${
                    isDark ? 'border-slate-800' : 'border-slate-100'
                  }`}>
                    <span className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      View Resource
                    </span>
                    <ExternalLink className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${
                      isDark ? 'text-slate-500' : 'text-slate-400'
                    }`} />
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

export default TrainingPage;
