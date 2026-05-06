import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { API } from '../lib/api';
import { toast } from 'sonner';
import {
  Trophy, Clock, CheckCircle, XCircle, AlertTriangle,
  Lock, ChevronRight, BarChart2, Shield, Zap, X,
  ArrowLeft, ArrowRight, Flag, Eye, EyeOff
} from 'lucide-react';

// ─── DIFFICULTY CONFIG ────────────────────────────────────────────
const DIFF = {
  Beginner:     { color: '#10B981', bg: '#D1FAE5', label: 'Beginner' },
  Intermediate: { color: '#F59E0B', bg: '#FEF3C7', label: 'Intermediate' },
  Advanced:     { color: '#EF4444', bg: '#FEE2E2', label: 'Advanced' },
};

// ─── FORMAT TIME ──────────────────────────────────────────────────
const fmt = (secs) => {
  const m = Math.floor(secs / 60).toString().padStart(2, '0');
  const s = (secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

// ─── EXIT WARNING MODAL ───────────────────────────────────────────
function ExitWarningModal({ onStay, onLeave }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 99999,
      background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        style={{
          background: '#fff', borderRadius: 20, padding: '36px 40px',
          maxWidth: 420, width: '90%', textAlign: 'center',
          boxShadow: '0 24px 80px rgba(0,0,0,0.3)',
        }}
      >
        <div style={{
          width: 64, height: 64, borderRadius: '50%',
          background: '#FEF3C7', display: 'flex', alignItems: 'center',
          justifyContent: 'center', margin: '0 auto 20px',
        }}>
          <AlertTriangle size={28} color="#F59E0B" />
        </div>
        <h3 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '0 0 10px' }}>
          Exit Assessment?
        </h3>
        <p style={{ fontSize: 14, color: '#64748b', margin: '0 0 28px', lineHeight: 1.6 }}>
          Your progress will be lost and the assessment will be marked as incomplete. Are you sure you want to leave?
        </p>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={onStay} style={{
            flex: 1, padding: '12px', borderRadius: 12,
            background: '#6C47FF', color: '#fff', border: 'none',
            fontWeight: 700, fontSize: 14, cursor: 'pointer',
          }}>
            Stay & Continue
          </button>
          <button onClick={onLeave} style={{
            flex: 1, padding: '12px', borderRadius: 12,
            background: '#f1f5f9', color: '#64748b', border: 'none',
            fontWeight: 600, fontSize: 14, cursor: 'pointer',
          }}>
            Exit Anyway
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── FULLSCREEN EXAM ──────────────────────────────────────────────
function ExamMode({ assessment, questions, onSubmit, onForceExit }) {
  const totalSecs = (assessment.durationMinutes || 40) * 60;
  const [timeLeft, setTimeLeft] = useState(totalSecs);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showExit, setShowExit] = useState(false);
  const [tabWarnings, setTabWarnings] = useState(0);
  const [flagged, setFlagged] = useState(new Set());
  const timerRef = useRef(null);
  const submittedRef = useRef(false);

  const doSubmit = useCallback((auto = false) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    clearInterval(timerRef.current);
    onSubmit(answers, auto);
  }, [answers, onSubmit]);

  // Timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { doSubmit(true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [doSubmit]);

  // Tab visibility — auto-submit on switch
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        setTabWarnings(w => {
          const next = w + 1;
          if (next >= 1) {
            toast.error('Tab switch detected — assessment auto-submitted!');
            doSubmit(true);
          } else {
            toast.warning(`Warning ${next}/1: Switching tabs will auto-submit.`);
          }
          return next;
        });
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [doSubmit]);

  // beforeunload
  useEffect(() => {
    const onUnload = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
  }, []);

  const q = questions[current];
  const answered = Object.keys(answers).length;
  const pct = (answered / questions.length) * 100;
  const timerDanger = timeLeft < 120;
  const timerWarn = timeLeft < 300;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9000,
      background: '#f8fafc',
      display: 'flex', flexDirection: 'column',
      fontFamily: "'Inter', system-ui, sans-serif",
    }}>
      {/* Top bar */}
      <div style={{
        height: 4,
        background: `linear-gradient(90deg, #6C47FF ${pct}%, #e2e8f0 ${pct}%)`,
        transition: 'background 0.4s',
        flexShrink: 0,
      }} />

      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 28px', background: '#fff',
        borderBottom: '1px solid #e2e8f0', flexShrink: 0,
      }}>
        {/* Left: title */}
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>{assessment.title}</div>
          <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 1 }}>
            {answered}/{questions.length} answered
          </div>
        </div>

        {/* Center: timer */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: timerDanger ? '#FEE2E2' : timerWarn ? '#FEF3C7' : '#F1F5FF',
          borderRadius: 12, padding: '8px 18px',
          border: `1.5px solid ${timerDanger ? '#FCA5A5' : timerWarn ? '#FCD34D' : '#C7D2FE'}`,
          transition: 'all 0.3s',
        }}>
          <Clock size={16} color={timerDanger ? '#EF4444' : timerWarn ? '#F59E0B' : '#6C47FF'} />
          <span style={{
            fontSize: 20, fontWeight: 800, letterSpacing: '0.05em',
            color: timerDanger ? '#EF4444' : timerWarn ? '#F59E0B' : '#6C47FF',
            fontVariantNumeric: 'tabular-nums',
          }}>
            {fmt(timeLeft)}
          </span>
        </div>

        {/* Right: exit */}
        <button
          onClick={() => setShowExit(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'none', border: '1px solid #e2e8f0',
            borderRadius: 8, padding: '7px 14px', cursor: 'pointer',
            fontSize: 12, color: '#64748b', fontWeight: 600,
          }}
        >
          <X size={13} /> Exit
        </button>
      </div>

      {/* Body */}
      <div style={{
        flex: 1, overflowY: 'auto',
        display: 'flex', justifyContent: 'center',
        padding: '32px 24px',
      }}>
        <div style={{ width: '100%', maxWidth: 720 }}>

          {/* Question number row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div style={{
              fontSize: 11, fontWeight: 700, letterSpacing: '0.08em',
              textTransform: 'uppercase', color: '#94a3b8',
            }}>
              Question {current + 1} of {questions.length}
            </div>
            <button
              onClick={() => setFlagged(prev => {
                const next = new Set(prev);
                next.has(current) ? next.delete(current) : next.add(current);
                return next;
              })}
              style={{
                display: 'flex', alignItems: 'center', gap: 5,
                background: flagged.has(current) ? '#FEF3C7' : '#f8fafc',
                border: `1px solid ${flagged.has(current) ? '#FCD34D' : '#e2e8f0'}`,
                borderRadius: 8, padding: '5px 12px', cursor: 'pointer',
                fontSize: 11, fontWeight: 600,
                color: flagged.has(current) ? '#F59E0B' : '#94a3b8',
              }}
            >
              <Flag size={12} />
              {flagged.has(current) ? 'Flagged' : 'Flag'}
            </button>
          </div>

          {/* Question card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.18 }}
              style={{
                background: '#fff', borderRadius: 16,
                border: '1px solid #e2e8f0',
                padding: '32px 36px', marginBottom: 20,
                boxShadow: '0 1px 8px rgba(0,0,0,0.05)',
              }}
            >
              <h3 style={{
                fontSize: 20, fontWeight: 700, color: '#0f172a',
                margin: '0 0 28px', lineHeight: 1.45,
              }}>
                {q.question}
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(q.options || []).map((opt, idx) => {
                  const sel = answers[q.id] === opt;
                  return (
                    <button
                      key={idx}
                      onClick={() => setAnswers(a => ({ ...a, [q.id]: opt }))}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 14,
                        padding: '14px 18px', borderRadius: 12, cursor: 'pointer',
                        textAlign: 'left', transition: 'all 0.15s',
                        background: sel ? '#F1F0FF' : '#fafafa',
                        border: `2px solid ${sel ? '#6C47FF' : '#e2e8f0'}`,
                        fontFamily: 'inherit',
                      }}
                    >
                      <div style={{
                        width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                        border: `2px solid ${sel ? '#6C47FF' : '#cbd5e1'}`,
                        background: sel ? '#6C47FF' : 'transparent',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.15s',
                      }}>
                        {sel && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#fff' }} />}
                      </div>
                      <span style={{
                        fontSize: 14, fontWeight: sel ? 600 : 400,
                        color: sel ? '#4C3DB5' : '#334155',
                      }}>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Question dots */}
          <div style={{
            background: '#fff', borderRadius: 12,
            border: '1px solid #e2e8f0', padding: '16px 20px',
            marginBottom: 20,
          }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', marginBottom: 10 }}>
              QUESTION OVERVIEW
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {questions.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  style={{
                    width: 32, height: 32, borderRadius: 8, border: 'none',
                    cursor: 'pointer', fontSize: 11, fontWeight: 700,
                    transition: 'all 0.15s',
                    background: i === current
                      ? '#6C47FF'
                      : answers[questions[i].id]
                        ? '#D1FAE5'
                        : flagged.has(i)
                          ? '#FEF3C7'
                          : '#f1f5f9',
                    color: i === current ? '#fff' : answers[questions[i].id] ? '#065F46' : flagged.has(i) ? '#92400E' : '#64748b',
                    outline: i === current ? '2px solid #6C47FF' : 'none',
                    outlineOffset: 2,
                  }}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: 10, color: '#94a3b8' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: '#6C47FF', display: 'inline-block' }} /> Current
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: '#D1FAE5', display: 'inline-block' }} /> Answered
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: '#FEF3C7', display: 'inline-block' }} /> Flagged
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={() => setCurrent(c => Math.max(0, c - 1))}
              disabled={current === 0}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '12px 20px', borderRadius: 10, border: '1px solid #e2e8f0',
                background: '#fff', cursor: current === 0 ? 'not-allowed' : 'pointer',
                opacity: current === 0 ? 0.4 : 1, fontWeight: 600, fontSize: 13, color: '#475569',
                fontFamily: 'inherit',
              }}
            >
              <ArrowLeft size={14} /> Previous
            </button>

            {current < questions.length - 1 ? (
              <button
                onClick={() => setCurrent(c => Math.min(questions.length - 1, c + 1))}
                style={{
                  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  padding: '12px 20px', borderRadius: 10, border: 'none',
                  background: '#6C47FF', color: '#fff', cursor: 'pointer',
                  fontWeight: 700, fontSize: 13, fontFamily: 'inherit',
                }}
              >
                Next <ArrowRight size={14} />
              </button>
            ) : (
              <button
                onClick={() => doSubmit(false)}
                style={{
                  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  padding: '12px 20px', borderRadius: 10, border: 'none',
                  background: 'linear-gradient(135deg, #6C47FF, #EC4899)',
                  color: '#fff', cursor: 'pointer',
                  fontWeight: 700, fontSize: 14, fontFamily: 'inherit',
                  boxShadow: '0 4px 16px rgba(108,71,255,0.35)',
                }}
              >
                <CheckCircle size={16} />
                Submit Assessment ({answered}/{questions.length} answered)
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Exit modal */}
      {showExit && (
        <ExitWarningModal
          onStay={() => setShowExit(false)}
          onLeave={() => { setShowExit(false); onForceExit(); }}
        />
      )}
    </div>
  );
}

// ─── RESULTS SCREEN ───────────────────────────────────────────────
function ResultsScreen({ assessment, result, onBack, onRetry }) {
  const passed = result.passed;
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9000,
      background: '#f8fafc', display: 'flex', alignItems: 'center',
      justifyContent: 'center', fontFamily: "'Inter', system-ui, sans-serif",
    }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.88 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{
          background: '#fff', borderRadius: 24, padding: '48px 52px',
          maxWidth: 500, width: '90%', textAlign: 'center',
          boxShadow: '0 20px 60px rgba(0,0,0,0.1)',
          border: '1px solid #e2e8f0',
        }}
      >
        {/* Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
          style={{
            width: 80, height: 80, borderRadius: '50%',
            background: passed ? '#D1FAE5' : '#FEE2E2',
            border: `2px solid ${passed ? '#6EE7B7' : '#FCA5A5'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 24px',
          }}
        >
          {passed
            ? <CheckCircle size={36} color="#10B981" />
            : <XCircle size={36} color="#EF4444" />
          }
        </motion.div>

        <h2 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', margin: '0 0 6px' }}>
          {passed ? 'Well Done! 🎉' : 'Keep Going!'}
        </h2>
        <p style={{ fontSize: 14, color: '#64748b', margin: '0 0 32px' }}>
          {passed ? 'You passed the assessment.' : `You need ${assessment.passPercentage}% to pass. Give it another try!`}
        </p>

        {/* Score ring */}
        <div style={{
          width: 130, height: 130, borderRadius: '50%', margin: '0 auto 28px',
          background: `conic-gradient(${passed ? '#10B981' : '#EF4444'} ${result.score * 3.6}deg, #f1f5f9 0deg)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          position: 'relative',
        }}>
          <div style={{
            width: 100, height: 100, borderRadius: '50%', background: '#fff',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: passed ? '#10B981' : '#EF4444', lineHeight: 1 }}>
              {Math.round(result.score)}%
            </div>
            <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 600 }}>SCORE</div>
          </div>
        </div>

        {/* Stats */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
          gap: 12, marginBottom: 32,
        }}>
          {[
            { label: 'Correct', value: result.correct, color: '#10B981', bg: '#D1FAE5' },
            { label: 'Wrong', value: result.total - result.correct, color: '#EF4444', bg: '#FEE2E2' },
            { label: 'Total', value: result.total, color: '#6C47FF', bg: '#EEE9FF' },
          ].map(s => (
            <div key={s.label} style={{
              background: s.bg, borderRadius: 10, padding: '12px 8px', textAlign: 'center',
            }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 10, color: s.color, opacity: 0.7, fontWeight: 600 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {result.autoSubmitted && (
          <div style={{
            background: '#FEF3C7', border: '1px solid #FCD34D',
            borderRadius: 10, padding: '10px 16px', marginBottom: 20,
            fontSize: 12, color: '#92400E', fontWeight: 500,
          }}>
            ⚠️ Assessment was auto-submitted due to tab switch or time expiry.
          </div>
        )}

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onBack} style={{
            flex: 1, padding: '13px', borderRadius: 12,
            background: '#f1f5f9', border: 'none', cursor: 'pointer',
            fontWeight: 600, fontSize: 13, color: '#475569', fontFamily: 'inherit',
          }}>
            ← Back
          </button>
          {!passed && (
            <button onClick={onRetry} style={{
              flex: 1, padding: '13px', borderRadius: 12,
              background: 'linear-gradient(135deg, #6C47FF, #EC4899)',
              border: 'none', cursor: 'pointer',
              fontWeight: 700, fontSize: 13, color: '#fff', fontFamily: 'inherit',
            }}>
              Try Again
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// ─── ASSESSMENT CARD ──────────────────────────────────────────────
function AssessmentCard({ assessment, history, onStart, isDark }) {
  const d = DIFF[assessment.difficulty] || DIFF.Beginner;
  const locked = assessment.status === 'LOCKED';
  const attempts = history.filter(h => h.assessmentId === assessment.id);
  const best = attempts.reduce((b, h) => h.score > b ? h.score : b, 0);
  const passed = attempts.some(h => h.passed);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: isDark ? '#1e293b' : '#fff',
        border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
        borderRadius: 16, padding: '24px',
        opacity: locked ? 0.6 : 1,
        position: 'relative', overflow: 'hidden',
      }}
    >
      {/* Passed badge */}
      {passed && (
        <div style={{
          position: 'absolute', top: 16, right: 16,
          background: '#D1FAE5', borderRadius: 99, padding: '3px 10px',
          fontSize: 10, fontWeight: 700, color: '#065F46',
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <CheckCircle size={10} /> PASSED
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 16 }}>
        <div style={{
          width: 48, height: 48, borderRadius: 12, flexShrink: 0,
          background: locked ? '#f1f5f9' : 'linear-gradient(135deg, #6C47FF, #EC4899)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {locked
            ? <Lock size={20} color="#94a3b8" />
            : <Trophy size={20} color="#fff" />
          }
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: isDark ? '#f1f5f9' : '#0f172a', marginBottom: 3 }}>
            {assessment.title}
          </div>
          <div style={{ fontSize: 12, color: isDark ? '#94a3b8' : '#64748b' }}>
            {assessment.description}
          </div>
        </div>
      </div>

      {/* Meta */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
        <span style={{
          fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 99,
          background: d.bg, color: d.color,
        }}>{d.label}</span>
        <span style={{
          fontSize: 11, color: isDark ? '#94a3b8' : '#64748b',
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <Clock size={11} /> {assessment.durationMinutes} min
        </span>
        <span style={{
          fontSize: 11, color: isDark ? '#94a3b8' : '#64748b',
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <BarChart2 size={11} /> {assessment.questionCount} Qs
        </span>
        <span style={{ fontSize: 11, color: isDark ? '#94a3b8' : '#64748b' }}>
          Pass: {assessment.passPercentage}%
        </span>
      </div>

      {/* Attempt history */}
      {attempts.length > 0 && (
        <div style={{
          background: isDark ? '#0f172a' : '#f8fafc',
          borderRadius: 10, padding: '10px 14px', marginBottom: 14,
        }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', marginBottom: 8 }}>
            ATTEMPT HISTORY
          </div>
          {attempts.slice(-3).map((h, i) => (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '4px 0',
              borderBottom: i < Math.min(attempts.length, 3) - 1 ? `1px solid ${isDark ? '#1e293b' : '#e2e8f0'}` : 'none',
            }}>
              <span style={{ fontSize: 11, color: isDark ? '#94a3b8' : '#64748b' }}>
                Attempt {attempts.length - attempts.slice(-3).length + i + 1}
                {h.autoSubmitted ? ' (auto)' : ''}
              </span>
              <span style={{
                fontSize: 12, fontWeight: 700,
                color: h.passed ? '#10B981' : '#EF4444',
              }}>
                {Math.round(h.score)}%
              </span>
            </div>
          ))}
          {best > 0 && (
            <div style={{ fontSize: 10, color: '#6C47FF', fontWeight: 600, marginTop: 6 }}>
              Best: {Math.round(best)}%
            </div>
          )}
        </div>
      )}

      <button
        onClick={() => !locked && onStart(assessment)}
        disabled={locked}
        style={{
          width: '100%', padding: '12px',
          background: locked ? '#f1f5f9' : 'linear-gradient(135deg, #6C47FF, #8B5CF6)',
          border: 'none', borderRadius: 10, cursor: locked ? 'not-allowed' : 'pointer',
          color: locked ? '#94a3b8' : '#fff',
          fontWeight: 700, fontSize: 13, fontFamily: 'inherit',
          transition: 'all 0.2s',
          boxShadow: locked ? 'none' : '0 4px 14px rgba(108,71,255,0.3)',
        }}
      >
        {locked ? '🔒 Locked' : attempts.length > 0 ? 'Retake Assessment' : 'Start Assessment →'}
      </button>
    </motion.div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────
const AssessmentsPage = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [assessments, setAssessments] = useState([]);
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]); // local history
  const [loading, setLoading] = useState(true);

  const [active, setActive] = useState(null);       // assessment being taken
  const [questions, setQuestions] = useState([]);
  const [loadingQ, setLoadingQ] = useState(false);
  const [result, setResult] = useState(null);        // latest result

  useEffect(() => {
    API.student.getAssessmentList()
      .then(r => r.json())
      .then(json => {
        if (json.success) {
          setAssessments(json.data.assessments || []);
          setStats(json.data.stats || null);
          // Seed history from API completed list
          const completed = (json.data.completed || []).map(c => ({
            assessmentId: c.id || c.assessmentId,
            score: c.score || 0,
            passed: c.passed || false,
            autoSubmitted: false,
            date: c.completedAt || new Date().toISOString(),
          }));
          setHistory(completed);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleStart = async (assessment) => {
    setLoadingQ(true);
    try {
      // Try to fetch questions from API
      const res = await API.student.getAssessmentQuestions(assessment.id);
      const json = await res.json();
      if (json.success && json.data?.questions?.length) {
        setQuestions(json.data.questions);
      } else {
        // Fallback: generate placeholder questions so UI still works
        toast.info('Using demo questions for this assessment.');
        setQuestions(Array.from({ length: assessment.questionCount || 5 }, (_, i) => ({
          id: `q${i}`,
          question: `Demo Question ${i + 1}: This question will be loaded from your curriculum.`,
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correct_answer: 'Option A',
        })));
      }
      setActive(assessment);
    } catch (err) {
      toast.error('Failed to load questions');
    }
    setLoadingQ(false);
  };

  const handleSubmit = useCallback(async (answers, autoSubmitted = false) => {
    if (!active || !questions.length) return;

    const correct = questions.filter(q => answers[q.id] === q.correct_answer).length;
    const total = questions.length;
    const score = Math.round((correct / total) * 100);
    const passed = score >= (active.passPercentage || 70);

    const res = {
      score, passed, correct, total, autoSubmitted,
      assessmentId: active.id,
      date: new Date().toISOString(),
    };

    // Save to local history immediately
    setHistory(h => [...h, res]);
    setResult(res);

    // Try to persist to backend
    try {
      await API.student.submitAssessment(active.id, {
        answers,
        score,
        passed,
        autoSubmitted,
        timeTaken: active.durationMinutes * 60,
      });
    } catch (err) {
      console.warn('Could not save result to backend:', err);
    }

    if (autoSubmitted) {
      toast.error('Assessment auto-submitted.');
    } else if (passed) {
      toast.success('Assessment submitted — you passed! 🎉');
    } else {
      toast.error(`Assessment submitted — ${score}%. Keep trying!`);
    }
  }, [active, questions]);

  const handleForceExit = () => {
    setActive(null);
    setQuestions([]);
    setResult(null);
  };

  const handleResultBack = () => {
    setActive(null);
    setQuestions([]);
    setResult(null);
  };

  const handleRetry = () => {
    setResult(null);
    handleStart(active);
  };

  // ── Render exam mode ──
  if (active && questions.length && !result) {
    return (
      <ExamMode
        assessment={active}
        questions={questions}
        onSubmit={handleSubmit}
        onForceExit={handleForceExit}
      />
    );
  }

  // ── Render result ──
  if (result && active) {
    return (
      <ResultsScreen
        assessment={active}
        result={result}
        onBack={handleResultBack}
        onRetry={handleRetry}
      />
    );
  }

  // ── Loading questions ──
  if (loadingQ) {
    return (
      <div style={{
        position: 'fixed', inset: 0, zIndex: 9000,
        background: '#f8fafc', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        fontFamily: "'Inter', system-ui, sans-serif",
      }}>
        <div style={{
          width: 52, height: 52, borderRadius: '50%',
          border: '3px solid rgba(108,71,255,0.15)', borderTop: '3px solid #6C47FF',
          animation: 'spin 0.9s linear infinite', marginBottom: 20,
        }} />
        <p style={{ color: '#64748b', fontSize: 15 }}>Loading assessment…</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ── Main listing page ──
  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100%', minHeight: 300,
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 48, height: 48, borderRadius: '50%',
            border: '3px solid rgba(108,71,255,0.15)', borderTop: '3px solid #6C47FF',
            animation: 'spin 0.9s linear infinite', margin: '0 auto 16px',
          }} />
          <p style={{ color: '#94a3b8', fontSize: 14 }}>Loading assessments…</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      padding: '28px 24px',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      background: isDark ? '#0f172a' : '#f8fafc',
      minHeight: '100%',
    }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{
          fontSize: 26, fontWeight: 800, color: isDark ? '#f1f5f9' : '#0f172a',
          margin: '0 0 4px', letterSpacing: '-0.3px',
        }}>
          Assessments
        </h1>
        <p style={{ fontSize: 13, color: '#94a3b8', margin: 0 }}>
          Test your knowledge — full-screen timed exams
        </p>
      </div>

      {/* Stats row */}
      {stats && (
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 12, marginBottom: 28,
        }}>
          {[
            { label: 'Total', value: stats.totalAssessments, icon: BarChart2, color: '#6C47FF', bg: '#EEE9FF' },
            { label: 'Passed', value: stats.passed, icon: CheckCircle, color: '#10B981', bg: '#D1FAE5' },
            { label: 'Attempts', value: stats.attemptsMade || history.length, icon: Zap, color: '#F59E0B', bg: '#FEF3C7' },
            { label: 'Best Score', value: stats.bestScore != null ? `${Math.round(stats.bestScore)}%` : (history.length ? `${Math.round(Math.max(...history.map(h => h.score)))}%` : '—'), icon: Trophy, color: '#EC4899', bg: '#FCE7F3' },
          ].map(s => (
            <div key={s.label} style={{
              background: isDark ? '#1e293b' : '#fff',
              border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
              borderRadius: 12, padding: '14px 16px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: 7,
                  background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <s.icon size={13} color={s.color} />
                </div>
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Warning banner */}
      <div style={{
        background: isDark ? '#1e293b' : '#FFF7ED',
        border: `1px solid ${isDark ? '#334155' : '#FED7AA'}`,
        borderRadius: 12, padding: '12px 18px', marginBottom: 24,
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <Shield size={16} color="#F59E0B" />
        <span style={{ fontSize: 12, color: isDark ? '#94a3b8' : '#92400E', fontWeight: 500 }}>
          Assessments are full-screen and timed. Switching browser tabs will automatically submit your assessment.
        </span>
      </div>

      {/* Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
        {assessments.map(a => (
          <AssessmentCard
            key={a.id}
            assessment={a}
            history={history}
            onStart={handleStart}
            isDark={isDark}
          />
        ))}
      </div>
    </div>
  );
};

export default AssessmentsPage;