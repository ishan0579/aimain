import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { API } from '../lib/api';
import {
  CheckCircle, Clock, Lock, BookOpen, ArrowRight,
  Trophy, Star, TrendingUp, Award, ChevronRight, Flame,
  Bell, FolderOpen, AlertCircle, Zap
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

/* ─── Grade helpers ──────────────────────────────────────────── */
const getGradeInfo = (score) => {
  if (score >= 4.5) return { grade: 'A+', label: 'Excellent', ring: '#10b981', glow: 'rgba(16,185,129,0.25)', bg: 'emerald' };
  if (score >= 4) return { grade: 'A', label: 'Very Good', ring: '#6366f1', glow: 'rgba(99,102,241,0.25)', bg: 'indigo' };
  if (score >= 3.5) return { grade: 'B+', label: 'Good', ring: '#3b82f6', glow: 'rgba(59,130,246,0.25)', bg: 'blue' };
  if (score >= 3) return { grade: 'B', label: 'Average', ring: '#f59e0b', glow: 'rgba(245,158,11,0.25)', bg: 'amber' };
  return { grade: 'D', label: 'Needs Work', ring: '#ef4444', glow: 'rgba(239,68,68,0.25)', bg: 'red' };
};

/* Circular progress ring */
const ScoreRing = ({ score, size = 64, stroke = 5 }) => {
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 5) * circ;
  const { ring, grade, glow } = getGradeInfo(score);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke="currentColor" strokeWidth={stroke} className="text-slate-700/30" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none"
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
  const displayScore = Number.isFinite(score) ? score : 0;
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
            <p className="text-2xl font-black" style={{ color: ring }}>{displayScore.toFixed(1)}<span className="text-sm font-medium text-slate-500">/5</span></p>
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
            <span className={`px-2 py-0.5 rounded-full font-semibold ${project.difficulty === 'Beginner'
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
const PendingCard = ({ project, index, isDark, onClick, onUpload }) => (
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

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[11px]">
          <div className={`flex items-center gap-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
            <BookOpen className="w-3 h-3" />
            <span>{project.estimated_time}</span>
          </div>
          <span className={`px-2 py-0.5 rounded-full font-semibold ${project.difficulty === 'Beginner'
            ? isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-50 text-emerald-600'
            : project.difficulty === 'Intermediate'
              ? isDark ? 'bg-amber-500/15 text-amber-400' : 'bg-amber-50 text-amber-600'
              : isDark ? 'bg-rose-500/15 text-rose-400' : 'bg-rose-50 text-rose-600'
            }`}>
            {project.difficulty}
          </span>
        </div>
        {project.status === 'submitted' ? (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
            <CheckCircle className="w-3 h-3" />
            Submitted
          </div>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUpload(project);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-indigo-600 text-white hover:bg-indigo-500 transition-colors"
          >
            <FolderOpen className="w-3 h-3" />
            Submit
          </button>
        )}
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
      <div className={`pt-3 border-t text-xs flex items-center gap-1.5 ${isDark ? 'border-slate-800 text-slate-600' : 'border-slate-200 text-slate-400'
        }`}>
        <Lock className="w-3 h-3" />
        Complete previous project to unlock
      </div>
    </div>
  </motion.div>
);

/* ─── Summary stats bar ──────────────────────────────────────── */
const MissedCard = ({ project, index, isDark, onClick }) => (
  <motion.div
    key={project.id}
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.07, type: 'spring', stiffness: 260, damping: 22 }}
    data-testid={`project-card-${project.id}`}
    onClick={onClick}
    className="relative rounded-2xl border overflow-hidden cursor-pointer group"
    style={{
      background: isDark
        ? 'linear-gradient(145deg, rgba(69,10,10,0.35), rgba(15,23,42,0.85))'
        : 'linear-gradient(145deg, #fff, #fff7f7)',
      borderColor: isDark ? 'rgba(239,68,68,0.25)' : 'rgba(239,68,68,0.22)',
      boxShadow: isDark ? '0 4px 24px rgba(0,0,0,0.35)' : '0 4px 24px rgba(239,68,68,0.08)',
    }}
  >
    <div className="h-0.5 w-full bg-gradient-to-r from-red-500 to-transparent" />
    <div className="p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <span className="text-[10px] font-bold tracking-widest uppercase text-slate-500 mb-1 block">
            Project {project.order}
          </span>
          <h3 className={`text-base font-bold leading-snug ${isDark ? 'text-white' : 'text-slate-900'}`}>{project.title}</h3>
        </div>
        <div className="ml-3 w-8 h-8 rounded-full bg-red-500/15 flex items-center justify-center flex-shrink-0">
          <AlertCircle className="w-4 h-4 text-red-500" />
        </div>
      </div>
      <p className={`text-sm mb-4 line-clamp-2 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{project.description}</p>
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-500 border border-red-500/20">
        <AlertCircle className="w-3 h-3" />
        Missed
      </div>
      {project.dueDate && (
        <div className={`mt-4 pt-3 border-t text-xs ${isDark ? 'border-slate-800 text-slate-500' : 'border-slate-200 text-slate-500'}`}>
          Due date passed: {project.dueDate}
        </div>
      )}
    </div>
  </motion.div>
);

const SummaryBar = ({ completed, pending, locked, missed, isDark }) => {
  const avgScore = completed.length
    ? (completed.reduce((s, p) => s + (p.score ?? 0), 0) / completed.length).toFixed(1)
    : null;

  const stats = [
    { icon: Trophy, value: completed.length, label: 'Completed', color: '#10b981' },
    { icon: Flame, value: pending.length, label: 'In Progress', color: '#6366f1' },
    { icon: Lock, value: locked.length, label: 'Locked', color: '#64748b' },
    { icon: AlertCircle, value: missed.length, label: 'Missed', color: '#ef4444' },
    ...(avgScore !== null ? [{ icon: Star, value: `${avgScore}/5`, label: 'Avg Score', color: '#f59e0b' }] : []),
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
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isDark ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500'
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
                className={`ml-4 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-400' : 'bg-slate-100 hover:bg-slate-200 text-slate-500'
                  }`}
              >
                ✕
              </button>
            </div>

            {/* Lock notice */}
            <div className={`flex items-center gap-3 px-4 py-3 rounded-xl mb-5 border ${isDark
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
                  className={`rounded-xl p-3 border ${isDark ? 'bg-slate-800/60 border-slate-700/50' : 'bg-slate-50 border-slate-200'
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
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${isDark ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' : 'bg-indigo-50 text-indigo-600 border-indigo-200'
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
              className={`w-full py-3 rounded-xl text-sm font-bold transition-all ${isDark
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
  const { abortSignal } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [showAlerts, setShowAlerts] = useState(false);
  const [selectedLockedProject, setSelectedLockedProject] = useState(null);
  const [selectedUploadProject, setSelectedUploadProject] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadStep, setUploadStep] = useState('form');   // 'form' | 'confirm' | 'feedback' | 'success'
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadSuccessMessage, setUploadSuccessMessage] = useState('');
  const [feedbackForm, setFeedbackForm] = useState(null);
  const [feedbackAnswers, setFeedbackAnswers] = useState({});
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    title: '', description: '', subject: '', phase: '',
    tags: '', projectId: '',
    video: { driveUrl: '', driveFileId: '', fileName: '', mimeType: '', durationSeconds: '', sizeBytes: 0, _file: null },
    pdf: { driveUrl: '', driveFileId: '', fileName: '', mimeType: '', sizeBytes: 0, _file: null },
  });

  const isDark = theme === 'dark';

  const uploadLimitMB = 20;
  const uploadLimitBytes = uploadLimitMB * 1024 * 1024;

  // Update this URL to your real Google Drive shared folder
  const DRIVE_LINK = 'https://drive.google.com/drive/my-drive';

  useEffect(() => {
    fetchData();
    return () => {
      // Cleanup: if component unmounts or user changes, nothing pending will update state
      setProjects([]);
      setLoading(true);
    };
  }, [user, abortSignal]);

  const isPastDue = (project) => {
    const dueValue = project.dueDate || project.endsAt || project.endDate || project.deadline || project.assignment?.dueDate || project.activeAssignment?.dueDate;
    if (!dueValue) return false;
    const dueDate = new Date(dueValue);
    if (Number.isNaN(dueDate.getTime())) return false;
    return dueDate.getTime() < Date.now();
  };

  const normalizeProjectStatus = (project) => {
    if (project.isCurrent) return 'activated';
    const assignment =
      project.assignment ||
      project.activeAssignment ||
      project.classProjectAssignment ||
      project.projectAssignment ||
      project.latestAssignment ||
      project.assignments?.find?.(a => String(a?.status || '').toLowerCase() === 'active') ||
      project.projectAssignments?.find?.(a => String(a?.status || '').toLowerCase() === 'active');

    const rawStatus = String(
      project.status ||
      project.studentStatus ||
      project.progressStatus ||
      project.projectStatus ||
      project.accessStatus || ''
    ).toLowerCase();

    const unlockStatus = String(project.unlockStatus || project.assignmentStatus || '').toLowerCase();
    const assignmentStatus = String(
      assignment?.status ||
      project.classProjectAssignment?.status ||
      ''
    ).toLowerCase();

    const hasActiveAssignment = (assignment || project.classProjectAssignment) &&
      ['active', 'activated', 'assigned', 'approved'].includes(assignmentStatus);

    const activeStatuses = ['active', 'activated', 'assigned', 'available', 'unlocked', 'approved'];

    if (rawStatus === 'completed' || unlockStatus === 'completed') return 'completed';
    if (['missed', 'expired', 'overdue'].includes(rawStatus)) return 'missed';
    if (['missed', 'expired', 'overdue'].includes(assignmentStatus)) return 'missed';
    if (isPastDue(project)) return 'missed';

    if (activeStatuses.includes(rawStatus)) return 'activated';
    if (activeStatuses.includes(unlockStatus)) return 'activated';
    if (activeStatuses.includes(assignmentStatus)) return 'activated';

    if (project.isActive || project.active || project.activated || hasActiveAssignment || project.assignedAt || project.startsAt || project.endsAt || project.isUnlocked) {
      return 'activated';
    }

    if (['current', 'in_progress', 'submitted'].includes(rawStatus)) return rawStatus;
    return 'locked';
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}');

      const classId =
        user?.profile?.classId ||
        user?.classId ||
        storedUser?.profile?.classId ||
        storedUser?.classId ||
        null;

      const schoolId =
        user?.profile?.schoolId ||
        user?.schoolId ||
        storedUser?.profile?.schoolId ||
        storedUser?.schoolId ||
        null;

      const studentProfileId =
        user?.profile?.id ||
        user?.id ||
        null;

      console.log("🔍 Fetching projects for:");
      console.log("   classId:", classId);
      console.log("   schoolId:", schoolId);
      console.log("   Full user object:", user);

      if (!classId) {
        console.warn("⚠️ classId is null — student profile may not be fully set up");
        toast.error("Your class information is missing. Please contact your teacher.");
        setLoading(false);
        return;
      }

      const [projectsRes, currentRes, gradesRes] = await Promise.all([
        API.student.getProjects(classId, schoolId),
        API.student.getCurrentProject(),
        API.student.getGrades().catch(() => null),
      ]);

      if (abortSignal.aborted) {
        setLoading(false);
        return;
      }

      const projectsJson = await projectsRes.json();
      const currentJson = await currentRes.json();
      const gradesJson = gradesRes
        ? await gradesRes.json().catch(() => ({ success: false }))
        : { success: false };

      if (abortSignal.aborted) {
        setLoading(false);
        return;
      }

      console.log("✅ API Response Projects:", projectsJson.data?.projects?.length || 0, "projects");

      if (!projectsJson.success || !projectsJson.data) {
        toast.error(projectsJson.message || 'Failed to load projects');
        return;
      }

      if (projectsJson.data.isDemoData) {
        setProjects([]);
        return;
      }

      const currentProjectId =
        currentJson.success && !currentJson.data?.isDemoData
          ? currentJson.data?.project?.id
          : null;

      // Build a score map: projectId → { score, teacher_feedback }
      const scoreMap = {};
      if (gradesJson.success && gradesJson.data) {
        const { projects: gradedProjects = [], uploads = [] } = gradesJson.data;

        // Project-level evaluations (most authoritative)
        gradedProjects.forEach(g => {
          if (g.projectId) {
            scoreMap[g.projectId] = {
              score: g.averageScore ?? g.totalScore ?? null,
              teacher_feedback: g.feedbackPositive
                ? `${g.feedbackPositive}${g.feedbackProTip ? '\n' + g.feedbackProTip : ''}`
                : g.feedback ?? null,
            };
          }
        });

        // Fall back to upload-level scores if no project evaluation exists
        uploads.forEach(u => {
          if (u.projectId && !scoreMap[u.projectId] && u.score != null) {
            scoreMap[u.projectId] = {
              score: u.score,
              teacher_feedback: u.feedback ?? null,
            };
          }
        });
      }

      const mappedProjects = projectsJson.data.projects.map(p => {
        const isCurrentProject = currentProjectId && p.id === currentProjectId;
        const normalizedStatus = isCurrentProject ? 'activated' : normalizeProjectStatus(p);

        // Handle duration - check durationHours or durationMinutes
        let durationLabel = '2 hours';
        if (p.durationHours) {
          durationLabel = `${p.durationHours} hours`;
        } else if (p.durationMinutes) {
          durationLabel = `${p.durationMinutes} mins`;
        }

        return {
          id: p.id,
          order: p.number ?? p.sortOrder ?? 0,
          title: p.title,
          description: p.description,
          estimated_time: durationLabel,
          difficulty: p.level || 'Beginner',
          status: normalizedStatus,
          score: scoreMap[p.id]?.score ?? p.score ?? null,
          teacher_feedback: scoreMap[p.id]?.teacher_feedback ?? p.teacherFeedback ?? null,
          tags: p.concepts || [],
          subject: p.subject || p.category || p.domain || '',
          phase: p.phase || p.currentPhase || p.assignment?.phase || p.activeAssignment?.phase || p.classProjectAssignment?.phase || '',
          dueDate:
            p.dueDate || p.endsAt || p.endDate || p.deadline ||
            p.assignment?.dueDate || p.activeAssignment?.dueDate || p.classProjectAssignment?.dueDate || null,
          studentId: studentProfileId,
          classId: classId,
        };
      });

      const safeProjects = mappedProjects;

      console.log(`📊 Projects filtered: ${mappedProjects.length} → ${safeProjects.length}`);
      setProjects(safeProjects);

    } catch (err) {
      if (!abortSignal.aborted) {
        console.error('Error fetching projects:', err);
        toast.error('Error fetching projects');
      }
    } finally {
      setLoading(false);
    }
  };

  const categorizeProjects = () => {
    const activated = [], completed = [], pending = [], locked = [], missed = [];
    projects.forEach(project => {
      const status = project.status;
      if (status === 'missed') missed.push(project);
      else if (status === 'activated') activated.push(project);
      else if (status === 'completed') completed.push(project);
      else if (['current', 'in_progress', 'submitted'].includes(status)) pending.push(project);
      else locked.push(project);
    });
    return { activated, completed, pending, locked, missed };
  };

  const { activated, completed, pending, locked, missed } = categorizeProjects();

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
    { id: 'activated', label: 'Activated', icon: Zap, count: activated.length, color: '#f59e0b' },
    { id: 'pending', label: 'In Progress', icon: Clock, count: pending.length, color: '#6366f1' },
    { id: 'completed', label: 'Completed', icon: CheckCircle, count: completed.length, color: '#10b981' },
    { id: 'locked', label: 'Locked', icon: Lock, count: locked.length, color: '#64748b' },
    { id: 'missed', label: 'Missed', icon: AlertCircle, count: missed.length, color: '#ef4444' },
  ];

  const getActiveProjects = () => {
    if (activeTab === 'activated') return activated;
    if (activeTab === 'completed') return completed;
    if (activeTab === 'locked') return locked;
    if (activeTab === 'missed') return missed;
    return pending;
  };

  const handleProjectClick = (project) => {
    if (project.status === 'locked') {
      setSelectedLockedProject(project);
      return;
    }
    navigate(`/student/project/${project.id}`);
  };

  const openUploadModal = (project) => {
    if (!project?.id) {
      toast.error('Select a project before uploading');
      return;
    }

    setSelectedUploadProject(project);
    setUploadStep('form');
    setUploadSuccessMessage('');
    setUploadForm({
      title: project.title || '',
      description: project.description || '',
      subject: project.subject || project.tags?.[0] || '',
      phase: project.phase || (project.order ? `Project ${project.order}` : ''),
      tags: Array.isArray(project.tags) ? project.tags.join(', ') : '',
      projectId: project.id,
      video: { driveUrl: '', driveFileId: '', fileName: '', mimeType: '', durationSeconds: '', sizeBytes: 0, _file: null },
      pdf: { driveUrl: '', driveFileId: '', fileName: '', mimeType: '', sizeBytes: 0, _file: null },
    });
    setShowUploadModal(true);
  };

  const openCurrentUploadModal = () => {
    const project = activated[0] || pending[0];
    if (!project) {
      toast.error('No active project is available for upload');
      return;
    }
    openUploadModal(project);
  };

  const buildUploadFormData = (file, payload) => {
    const formData = new FormData();
    formData.append('file', file);

    Object.entries(payload).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return;
      formData.append(key, Array.isArray(value) ? JSON.stringify(value) : String(value));
    });

    return formData;
  };

  const getFeedbackQuestionId = (question) => question.id || question.questionId || question.key;

  const HARDCODED_FEEDBACK_QUESTIONS = [
    {
      id: 'q1',
      question: 'How much fun was today\'s project?',
      type: 'rating',
    },
    {
      id: 'q2',
      question: 'How helpful was your trainer today?',
      type: 'rating',
    },
    {
      id: 'q3',
      question: 'What was the best or most exciting part of today\'s session?',
      type: 'text',
    },
    {
      id: 'q4',
      question: 'What was the most confusing or difficult part of today\'s session?',
      type: 'text',
    },
    {
      id: 'q5',
      question: 'What new thing in AI did you learn today?',
      type: 'text',
    },
    {
      id: 'q6',
      question: 'Would you recommend the AI Club to a friend?',
      type: 'options',
      options: ['Yes', 'No'],
    },
  ];

  const loadFeedbackForm = async (projectId) => {
    setFeedbackLoading(true);
    try {
      // 1. Try fetching real questions from backend
      const res = await API.student.getProjectFeedbackForm(projectId);
      const json = await res.json();

      let questions = HARDCODED_FEEDBACK_QUESTIONS;
      let existingFeedback = null;

      if (json.success && json.data) {
        if (Array.isArray(json.data.questions) && json.data.questions.length > 0) {
          questions = json.data.questions;
        }
        existingFeedback = json.data.feedback;

        // ✅ Update local project status if it says SUBMITTED
        if (json.data.status === 'SUBMITTED' || json.data.status === 'completed') {
          setProjects(prev => prev.map(p =>
            p.id === projectId ? { ...p, status: 'submitted' } : p
          ));
        }
      }

      setFeedbackForm({
        projectId,
        questions,
        feedback: existingFeedback,
      });
      setFeedbackAnswers({});
      setUploadStep('feedback'); // keep showing the form
    } catch (err) {
      console.error('Failed to load feedback form, using defaults', err);
      setFeedbackForm({
        projectId,
        questions: HARDCODED_FEEDBACK_QUESTIONS,
        feedback: null,
      });
      setFeedbackAnswers({});
      setUploadStep('feedback');
    } finally {
      setFeedbackLoading(false);
    }
  };

  const handleFeedbackAnswerChange = (questionId, answer) => {
    setFeedbackAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

 const handleFeedbackSubmit = async () => {
  setFeedbackSubmitting(true);
  try {
    const projectId = feedbackForm?.projectId || selectedUploadProject?.id;
    const questions = feedbackForm?.questions || [];
    const answers = questions
      .map(q => {
        const questionId = getFeedbackQuestionId(q);
        return questionId ? { questionId, answer: feedbackAnswers[questionId] ?? '' } : null;
      })
      .filter(Boolean);

    // Submit feedback form (don't block on failure)
    try {
      const fbRes = await API.student.submitProjectFeedback(projectId, { answers });
      const fbJson = await fbRes.json();
      if (!fbJson.success) {
        console.warn('Feedback submission warning:', fbJson.message);
      }
    } catch (fbErr) {
      console.warn('Feedback submission failed silently:', fbErr);
    }

    // Now submit the project
    const submitRes = await API.student.submitProject(projectId);
    const submitJson = await submitRes.json();

    const alreadySubmitted =
      submitJson.message?.toLowerCase().includes('already submitted') ||
      submitJson.message?.toLowerCase().includes('duplicate');

    if (!submitJson.success && !alreadySubmitted) {
      throw new Error(submitJson.message || 'Project submission failed');
    }

    // Update local project status
    setProjects(prev =>
      prev.map(p => p.id === projectId ? { ...p, status: 'submitted' } : p)
    );

    toast.success('Project submitted successfully!');
    setUploadStep('success');
    await fetchData();
  } catch (err) {
    console.error('Submit error:', err);
    toast.error(err.message || 'Submission failed. Please try again.');
  } finally {
    setFeedbackSubmitting(false);
  }
};

  const handleUploadSubmit = async () => {
    setUploadLoading(true);
    try {
      const projectId = selectedUploadProject?.id || uploadForm.projectId.trim();
      if (!projectId) throw new Error('Please select a project before submitting');

      // Build video payload
      const videoPayload = {
        title: uploadForm.title,
        description: uploadForm.description,
        subject: uploadForm.subject,
        phase: uploadForm.phase,
        driveUrl: uploadForm.video.driveUrl,
        driveFileId: uploadForm.video.driveFileId,
        fileName: uploadForm.video.fileName,
        mimeType: uploadForm.video.mimeType,
        durationSeconds: Number(uploadForm.video.durationSeconds) || 0,
        sizeBytes: Number(uploadForm.video.sizeBytes) || 0,
        tags: uploadForm.tags ? uploadForm.tags.split(',').map(t => t.trim()) : [],
        projectId,
        studentId: selectedUploadProject?.studentId,
        classId: selectedUploadProject?.classId,
      };

      // Build PDF payload
      const pdfPayload = {
        title: uploadForm.title,
        description: uploadForm.description,
        subject: uploadForm.subject,
        phase: uploadForm.phase,
        driveUrl: uploadForm.pdf.driveUrl,
        driveFileId: uploadForm.pdf.driveFileId,
        fileName: uploadForm.pdf.fileName,
        mimeType: uploadForm.pdf.mimeType,
        sizeBytes: Number(uploadForm.pdf.sizeBytes) || 0,
        tags: uploadForm.tags ? uploadForm.tags.split(',').map(t => t.trim()) : [],
        projectId,
        studentId: selectedUploadProject?.studentId,
        classId: selectedUploadProject?.classId,
      };

      // Upload both video and PDF
      const videoFormData = buildUploadFormData(uploadForm.video._file, videoPayload);
      const videoRes = await API.student.uploadVideo(videoFormData);
      const videoJson = await videoRes.json();
      if (!videoJson.success) throw new Error(videoJson.message || 'Video upload failed');

      const pdfFormData = buildUploadFormData(uploadForm.pdf._file, pdfPayload);
      const pdfRes = await API.student.uploadPdf(pdfFormData);
      const pdfJson = await pdfRes.json();
      if (!pdfJson.success) throw new Error(pdfJson.message || 'PDF upload failed');

      const draftRes = await API.student.getProjectSubmission(projectId);
      const draftJson = await draftRes.json();
      if (!draftJson.success) throw new Error(draftJson.message || 'Unable to verify project uploads');

    const missing = draftJson.data?.missing || [];
if (missing.length > 0) {
  throw new Error(`Project cannot be submitted yet. Missing: ${missing.join(', ')}`);
}

// Files uploaded and verified — proceed to feedback
setUploadSuccessMessage('Files uploaded! Please fill in the feedback form to complete your submission.');

await fetchData();
await loadFeedbackForm(projectId);
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Upload failed');
      setUploadStep('form');
    } finally {
      setUploadLoading(false);
    }
  };

  const resetUploadModal = () => {
    setShowUploadModal(false);
    setSelectedUploadProject(null);
    setUploadStep('form');
    setUploadSuccessMessage('');
    setFeedbackForm(null);
    setFeedbackAnswers({});
    setFeedbackLoading(false);
    setFeedbackSubmitting(false);
    setUploadForm({
      title: '', description: '', subject: '', phase: '',
      tags: '', projectId: '',
      video: { driveUrl: '', driveFileId: '', fileName: '', mimeType: '', durationSeconds: '', sizeBytes: 0, _file: null },
      pdf: { driveUrl: '', driveFileId: '', fileName: '', mimeType: '', sizeBytes: 0, _file: null },
    });
  };


  if (loading) return (
    <div className={`flex items-center justify-center h-full ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="text-center">
        <div className="w-10 h-10 border-[3px] border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Loading projects…</p>
      </div>
    </div>
  );

  const renderFeedbackQuestion = (question, index) => {
    const questionId = getFeedbackQuestionId(question);
    const label = question.question || question.label || `Question ${index + 1}`;
    const type = String(question.type || '').toLowerCase();
    const options = question.options || [];
    const value = feedbackAnswers[questionId] ?? '';
    const isRating = type === 'rating';
    const isOptions = type === 'options' || options.length > 0;

    const EMOJIS = ['😞', '😕', '😐', '😊', '🤩'];

    return (
      <div key={questionId || index} className={`rounded-xl border p-3 ${isDark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
        <label className={`block text-xs font-bold mb-3 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
          {index + 1}. {label}
        </label>

        {isOptions ? (
          <div className="flex gap-3">
            {options.map(option => {
              const optionValue = typeof option === 'object' ? option.value ?? option.label : option;
              const optionLabel = typeof option === 'object' ? option.label ?? option.value : option;
              const selected = String(value) === String(optionValue);
              return (
                <button
                  key={optionValue}
                  type="button"
                  onClick={() => handleFeedbackAnswerChange(questionId, String(optionValue))}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-bold border-2 transition-all ${selected
                    ? optionValue === 'Yes'
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : 'bg-rose-500 border-rose-500 text-white'
                    : isDark
                      ? 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                >
                  {optionValue === 'Yes' ? '👍 Yes' : '👎 No'}
                </button>
              );
            })}
          </div>
        ) : isRating ? (
          <div className="flex justify-between gap-2">
            {[1, 2, 3, 4, 5].map((score, i) => {
              const selected = String(value) === String(score);
              return (
                <button
                  key={score}
                  type="button"
                  onClick={() => handleFeedbackAnswerChange(questionId, String(score))}
                  className={`flex-1 flex flex-col items-center gap-1.5 py-2.5 rounded-xl border-2 transition-all ${selected
                    ? 'border-indigo-500 bg-indigo-500/15'
                    : isDark
                      ? 'border-slate-700 bg-slate-900 hover:border-slate-500'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                >
                  <span className="text-xl">{EMOJIS[i]}</span>
                  <span className={`text-[10px] font-bold tabular-nums ${selected ? 'text-indigo-400' : isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                    {score}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <textarea
            value={value}
            onChange={e => handleFeedbackAnswerChange(questionId, e.target.value)}
            rows={3}
            placeholder="Write your answer..."
            className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-colors resize-none ${isDark
              ? 'bg-slate-900 border-slate-700 text-slate-200 placeholder:text-slate-600 focus:border-indigo-500'
              : 'bg-white border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-indigo-400'
              }`}
          />
        )}
      </div>
    );
  };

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
        <SummaryBar completed={completed} pending={pending} locked={locked} missed={missed} isDark={isDark} />

        {/* ── Alerts & Drive Toolbar ── */}
        <div className="flex flex-wrap items-center gap-3 mb-5">

          {/* Alerts button */}
          <button
            onClick={() => setShowAlerts(v => !v)}
            className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${isDark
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
          <button
            onClick={openCurrentUploadModal}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${isDark
              ? 'bg-slate-900 border-slate-700 text-slate-300 hover:border-green-500 hover:text-green-400'
              : 'bg-white border-slate-200 text-slate-700 hover:border-green-500 hover:text-green-600 shadow-sm'
              }`}
          >
            <FolderOpen className="w-4 h-4" />
            Save to Google Drive
          </button>

        </div>

        {/* Alerts panel */}
        {showAlerts && alerts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-5 rounded-2xl border p-4 space-y-2 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-md'
              }`}
          >
            <h3 className={`text-sm font-semibold flex items-center gap-2 mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              <Bell className="w-4 h-4" /> Your Alerts
            </h3>
            {alerts.map((alert, i) => (
              <div key={i} className={`flex items-start gap-3 px-4 py-3 rounded-xl text-sm ${alert.type === 'success'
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
                className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${isActive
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
              <div className={`col-span-full text-center py-16 rounded-2xl border ${isDark ? 'bg-slate-900/40 border-slate-800 text-slate-600' : 'bg-white border-slate-100 text-slate-400'
                }`}>
                {activeTab === 'completed' && <Award className="w-10 h-10 mx-auto mb-3 opacity-20" />}
                {activeTab === 'pending' && <Flame className="w-10 h-10 mx-auto mb-3 opacity-20" />}
                {activeTab === 'locked' && <Lock className="w-10 h-10 mx-auto mb-3 opacity-20" />}
                {activeTab === 'missed' && <AlertCircle className="w-10 h-10 mx-auto mb-3 opacity-20" />}
                {activeTab === 'activated' && <Zap className="w-10 h-10 mx-auto mb-3 opacity-20" />}
                <p className="text-sm font-medium">No {activeTab} projects yet</p>
              </div>
            ) : activeTab === 'completed' ? (
              getActiveProjects().map((p, i) => (
                <CompletedCard key={p.id} project={p} index={i} isDark={isDark} onClick={() => handleProjectClick(p)} />
              ))
            ) : activeTab === 'pending' ? (
              getActiveProjects().map((p, i) => (
                <PendingCard key={p.id} project={p} index={i} isDark={isDark} onClick={() => handleProjectClick(p)} onUpload={openUploadModal} />
              ))
            ) : activeTab === 'locked' ? (
              getActiveProjects().map((p, i) => (
                <LockedCard key={p.id} project={p} index={i} isDark={isDark} onClick={() => handleProjectClick(p)} />
              ))
            ) : activeTab === 'activated' ? (
              getActiveProjects().map((p, i) => (
                <PendingCard key={p.id} project={p} index={i} isDark={isDark} onClick={() => handleProjectClick(p)} onUpload={openUploadModal} />
              ))
            ) : activeTab === 'missed' ? (
              getActiveProjects().map((p, i) => (
                <MissedCard key={p.id} project={p} index={i} isDark={isDark} onClick={() => handleProjectClick(p)} />
              ))
            ) : (
              <div className={`col-span-full text-center py-16 rounded-2xl border ${isDark ? 'bg-slate-900/40 border-slate-800 text-slate-600' : 'bg-white border-slate-100 text-slate-400'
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

      {/* ── Upload Modal ── */}
      {showUploadModal && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(6px)' }}
            onClick={resetUploadModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 24 }}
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
              <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, #10b981, #6366f1, transparent)' }} />

              <div className="p-6 max-h-[85vh] overflow-y-auto">

                {/* ── STEP: form ── */}
                {uploadStep === 'form' && (
                  <>
                    <div className="flex items-center justify-between mb-5">
                      <div>
                        <h2 className={`text-xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          Upload to Google Drive
                        </h2>
                        <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                          Fill in the video details and Drive link
                        </p>
                      </div>
                      <button onClick={resetUploadModal}
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-400' : 'bg-slate-100 hover:bg-slate-200 text-slate-500'
                          }`}>✕</button>
                    </div>

                    {/* Fields */}
                    {/* {[
                { key: 'title',       label: 'Title *',         placeholder: 'AI Basics Project Demo Video' },
                { key: 'description', label: 'Description',     placeholder: 'My project explanation video' },
                { key: 'subject',     label: 'Subject *',       placeholder: 'AI' },
                { key: 'phase',       label: 'Phase *',         placeholder: 'Project Work' },
                { key: 'driveUrl',    label: 'Drive URL *',     placeholder: 'https://drive.google.com/file/d/...' },
                { key: 'driveFileId', label: 'Drive File ID *', placeholder: 'YOUR_FILE_ID' },
                { key: 'fileName',    label: 'File Name',       placeholder: 'ai-basics-demo.mp4' },
                { key: 'mimeType',    label: 'MIME Type',       placeholder: 'video/mp4' },
                { key: 'durationSeconds', label: 'Duration (seconds)', placeholder: '180' },
                { key: 'sizeBytes',   label: 'Size (bytes)',    placeholder: '25000000' },
                { key: 'tags',        label: 'Tags (comma separated)', placeholder: 'AI, project' },
                { key: 'projectId',   label: 'Project ID *', placeholder: '70dc31e6-...' },
              ].map(({ key, label, placeholder }) => (
                <div key={key} className="mb-3">
                  <label className={`block text-[11px] font-bold uppercase tracking-widest mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                    {label}
                  </label>
                  <input
                    value={uploadForm[key]}
                    onChange={e => setUploadForm(f => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder}
                    className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-colors ${
                      isDark
                        ? 'bg-slate-800 border-slate-700 text-slate-200 placeholder:text-slate-600 focus:border-indigo-500'
                        : 'bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-indigo-400'
                    }`}
                  />
                </div>
              ))} */}

                    {selectedUploadProject && (
                      <div className={`mb-4 rounded-xl border px-3 py-2.5 ${isDark ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-emerald-50 border-emerald-200'}`}>
                        <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                          Selected Project
                        </p>
                        <p className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                          {selectedUploadProject.title}
                        </p>
                      </div>
                    )}

                    {/* Title
                    <div className="mb-3">
                      <label className={`block text-[11px] font-bold uppercase tracking-widest mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        Title *
                      </label>
                      <input
                        value={uploadForm.title}
                        onChange={e => setUploadForm(f => ({ ...f, title: e.target.value }))}
                        placeholder="My Project Demo"
                        className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-colors ${isDark
                          ? 'bg-slate-800 border-slate-700 text-slate-200 placeholder:text-slate-600 focus:border-indigo-500'
                          : 'bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-indigo-400'
                          }`}
                      />
                    </div> */}

                    {/* Title */}
                    <div className="mb-3">
                      <label className={`block text-[11px] font-bold uppercase tracking-widest mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        Title *
                      </label>
                      <input
                        value={uploadForm.title}
                        onChange={e => setUploadForm(f => ({ ...f, title: e.target.value }))}
                        placeholder="My Project Demo"
                        className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-colors ${isDark
                          ? 'bg-slate-800 border-slate-700 text-slate-200 placeholder:text-slate-600 focus:border-indigo-500'
                          : 'bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-indigo-400'
                          }`}
                      />
                    </div>

                    {/* Description */}
                    <div className="mb-3">
                      <label className={`block text-[11px] font-bold uppercase tracking-widest mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        Description
                      </label>
                      <textarea
                        value={uploadForm.description}
                        onChange={e => setUploadForm(f => ({ ...f, description: e.target.value }))}
                        placeholder="Brief description of your project..."
                        rows={3}
                        className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-colors resize-none ${isDark
                          ? 'bg-slate-800 border-slate-700 text-slate-200 placeholder:text-slate-600 focus:border-indigo-500'
                          : 'bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-indigo-400'
                          }`}
                      />
                    </div>

                    {/* Subject */}
                    <div className="mb-5">
                      <label className={`block text-[11px] font-bold uppercase tracking-widest mb-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        Subject *
                      </label>
                      <input
                        value={uploadForm.subject}
                        onChange={e => setUploadForm(f => ({ ...f, subject: e.target.value }))}
                        placeholder="e.g. AI, Machine Learning, Data Science"
                        className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-colors ${isDark
                          ? 'bg-slate-800 border-slate-700 text-slate-200 placeholder:text-slate-600 focus:border-indigo-500'
                          : 'bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-indigo-400'
                          }`}
                      />
                    </div>

                    {/* Upload options */}
                    <div className="mb-2">
                      <div className="flex items-center justify-between mb-3">
                        <label className={`block text-[11px] font-bold uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                          Upload Both Files *
                        </label>
                      </div>

                      <div className={`flex items-start gap-2 px-3 py-2.5 rounded-xl border mb-3 ${isDark ? 'bg-purple-500/10 border-purple-500/25 text-purple-400' : 'bg-purple-50 border-purple-200 text-purple-600'
                        }`}>
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                        <p className="text-[11px] font-medium">Both video and PDF are required for submission</p>
                      </div>

                      {/* Size limit info pills */}
                      <div className="flex gap-2 mb-3">
                        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-semibold ${isDark ? 'bg-indigo-500/8 border-indigo-500/20 text-indigo-400' : 'bg-indigo-50 border-indigo-200 text-indigo-600'
                          }`}>
                          🎬 <span>Video — max <strong>{uploadLimitMB} MB</strong></span>
                        </div>
                        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-semibold ${isDark ? 'bg-rose-500/8 border-rose-500/20 text-rose-400' : 'bg-rose-50 border-rose-200 text-rose-600'
                          }`}>
                          📄 <span>PDF — max <strong>{uploadLimitMB} MB</strong></span>
                        </div>
                      </div>

                      {/* Size warnings */}
                      {uploadForm.video._file && (
                        (() => {
                          const limitBytes = uploadLimitBytes;
                          const overLimit = uploadForm.video.sizeBytes > limitBytes;
                          const sizeMB = (uploadForm.video.sizeBytes / (1024 * 1024)).toFixed(1);
                          if (!overLimit) return null;
                          return (
                            <div className={`flex items-start gap-2 px-3 py-2.5 rounded-xl border mb-3 ${isDark ? 'bg-red-500/10 border-red-500/25 text-red-400' : 'bg-red-50 border-red-200 text-red-600'
                              }`}>
                              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                              <p className="text-[11px] font-medium">
                                Video is <strong>{sizeMB} MB</strong> — exceeds {uploadLimitMB} MB limit.
                              </p>
                            </div>
                          );
                        })()
                      )}
                      {uploadForm.pdf._file && (
                        (() => {
                          const limitBytes = uploadLimitBytes;
                          const overLimit = uploadForm.pdf.sizeBytes > limitBytes;
                          const sizeMB = (uploadForm.pdf.sizeBytes / (1024 * 1024)).toFixed(1);
                          if (!overLimit) return null;
                          return (
                            <div className={`flex items-start gap-2 px-3 py-2.5 rounded-xl border mb-3 ${isDark ? 'bg-red-500/10 border-red-500/25 text-red-400' : 'bg-red-50 border-red-200 text-red-600'
                              }`}>
                              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                              <p className="text-[11px] font-medium">
                                PDF is <strong>{sizeMB} MB</strong> — exceeds {uploadLimitMB} MB limit.
                              </p>
                            </div>
                          );
                        })()
                      )}

                      <div className="grid grid-cols-2 gap-3">
                        {/* Video upload */}
                        <label className={`relative flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border-2 border-dashed cursor-pointer transition-all ${uploadForm.video._file
                          ? isDark ? 'border-indigo-500 bg-indigo-500/10' : 'border-indigo-400 bg-indigo-50'
                          : isDark ? 'border-slate-700 hover:border-slate-500 bg-slate-800/40' : 'border-slate-200 hover:border-slate-300 bg-slate-50'
                          }`}>
                          <input
                            type="file"
                            accept="video/*"
                            className="hidden"
                            onChange={e => {
                              const file = e.target.files[0];
                              if (!file) return;
                              setUploadForm(f => ({
                                ...f,
                                video: {
                                  ...f.video,
                                  fileName: file.name,
                                  mimeType: file.type,
                                  sizeBytes: file.size,
                                  _file: file,
                                },
                              }));
                            }}
                          />
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${uploadForm.video._file
                            ? 'bg-indigo-500/20 text-indigo-400'
                            : isDark ? 'bg-slate-700 text-slate-400' : 'bg-slate-200 text-slate-500'
                            }`}>
                            🎬
                          </div>
                          <div className="text-center">
                            <p className={`text-xs font-bold ${uploadForm.video._file
                              ? 'text-indigo-400'
                              : isDark ? 'text-slate-300' : 'text-slate-700'
                              }`}>Upload Video</p>
                            <p className={`text-[10px] mt-0.5 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>MP4, MOV, AVI</p>
                          </div>
                          {uploadForm.video._file && uploadForm.video.fileName && (
                            <div className="w-full px-1 text-center">
                              <p className="text-[10px] text-indigo-400 truncate">{uploadForm.video.fileName}</p>
                              <p className={`text-[10px] mt-0.5 font-semibold ${uploadForm.video.sizeBytes > uploadLimitBytes ? 'text-red-400' : 'text-emerald-400'
                                }`}>
                                {(uploadForm.video.sizeBytes / (1024 * 1024)).toFixed(1)} MB
                              </p>
                            </div>
                          )}
                        </label>

                        {/* PDF upload */}
                        <label className={`relative flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border-2 border-dashed cursor-pointer transition-all ${uploadForm.pdf._file
                          ? isDark ? 'border-rose-500 bg-rose-500/10' : 'border-rose-400 bg-rose-50'
                          : isDark ? 'border-slate-700 hover:border-slate-500 bg-slate-800/40' : 'border-slate-200 hover:border-slate-300 bg-slate-50'
                          }`}>
                          <input
                            type="file"
                            accept=".pdf"
                            className="hidden"
                            onChange={e => {
                              const file = e.target.files[0];
                              if (!file) return;
                              setUploadForm(f => ({
                                ...f,
                                pdf: {
                                  ...f.pdf,
                                  fileName: file.name,
                                  mimeType: file.type,
                                  sizeBytes: file.size,
                                  _file: file,
                                },
                              }));
                            }}
                          />
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${uploadForm.pdf._file
                            ? 'bg-rose-500/20 text-rose-400'
                            : isDark ? 'bg-slate-700 text-slate-400' : 'bg-slate-200 text-slate-500'
                            }`}>
                            📄
                          </div>
                          <div className="text-center">
                            <p className={`text-xs font-bold ${uploadForm.pdf._file
                              ? 'text-rose-400'
                              : isDark ? 'text-slate-300' : 'text-slate-700'
                              }`}>Upload PDF</p>
                            <p className={`text-[10px] mt-0.5 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>PDF documents only</p>
                          </div>
                          {uploadForm.pdf._file && uploadForm.pdf.fileName && (
                            <div className="w-full px-1 text-center">
                              <p className="text-[10px] text-rose-400 truncate">{uploadForm.pdf.fileName}</p>
                              <p className={`text-[10px] mt-0.5 font-semibold ${uploadForm.pdf.sizeBytes > uploadLimitBytes ? 'text-red-400' : 'text-emerald-400'
                                }`}>
                                {(uploadForm.pdf.sizeBytes / (1024 * 1024)).toFixed(1)} MB
                              </p>
                            </div>
                          )}
                        </label>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        if (!uploadForm.title) {
                          toast.error('Please enter a title');
                          return;
                        }
                        if (!selectedUploadProject?.id && !uploadForm.projectId.trim()) {
                          toast.error('Please select a project before submitting');
                          return;
                        }
                        if (!uploadForm.subject) {
                          toast.error('Please enter a subject');
                          return;
                        }
                        if (!uploadForm.video._file) {
                          toast.error('Please upload a video file');
                          return;
                        }
                        if (!uploadForm.pdf._file) {
                          toast.error('Please upload a PDF file');
                          return;
                        }
                        if (uploadForm.video.sizeBytes > uploadLimitBytes) {
                          toast.error(`Video file exceeds the ${uploadLimitMB} MB limit`);
                          return;
                        }
                        if (uploadForm.pdf.sizeBytes > uploadLimitBytes) {
                          toast.error(`PDF file exceeds the ${uploadLimitMB} MB limit`);
                          return;
                        }
                        setUploadStep('confirm');
                      }}
                      className="w-full mt-2 py-3 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all"
                    >
                      Review & Submit
                    </button>
                  </>
                )}

                {/* ── STEP: confirm (warning) ── */}
                {uploadStep === 'confirm' && (
                  <>
                    <div className="flex items-center justify-between mb-5">
                      <h2 className={`text-xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        Confirm Submission
                      </h2>
                      <button onClick={resetUploadModal}
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-400' : 'bg-slate-100 hover:bg-slate-200 text-slate-500'
                          }`}>✕</button>
                    </div>

                    {/* Warning banner */}
                    <div className={`flex items-start gap-3 px-4 py-3 rounded-xl mb-5 border ${isDark
                      ? 'bg-amber-500/10 border-amber-500/25 text-amber-400'
                      : 'bg-amber-50 border-amber-200 text-amber-700'
                      }`}>
                      <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-bold mb-0.5">Are you sure you want to submit?</p>
                        <p className="text-xs leading-relaxed opacity-80">
                          Once submitted, both your video and PDF will be sent to your teacher for review. Make sure all details are correct before confirming.
                        </p>
                      </div>
                    </div>

                    {/* Summary */}
                    <div className={`rounded-xl border p-4 mb-5 space-y-2 ${isDark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200'
                      }`}>
                      {[
                        { label: 'Title', value: uploadForm.title },
                        { label: 'Subject', value: uploadForm.subject },
                        { label: 'Video', value: uploadForm.video.fileName || '—' },
                        { label: 'Video Size', value: uploadForm.video.sizeBytes ? `${(uploadForm.video.sizeBytes / (1024 * 1024)).toFixed(1)} MB` : '—' },
                        { label: 'PDF', value: uploadForm.pdf.fileName || '—' },
                        { label: 'PDF Size', value: uploadForm.pdf.sizeBytes ? `${(uploadForm.pdf.sizeBytes / (1024 * 1024)).toFixed(1)} MB` : '—' },
                      ].map(({ label, value }) => (
                        <div key={label} className="flex items-start gap-2 text-xs">
                          <span className={`font-bold w-20 flex-shrink-0 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{label}</span>
                          <span className={`break-all ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{value}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => setUploadStep('form')}
                        className={`flex-1 py-3 rounded-xl text-sm font-bold border transition-all ${isDark
                          ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                          : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                          }`}
                      >
                        Go Back
                      </button>
                      <button
                        onClick={handleUploadSubmit}
                        disabled={uploadLoading}
                        className="flex-1 py-3 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                      >
                        {uploadLoading
                          ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting…</>
                          : <><CheckCircle className="w-4 h-4" /> Confirm & Submit</>
                        }
                      </button>
                    </div>
                  </>
                )}

                {/* ── STEP: feedback ── */}
                {uploadStep === 'feedback' && (
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div>
                        <h2 className={`text-xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          Project Feedback
                        </h2>
                        <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                          Share your experience for {selectedUploadProject?.title || uploadForm.title}
                        </p>
                      </div>
                      <button onClick={resetUploadModal}
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-400' : 'bg-slate-100 hover:bg-slate-200 text-slate-500'
                          }`}>✕</button>
                    </div>

                    <div className={`flex items-start gap-3 px-4 py-3 rounded-xl mb-4 border ${isDark
                      ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      }`}>
                      <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <p className="text-xs leading-relaxed font-medium">
  {uploadSuccessMessage || 'Files uploaded! Please fill in the feedback form to complete your submission.'}
</p>
                    </div>

                    {feedbackLoading ? (
                      <div className="py-10 flex items-center justify-center">
                        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                      </div>
                    ) : (feedbackForm?.questions || []).length > 0 ? (
                      <>
                        <div className="space-y-3 mb-5">
                          {feedbackForm.questions.map(renderFeedbackQuestion)}
                        </div>
                        <div className="flex gap-3">
                          <button
                            onClick={handleFeedbackSubmit}
                            disabled={feedbackSubmitting}
                            className="w-full py-3 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                          >
                            {feedbackSubmitting
                              ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending...</>
                              : 'Submit Feedback & Complete'
                            }
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-6">
                        <p className={`text-sm mb-5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          No feedback questions are available for this project yet.
                        </p>
                        <button
                          onClick={resetUploadModal}
                          className="w-full py-3 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all"
                        >
                          Done
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* ── STEP: success ── */}
                {uploadStep === 'success' && (
                  <div className="text-center py-6">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="w-8 h-8 text-emerald-400" />
                    </div>
                    <h2 className={`text-xl font-black mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Submitted Successfully!
                    </h2>
                    <p className={`text-sm mb-6 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {uploadSuccessMessage || 'Your video and PDF have been submitted and are awaiting teacher review.'}
                    </p>
                    <button
                      onClick={resetUploadModal}
                      className="w-full py-3 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all"
                    >
                      Done
                    </button>
                  </div>
                )}

              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      )}

    </div>
  );
};

export default MyProjectsPage;
