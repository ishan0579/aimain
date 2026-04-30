import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { STATIC_PROJECTS, STATIC_PROGRESS } from '../lib/staticData';
import {
  CheckCircle, Clock, Lock, BookOpen, ArrowRight,
  Trophy, Star, TrendingUp, Award, ChevronRight, Flame,
  Bell, FolderOpen, AlertCircle, Zap
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

/* ─── Grade helpers ──────────────────────────────────────────── */
const getGradeInfo = (score) => {
  if (score >= 90) return { grade: 'A+', label: 'Excellent',   ring: '#10b981', glow: 'rgba(16,185,129,0.25)', bg: 'emerald' };
  if (score >= 80) return { grade: 'A',  label: 'Very Good',   ring: '#6366f1', glow: 'rgba(99,102,241,0.25)',  bg: 'indigo'  };
  if (score >= 70) return { grade: 'B',  label: 'Good',        ring: '#3b82f6', glow: 'rgba(59,130,246,0.25)',  bg: 'blue'    };
  if (score >= 60) return { grade: 'C',  label: 'Average',     ring: '#f59e0b', glow: 'rgba(245,158,11,0.25)',  bg: 'amber'   };
  return              { grade: 'D',  label: 'Needs Work',  ring: '#ef4444', glow: 'rgba(239,68,68,0.25)',   bg: 'red'     };
};

/* Circular progress ring */
const ScoreRing = ({ score, size = 64, stroke = 5 }) => {
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const { ring, grade, glow } = getGradeInfo(score);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none"
          stroke="currentColor" strokeWidth={stroke} className="text-slate-700/30" />
        <circle cx={size/2} cy={size/2} r={r} fill="none"
          stroke={ring} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 6px ${glow})`, transition: 'stroke-dashoffset 1s ease' }} />
      </svg>
      <span className="absolute text-xs font-black" style={{ color: ring }}>{grade}</span>
    </div>
  );
};

/* ─── Mini stat pill ─────────────────────────────────────────── */
const StatPill = ({ icon: Icon, value, label, color }) => (
  <div className="flex flex-col items-center gap-0.5">
    <span className="text-base font-black" style={{ color }}>{value}</span>
    <span className="text-[10px] text-slate-500 font-medium tracking-wide uppercase">{label}</span>
  </div>
);

/* ─── Completed card ─────────────────────────────────────────── */
const CompletedCard = ({ project, index, isDark, onClick }) => {
  const score = project.score ?? 0;
  const { grade, label, ring, glow, bg } = getGradeInfo(score);
  const feedback = project.teacher_feedback || 'Great work on this project!';

  return (
    <motion.div
      key={project.id}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, type: 'spring', stiffness: 260, damping: 22 }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      data-testid={`project-card-${project.id}`}
      onClick={onClick}
      className="relative rounded-2xl border overflow-hidden cursor-pointer group"
      style={{
        background: isDark
          ? 'linear-gradient(145deg, rgba(15,23,42,0.95), rgba(15,23,42,0.8))'
          : 'linear-gradient(145deg, #ffffff, #f8fafc)',
        borderColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)',
        boxShadow: isDark
          ? `0 0 0 1px rgba(255,255,255,0.04), 0 4px 24px rgba(0,0,0,0.4)`
          : `0 0 0 1px rgba(0,0,0,0.04), 0 4px 24px rgba(0,0,0,0.06)`,
      }}
    >
      <div className="h-0.5 w-full" style={{ background: `linear-gradient(90deg, ${ring}, transparent)` }} />
      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-bold tracking-widest uppercase text-slate-500 mb-1 block">
              Project {project.order}
            </span>
            <h3 className={`text-base font-bold leading-snug truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {project.title}
            </h3>
          </div>
          <div className="ml-3 flex-shrink-0">
            <ScoreRing score={score} size={56} stroke={4.5} />
          </div>
        </div>

        <div className="rounded-xl p-3 mb-4 flex items-center justify-between"
          style={{
            background: isDark ? `rgba(255,255,255,0.04)` : `rgba(0,0,0,0.03)`,
            border: `1px solid ${ring}22`,
          }}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-black"
              style={{ background: `${ring}20`, color: ring }}>
              {grade}
            </div>
            <div>
              <p className="text-xs font-semibold" style={{ color: ring }}>{label}</p>
              <p className="text-[10px] text-slate-500">Teacher grade</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black" style={{ color: ring }}>{score}<span className="text-sm font-medium text-slate-500">/100</span></p>
            <p className="text-[10px] text-slate-500">Score</p>
          </div>
        </div>

        {feedback && (
          <div className="mb-4 px-3 py-2.5 rounded-lg border-l-2 text-xs italic leading-relaxed"
            style={{
              borderColor: ring,
              background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.025)',
              color: isDark ? '#94a3b8' : '#64748b',
            }}>
            <span className="not-italic font-semibold text-[10px] uppercase tracking-wide block mb-1" style={{ color: ring }}>
              Teacher's Note
            </span>
            "{feedback}"
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11px]">
            <div className={`flex items-center gap-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              <BookOpen className="w-3 h-3" />
              <span>{project.estimated_time}</span>
            </div>
            <span className={`px-2 py-0.5 rounded-full font-semibold ${
              project.difficulty === 'Beginner'
                ? isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-50 text-emerald-600'
                : project.difficulty === 'Intermediate'
                ? isDark ? 'bg-amber-500/15 text-amber-400' : 'bg-amber-50 text-amber-600'
                : isDark ? 'bg-rose-500/15 text-rose-400' : 'bg-rose-50 text-rose-600'
            }`}>
              {project.difficulty}
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs font-medium" style={{ color: ring }}>
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Completed</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

/* ─── In-progress card ───────────────────────────────────────── */
const PendingCard = ({ project, index, isDark, onClick }) => (
  <motion.div
    key={project.id}
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.07, type: 'spring', stiffness: 260, damping: 22 }}
    whileHover={{ y: -3, transition: { duration: 0.2 } }}
    data-testid={`project-card-${project.id}`}
    onClick={onClick}
    className="relative rounded-2xl border overflow-hidden cursor-pointer group"
    style={{
      background: isDark
        ? 'linear-gradient(145deg, rgba(15,23,42,0.95), rgba(15,23,42,0.8))'
        : 'linear-gradient(145deg, #ffffff, #f8fafc)',
      borderColor: isDark ? 'rgba(99,102,241,0.2)' : 'rgba(99,102,241,0.15)',
      boxShadow: isDark
        ? `0 0 0 1px rgba(99,102,241,0.08), 0 4px 24px rgba(0,0,0,0.4)`
        : `0 0 0 1px rgba(99,102,241,0.06), 0 4px 24px rgba(99,102,241,0.06)`,
    }}
  >
    <div className="h-0.5 w-full" style={{ background: 'linear-gradient(90deg, #6366f1, transparent)' }} />
    <div className="p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <span className="text-[10px] font-bold tracking-widest uppercase text-slate-500 mb-1 block">
            Project {project.order}
          </span>
          <h3 className={`text-base font-bold leading-snug ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {project.title}
          </h3>
        </div>
        <div className="ml-3 w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
          <Flame className="w-4 h-4 text-indigo-400" />
        </div>
      </div>

      <p className={`text-sm mb-4 line-clamp-2 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
        {project.description}
      </p>

      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold mb-4
        bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
        {project.status === 'submitted' ? 'Awaiting Review' : 'In Progress'}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[11px]">
          <div className={`flex items-center gap-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
            <BookOpen className="w-3 h-3" />
            <span>{project.estimated_time}</span>
          </div>
          <span className={`px-2 py-0.5 rounded-full font-semibold ${
            project.difficulty === 'Beginner'
              ? isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-50 text-emerald-600'
              : project.difficulty === 'Intermediate'
              ? isDark ? 'bg-amber-500/15 text-amber-400' : 'bg-amber-50 text-amber-600'
              : isDark ? 'bg-rose-500/15 text-rose-400' : 'bg-rose-50 text-rose-600'
          }`}>
            {project.difficulty}
          </span>
        </div>
        <ArrowRight className="w-4 h-4 text-indigo-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200" />
      </div>
    </div>
  </motion.div>
);

/* ─── Locked card ────────────────────────────────────────────── */
const LockedCard = ({ project, index, isDark, onClick }) => (
  <motion.div
    key={project.id}
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.07 }}
    data-testid={`project-card-${project.id}`}
    onClick={onClick}
    className="relative rounded-2xl border overflow-hidden cursor-pointer select-none group transition-all duration-200 hover:opacity-100 hover:border-slate-500"
    style={{
      background: isDark ? 'rgba(15,23,42,0.4)' : 'rgba(248,250,252,0.6)',
      borderColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)',
      opacity: 0.65,
    }}
  >
    <div className="p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <span className="text-[10px] font-bold tracking-widest uppercase text-slate-600 mb-1 block">
            Project {project.order}
          </span>
          <h3 className="text-base font-bold leading-snug text-slate-500">{project.title}</h3>
        </div>
        <div className="ml-3 w-8 h-8 rounded-full bg-slate-700/50 flex items-center justify-center flex-shrink-0">
          <Lock className="w-4 h-4 text-slate-500" />
        </div>
      </div>
      <p className="text-sm text-slate-600 mb-4 line-clamp-2">{project.description}</p>
      <div className={`pt-3 border-t text-xs flex items-center gap-1.5 ${
        isDark ? 'border-slate-800 text-slate-600' : 'border-slate-200 text-slate-400'
      }`}>
        <Lock className="w-3 h-3" />
        Complete previous project to unlock
      </div>
    </div>
  </motion.div>
);

/* ─── Summary stats bar ──────────────────────────────────────── */
const SummaryBar = ({ completed, pending, locked, isDark }) => {
  const avgScore = completed.length
    ? Math.round(completed.reduce((s, p) => s + (p.score ?? 0), 0) / completed.length)
    : null;

  const stats = [
    { icon: Trophy, value: completed.length, label: 'Completed',  color: '#10b981' },
    { icon: Flame,  value: pending.length,   label: 'In Progress', color: '#6366f1' },
    { icon: Lock,   value: locked.length,    label: 'Locked',     color: '#64748b' },
    ...(avgScore !== null ? [{ icon: Star, value: `${avgScore}%`, label: 'Avg Score', color: '#f59e0b' }] : []),
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6"
    >
      {stats.map(({ icon: Icon, value, label, color }) => (
        <div key={label}
          className="rounded-xl border p-4 flex items-center gap-3"
          style={{
            background: isDark ? 'rgba(15,23,42,0.8)' : '#ffffff',
            borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
            boxShadow: isDark ? '0 2px 12px rgba(0,0,0,0.3)' : '0 2px 12px rgba(0,0,0,0.04)',
          }}
        >
          <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: `${color}18` }}>
            <Icon className="w-4 h-4" style={{ color }} />
          </div>
          <div>
            <p className="text-lg font-black" style={{ color }}>{value}</p>
            <p className="text-[11px] text-slate-500 font-medium">{label}</p>
          </div>
        </div>
      ))}
    </motion.div>
  );
};

/* ─── Locked project detail modal ───────────────────────────── */
const LockedProjectModal = ({ project, isDark, onClose }) => {
  if (!project) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)' }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 24 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          onClick={e => e.stopPropagation()}
          className="relative w-full max-w-lg rounded-3xl border overflow-hidden"
          style={{
            background: isDark
              ? 'linear-gradient(145deg, rgba(15,23,42,0.98), rgba(15,23,42,0.95))'
              : 'linear-gradient(145deg, #ffffff, #f8fafc)',
            borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
            boxShadow: isDark
              ? '0 0 0 1px rgba(255,255,255,0.05), 0 32px 64px rgba(0,0,0,0.6)'
              : '0 0 0 1px rgba(0,0,0,0.05), 0 32px 64px rgba(0,0,0,0.15)',
          }}
        >
          {/* Top accent bar */}
          <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, #64748b, #94a3b8, transparent)' }} />

          <div className="p-6">
            {/* Header row */}
            <div className="flex items-start justify-between mb-5">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-slate-500">
                    Project {project.order}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isDark ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500'
                  }`}>
                    🔒 Locked
                  </span>
                </div>
                <h2 className={`text-xl font-black leading-snug ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {project.title}
                </h2>
              </div>
              <button
                onClick={onClose}
                className={`ml-4 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                  isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-400' : 'bg-slate-100 hover:bg-slate-200 text-slate-500'
                }`}
              >
                ✕
              </button>
            </div>

            {/* Lock notice */}
            <div className={`flex items-center gap-3 px-4 py-3 rounded-xl mb-5 border ${
              isDark
                ? 'bg-amber-500/8 border-amber-500/20 text-amber-400'
                : 'bg-amber-50 border-amber-200 text-amber-700'
            }`}>
              <Lock className="w-4 h-4 flex-shrink-0" />
              <p className="text-sm font-medium">Complete the previous project to unlock this one</p>
            </div>

            {/* Description */}
            <div className="mb-5">
              <p className={`text-[11px] font-bold uppercase tracking-widest mb-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                About this project
              </p>
              <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                {project.description}
              </p>
            </div>

            {/* Meta grid */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              {[
                { label: 'Estimated Time', value: project.estimated_time, icon: '⏱' },
                {
                  label: 'Difficulty',
                  value: project.difficulty,
                  icon: project.difficulty === 'Beginner' ? '🟢' : project.difficulty === 'Intermediate' ? '🟡' : '🔴'
                },
                { label: 'Project Number', value: `#${project.order}`, icon: '📋' },
                { label: 'Status', value: 'Locked', icon: '🔒' },
              ].map(({ label, value, icon }) => (
                <div key={label}
                  className={`rounded-xl p-3 border ${
                    isDark ? 'bg-slate-800/60 border-slate-700/50' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                    {label}
                  </p>
                  <p className={`text-sm font-bold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                    {icon} {value}
                  </p>
                </div>
              ))}
            </div>

            {/* Skills / tags — show if project has tags/skills array */}
            {project.tags?.length > 0 && (
              <div className="mb-5">
                <p className={`text-[11px] font-bold uppercase tracking-widest mb-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  Skills you'll learn
                </p>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag, i) => (
                    <span key={i}
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                        isDark ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' : 'bg-indigo-50 text-indigo-600 border-indigo-200'
                      }`}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Close button */}
            <button
              onClick={onClose}
              className={`w-full py-3 rounded-xl text-sm font-bold transition-all ${
                isDark
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
              }`}
            >
              Close
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

/* ─── Main page ──────────────────────────────────────────────── */
const MyProjectsPage = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [showAlerts, setShowAlerts] = useState(false);
  const [selectedLockedProject, setSelectedLockedProject] = useState(null);

  const isDark = theme === 'dark';

  // Update this URL to your real Google Drive shared folder
  const DRIVE_LINK = 'https://drive.google.com/drive/my-drive';

  useEffect(() => { fetchData(); }, []);

  const fetchData = () => {
    setProjects(STATIC_PROJECTS);
    setProgress(STATIC_PROGRESS[user.id] || []);
    setLoading(false);
  };

  const getProjectStatus = (projectId, projectOrder) => {
    const pp = progress.find(p => p.project_id === projectId);
    if (pp) return pp.status;
    if (projectOrder === 1) return 'current';
    const prev = projects.find(p => p.order === projectOrder - 1);
    if (prev) {
      const prevP = progress.find(p => p.project_id === prev.id);
      if (prevP?.status === 'completed') return 'current';
    }
    return 'locked';
  };

  const categorizeProjects = () => {
    const completed = [], pending = [], locked = [];
    projects.forEach(project => {
      const status = getProjectStatus(project.id, project.order);
      const pp = progress.find(p => p.project_id === project.id);
      const enriched = {
        ...project,
        status,
        score: pp?.score ?? null,
        teacher_feedback: pp?.teacher_feedback ?? null,
        submitted_at: pp?.submitted_at ?? null,
      };
      if (status === 'completed') completed.push(enriched);
      else if (['current', 'in_progress', 'submitted'].includes(status)) pending.push(enriched);
      else locked.push(enriched);
    });
    return { completed, pending, locked };
  };

  const { completed, pending, locked } = categorizeProjects();

  const buildAlerts = () => {
    const alerts = [];
    if (completed.length === 0) alerts.push({ type: 'info', message: 'Start your first project to begin your AI journey! 🚀' });
    if (pending.length > 0) alerts.push({ type: 'warning', message: `You have ${pending.length} project${pending.length > 1 ? 's' : ''} in progress — keep going!` });
    if (locked.length > 0) alerts.push({ type: 'info', message: `${locked.length} project${locked.length > 1 ? 's' : ''} locked — complete current ones to unlock.` });
    if (completed.length > 0) {
      const avg = Math.round(completed.reduce((s, p) => s + (p.score ?? 0), 0) / completed.length);
      if (avg >= 80) alerts.push({ type: 'success', message: `Great work! Your average score is ${avg}% 🏆` });
    }
    return alerts;
  };

  const alerts = buildAlerts();

  const tabs = [
    { id: 'activated',  label: 'Activated',   icon: Zap,         count: pending.length + completed.length + locked.length, color: '#f59e0b' },
    { id: 'pending',    label: 'In Progress', icon: Clock,       count: pending.length,   color: '#6366f1' },
    { id: 'completed',  label: 'Completed',   icon: CheckCircle, count: completed.length, color: '#10b981' },
    { id: 'locked',     label: 'Locked',      icon: Lock,        count: locked.length,    color: '#64748b' },
    { id: 'missed',     label: 'Missed',      icon: AlertCircle, count: 0,                color: '#ef4444' },
  ];

  const getActiveProjects = () => {
    if (activeTab === 'completed') return completed;
    if (activeTab === 'locked') return locked;
    if (activeTab === 'missed') return [];
    if (activeTab === 'activated') return [...completed, ...pending, ...locked].sort((a, b) => a.order - b.order);
    return pending;
  };

  const handleProjectClick = (project) => {
    if (project.status === 'locked') {
      setSelectedLockedProject(project);
      return;
    }
    navigate(`/student/project/${project.id}`);
  };


  if (loading) return (
    <div className={`flex items-center justify-center h-full ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="text-center">
        <div className="w-10 h-10 border-[3px] border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Loading projects…</p>
      </div>
    </div>
  );

  return (
    <div data-testid="my-projects-page"
      className={`min-h-full p-6 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}
    >
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
            <span className="text-xs font-bold tracking-widest uppercase text-slate-500">Dashboard</span>
          </div>
          <h1 className={`text-3xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            My Projects
          </h1>
          <p className={`text-sm mt-1 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
            Track your learning journey and view grades from your teacher.
          </p>
        </motion.div>

        {/* Summary stats */}
        <SummaryBar completed={completed} pending={pending} locked={locked} isDark={isDark} />

        {/* ── Alerts & Drive Toolbar ── */}
        <div className="flex flex-wrap items-center gap-3 mb-5">

          {/* Alerts button */}
          <button
            onClick={() => setShowAlerts(v => !v)}
            className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
              isDark
                ? 'bg-slate-900 border-slate-700 text-slate-300 hover:border-indigo-500 hover:text-indigo-400'
                : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-400 hover:text-indigo-600 shadow-sm'
            }`}
          >
            <Bell className="w-4 h-4" />
            Alerts
            {alerts.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                {alerts.length}
              </span>
            )}
          </button>

          {/* Google Drive button */}
          <a
            href={DRIVE_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
              isDark
                ? 'bg-slate-900 border-slate-700 text-slate-300 hover:border-green-500 hover:text-green-400'
                : 'bg-white border-slate-200 text-slate-700 hover:border-green-500 hover:text-green-600 shadow-sm'
            }`}
          >
            <FolderOpen className="w-4 h-4" />
            Save to Google Drive
          </a>

        </div>

        {/* Alerts panel */}
        {showAlerts && alerts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-5 rounded-2xl border p-4 space-y-2 ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-md'
            }`}
          >
            <h3 className={`text-sm font-semibold flex items-center gap-2 mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              <Bell className="w-4 h-4" /> Your Alerts
            </h3>
            {alerts.map((alert, i) => (
              <div key={i} className={`flex items-start gap-3 px-4 py-3 rounded-xl text-sm ${
                alert.type === 'success'
                  ? isDark ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : alert.type === 'warning'
                  ? isDark ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-amber-50 text-amber-700 border border-amber-200'
                  : isDark ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
              }`}>
                {alert.type === 'success'
                  ? <Zap className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  : alert.type === 'warning'
                  ? <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  : <Bell className="w-4 h-4 mt-0.5 flex-shrink-0" />
                }
                {alert.message}
              </div>
            ))}
          </motion.div>
        )}

        {/* Tabs */}
        <div className={`rounded-xl p-1 mb-6 inline-flex gap-1 ${isDark ? 'bg-slate-800/60' : 'bg-slate-200/60'}`}>
          {tabs.map(({ id, label, icon: Icon, count, color }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                data-testid={`tab-${id}`}
                onClick={() => setActiveTab(id)}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? isDark ? 'bg-slate-700 text-white shadow-sm' : 'bg-white text-slate-900 shadow-sm'
                    : isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" style={isActive ? { color } : {}} />
                <span>{label}</span>
                <span className="px-1.5 py-0.5 rounded-full text-[11px] font-bold"
                  style={{
                    background: isActive ? `${color}18` : isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
                    color: isActive ? color : '#64748b',
                  }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {getActiveProjects().length === 0 ? (
              <div className={`col-span-full text-center py-16 rounded-2xl border ${
                isDark ? 'bg-slate-900/40 border-slate-800 text-slate-600' : 'bg-white border-slate-100 text-slate-400'
              }`}>
                {activeTab === 'completed'  && <Award         className="w-10 h-10 mx-auto mb-3 opacity-20" />}
                {activeTab === 'pending'    && <Flame         className="w-10 h-10 mx-auto mb-3 opacity-20" />}
                {activeTab === 'locked'     && <Lock          className="w-10 h-10 mx-auto mb-3 opacity-20" />}
                {activeTab === 'missed'     && <AlertCircle   className="w-10 h-10 mx-auto mb-3 opacity-20" />}
                {activeTab === 'activated'  && <Zap           className="w-10 h-10 mx-auto mb-3 opacity-20" />}
                <p className="text-sm font-medium">No {activeTab} projects yet</p>
              </div>
            ) : activeTab === 'completed' ? (
              getActiveProjects().map((p, i) => (
                <CompletedCard key={p.id} project={p} index={i} isDark={isDark} onClick={() => handleProjectClick(p)} />
              ))
            ) : activeTab === 'pending' ? (
              getActiveProjects().map((p, i) => (
                <PendingCard key={p.id} project={p} index={i} isDark={isDark} onClick={() => handleProjectClick(p)} />
              ))
            ) : activeTab === 'locked' ? (
              getActiveProjects().map((p, i) => (
                <LockedCard key={p.id} project={p} index={i} isDark={isDark} onClick={() => handleProjectClick(p)} />
              ))
            ) : activeTab === 'activated' ? (
              getActiveProjects().map((p, i) =>
                p.status === 'completed'
                  ? <CompletedCard key={p.id} project={p} index={i} isDark={isDark} onClick={() => handleProjectClick(p)} />
                  : p.status === 'locked'
                  ? <LockedCard key={p.id} project={p} index={i} isDark={isDark} onClick={() => handleProjectClick(p)} />
                  : <PendingCard key={p.id} project={p} index={i} isDark={isDark} onClick={() => handleProjectClick(p)} />
              )
            ) : (
              <div className={`col-span-full text-center py-16 rounded-2xl border ${
                isDark ? 'bg-slate-900/40 border-slate-800 text-slate-600' : 'bg-white border-slate-100 text-slate-400'
              }`}>
                <AlertCircle className="w-10 h-10 mx-auto mb-3 opacity-20" />
                <p className="text-sm font-medium">No missed projects</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

      </div>

      {/* Locked project detail modal */}
      <LockedProjectModal
        project={selectedLockedProject}
        isDark={isDark}
        onClose={() => setSelectedLockedProject(null)}
      />

    </div>
  );
};

export default MyProjectsPage;