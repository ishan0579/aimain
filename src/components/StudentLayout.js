import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, User, BookOpen, Trophy, GraduationCap, LogOut, Flame, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const StudentLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/student/dashboard' },
    { id: 'profile', label: 'Profile', icon: User, path: '/student/profile' },
    { id: 'assessments', label: 'Assessments', icon: Trophy, path: '/student/assessments' },
    { id: 'training', label: 'Training', icon: GraduationCap, path: '/student/training' }
  ];

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <div className="w-64 border-r border-slate-100 bg-white h-screen sticky top-0 flex flex-col">
        {/* Logo/Header */}
        <div className="p-6 border-b border-slate-100">
          <h1 className="text-2xl font-bold text-indigo-600">The Future Academy</h1>
        </div>

        {/* User Profile Card */}
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg">
              {user?.name?.charAt(0) || 'S'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-slate-900 truncate">{user?.name || 'Student'}</div>
              <div className="text-xs text-slate-500 truncate">{user?.class_name || 'AI Lab'}</div>
            </div>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-3 gap-2 mt-4">
            <div className="text-center p-2 bg-indigo-50 rounded-lg">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Zap className="w-3 h-3 text-indigo-600" />
                <div className="text-xs font-bold text-indigo-600">{user?.xp || 0}</div>
              </div>
              <div className="text-xs text-slate-600">XP</div>
            </div>
            <div className="text-center p-2 bg-purple-50 rounded-lg">
              <div className="text-xs font-bold text-purple-600 mb-1">Lv {user?.level || 1}</div>
              <div className="text-xs text-slate-600">Level</div>
            </div>
            <div className="text-center p-2 bg-orange-50 rounded-lg">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Flame className="w-3 h-3 text-orange-600" />
                <div className="text-xs font-bold text-orange-600">{user?.streak || 0}</div>
              </div>
              <div className="text-xs text-slate-600">Streak</div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <button
                key={item.id}
                data-testid={`nav-${item.id}`}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-600 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-slate-100">
          <button
            data-testid="logout-button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
};

export default StudentLayout;