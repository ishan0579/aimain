import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  FolderKanban,
  Sparkles,
  Trophy,
  Medal,
  Bell,
  Settings,
  LogOut,
  Flame,
  Sun,
  Moon,
  Video,
  FileText,
  GraduationCap,
  BookOpen,
  MessageSquareText,
  ChevronRight,
} from 'lucide-react';
import logo from '../assets/Logo.png';

// ── Safely extract a display string from any value ────────────────
const safeStr = (val, fallback = '') => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') return val;
  if (typeof val === 'number') return String(val);
  if (typeof val === 'object') return val.name ?? val.label ?? val.code ?? fallback;
  return String(val);
};

const EnhancedStudentLayout = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [notifications] = useState(3);

  const isDark = theme === 'dark';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menuItems = [
    { id: 'dashboard',      label: 'AI Journey',       icon: LayoutDashboard,   path: '/student/dashboard' },
    { id: 'projects',       label: 'My Projects',       icon: FolderKanban,      path: '/student/projects' },
    { id: 'current',        label: 'Completed Project',   icon: Sparkles,          path: '/student/current-project' },
    { id: 'testassessments',label: 'AI Assessments',    icon: GraduationCap,     path: '/student/testassessments' },
    { id: 'videos',         label: 'Uploaded Videos',   icon: Video,             path: '/student/videospage' },
    { id: 'pdfs',           label: 'Uploaded PDFs',     icon: FileText,          path: '/student/uploadedpdfspage' },
    { id: 'feedback',       label: 'My Feedback',       icon: MessageSquareText, path: '/student/feedback' },
    { id: 'notifications',  label: 'Notifications',     icon: Bell,              path: '/student/notifications', badge: notifications },
    { id: 'settings',       label: 'Settings',          icon: Settings,          path: '/student/settings' },
  ];

  const getLevelTitle = (level) => {
    const titles = ['Novice', 'Apprentice', 'Explorer', 'Pathfinder', 'Voyager', 'Pioneer', 'Master', 'Legend'];
    return titles[Math.min(level - 1, titles.length - 1)] || 'Legend';
  };

  const isActivePath = (menuPath) => {
    if (menuPath === '/student/projects') {
      return location.pathname === menuPath || location.pathname.startsWith('/student/project/');
    }
    return location.pathname === menuPath;
  };

  const isProfileActive = location.pathname === '/student/profile';

  const xp             = user?.xp || 450;
  const xpForNextLevel = 500;
  const xpPercent      = Math.min((xp % xpForNextLevel) / xpForNextLevel * 100, 100);
  const level          = user?.level || 5;
  const streak         = user?.streak || 7;

  const classDisplay   = safeStr(user?.profile?.className  ?? user?.className ?? user?.class, 'Class');
  const sectionDisplay = safeStr(user?.profile?.branchName ?? user?.branchName ?? user?.section, 'A');

  return (
    <div className={`flex h-screen ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>

      {/* ── Sidebar ── */}
      <motion.div
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className={`w-64 h-screen flex flex-col ${
          isDark
            ? 'bg-slate-900/80 backdrop-blur-xl border-r border-white/5'
            : 'bg-white/90 backdrop-blur-xl border-r border-slate-200'
        }`}
      >
        {/* Logo */}
        <div className={`flex items-center justify-center py-5 mb-2 ${isDark ? 'border-b border-white/5' : 'border-b border-slate-200'}`}>
          <img src={logo} alt="FunwitAI" className="h-12 object-contain opacity-90 hover:opacity-100 transition" />
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon     = item.icon;
            const isActive = isActivePath(item.path);
            return (
              <button
                key={item.id}
                data-testid={`nav-${item.id}`}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all relative overflow-hidden ${
                  isActive
                    ? isDark ? 'bg-indigo-500/15 text-white'    : 'bg-indigo-50 text-indigo-700'
                    : isDark ? 'text-slate-400 hover:text-white hover:bg-white/5'
                              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className={`absolute left-0 top-2 bottom-2 w-1 rounded-r-full ${isDark ? 'bg-indigo-400' : 'bg-indigo-600'}`}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="flex-1 text-left text-sm font-medium">{item.label}</span>
                {item.badge && (
                  <span className={`px-1.5 py-0.5 text-xs font-bold rounded-full ${isDark ? 'bg-rose-500/20 text-rose-400' : 'bg-rose-100 text-rose-600'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* ── Profile Section ── */}
        <div className={`p-3 border-t ${isDark ? 'border-white/5' : 'border-slate-100'}`}>
          <div className={`rounded-2xl overflow-hidden ${isDark ? 'bg-slate-800/50 border border-white/5' : 'bg-slate-50 border border-slate-200'}`}>
            <div className="h-0.5 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

            <div className="px-3 py-2.5 space-y-2.5">
              {/* ── Clickable Avatar + Name → /student/profile ── */}
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => navigate('/student/profile')}
                  className={`relative flex-shrink-0 group focus:outline-none`}
                  title="View profile"
                >
                  <div className={`w-9 h-9 rounded-full p-[1.5px] bg-gradient-to-br transition-opacity ${
                    isDark ? 'from-indigo-500 to-purple-600' : 'from-indigo-400 to-purple-500'
                  } group-hover:opacity-80`}>
                    <div className={`w-full h-full rounded-full flex items-center justify-center text-sm font-bold ${
                      isDark ? 'bg-slate-900 text-white' : 'bg-white text-indigo-600'
                    }`}>
                      {user?.name?.charAt(0) || 'A'}
                    </div>
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-[9px] font-bold text-white shadow-sm">
                    {level}
                  </div>
                </button>

                {/* Clickable name + username */}
                <button
                  onClick={() => navigate('/student/profile')}
                  className="flex-1 min-w-0 text-left group focus:outline-none"
                  title="View profile"
                >
                  <p className={`text-sm font-semibold truncate leading-tight transition-colors ${
                    isDark
                      ? isProfileActive ? 'text-indigo-300' : 'text-white group-hover:text-indigo-300'
                      : isProfileActive ? 'text-indigo-600' : 'text-slate-900 group-hover:text-indigo-600'
                  }`}>
                    {user?.name || 'Alex Johnson'}
                  </p>
                  <p className={`text-[11px] font-medium truncate ${isDark ? 'text-indigo-400' : 'text-indigo-500'}`}>
                    {getLevelTitle(level)}
                  </p>
                </button>

                <div className="flex items-center gap-0.5 flex-shrink-0">
                  {/* Profile chevron hint */}
                  <button
                    onClick={() => navigate('/student/profile')}
                    className={`p-1.5 rounded-lg transition-colors ${
                      isProfileActive
                        ? isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600'
                        : isDark ? 'hover:bg-white/10 text-slate-500 hover:text-slate-300' : 'hover:bg-slate-200 text-slate-400 hover:text-slate-600'
                    }`}
                    title="View profile"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  {/* Logout */}
                  <button
                    data-testid="logout-button"
                    onClick={handleLogout}
                    className={`p-1.5 rounded-lg transition-colors ${
                      isDark ? 'hover:bg-rose-500/20 text-slate-500 hover:text-rose-400' : 'hover:bg-rose-100 text-slate-400 hover:text-rose-500'
                    }`}
                    title="Logout"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Class · Section · Streak */}
              <div className="flex items-center gap-1.5">
                <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                  isDark ? 'bg-slate-700/70 text-slate-300' : 'bg-white text-slate-600 border border-slate-200'
                }`}>
                  <GraduationCap className="w-3 h-3 opacity-50" />
                  Cl.{classDisplay}
                </span>
                <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                  isDark ? 'bg-slate-700/70 text-slate-300' : 'bg-white text-slate-600 border border-slate-200'
                }`}>
                  <BookOpen className="w-3 h-3 opacity-50" />
                  {sectionDisplay}
                </span>
                {streak > 0 && (
                  <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ml-auto ${
                    isDark ? 'bg-orange-500/15 text-orange-400' : 'bg-orange-50 text-orange-500 border border-orange-100'
                  }`}>
                    <Flame className="w-3 h-3" />
                    {streak}d
                  </span>
                )}
              </div>

              {/* XP Bar */}
              <div>
                <div className={`w-full h-1 rounded-full overflow-hidden ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${xpPercent}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                  />
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className={`text-[10px] font-mono font-semibold ${isDark ? 'text-indigo-400' : 'text-indigo-500'}`}>
                    {xp} XP
                  </span>
                  <span className={`text-[10px] ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                    {xpForNextLevel - (xp % xpForNextLevel)} to Lvl {level + 1}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* ── END Profile ── */}
      </motion.div>

      {/* ── Main Content ── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className={`h-14 flex items-center justify-between px-6 border-b ${
          isDark ? 'bg-slate-900/50 border-white/5' : 'bg-white/80 border-slate-200'
        }`}>

          {/* LEFT: Welcome + FunwitAI */}
          <div className="flex items-center gap-3">
            <div className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Welcome back,{' '}
              <button
                onClick={() => navigate('/student/profile')}
                className={`font-semibold transition-colors ${
                  isDark ? 'text-white hover:text-indigo-300' : 'text-slate-900 hover:text-indigo-600'
                }`}
              >
                {user?.name || 'Student'}
              </button>!
            </div>
            <span className={`w-px h-4 ${isDark ? 'bg-white/10' : 'bg-slate-300'}`} />
            <div className="flex items-center gap-2">
              <div className="relative w-4 h-4">
                <motion.div
                  className="absolute w-1.5 h-1.5 rounded-full bg-pink-400"
                  style={{ top: '50%', left: '50%', marginTop: -3, marginLeft: -3 }}
                  animate={{ x: [6, -6, 6], y: [-6, 6, -6] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
                />
                <motion.div
                  className="absolute w-1 h-1 rounded-full bg-cyan-400"
                  style={{ top: '50%', left: '50%', marginTop: -2, marginLeft: -2 }}
                  animate={{ x: [-5, 5, -5], y: [5, -5, 5] }}
                  transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
                />
              </div>
              <motion.span
                className="text-sm font-semibold tracking-tight select-none"
                style={{
                  background: 'linear-gradient(90deg, #6366f1 0%, #a855f7 30%, #ec4899 55%, #6366f1 100%)',
                  backgroundSize: '200% auto',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
                animate={{ backgroundPosition: ['0% center', '200% center'] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              >
                FunwitAI
              </motion.span>
            </div>
          </div>

          {/* RIGHT: Theme toggle */}
          <button
            data-testid="theme-toggle"
            onClick={toggleTheme}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all ${
              isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
            }`}
          >
            {isDark
              ? <><Moon className="w-4 h-4" /><span className="text-xs font-medium">Dark</span></>
              : <><Sun  className="w-4 h-4" /><span className="text-xs font-medium">Light</span></>
            }
          </button>
        </div>

        <div className={`flex-1 overflow-auto ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default EnhancedStudentLayout;