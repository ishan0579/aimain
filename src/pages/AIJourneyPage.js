
import React, { useEffect, useMemo, useState } from 'react';
import { Clock, CheckCircle, Users, Info, Layers, Trophy, Target, Flame, BookOpen, TrendingUp } from 'lucide-react';

import { API } from '../lib/api';

const DOW = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const RUBRIC_COLORS = ['#534AB7', '#0F6E56', '#185FA5', '#D85A30', '#BA7517'];
const AI_LAB_STARTED_AT_KEY = 'aiJourneyLabStartedAt';

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const useCountUp = (target, duration = 900, decimals = 0) => {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = null;
    const step = ts => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setVal(Number((p * target).toFixed(decimals)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, decimals]);
  return val;
};

const getListFromResponseData = (data, keys = []) => {
  if (Array.isArray(data)) return data;
  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }
  return [];
};

const getProjectsFromResponse = (json) =>
  getListFromResponseData(json?.data, ['projects', 'items']);

const getProjectStatus = (project) => {
  const raw = String(
    project?.status ||
    project?.studentStatus ||
    project?.progressStatus ||
    project?.projectStatus ||
    project?.accessStatus ||
    ''
  ).toLowerCase();

  const assignmentStatus = String(
    project?.assignmentStatus ||
    project?.assignment?.status ||
    project?.classProjectAssignment?.status ||
    ''
  ).toLowerCase();

  if (raw.includes('complete') || raw === 'reviewed' || assignmentStatus.includes('complete')) return 'completed';

  const activeStatuses = ['active', 'progress', 'submitted', 'current', 'activated', 'assigned', 'unlocked', 'approved'];

  if (activeStatuses.some(s => raw.includes(s)) || activeStatuses.some(s => assignmentStatus.includes(s))) {
    return 'active';
  }

  return 'locked';
};

const getProjectDurationMinutes = (project) => {
  const directMinutes =
    project?.durationMinutes ??
    project?.durationMins ??
    project?.duration_min ??
    project?.estimatedMinutes;
  if (directMinutes != null) return Number(directMinutes) || 0;

  const directHours = project?.durationHours ?? project?.estimatedHours;
  if (directHours != null) return (Number(directHours) || 0) * 60;

  const text = String(project?.estimated_time || project?.estimatedTime || project?.duration || '');
  const hourMatch = text.match(/([\d.]+)\s*h/i);
  if (hourMatch) return Number(hourMatch[1]) * 60;
  const minMatch = text.match(/([\d.]+)\s*m/i);
  if (minMatch) return Number(minMatch[1]);
  return 0;
};

const getProjectScore = (project) => {
  const score =
    project?.score ??
    project?.averageScore ??
    project?.avgScore ??
    project?.totalScore ??
    project?.evaluation?.averageScore ??
    project?.evaluation?.totalScore ??
    project?.evaluation?.score ??
    project?.submission?.score ??
    project?.latestSubmission?.score;
  const numericScore = Number(score);
  return Number.isFinite(numericScore) && numericScore > 0 ? numericScore : null;
};

const roundToTenth = (value) => Math.round((Number(value) || 0) * 10) / 10;

const Card = ({ title, subtitle, children, style = {}, action }) => (
  <div style={{
    background: 'var(--color-background-primary, #fff)',
    border: '0.5px solid var(--color-border-tertiary, rgba(0,0,0,0.1))',
    borderRadius: 12, padding: 18, ...style,
  }}>
    {(title || action) && (
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: subtitle ? 2 : 14 }}>
        {title && <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary, #0f172a)' }}>{title}</div>}
        {action}
      </div>
    )}
    {subtitle && <div style={{ fontSize: 11, color: 'var(--color-text-tertiary, #94a3b8)', marginBottom: 14 }}>{subtitle}</div>}
    {children}
  </div>
);

const SectionLabel = ({ children }) => (
  <div style={{
    fontSize: 11, fontWeight: 600, letterSpacing: '0.08em',
    textTransform: 'uppercase', color: 'var(--color-text-tertiary, #94a3b8)', marginBottom: 10,
  }}>{children}</div>
);

// ─── METRIC CARD ──────────────────────────────────────────────────────────────
const MetricCard = ({ icon: Icon, value, suffix = '', label, delta, accentColor, accentBg, decimals = 0 }) => {
  const animated = useCountUp(value, 900, decimals);
  const displayValue = decimals > 0 ? animated.toFixed(decimals).replace(/\.0$/, '') : animated;
  return (
    <div style={{
      background: 'var(--color-background-primary, #fff)',
      border: '0.5px solid var(--color-border-tertiary, rgba(0,0,0,0.1))',
      borderRadius: 12, padding: '14px 14px',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
        <div style={{ width: 30, height: 30, borderRadius: 8, background: accentBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={14} color={accentColor} />
        </div>
        {delta && (
          <span style={{ fontSize: 10, fontWeight: 600, color: '#3B6D11', background: '#EAF3DE', padding: '2px 6px', borderRadius: 99 }}>
            {delta}
          </span>
        )}
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: accentColor, lineHeight: 1, letterSpacing: '-0.5px' }}>
        {displayValue}{suffix}
      </div>
      <div style={{ fontSize: 12, color: 'var(--color-text-secondary, #64748b)', marginTop: 3 }}>{label}</div>
    </div>
  );
};

// ─── RUBRIC BARS ──────────────────────────────────────────────────────────────
const RubricSection = ({ scores }) => {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAnimated(true), 300); return () => clearTimeout(t); }, []);
  if (!scores || scores.length === 0) return (
    <div style={{ fontSize: 12, color: '#94a3b8', textAlign: 'center', padding: '16px 0' }}>
      No rubric scores available yet
    </div>
  );
  const maxScore = scores.some(r => r.score > 5) ? 10 : 5;
const avg = (scores.reduce((s, r) => s + r.score, 0) / scores.length).toFixed(1);
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <span style={{ fontSize: 11, color: 'var(--color-text-tertiary,#94a3b8)' }}>scored out of {maxScore}</span>
        <span style={{ fontSize: 11, fontWeight: 600, color: '#534AB7', background: '#EEEDFE', padding: '2px 9px', borderRadius: 99 }}>avg {avg}</span>
      </div>
      {scores.map((r, i) => (
        <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 9 }}>
          <span style={{ fontSize: 11.5, color: 'var(--color-text-secondary,#64748b)', width: 100, flexShrink: 0 }}>{r.label}</span>
          <div style={{ flex: 1, height: 5, background: 'var(--color-background-tertiary,#f1f5f9)', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: 99, background: RUBRIC_COLORS[i],
              width: animated ? `${(r.score / maxScore) * 100}%` : '0%',
              transition: 'width 1.2s cubic-bezier(.4,0,.2,1)',
            }} />
          </div>
          <span style={{ fontSize: 11.5, fontWeight: 600, color: RUBRIC_COLORS[i], width: 26, textAlign: 'right' }}>{r.score.toFixed(1)}</span>
        </div>
      ))}
    </div>
  );
};

// ─── SVG PROGRESS CHART ───────────────────────────────────────────────────────
const ProgressChart = ({ weeklyScores }) => {
  if (!weeklyScores || weeklyScores.length < 2) return null;
  const W = 400, H = 170, padL = 38, padB = 24, minY = 40, maxY = 100;
  const range = maxY - minY;
  const n = weeklyScores.length;
  const getX = i => padL + (i / (n - 1)) * (W - padL - 6);
  const getY = s => ((maxY - s) / range) * (H - padB - 8) + 8;

  const lineParts = weeklyScores.map((p, i) => {
    if (i === 0) return `M ${getX(0)} ${getY(p.score)}`;
    const x0 = getX(i - 1), y0 = getY(weeklyScores[i - 1].score);
    const x1 = getX(i), y1 = getY(p.score);
    const cx = (x0 + x1) / 2;
    return `C ${cx} ${y0} ${cx} ${y1} ${x1} ${y1}`;
  });
  const linePath = lineParts.join(' ');
  const areaPath = linePath + ` L ${getX(n - 1)} ${getY(minY - 2)} L ${getX(0)} ${getY(minY - 2)} Z`;

  return (
    <div style={{ position: 'relative' }}>
      <div style={{
        position: 'absolute', top: 0, right: 0,
        background: '#EAF3DE', borderRadius: 99, padding: '2px 8px',
        fontSize: 10, fontWeight: 600, color: '#3B6D11',
      }}>
        {(() => {
          if (!weeklyScores || weeklyScores.length < 2) return null;
          const first = weeklyScores[0].score;
          const last = weeklyScores[weeklyScores.length - 1].score;
          const diff = last - first;
          const sign = diff >= 0 ? '+' : '';
          return `↑ ${sign}${diff}% in ${weeklyScores.length} wks`;
        })()}
      </div>
      <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}
        style={{ display: 'block', overflow: 'visible' }}
        role="img" aria-label={`Assessment scores from ${weeklyScores[0]?.score}% to ${weeklyScores[weeklyScores.length - 1]?.score}% over ${weeklyScores.length} weeks`}>
        <defs>
          <linearGradient id="areaG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#534AB7" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#534AB7" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {[40, 60, 80, 100].map(y => (
          <g key={y}>
            <line x1={padL} y1={getY(y)} x2={W} y2={getY(y)}
              stroke="var(--color-border-tertiary,rgba(0,0,0,0.07))"
              strokeWidth="0.5" strokeDasharray="3 3" />
            <text x={padL - 4} y={getY(y) + 4} textAnchor="end"
              fontSize="11" fill="var(--color-text-tertiary,#94a3b8)" fontFamily="Inter,sans-serif">{y}%</text>
          </g>
        ))}
        <path d={areaPath} fill="url(#areaG)" />
        <path d={linePath} fill="none" stroke="#534AB7" strokeWidth="2.2" strokeLinecap="round" />
        {weeklyScores.map((p, i) => {
          const x = getX(i), y = getY(p.score), isLast = i === n - 1;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={isLast ? 6 : 3.5}
                fill={isLast ? '#534AB7' : '#fff'} stroke="#534AB7" strokeWidth={isLast ? 0 : 1.5} />
              {isLast && (
                <text x={x} y={y - 8} textAnchor="middle"
                  fontSize="12" fontWeight="700" fill="#534AB7" fontFamily="Inter,sans-serif">{p.score}%</text>
              )}
              <text x={x} y={H - 3} textAnchor="middle"
                fontSize="11" fill="var(--color-text-tertiary,#94a3b8)" fontFamily="Inter,sans-serif">{p.week}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// ─── COMPACT STREAK CALENDAR ──────────────────────────────────────────────────
const StreakGrid = ({ activeDays, daysInMonth, monthLabel, stats }) => {
  // Compute day-of-week offset dynamically from monthLabel e.g. "April 2025"
  const offset = (() => {
    if (!monthLabel) return 1;
    const d = new Date(monthLabel);
    const dow = d.getDay(); // 0=Sun
    return dow === 0 ? 6 : dow - 1; // convert to Mon=0
  })();
  const cells = Array.from({ length: 42 }, (_, i) => {
    const day = i - offset + 1;
    const valid = day >= 1 && day <= daysInMonth;
    return { day, valid, active: valid && activeDays.has(day) };
  });

  return (
    <div>
      {/* Stat pills */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>

        {[
          { label: 'Active days', value: stats.activeDays, color: '#534AB7', bg: '#EEEDFE' },
          { label: 'Best streak', value: stats.bestStreak, color: '#0F6E56', bg: '#E1F5EE' },
          { label: 'This week', value: stats.thisWeek, color: '#185FA5', bg: '#E6F1FB' },
        ].map(s => (
          <div key={s.label} style={{ flex: 1, background: s.bg, borderRadius: 8, padding: '6px 8px', textAlign: 'center' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: 10, color: s.color, opacity: 0.65, marginTop: 3 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* DOW header */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3, marginBottom: 3 }}>
        {DOW.map((d, i) => (
          <div key={i} style={{ textAlign: 'center', fontSize: 9.5, fontWeight: 600, color: 'var(--color-text-tertiary,#94a3b8)' }}>{d}</div>
        ))}
      </div>

      {/* Compact cells — fixed small size */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3 }}>
        {cells.map((c, i) => (
          <div key={i} title={c.valid ? `Apr ${c.day}` : ''}
            style={{
              height: 26,
              borderRadius: 4,
              background: !c.valid ? 'transparent' : c.active ? '#534AB7' : 'var(--color-background-tertiary,#f1f5f9)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 9,
              color: c.active ? 'rgba(255,255,255,0.75)' : 'var(--color-text-tertiary,#bbb)',
              fontWeight: c.active ? 600 : 400,
            }}>
            {c.valid ? c.day : ''}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 14, marginTop: 10, fontSize: 10, color: 'var(--color-text-tertiary,#94a3b8)', alignItems: 'center' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 10, height: 10, borderRadius: 2, background: '#534AB7', display: 'inline-block' }} /> Active
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 10, height: 10, borderRadius: 2, background: 'var(--color-background-tertiary,#f1f5f9)', border: '0.5px solid var(--color-border-tertiary)', display: 'inline-block' }} /> Inactive
        </span>
      </div>
    </div>
  );
};

// ─── MILESTONES ───────────────────────────────────────────────────────────────
const Milestones = ({ milestones }) => {
  if (!milestones || milestones.length === 0) return null;
  const done = milestones.filter(m => m.done).length;
  const pct = Math.round((done / milestones.length) * 100);
  return (
    <div>
      <div style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontSize: 11, color: 'var(--color-text-tertiary,#94a3b8)' }}>{done}/{milestones.length} complete</span>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#0F6E56' }}>{pct}%</span>
        </div>
        <div style={{ height: 4, background: 'var(--color-background-tertiary,#f1f5f9)', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: '#0F6E56', borderRadius: 99 }} />
        </div>
      </div>
      {milestones.map((m, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: i < milestones.length - 1 ? '0.5px solid var(--color-border-tertiary,rgba(0,0,0,0.07))' : 'none' }}>
          <div style={{
            width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: m.done ? '#0F6E56' : 'var(--color-background-tertiary,#f1f5f9)',
            fontSize: 9, fontWeight: 700,
            color: m.done ? '#fff' : 'var(--color-text-tertiary,#94a3b8)',
            border: m.done ? 'none' : '0.5px solid var(--color-border-tertiary)',
          }}>
            {m.done ? '✓' : i + 1}
          </div>
          <span style={{ fontSize: 12, flex: 1, color: m.done ? 'var(--color-text-primary,#0f172a)' : 'var(--color-text-tertiary,#94a3b8)' }}>
            {m.label}
          </span>
          <span style={{
            fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 99,
            background: m.done ? '#E1F5EE' : 'var(--color-background-tertiary,#f1f5f9)',
            color: m.done ? '#0F6E56' : 'var(--color-text-tertiary,#94a3b8)',
          }}>
            {m.done ? 'Done' : 'Pending'}
          </span>
        </div>
      ))}
    </div>
  );
};

// ─── UPCOMING SESSIONS ────────────────────────────────────────────────────────
const TAG_COLORS = {
  Workshop: { bg: '#EEEDFE', color: '#534AB7' },
  Session: { bg: '#E6F1FB', color: '#185FA5' },
  Project: { bg: '#E1F5EE', color: '#0F6E56' },
};

const UpcomingSessions = ({ sessions }) => (
  <div>
    {(sessions || []).map((s, i) => {
      const tc = TAG_COLORS[s.tag] || TAG_COLORS.Session;
      return (
        <div key={i} style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '9px 0',
          borderBottom: i < sessions.length - 1 ? '0.5px solid var(--color-border-tertiary,rgba(0,0,0,0.07))' : 'none',
        }}>
          {/* Date block */}
          <div style={{
            width: 38, flexShrink: 0, textAlign: 'center',
            background: 'var(--color-background-tertiary,#f8fafc)',
            border: '0.5px solid var(--color-border-tertiary,rgba(0,0,0,0.08))',
            borderRadius: 8, padding: '5px 4px',
          }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-primary,#0f172a)', lineHeight: 1 }}>
              {s.date.split(' ')[1]}
            </div>
            <div style={{ fontSize: 9, color: 'var(--color-text-tertiary,#94a3b8)', marginTop: 2 }}>
              {s.date.split(' ')[0]}
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-primary,#0f172a)', marginBottom: 2 }}>{s.title}</div>
            <div style={{ fontSize: 11, color: 'var(--color-text-tertiary,#94a3b8)' }}>{s.time}</div>
          </div>
          <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 99, background: tc.bg, color: tc.color, flexShrink: 0 }}>
            {s.tag}
          </span>
        </div>
      );
    })}
  </div>
);

// ─── INSTRUCTOR FEEDBACK ──────────────────────────────────────────────────
const FeedbackSection = ({ evaluations }) => {
  if (!evaluations || evaluations.length === 0) return (
    <div style={{ fontSize: 12, color: 'var(--color-text-tertiary,#94a3b8)', textAlign: 'center', padding: '20px 0' }}>
      Waiting for instructor evaluation on your projects.
    </div>
  );
  
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {evaluations.map((ev, i) => (
        <div key={i} style={{ 
          padding: '12px 14px', 
          borderRadius: 10, 
          background: 'var(--color-background-tertiary, #f8fafc)', 
          border: '0.5px solid var(--color-border-tertiary, rgba(0,0,0,0.08))' 
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, alignItems: 'center' }}>
             <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-text-primary, #0f172a)' }}>{ev.projectTitle}</div>
             <div style={{ fontSize: 11, fontWeight: 700, color: '#534AB7', background: '#EEEDFE', padding: '2px 8px', borderRadius: 99 }}>
               {roundToTenth(ev.averageScore || ev.score)}/5
             </div>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {ev.feedbackPositive && (
              <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary, #64748b)', lineHeight: 1.4 }}>
                <span style={{ color: '#0F6E56', fontWeight: 600 }}>✓ What went well:</span> {ev.feedbackPositive}
              </div>
            )}
            {ev.feedbackProTip && (
              <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary, #64748b)', lineHeight: 1.4 }}>
                <span style={{ color: '#BA7517', fontWeight: 600 }}>💡 Pro tip:</span> {ev.feedbackProTip}
              </div>
            )}
            {ev.rubric && (
               <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                 {Object.entries(ev.rubric).map(([k, v]) => (
                   <div key={k} style={{ fontSize: 9, fontWeight: 600, color: 'var(--color-text-tertiary,#94a3b8)', background: 'var(--color-background-primary,#fff)', padding: '2px 6px', borderRadius: 4, border: '0.5px solid var(--color-border-tertiary)' }}>
                     {k.toUpperCase()}: {v}
                   </div>
                 ))}
               </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

// ─── ACTIVITY LIST ────────────────────────────────────────────────────────────
const ActivityList = ({ activities }) => (
  <ul style={{ listStyle: 'none' }}>
    {(activities || []).map((a, i) => (
      <li key={i} style={{
        display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 0',
        borderBottom: i < activities.length - 1 ? '0.5px solid var(--color-border-tertiary,rgba(0,0,0,0.08))' : 'none',
      }}>
        <div style={{ width: 7, height: 7, borderRadius: '50%', background: a.color, marginTop: 4, flexShrink: 0 }} />
        <span style={{ fontSize: 12, color: 'var(--color-text-primary,#0f172a)', flex: 1, lineHeight: 1.5 }}>{a.text}</span>
        <span style={{ fontSize: 10, color: 'var(--color-text-tertiary,#94a3b8)', whiteSpace: 'nowrap' }}>{a.time}</span>
      </li>
    ))}
  </ul>
);

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function AIJourneyDashboard() {
   const [dash, setDash] = useState(null);
   const safeDash = {
  keyMetrics: {},
  monthlyStreak: {},
  progressOverTime: [],
  milestones: [],
  recentActivity: [],
  upcomingSessions: [],
  rubricScores: [],
  hero: {},
  ...(dash || {})
};
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aiLabHours, setAiLabHours] = useState(0);
  const [gradesData, setGradesData] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        const [dashboardResult, projectsResult, gradesResult] = await Promise.allSettled([
          API.student.getDashboard(),
          API.student.getProjects(storedUser?.profile?.classId, storedUser?.profile?.schoolId),
         API.student.getGrades('type=projects'),
        ]);

        if (dashboardResult.status === 'fulfilled') {
          const json = await dashboardResult.value.json();
          console.log('Dashboard response:', json);
          if (json.success) setDash(json.data);
          else console.error('API failure:', json);
        }

        if (projectsResult.status === 'fulfilled') {
          const json = await projectsResult.value.json();
          if (json.success) {
            let projectsList = getProjectsFromResponse(json);

            // Merge grades into projects
            if (gradesResult?.status === 'fulfilled' && gradesResult.value) {
  const gradesJson = await gradesResult.value.json();
  console.log('📊 Raw grades API response:', JSON.stringify(gradesJson, null, 2));
             if (gradesJson.success && gradesJson.data) {
  console.log('📊 Grades data:', JSON.stringify(gradesJson.data, null, 2));
  // API may nest rubric under gradesJson.data or gradesJson.data.grades
  setGradesData(gradesJson.data);
                const scoreMap = {};
                const gradeProjects = gradesJson.data.projects || gradesJson.data.grades?.projects || [];

gradeProjects.forEach(g => {
                  if (g.projectId) scoreMap[g.projectId] = g.averageScore ?? g.totalScore ?? null;
                });
                (gradesJson.data.uploads || []).forEach(u => {
                  if (u.projectId && !scoreMap[u.projectId] && u.score != null) {
                    scoreMap[u.projectId] = u.score;
                  }
                });
                projectsList = projectsList.map(p => ({
                  ...p,
                  score: scoreMap[p.id] ?? p.score ?? null,
                }));
              }
            }

            setProjects(projectsList);
          } else {
            console.error('Projects API failure:', json);
          }
        }
      } catch (err) {
        console.error('AI journey fetch failed:', err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  useEffect(() => {
    const existingStart = Number(sessionStorage.getItem(AI_LAB_STARTED_AT_KEY));
    const startedAt = existingStart || Date.now();
    if (!existingStart) sessionStorage.setItem(AI_LAB_STARTED_AT_KEY, String(startedAt));

    const updateHours = () => setAiLabHours(roundToTenth((Date.now() - startedAt) / 3600000));
    updateHours();
    const interval = setInterval(updateHours, 30000);
    return () => clearInterval(interval);
  }, []);

  const projectMetricData = useMemo(() => {
    const completed = projects.filter(project => getProjectStatus(project) === 'completed');
    const active = projects.filter(project => getProjectStatus(project) === 'active');
    const projectHours = roundToTenth(completed.reduce((sum, project) => sum + getProjectDurationMinutes(project), 0) / 60);
    
    // Prefer summary average from gradesData if available
    let avgScore = gradesData?.summary?.rubric?.average;
    
    if (avgScore == null) {
      const scoredCompleted = completed
        .map(project => getProjectScore(project))
        .filter(score => score != null);
      avgScore = scoredCompleted.length
        ? roundToTenth(scoredCompleted.reduce((sum, score) => sum + score, 0) / scoredCompleted.length)
        : 0;
    }

    return {
      activeCount: active.length,
      completedCount: completed.length,
      projectHours,
      avgScore: roundToTenth(avgScore),
    };
  }, [projects, gradesData]);

  

  // Map API response to component shape
 const METRICS = {
  aiHours: aiLabHours,
  projectHours: projects.length
    ? projectMetricData.projectHours
    : roundToTenth(dash?.keyMetrics?.projectHours ?? 0),

  avgScore: projects.length && projectMetricData.avgScore > 0
    ? projectMetricData.avgScore
    : roundToTenth(dash?.keyMetrics?.averageScore ?? 0),

  trainingSessions: dash?.keyMetrics?.trainingSessions ?? 0,
};

  const RUBRIC_SCORES = (() => {
  // 1. Check summary rubric
  if (gradesData?.summary?.rubric?.criteria) {
    const rubricMap = gradesData.summary.rubric.criteria
      .map(c => ({
        label: c.label || c.key,
        score: Number(c.average) || 0
      }))
      .filter(r => r.score > 0);

    if (rubricMap.length > 0) return rubricMap;
  }

  // 2. Check direct rubric
  if (gradesData?.rubric) {
    const rubric = Object.entries(gradesData.rubric).map(([k, v]) => ({
      label: k,
      score: Number(v) || 0
    })).filter(r => r.score > 0);

    if (rubric.length > 0) return rubric;
  }

  // 3. Manual calculation
  const allSources = [
    ...(gradesData?.projects || []),
    ...(gradesData?.uploads || []),
  ];

  if (allSources.length > 0) {
    const avg = (key) => {
      const vals = allSources
        .map(g => {
          const v = g?.[key] ?? g?.evaluation?.[key];
          return Number(v);
        })
        .filter(v => Number.isFinite(v) && v > 0);

      if (!vals.length) return 0;
      return Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 10) / 10;
    };

    const rubric = [
      { label: 'Clarity', score: avg('scoreClarity') },
      { label: 'Execution', score: avg('scoreExecution') },
      { label: 'Understanding', score: avg('scoreAhaUnderstanding') },
      { label: 'Creativity', score: avg('scoreCreativity') },
      { label: 'PDF Clarity', score: avg('scorePdfClarity') },
      { label: 'PDF Steps', score: avg('scorePdfSteps') },
    ].filter(r => r.score > 0);

    if (rubric.length > 0) return rubric;
  }

  // 4. Dashboard fallback
 return (dash?.rubricScores || []).map(r => ({
  label: r.label,
  score: r.score
}));
})();
console.log('dash.rubricScores:', dash?.rubricScores);

 const WEEKLY_SCORES = dash?.progressOverTime?.map(p => ({ week: p.label, score: p.score })) || [];

const ACTIVE_DAYS = new Set(dash?.monthlyStreak?.activeDates || []);

const MILESTONES = dash?.milestones?.map(m => ({ label: m.label, done: m.status === 'DONE' })) || [];

const ACTIVITIES = dash?.recentActivity?.map(a => ({
  text: a.label,
  time: a.happenedAt,
  color: a.color
})) || [];

const UPCOMING = dash?.upcomingSessions?.map(s => {
  const d = new Date(s.date);
  return {
    title: s.title,
    date: `${d.toLocaleString('en-US', { month: 'short' })} ${d.getDate()}`,
    time: d.toLocaleString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
    tag: s.type
  };
}) || [];

 const streakStats = {
  activeDays: `${dash?.monthlyStreak?.activeDays ?? 0}/${dash?.monthlyStreak?.totalDays ?? 0}`,
  bestStreak: `${dash?.monthlyStreak?.bestStreakDays ?? 0} days`,
  thisWeek: `${dash?.monthlyStreak?.thisWeekActive ?? 0} of ${dash?.monthlyStreak?.thisWeekTotal ?? 0}`,
};

  const EVALUATIONS = useMemo(() => {
  const rawList = gradesData?.projects || gradesData?.grades?.projects || [];
  return rawList
    .map(ev => {
      const p = projects.find(proj => proj.id === ev.projectId);
      return {
        ...ev,
        projectTitle: p?.title || p?.name || 'Project'
      };
    })
    .filter(ev => ev.feedbackPositive || ev.feedbackProTip || ev.rubric)
    .slice(0, 3);
}, [gradesData, projects]);

// ✅ NOW returns AFTER hooks
if (loading) return (
  <div>Loading dashboard…</div>
);

if (!dash) return (
  <div>Failed to load dashboard.</div>
);

  return (
    <div style={{ padding: '22px 20px', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}>

      {/* Header */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-text-primary,#0f172a)', letterSpacing: '-0.2px' }}>{dash.hero.title}</div>
        <div style={{ fontSize: 12, color: 'var(--color-text-tertiary,#94a3b8)', marginTop: 2 }}>
          {dash.hero.subtitle} · {dash.hero.term}
        </div>
      </div>

      {/* Metric cards */}
      <SectionLabel>Key metrics</SectionLabel>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 20 }}>
        <MetricCard icon={Clock} value={METRICS.aiHours} suffix="h" label="AI lab hours" delta="Live session" accentColor="#534AB7" accentBg="#EEEDFE" decimals={1} />
        <MetricCard icon={Layers} value={METRICS.projectHours} suffix="h" label="AI Project hours" delta={`${projectMetricData.completedCount} completed`} accentColor="#0F6E56" accentBg="#E1F5EE" decimals={1} />
        <MetricCard icon={CheckCircle} value={METRICS.avgScore} suffix="/5" label="Average score" delta={`${projectMetricData.completedCount} projects`} accentColor="#854F0B" accentBg="#FAEEDA" decimals={1} />
        <MetricCard icon={Users} value={METRICS.trainingSessions} suffix="" label="Training sessions" delta={`${UPCOMING.length} upcoming`} accentColor="#185FA5" accentBg="#E6F1FB" />
      </div>

      {/* Row 2: Rubric + Chart */}
      <div style={{ display: 'grid', gridTemplateColumns: '0.85fr 1.15fr', gap: 12, marginBottom: 12 }}>
        <Card title="Rubric scores" subtitle="Composite score per learning dimension">
          <RubricSection scores={RUBRIC_SCORES} />
        </Card>
        <Card title="Progress over time" subtitle="Assessment scores · last 6 weeks">
          <ProgressChart weeklyScores={WEEKLY_SCORES} />
        </Card>
      </div>

      {/* Row 3: Streak + Milestones */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
        <Card title="Monthly streak" subtitle={`${safeDash.monthlyStreak.month} — active learning days`}>
          <StreakGrid
            activeDays={ACTIVE_DAYS}
            daysInMonth={safeDash.monthlyStreak.totalDays}
            monthLabel={safeDash.monthlyStreak.month}
            stats={streakStats}
          />
        </Card>
        <Card title="Milestones" subtitle="Learning path achievements">
          <Milestones milestones={MILESTONES} />
        </Card>
      </div>

      {/* Row 4: Upcoming + Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
        <Card title="Upcoming sessions" subtitle="Next 3 scheduled events">
          <UpcomingSessions sessions={UPCOMING} />
        </Card>
        <Card title="Recent activity" subtitle="Latest events across your AI journey">
          <ActivityList activities={ACTIVITIES} />
        </Card>
      </div>

      {/* Row 5: Instructor Feedback */}
      <div style={{ marginBottom: 12 }}>
        <Card title="Instructor Feedback" subtitle="Qualitative evaluation from your project submissions">
          <FeedbackSection evaluations={EVALUATIONS} />
        </Card>
      </div>

      {/* Rubric formula note */}
      {/* <Card style={{ background: 'var(--color-background-secondary, #f8fafc)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary, #0f172a)', marginBottom: 8 }}>
          <Info size={14} color="var(--color-text-secondary, #64748b)" />
          How rubric scores are calculated
        </div>
        <div style={{ fontSize: 12, color: 'var(--color-text-secondary, #64748b)', lineHeight: 1.9 }}>
          Each rubric dimension is scored out of 10 by combining three data sources:<br />
          <strong style={{ fontWeight: 500 }}>Assessment score</strong> (40%) — average percentage across completed quizzes for that topic domain<br />
          <strong style={{ fontWeight: 500 }}>Project submission quality</strong> (35%) — instructor-rated score from rubric sheets attached to each project<br />
          <strong style={{ fontWeight: 500 }}>Session participation</strong> (25%) — attendance + engagement log from training sessions<br /><br />
          Composite formula:{' '}
          <code style={{ background: 'var(--color-background-tertiary, #f1f5f9)', padding: '1px 6px', borderRadius: 4, fontSize: 11 }}>
            (assessment × 0.40) + (project × 0.35) + (participation × 0.25)
          </code>
        </div>
      </Card> */}

    </div>
  );
}
