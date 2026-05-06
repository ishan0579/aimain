import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { API } from '../lib/api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

/* ─── Score helpers ──────────────────────────────────────────── */
const getScoreProfile = (score, outOf5 = true) => {
  const normalized = outOf5 ? score : score / 20; // normalize to /5
  if (normalized >= 4.5) return { label: 'Expert Creator', color: '#10B981', bg: 'rgba(16,185,129,0.08)', ring: '#10B981', letter: 'A+' };
  if (normalized >= 4)   return { label: 'Advanced',       color: '#6366F1', bg: 'rgba(99,102,241,0.08)', ring: '#6366F1', letter: 'A'  };
  if (normalized >= 3.5) return { label: 'Proficient',     color: '#3B82F6', bg: 'rgba(59,130,246,0.08)', ring: '#3B82F6', letter: 'B+' };
  if (normalized >= 3)   return { label: 'Developing',     color: '#F59E0B', bg: 'rgba(245,158,11,0.08)', ring: '#F59E0B', letter: 'B'  };
  return                        { label: 'Needs Growth',   color: '#EF4444', bg: 'rgba(239,68,68,0.08)',  ring: '#EF4444', letter: 'C'  };
};

/* ─── Arc Score Ring ─────────────────────────────────────────── */
const ScoreRing = ({ score, outOf = 5, size = 56 }) => {
  const profile = getScoreProfile(score, outOf === 5);
  const radius = (size - 6) / 2;
  const circ = 2 * Math.PI * radius;
  const fill = (score / outOf) * circ;

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="5" />
        <circle
          cx={size/2} cy={size/2} r={radius} fill="none"
          stroke={profile.ring} strokeWidth="5"
          strokeDasharray={`${fill} ${circ}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1s cubic-bezier(.4,0,.2,1)' }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column',
      }}>
        <span style={{ fontSize: 11, fontWeight: 800, color: profile.color, lineHeight: 1, fontFamily: "'DM Mono', monospace" }}>
          {score % 1 === 0 ? score : score.toFixed(1)}
        </span>
        <span style={{ fontSize: 8, color: '#94a3b8', fontWeight: 600 }}>/{outOf}</span>
      </div>
    </div>
  );
};

/* ─── Completed Project Card ─────────────────────────────────── */
const CompletedCard = ({ project, onClick, index }) => {
  const profile = getScoreProfile(project.score ?? 0);
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onClick={() => onClick(project)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? '#fafbff' : '#fff',
        border: `1px solid ${hovered ? '#c7d2fe' : '#e8edf5'}`,
        borderRadius: 14,
        padding: '18px 20px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        transform: hovered ? 'translateY(-2px)' : 'none',
        boxShadow: hovered ? '0 8px 24px rgba(99,102,241,0.10)' : '0 1px 3px rgba(0,0,0,0.04)',
        animationDelay: `${index * 60}ms`,
        animation: 'fadeSlideUp 0.4s ease both',
      }}
    >
      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
            <span style={{
              fontSize: 9.5, fontWeight: 700, letterSpacing: '0.1em',
              textTransform: 'uppercase', color: '#94a3b8',
              fontFamily: "'DM Mono', monospace",
            }}>
              PRJ-{String(project.order).padStart(3, '0')}
            </span>
            <span style={{
              fontSize: 9, fontWeight: 700, padding: '2px 7px', borderRadius: 99,
              background: profile.bg, color: profile.color,
              textTransform: 'uppercase', letterSpacing: '0.06em',
            }}>
              {project.difficulty}
            </span>
          </div>
          <h3 style={{
            fontSize: 14, fontWeight: 700,
            color: hovered ? '#4F46E5' : '#0f172a',
            lineHeight: 1.35, margin: 0,
            transition: 'color 0.2s',
            fontFamily: "'Sora', sans-serif",
          }}>
            {project.title}
          </h3>
        </div>
        <ScoreRing score={project.score ?? 0} outOf={5} size={54} />
      </div>

      {/* Description */}
      <p style={{
        fontSize: 12, color: '#64748b', lineHeight: 1.6,
        margin: '0 0 12px', display: '-webkit-box',
        WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
      }}>
        {project.description}
      </p>

      {/* Footer */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        paddingTop: 10, borderTop: '1px solid #f1f5f9',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 10, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            {project.estimated_time}
          </span>
          {project.evaluatedBy && (
            <span style={{ fontSize: 10, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              {project.evaluatedBy}
            </span>
          )}
        </div>
        <div style={{
          fontSize: 10, fontWeight: 700, color: '#10B981',
          display: 'flex', alignItems: 'center', gap: 4,
          textTransform: 'uppercase', letterSpacing: '0.07em',
        }}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          Verified
        </div>
      </div>

      {/* Feedback snippet */}
      {project.feedback && (
        <div style={{
          marginTop: 10, padding: '8px 10px',
          background: '#f8fafc', borderRadius: 8,
          borderLeft: `3px solid ${profile.color}`,
        }}>
          <p style={{
            fontSize: 11, color: '#64748b', margin: 0, lineHeight: 1.5,
            display: '-webkit-box', WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>
            "{project.feedback}"
          </p>
        </div>
      )}
    </div>
  );
};

/* ─── Missed Project Card ────────────────────────────────────── */
const MissedCard = ({ project, onClick, index }) => {
  const [hovered, setHovered] = useState(false);
  const dueFormatted = project.dueDate
    ? new Date(project.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : null;

  return (
    <div
      onClick={() => onClick(project)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? '#fffbfb' : '#fff',
        border: `1px solid ${hovered ? '#fca5a5' : '#fde8e8'}`,
        borderRadius: 14,
        padding: '18px 20px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        transform: hovered ? 'translateY(-2px)' : 'none',
        boxShadow: hovered ? '0 8px 24px rgba(239,68,68,0.08)' : '0 1px 3px rgba(0,0,0,0.04)',
        animationDelay: `${index * 60}ms`,
        animation: 'fadeSlideUp 0.4s ease both',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
            <span style={{
              fontSize: 9.5, fontWeight: 700, letterSpacing: '0.1em',
              textTransform: 'uppercase', color: '#94a3b8',
              fontFamily: "'DM Mono', monospace",
            }}>
              PRJ-{String(project.order).padStart(3, '0')}
            </span>
            <span style={{
              fontSize: 9, fontWeight: 700, padding: '2px 7px', borderRadius: 99,
              background: 'rgba(239,68,68,0.08)', color: '#EF4444',
              textTransform: 'uppercase', letterSpacing: '0.06em',
            }}>
              Overdue
            </span>
          </div>
          <h3 style={{
            fontSize: 14, fontWeight: 700,
            color: hovered ? '#EF4444' : '#0f172a',
            lineHeight: 1.35, margin: 0,
            transition: 'color 0.2s',
            fontFamily: "'Sora', sans-serif",
          }}>
            {project.title}
          </h3>
        </div>
        <div style={{
          width: 40, height: 40, borderRadius: 10, flexShrink: 0,
          background: 'rgba(239,68,68,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
      </div>

      <p style={{
        fontSize: 12, color: '#64748b', lineHeight: 1.6,
        margin: '0 0 12px', display: '-webkit-box',
        WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
      }}>
        {project.description}
      </p>

      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        paddingTop: 10, borderTop: '1px solid #fef2f2',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 10, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            {project.estimated_time}
          </span>
          {dueFormatted && (
            <span style={{ fontSize: 10, color: '#EF4444', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              Due {dueFormatted}
            </span>
          )}
        </div>
        <span style={{ fontSize: 10, fontWeight: 700, color: '#EF4444', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
          Not submitted →
        </span>
      </div>
    </div>
  );
};

/* ─── Stat Tile ──────────────────────────────────────────────── */
const StatTile = ({ value, label, sub, color, bg, icon }) => (
  <div style={{
    background: '#fff', border: '1px solid #e8edf5', borderRadius: 16,
    padding: '22px 24px', position: 'relative', overflow: 'hidden',
  }}>
    <div style={{
      position: 'absolute', top: 16, right: 16, width: 36, height: 36,
      borderRadius: 10, background: bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      {icon}
    </div>
    <div style={{ fontSize: 32, fontWeight: 800, color, lineHeight: 1, fontFamily: "'Sora', sans-serif", marginBottom: 4 }}>
      {value}
    </div>
    <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>{label}</div>
    {sub && <div style={{ fontSize: 11, color: '#94a3b8' }}>{sub}</div>}
  </div>
);

/* ─── Empty State ────────────────────────────────────────────── */
const EmptyState = ({ type }) => (
  <div style={{
    border: '1.5px dashed #e2e8f0', borderRadius: 14,
    padding: '40px 24px', textAlign: 'center',
  }}>
    <div style={{
      width: 48, height: 48, borderRadius: 12, margin: '0 auto 12px',
      background: type === 'completed' ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      {type === 'completed'
        ? <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
        : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      }
    </div>
    <p style={{ fontSize: 13, fontWeight: 700, color: '#64748b', margin: '0 0 4px' }}>
      {type === 'completed' ? 'No completed projects yet' : 'No overdue projects'}
    </p>
    <p style={{ fontSize: 11, color: '#94a3b8', margin: 0 }}>
      {type === 'completed' ? 'Complete your assigned projects to see them here.' : 'You\'re all caught up!'}
    </p>
  </div>
);

/* ─── Main Page ──────────────────────────────────────────────── */
const CurrentProjectPage = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [data, setData] = useState({ completed: [], missed: [], gradesData: null });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('completed');

  const isDark = theme === 'dark';

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
      const classId = user?.profile?.classId || storedUser?.profile?.classId || null;
      const schoolId = user?.profile?.schoolId || storedUser?.profile?.schoolId || null;

      if (!classId) { setLoading(false); return; }

      const [projectsRes, gradesRes] = await Promise.all([
        API.student.getProjects(classId, schoolId),
        API.student.getGrades().catch(() => null),
      ]);

      const projectsJson = await projectsRes.json();
      const gradesJson = gradesRes ? await gradesRes.json() : { success: false };

      // Build score + feedback map from grades API
      const scoreMap = {};
      let gradesData = null;
      if (gradesJson.success && gradesJson.data) {
        gradesData = gradesJson.data;
        const { projects: graded = [], uploads = [] } = gradesJson.data;

        graded.forEach(g => {
          if (g.projectId) {
            scoreMap[g.projectId] = {
              score: g.averageScore ?? null,
              totalScore: g.totalScore ?? null,
              grade: g.grade ?? null,
              achievementLevel: g.achievementLevel ?? null,
              feedback: g.feedbackPositive ?? g.feedback ?? null,
              evaluatedBy: g.evaluatedBy ?? null,
              evaluatedAt: g.evaluatedAt ?? null,
            };
          }
        });
        uploads.forEach(u => {
          if (u.projectId && !scoreMap[u.projectId] && u.score != null) {
            scoreMap[u.projectId] = { score: u.score / 20, totalScore: u.score, grade: u.grade, feedback: u.feedback };
          }
        });
      }

      const completed = [];
      const missed = [];

      if (projectsJson.success) {
        const projectsList = projectsJson.data?.projects || projectsJson.data?.items || [];
        projectsList.forEach(p => {
          const status = String(p.status || '').toLowerCase();
          const gradeInfo = scoreMap[p.id];
          const isComp = status === 'completed' || status === 'reviewed' || gradeInfo != null;

          const dueValue = p.dueDate || p.endsAt || p.endDate || p.deadline || p.assignment?.dueDate;
          const isPastDue = dueValue && new Date(dueValue).getTime() < Date.now();
          const isMiss = !isComp && isPastDue;

          const normalized = {
            id: p.id,
            order: p.number ?? 0,
            title: p.title,
            description: p.description || '',
            estimated_time: p.durationHours ? `${p.durationHours}h` : p.durationMinutes ? `${p.durationMinutes}m` : '—',
            difficulty: p.level || 'Beginner',
            status: isComp ? 'completed' : isMiss ? 'missed' : 'other',
            score: gradeInfo?.score ?? null,
            totalScore: gradeInfo?.totalScore ?? null,
            grade: gradeInfo?.grade ?? null,
            achievementLevel: gradeInfo?.achievementLevel ?? null,
            feedback: gradeInfo?.feedback ?? null,
            evaluatedBy: gradeInfo?.evaluatedBy ?? null,
            evaluatedAt: gradeInfo?.evaluatedAt ?? null,
            dueDate: dueValue,
          };

          if (normalized.status === 'completed') completed.push(normalized);
          else if (normalized.status === 'missed') missed.push(normalized);
        });
      }

      setData({ completed, missed, gradesData });
    } catch (err) {
      toast.error('Failed to load performance data');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Summary stats from grades
  const avgScore = data.completed.length > 0
    ? (data.completed.reduce((acc, p) => acc + (p.score ?? 0), 0) / data.completed.length)
    : null;

  const overallGrade = data.gradesData?.summary?.averageScore ?? null;
  const topAchievement = data.completed.find(p => p.achievementLevel)?.achievementLevel ?? null;

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100%', minHeight: 400,
        fontFamily: "'Sora', 'DM Sans', sans-serif",
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 44, height: 44, border: '3px solid #6366F1',
            borderTopColor: 'transparent', borderRadius: '50%',
            animation: 'spin 0.8s linear infinite', margin: '0 auto 16px',
          }} />
          <p style={{ fontSize: 13, color: '#94a3b8', fontWeight: 600 }}>Loading performance data…</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Mono:wght@400;500;600&family=DM+Sans:wght@400;500;600&display=swap');
        @keyframes fadeSlideUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes shimmer { 0%,100% { opacity:1; } 50% { opacity:0.6; } }
      `}</style>

      <div style={{
        minHeight: '100%', padding: '36px 32px',
        background: '#f8fafd',
        fontFamily: "'DM Sans', sans-serif",
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>

          {/* ── Header ── */}
          <div style={{ marginBottom: 36, animation: 'fadeSlideUp 0.4s ease both' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              marginBottom: 10, color: '#6366F1', fontWeight: 700,
              fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.12em',
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
              Academic Portfolio
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h1 style={{
                  fontSize: 32, fontWeight: 800, color: '#0f172a', margin: '0 0 6px',
                  letterSpacing: '-0.5px', fontFamily: "'Sora', sans-serif",
                }}>
                  Performance Report
                </h1>
                <p style={{ fontSize: 13, color: '#64748b', margin: 0 }}>
                  All your evaluated projects and outstanding requirements in one place.
                </p>
              </div>
              <button
                onClick={fetchData}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '8px 16px', borderRadius: 10, border: '1px solid #e2e8f0',
                  background: '#fff', fontSize: 12, fontWeight: 600, color: '#64748b',
                  cursor: 'pointer', transition: 'all 0.15s',
                }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                Refresh
              </button>
            </div>
          </div>

          {/* ── Stats Row ── */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14,
            marginBottom: 32, animation: 'fadeSlideUp 0.4s ease 0.05s both',
          }}>
            <StatTile
              value={data.completed.length}
              label="Completed"
              sub="Validated projects"
              color="#10B981"
              bg="rgba(16,185,129,0.1)"
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>}
            />
            <StatTile
              value={avgScore != null ? `${avgScore.toFixed(1)}/5` : '—'}
              label="Avg Project Score"
              sub="Rubric evaluation"
              color="#6366F1"
              bg="rgba(99,102,241,0.1)"
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6366F1" strokeWidth="2.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>}
            />
            <StatTile
              value={overallGrade != null ? `${overallGrade}%` : '—'}
              label="Overall Grade"
              sub="Across all submissions"
              color="#F59E0B"
              bg="rgba(245,158,11,0.1)"
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>}
            />
            <StatTile
              value={data.missed.length}
              label="Outstanding"
              sub="Needs attention"
              color={data.missed.length > 0 ? '#EF4444' : '#10B981'}
              bg={data.missed.length > 0 ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)'}
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={data.missed.length > 0 ? '#EF4444' : '#10B981'} strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>}
            />
          </div>

          {/* ── Achievement Banner (if any) ── */}
          {topAchievement && (
            <div style={{
              marginBottom: 28,
              background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
              borderRadius: 14, padding: '16px 22px',
              display: 'flex', alignItems: 'center', gap: 14,
              animation: 'fadeSlideUp 0.4s ease 0.1s both',
            }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: 'rgba(255,255,255,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              </div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 2 }}>
                  Latest Achievement
                </div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#fff', fontFamily: "'Sora', sans-serif" }}>
                  {topAchievement}
                </div>
              </div>
            </div>
          )}

          {/* ── Tab Bar ── */}
          <div style={{
            display: 'flex', gap: 4, marginBottom: 22,
            background: '#fff', border: '1px solid #e8edf5',
            borderRadius: 12, padding: 4, width: 'fit-content',
            animation: 'fadeSlideUp 0.4s ease 0.12s both',
          }}>
            {[
              { key: 'completed', label: 'Completed', count: data.completed.length, color: '#10B981' },
              { key: 'missed', label: 'Missed', count: data.missed.length, color: '#EF4444' },
            ].map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '8px 18px', borderRadius: 9, border: 'none',
                  cursor: 'pointer', fontWeight: 700, fontSize: 12,
                  transition: 'all 0.2s',
                  background: tab === t.key ? (t.key === 'completed' ? '#f0fdf4' : '#fef2f2') : 'transparent',
                  color: tab === t.key ? t.color : '#94a3b8',
                }}
              >
                {t.label}
                <span style={{
                  fontSize: 10, fontWeight: 800, padding: '1px 7px', borderRadius: 99,
                  background: tab === t.key ? t.color : '#e2e8f0',
                  color: tab === t.key ? '#fff' : '#94a3b8',
                  fontFamily: "'DM Mono', monospace",
                }}>
                  {t.count}
                </span>
              </button>
            ))}
          </div>

          {/* ── Project Grid ── */}
          <div style={{ animation: 'fadeSlideUp 0.4s ease 0.16s both' }}>
            {tab === 'completed' && (
              data.completed.length === 0
                ? <EmptyState type="completed" />
                : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 14 }}>
                    {data.completed.map((p, i) => (
                      <CompletedCard
                        key={p.id} project={p} index={i}
                        onClick={(proj) => navigate(`/student/project/${proj.id}`)}
                      />
                    ))}
                  </div>
                )
            )}
            {tab === 'missed' && (
              data.missed.length === 0
                ? <EmptyState type="missed" />
                : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 14 }}>
                    {data.missed.map((p, i) => (
                      <MissedCard
                        key={p.id} project={p} index={i}
                        onClick={(proj) => navigate(`/student/project/${proj.id}`)}
                      />
                    ))}
                  </div>
                )
            )}
          </div>

        </div>
      </div>
    </>
  );
};

export default CurrentProjectPage;