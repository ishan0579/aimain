import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, Users, Shield, Rocket, BookOpen, CheckCircle2, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import logo from '../assets/Logo.png';
import { API } from '../lib/api';
import robo from '../assets/robo.png';




const T = {
  white: '#ffffff',
  purple: '#6C47FF',
  purpleLight: '#EEE9FF',
  ink: '#0f0f1a',
  inkLight: '#6b7280',
};

function SplashScreen({ onDone }) {
  const [phase, setPhase] = useState("in");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("hold"), 500);
    const t2 = setTimeout(() => setPhase("out"), 2600);
    const t3 = setTimeout(onDone, 3300);
    return () => [t1, t2, t3].forEach(clearTimeout);
  }, [onDone]);

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 99999,
      background: T.white,
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      transition: "opacity 0.6s ease",
      opacity: phase === "out" ? 0 : 1,
    }}>
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 4,
        background: `linear-gradient(90deg, ${T.purple}, #EC4899, #0EA5E9)`,
      }} />
      <div style={{
        position: "absolute", width: 500, height: 500, borderRadius: "50%",
        background: T.purpleLight, opacity: 0.45,
        transform: phase === "in" ? "scale(0.82)" : "scale(1)",
        transition: "transform 1.1s cubic-bezier(0.34,1.56,0.64,1)",
      }} />
      <div style={{
        position: "relative", textAlign: "center",
        transform: phase === "in" ? "translateY(20px)" : "translateY(0)",
        opacity: phase === "in" ? 0 : 1,
        transition: "all 0.7s cubic-bezier(0.34,1.56,0.64,1)",
      }}>
        <div style={{
          fontSize: "clamp(36px,8vw,58px)", fontWeight: 800,
          margin: "0 auto 28px",
          background: "linear-gradient(90deg, #fca5a5 0%, #fb923c 25%, #ef4444 50%, #fb923c 75%, #fca5a5 100%)",
          backgroundSize: "200% auto",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          animation: "shimmer 3s linear infinite",
          letterSpacing: "-0.02em",
        }}>
          FunwitAI
        </div>
        <h1 style={{
          fontSize: "clamp(26px,5vw,46px)", fontWeight: 800,
          color: T.ink, margin: "0 0 10px", lineHeight: 1.12,
          fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
          letterSpacing: "-0.025em",
        }}>
          AI Learning Cockpit
        </h1>
        <p style={{
          color: T.inkLight, fontSize: 15, margin: "0 0 40px",
          fontFamily: "system-ui, sans-serif", letterSpacing: "0.01em",
        }}>
          Real AI Projects · Real World Impact
        </p>
        <div style={{ display: "flex", gap: 7, justifyContent: "center" }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              width: 7, height: 7, borderRadius: "50%",
              background: T.purple,
              animation: `splashBounce 1.1s ${i * 0.18}s ease-in-out infinite`,
            }} />
          ))}
        </div>
      </div>
      <div style={{
        position: "absolute", bottom: 28,
        fontSize: 12, color: T.inkLight,
        fontFamily: "system-ui, sans-serif",
      }}>
        Setting up your experience…
      </div>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
        @keyframes splashBounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
        @keyframes shimmer { 0%{background-position:0% center} 100%{background-position:200% center} }
      `}</style>
    </div>
  );
}

// ── Safe string extractor ──────────────────────────────────────────
const safeStr = (val, fallback = '') => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') return val;
  if (typeof val === 'number') return String(val);
  if (typeof val === 'object') return val.name ?? val.label ?? val.code ?? fallback;
  return String(val);
};

const normalizeGradeGroup = (g) => ({
  id: g.id,
  label: safeStr(g.label ?? g.name),
  gradeCount: g.gradeCount ?? g.grades?.length ?? 0,
  grades: g.grades ?? [],
});

const normalizeSchool = (s) => ({
  id: s.id,
  name: safeStr(s.name),
  code: safeStr(s.code),
});

const normalizeGrade = (g) => {
  const grade = safeStr(g.grade ?? g.id ?? g.value ?? g.name ?? g.label ?? g);
  return {
    id: grade,
    grade,
    label: safeStr(g.label ?? g.name, `Grade ${grade}`),
  };
};

const normalizeClass = (c) => ({
  id: c.id,
  name: safeStr(c.name),
  grade: safeStr(c.grade),
  schoolId: c.schoolId ?? '',
  section: safeStr(c.section),
  teacher: c.teacher,
});

const normalizeBranch = (b) => ({
  id: b.id,
  name: safeStr(b.name),
  code: safeStr(b.code),
});

const ACCENT_COLORS = [
  { base: '#6C47FF', light: '#EEE9FF' },
  { base: '#0EA5E9', light: '#E0F2FE' },
  { base: '#EC4899', light: '#FCE7F3' },
  { base: '#F59E0B', light: '#FEF3C7' },
  { base: '#10B981', light: '#D1FAE5' },
];

const roles = [
  { id: 'student', title: 'Student', description: 'Begin your AI Learning Journey', icon: GraduationCap, color: 'indigo' },
  { id: 'teacher', title: 'Trainer', description: 'Guide and Mentor Students', icon: Users, color: 'emerald', defaultEmail: 'teacher@school.com', defaultPassword: 'teacher123' },
  { id: 'admin', title: 'Enrichment Center Owner', description: 'Manage Curriculum and Platform', icon: Shield, color: 'purple', defaultEmail: 'admin@test.com', defaultPassword: 'admin123' },
];

const TEACHER_CLASS_OPTIONS = Array.from({ length: 10 }, (_, index) => String(index + 3));

// ══════════════════════════════════════════════════════════════════
// Dark SplashCard — used inside the onboarding overlay
// ══════════════════════════════════════════════════════════════════
function SplashCard({ onClick, children, accent, delay = 0, selected = false }) {
  const [hov, setHov] = useState(false);
  const [vis, setVis] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVis(true), delay); return () => clearTimeout(t); }, [delay]);

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: '100%',
        background: selected ? accent.light : hov ? '#f8f7ff' : '#fafafa',
        border: `1.5px solid ${selected ? accent.base : hov ? accent.base + '80' : 'rgba(0,0,0,0.08)'}`,
        borderRadius: 14, cursor: 'pointer', textAlign: 'left',
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
        boxShadow: hov ? '0 4px 24px rgba(0,0,0,0.3)' : 'none',
        transform: vis ? (hov ? 'translateY(-2px)' : 'translateY(0)') : 'translateY(14px)',
        opacity: vis ? 1 : 0,
        transition: 'all 0.22s cubic-bezier(0.34,1.56,0.64,1)',
        padding: '16px 20px', overflow: 'hidden',
      }}
    >
      {children}
    </button>
  );
}

// ══════════════════════════════════════════════════════════════════
// SPLASH ONBOARDING — full-screen dark overlay after registration
// Flow: Step 0 = Grade Group → Step 1 = Class → Step 2 = Branch → Step 3 = Success
// ══════════════════════════════════════════════════════════════════
function SplashOnboarding({ registrationData, onRegistered, onDone }) {
  const [step, setStep] = useState(0);
  const [schoolId] = useState('');
  const [schools, setSchools] = useState([]);
  const [grades, setGrades] = useState([]);
  const [groups, setGroups] = useState([]);
  const [classes, setClasses] = useState([]);
  const [branches, setBranches] = useState([]);
  const [sel, setSel] = useState({ school: null, grade: null, branch: null, cls: null });
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Load schools → grade groups + branches on mount
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      setError('');
      try {
        const schoolRes = await API.setup.getSchools();
        const schoolJson = await schoolRes.json();
        if (!schoolJson.success) throw new Error('Failed to load schools');
        const normalizedSchools = (schoolJson.data || []).map((s, i) => ({
          ...normalizeSchool(s),
          accent: ACCENT_COLORS[i % ACCENT_COLORS.length],
        }));
        if (!normalizedSchools.length) throw new Error('No school found');
        setSchools(normalizedSchools);
      } catch (err) {
        setError(err.message || 'Setup failed');
      }
      setLoading(false);
    };
    init();
  }, []);
  const handleGroupSelect = async (group) => {
    setSel(s => ({ ...s, group, cls: null, branch: null }));
    setLoading(true);
    setError('');
    try {
      // 🔍 TEMP DEBUG — check what we're sending
      console.log('schoolId:', schoolId);
      console.log('group:', group);
      console.log('group.id:', group.id);
      console.log('group.grades:', group.grades);

      const res = await API.setup.getClasses(schoolId, group.id);
      // 🔍 Also log the actual URL if possible
      console.log('Request sent. Response status:', res.status, res.url);

      const json = await res.json();
      console.log('Classes response:', json);

      if (!json.success) throw new Error('Failed to load classes');
      setClasses(json.data.map((c, i) => ({ ...normalizeClass(c), accent: ACCENT_COLORS[i % ACCENT_COLORS.length] })));
      setStep(1);
    } catch (err) {
      setError(err.message || 'Failed to load classes');
    }
    setLoading(false);
  };
  const handleClassSelect = (cls) => {
    setSel(s => ({ ...s, cls, branch: null }));
    setStep(2);
  };

  const handleSchoolSelect = async (school) => {
    setSel({ school, grade: null, branch: null, cls: null });
    setLoading(true);
    setError('');
    try {
      const [gradeRes, branchRes] = await Promise.all([
        API.setup.getGrades(school.id),
        API.setup.getBranches(school.id),
      ]);
      const gradeJson = await gradeRes.json();
      const branchJson = await branchRes.json();
      if (!gradeJson.success) throw new Error('Failed to load grades');
      if (!branchJson.success) throw new Error('Failed to load branches');

      setGrades((gradeJson.data || []).map((g, i) => ({ ...normalizeGrade(g), accent: ACCENT_COLORS[i % ACCENT_COLORS.length] })));
      setBranches((branchJson.data || []).map((b, i) => ({ ...normalizeBranch(b), accent: ACCENT_COLORS[i % ACCENT_COLORS.length] })));
      setStep(1);
    } catch (err) {
      setError(err.message || 'Failed to load school setup');
    }
    setLoading(false);
  };

  const handleGradeSelect = (grade) => {
    setSel(s => ({ ...s, grade, branch: null, cls: null }));
    setStep(2);
  };

  const handleBranchSelectNew = async (branch) => {
    if (!sel.school || !sel.grade) {
      toast.error('Please select your school and grade first');
      return;
    }
    setSel(s => ({ ...s, branch, cls: null }));
    setLoading(true);
    setError('');
    try {
      const res = await API.setup.getBranchGradesClasses(sel.school.id, branch.id);
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Failed to load classes');
      const gradeClasses = (json.data || []).find(item => safeStr(item.grade) === safeStr(sel.grade.grade));
      const nextClasses = (gradeClasses?.classes || []).map((c, i) => ({
        ...normalizeClass(c),
        accent: ACCENT_COLORS[i % ACCENT_COLORS.length],
      }));
      setClasses(nextClasses);
      setStep(3);
    } catch (err) {
      setError(err.message || 'Failed to load classes');
    }
    setLoading(false);
  };

  const handleClassSelectNew = (cls) => {
    setSel(s => ({ ...s, cls }));
  };

  const handleCompleteRegistration = async () => {
    if (!sel.school || !sel.grade || !sel.branch || !sel.cls) {
      toast.error('Please complete school, grade, branch, and class selection');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        fullName: registrationData.fullName.trim(),
        email: registrationData.email.trim(),
        password: registrationData.password,
        admissionNo: registrationData.admissionNo.trim(),
        schoolId: sel.school.id,
        branchId: sel.branch.id,
        classId: sel.cls.id,
        grade: sel.grade.grade,
      };

      const res = await API.auth.registerStudent(payload);
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Registration failed');

      const user = json.data?.user || {};
      const profile = {
        ...(user.profile || {}),
        schoolId: sel.school.id,
        schoolName: sel.school.name,
        branchId: sel.branch.id,
        branchName: sel.branch.name,
        classId: sel.cls.id,
        className: sel.cls.name,
        grade: sel.grade.grade,
        gradeLabel: sel.grade.label,
      };

      if (json.data?.accessToken) {
        localStorage.setItem('accessToken', json.data.accessToken);
        if (json.data?.refreshToken) localStorage.setItem('refreshToken', json.data.refreshToken);
      }
      localStorage.setItem('user', JSON.stringify({ ...user, profile }));
      onRegistered?.(user, {
        username: user.username || user.email,
        password: registrationData.password,
      });
      toast.success('Account created successfully');
      setStep(4);
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    }
    setSubmitting(false);
  };

  const stepLabels = ['School', 'Grade', 'Branch', 'Class'];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: '#ffffff',
        display: 'flex', flexDirection: 'column',
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
        overflowY: 'auto',
      }}
    >
      {/* Top gradient bar */}
      <div style={{ height: 4, background: 'linear-gradient(90deg, #6C47FF, #EC4899, #0EA5E9)', flexShrink: 0 }} />

      {/* Header */}
      <div style={{
        padding: '18px 28px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', flexShrink: 0,
        borderBottom: '1px solid rgba(0,0,0,0.08)',
      }}>
        {/* Brand */}
        <div style={{
          fontSize: 20, fontWeight: 800, letterSpacing: '-0.02em',
          background: 'linear-gradient(90deg, #fca5a5, #fb923c, #ef4444, #fb923c, #fca5a5)',
          backgroundSize: '200% auto',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          animation: 'shimmer 3s linear infinite',
        }}>FunwitAI</div>

        {/* Step indicators */}
        {step < 3 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {stepLabels.map((label, i) => (
              <React.Fragment key={i}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, opacity: i <= step ? 1 : 0.3, transition: 'opacity 0.3s' }}>
                  <div style={{
                    width: 22, height: 22, borderRadius: '50%',
                    background: i < step ? '#6C47FF' : i === step ? 'rgba(108,71,255,0.12)' : 'rgba(0,0,0,0.06)',
                    border: `2px solid ${i <= step ? '#6C47FF' : 'rgba(0,0,0,0.12)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 10, fontWeight: 700,
                    color: i < step ? '#fff' : i === step ? '#6C47FF' : 'rgba(0,0,0,0.25)',
                    transition: 'all 0.4s',
                  }}>
                    {i < step ? '✓' : i + 1}
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 600, color: i === step ? '#111' : 'rgba(0,0,0,0.35)' }}>
                    {label}
                  </span>
                </div>
                {i < stepLabels.length - 1 && (
                  <div style={{ width: 20, height: 1, background: i < step ? '#6C47FF' : 'rgba(0,0,0,0.1)', transition: 'background 0.4s' }} />
                )}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Welcome name */}
        <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.4)' }}>
          Welcome, <span style={{ color: '#111', fontWeight: 600 }}>{registrationData?.fullName || 'Student'}</span>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
        <AnimatePresence mode="wait">

          {/* Loading */}
          {loading && step === 0 && (
            <motion.div key="loading"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              style={{ textAlign: 'center' }}>
              <div style={{
                width: 52, height: 52, borderRadius: '50%',
                border: '3px solid rgba(108,71,255,0.15)', borderTop: '3px solid #6C47FF',
                animation: 'spin 0.9s linear infinite', margin: '0 auto 20px',
              }} />
              <p style={{ color: 'rgba(0,0,0,0.45)', fontSize: 15 }}>Setting up your profile…</p>
            </motion.div>
          )}

          {/* Error */}
          {error && step === 0 && (
            <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{
                background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.3)',
                borderRadius: 14, padding: '20px 28px', color: '#fca5a5', maxWidth: 400, textAlign: 'center',
              }}>
              {error}
            </motion.div>
          )}

          {/* ── STEP 0: Grade Group ── */}
          {!loading && !error && step === 0 && (
            <motion.div key="step0"
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }}
              style={{ width: '100%', maxWidth: 560 }}>
              <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <StepBadge label="Step 1 of 4" />
                <h2 style={{ fontSize: 'clamp(22px,4vw,30px)', fontWeight: 800, color: '#111', margin: '0 0 8px', letterSpacing: '-0.02em' }}>
                  Choose Your School
                </h2>
                <p style={{ color: 'rgba(0,0,0,0.45)', fontSize: 14, margin: 0 }}>
                  Select the school where you are enrolled
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {schools.map((g, i) => (
                  <SplashCard key={g.id} onClick={() => handleSchoolSelect(g)} accent={g.accent} delay={i * 70}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div style={{
                        width: 48, height: 48, borderRadius: 12, flexShrink: 0,
                        background: g.accent.light + '18', border: `1.5px solid ${g.accent.base}44`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 18, fontWeight: 800, color: g.accent.base,
                      }}>{i + 1}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 15, color: '#111' }}>{g.name}</div>
                        <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.4)', marginTop: 2 }}>
                          {g.code || 'School'}
                        </div>
                      </div>
                      <div style={{
                        fontSize: 11, color: g.accent.base, background: g.accent.light + '18',
                        border: `1px solid ${g.accent.base}44`, padding: '3px 10px', borderRadius: 20, fontWeight: 600,
                      }}>Select</div>
                      <ChevronRight size={14} color="rgba(0,0,0,0.25)" />
                    </div>
                  </SplashCard>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── STEP 1: Class ── */}
          {step === 1 && (
            <motion.div key="step1"
              initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }}
              style={{ width: '100%', maxWidth: 560 }}>
              <BackButton onClick={() => setStep(0)} />
              <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <StepBadge label="Step 2 of 4" />
                <h2 style={{ fontSize: 'clamp(22px,4vw,30px)', fontWeight: 800, color: '#111', margin: '0 0 8px', letterSpacing: '-0.02em' }}>
                  Select Your Grade
                </h2>
                <p style={{ color: 'rgba(0,0,0,0.45)', fontSize: 14, margin: 0 }}>
                  You selected <span style={{ color: '#a78bfa', fontWeight: 600 }}>{sel.school?.name}</span> - now pick your grade
                </p>
              </div>
              {loading ? (
                <div style={{ textAlign: 'center', color: 'rgba(0,0,0,0.4)', padding: 32 }}>Loading classes…</div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 10 }}>
                  {grades.map((cls, i) => {
                    const acc = cls.accent || ACCENT_COLORS[i % ACCENT_COLORS.length];
                    return (
                      <SplashCard key={cls.id} onClick={() => handleGradeSelect(cls)} accent={acc} delay={i * 55}>
                        <div style={{ textAlign: 'center', padding: '18px 0' }}>
                          <div style={{ fontSize: 38, fontWeight: 800, color: acc.base, lineHeight: 1, letterSpacing: '-0.02em' }}>
                            {safeStr(cls.grade) || '?'}
                          </div>
                          <div style={{ color: 'rgba(0,0,0,0.4)', fontSize: 11, marginTop: 6, fontWeight: 500 }}>
                            {cls.label}
                          </div>
                        </div>
                      </SplashCard>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* ── STEP 2: Branch ── */}
          {step === 2 && (
            <motion.div key="step2"
              initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }}
              style={{ width: '100%', maxWidth: 560 }}>
              <BackButton onClick={() => setStep(1)} />
              <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <StepBadge label="Step 3 of 4" />
                <h2 style={{ fontSize: 'clamp(22px,4vw,30px)', fontWeight: 800, color: '#111', margin: '0 0 8px', letterSpacing: '-0.02em' }}>
                  Choose Your Branch
                </h2>
                <p style={{ color: 'rgba(0,0,0,0.45)', fontSize: 14, margin: 0 }}>
                  Select the branch / center you attend
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 20 }}>
                {branches.map((br, i) => {
                  const acc = br.accent || ACCENT_COLORS[i % ACCENT_COLORS.length];
                  const isSelected = sel.branch?.id === br.id;
                  return (
                    <SplashCard key={br.id} onClick={() => handleBranchSelectNew(br)} accent={acc} delay={i * 55} selected={isSelected}>
                      <div style={{ padding: '20px 16px' }}>
                        <div style={{
                          width: 42, height: 42, borderRadius: 10,
                          background: acc.light + '18', border: `1.5px solid ${isSelected ? acc.base : acc.base + '33'}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          marginBottom: 12, fontSize: 18, transition: 'all 0.2s',
                        }}>📍</div>
                        <div style={{ fontWeight: 700, fontSize: 15, color: isSelected ? acc.base : '#111', marginBottom: 3 }}>
                          {br.name}
                        </div>
                        <div style={{ fontSize: 10, color: 'rgba(0,0,0,0.35)', fontWeight: 500 }}>{br.code}</div>
                        {isSelected && (
                          <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 4, color: acc.base, fontSize: 11, fontWeight: 600 }}>
                            <CheckCircle2 size={12} /> Selected
                          </div>
                        )}
                      </div>
                    </SplashCard>
                  );
                })}
              </div>

              {/* Selection summary */}
              {sel.cls && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  style={{
                    background: 'rgba(108,71,255,0.1)', border: '1px solid rgba(108,71,255,0.25)',
                    borderRadius: 12, padding: '12px 18px', marginBottom: 16,
                    display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap',
                  }}>
                  <span style={{ fontSize: 11, color: 'rgba(0,0,0,0.4)', fontWeight: 600 }}>Selected:</span>
                  {[sel.school?.name, sel.grade?.label, sel.branch?.name, sel.cls?.name].filter(Boolean).map((item, i) => (
                    <span key={i} style={{
                      background: 'rgba(108,71,255,0.2)', color: '#a78bfa',
                      padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                    }}>{item}</span>
                  ))}
                </motion.div>
              )}

              {/* Submit button */}
              <button
                onClick={() => { }}
                disabled={!sel.branch || submitting}
                style={{
                  display: 'none', width: '100%', padding: '16px',
                  background: sel.branch ? 'linear-gradient(135deg, #6C47FF, #EC4899)' : 'rgba(255,255,255,0.06)',
                  border: 'none', borderRadius: 14,
                  cursor: sel.branch ? 'pointer' : 'not-allowed',
                  color: sel.branch ? '#fff' : 'rgba(255,255,255,0.25)',
                  fontSize: 15, fontWeight: 700, fontFamily: 'inherit',
                  transition: 'all 0.3s',
                  boxShadow: sel.branch ? '0 8px 32px rgba(108,71,255,0.35)' : 'none',
                }}
                onMouseEnter={e => { if (sel.branch) e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                {submitting ? 'Saving…' : 'Complete Setup & Go to Dashboard →'}
              </button>
            </motion.div>
          )}

          {/* ── STEP 3: Success ── */}
          {step === 3 && (
            <motion.div key="step3"
              initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }}
              style={{ width: '100%', maxWidth: 560 }}>
              <BackButton onClick={() => setStep(2)} />
              <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <StepBadge label="Step 4 of 4" />
                <h2 style={{ fontSize: 'clamp(22px,4vw,30px)', fontWeight: 800, color: '#111', margin: '0 0 8px', letterSpacing: '-0.02em' }}>
                  Select Your Class
                </h2>
                <p style={{ color: 'rgba(0,0,0,0.45)', fontSize: 14, margin: 0 }}>
                  Pick the class assigned to your branch and grade
                </p>
              </div>
              {loading ? (
                <div style={{ textAlign: 'center', color: 'rgba(0,0,0,0.4)', padding: 32 }}>Loading classes...</div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10, marginBottom: 20 }}>
                  {classes.map((cls, i) => {
                    const acc = cls.accent || ACCENT_COLORS[i % ACCENT_COLORS.length];
                    const isSelected = sel.cls?.id === cls.id;
                    return (
                      <SplashCard key={cls.id} onClick={() => handleClassSelectNew(cls)} accent={acc} delay={i * 55} selected={isSelected}>
                        <div style={{ textAlign: 'center', padding: '18px 0' }}>
                          <div style={{ fontSize: 28, fontWeight: 800, color: acc.base, lineHeight: 1, letterSpacing: '-0.02em' }}>
                            {safeStr(cls.grade) || '?'}
                          </div>
                          <div style={{ color: '#111', fontSize: 13, marginTop: 8, fontWeight: 700 }}>
                            {cls.name}
                          </div>
                          {cls.section && (
                            <div style={{ color: 'rgba(0,0,0,0.4)', fontSize: 11, marginTop: 4, fontWeight: 500 }}>
                              Section {cls.section}
                            </div>
                          )}
                        </div>
                      </SplashCard>
                    );
                  })}
                </div>
              )}

              {!loading && classes.length === 0 && (
                <div style={{ textAlign: 'center', color: 'rgba(0,0,0,0.45)', padding: '8px 0 20px' }}>
                  No classes found for this grade and branch.
                </div>
              )}

              <button
                onClick={handleCompleteRegistration}
                disabled={!sel.cls || submitting}
                style={{
                  width: '100%', padding: '16px',
                  background: sel.cls ? 'linear-gradient(135deg, #6C47FF, #EC4899)' : 'rgba(0,0,0,0.08)',
                  border: 'none', borderRadius: 14,
                  cursor: sel.cls ? 'pointer' : 'not-allowed',
                  color: sel.cls ? '#fff' : 'rgba(0,0,0,0.35)',
                  fontSize: 15, fontWeight: 700, fontFamily: 'inherit',
                  transition: 'all 0.3s',
                  boxShadow: sel.cls ? '0 8px 32px rgba(108,71,255,0.35)' : 'none',
                }}
                onMouseEnter={e => { if (sel.cls) e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                {submitting ? 'Creating account...' : 'Complete Registration'}
              </button>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div key="step3"
              initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
              style={{ textAlign: 'center', maxWidth: 380 }}>
              <motion.div
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 280, damping: 20, delay: 0.1 }}
                style={{
                  width: 76, height: 76, borderRadius: '50%',
                  background: 'rgba(16,185,129,0.12)', border: '2px solid rgba(16,185,129,0.4)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 22px',
                }}>
                <CheckCircle2 size={34} color="#10B981" />
              </motion.div>
              <h2 style={{ fontSize: 30, fontWeight: 800, color: '#111', margin: '0 0 10px', letterSpacing: '-0.02em' }}>
                You're all set! 🎉
              </h2>
              <p style={{ color: 'rgba(0,0,0,0.45)', fontSize: 14, marginBottom: 24 }}>
                Welcome to FunwitAI AI Learning Cockpit
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 32 }}>
                {[sel.school?.name, sel.grade?.label, sel.branch?.name, sel.cls?.name].filter(Boolean).map((item, i) => (
                  <span key={i} style={{
                    background: 'rgba(108,71,255,0.18)', color: '#a78bfa',
                    border: '1px solid rgba(108,71,255,0.25)',
                    padding: '5px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                  }}>{item}</span>
                ))}
              </div>
              <p style={{ color: 'rgba(0,0,0,0.35)', fontSize: 12 }}>Taking you to your dashboard…</p>
              <div style={{ height: 3, background: 'rgba(0,0,0,0.08)', borderRadius: 2, marginTop: 12, overflow: 'hidden' }}>
                <div style={{ height: '100%', background: 'linear-gradient(90deg, #6C47FF, #EC4899)', borderRadius: 2, animation: 'loadBar 1.8s ease forwards' }} />
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
        @keyframes shimmer  { 0%{background-position:0% center} 100%{background-position:200% center} }
        @keyframes spin     { to{transform:rotate(360deg)} }
        @keyframes blink    { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes loadBar  { 0%{width:0%} 100%{width:100%} }
      `}</style>
    </motion.div>
  );
}

// ── Small reusable bits ────────────────────────────────────────────
function StepBadge({ label }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      background: 'rgba(108,71,255,0.15)', borderRadius: 20,
      padding: '4px 14px', fontSize: 10, color: '#a78bfa',
      fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 14,
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#6C47FF', display: 'inline-block', animation: 'blink 2s ease-in-out infinite' }} />
      {label}
    </div>
  );
}

function BackButton({ onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: 'none', border: `1px solid ${hov ? '#6C47FF' : 'rgba(0,0,0,0.12)'}`,
        color: hov ? '#6C47FF' : 'rgba(0,0,0,0.4)', padding: '6px 14px', borderRadius: 8,
        cursor: 'pointer', fontSize: 12, fontFamily: 'inherit',
        display: 'inline-flex', alignItems: 'center', gap: 5, marginBottom: 24, transition: 'all 0.18s',
      }}>
      ← Back
    </button>
  );
}

function CredentialsModal({ credentials, onDone }) {
  const [copiedField, setCopiedField] = useState(null);

  const copy = (field, value) => {
    navigator.clipboard.writeText(value);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1800);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 99999,
        background: 'rgba(0,0,0,0.6)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24,
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
    >
      <motion.div
        initial={{ scale: 0.88, opacity: 0, y: 24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        style={{
          background: '#fff', borderRadius: 20,
          padding: '32px 28px', width: '100%', maxWidth: 420,
          boxShadow: '0 24px 64px rgba(0,0,0,0.3)',
        }}
      >
        {/* Success icon */}
        <div style={{
          width: 56, height: 56, borderRadius: '50%',
          background: 'rgba(16,185,129,0.12)', border: '2px solid rgba(16,185,129,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 16px',
        }}>
          <CheckCircle2 size={26} color="#10B981" />
        </div>

        <h2 style={{ textAlign: 'center', fontSize: 22, fontWeight: 800, color: '#111', margin: '0 0 6px', letterSpacing: '-0.02em' }}>
          Account created!
        </h2>
        <p style={{ textAlign: 'center', fontSize: 13, color: 'rgba(0,0,0,0.45)', margin: '0 0 20px' }}>
          Save these credentials — you'll need them to log in
        </p>

        {/* Warning box */}
        <div style={{
          background: '#FEF3C7', border: '1px solid #FDE68A',
          borderRadius: 10, padding: '10px 14px',
          fontSize: 12, color: '#92400E',
          display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 18,
        }}>
          <span style={{ fontSize: 16, flexShrink: 0 }}>⚠️</span>
          <span>Screenshot or copy these now. Your password cannot be recovered later.</span>
        </div>

        {/* Credential fields */}
        {[
          { label: 'Username', key: 'username', value: credentials.username },
          { label: 'Password', key: 'password', value: credentials.password },
        ].map(({ label, key, value }) => (
          <div key={key} style={{
            background: '#F8F8FC', borderRadius: 12, border: '1px solid rgba(0,0,0,0.08)',
            padding: '12px 16px', marginBottom: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div>
              <div style={{ fontSize: 10, color: 'rgba(0,0,0,0.4)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 3 }}>
                {label}
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#111', fontFamily: 'monospace', letterSpacing: '0.02em' }}>
                {value}
              </div>
            </div>
            <button
              onClick={() => copy(key, value)}
              style={{
                background: copiedField === key ? 'rgba(16,185,129,0.1)' : 'rgba(108,71,255,0.08)',
                border: `1px solid ${copiedField === key ? 'rgba(16,185,129,0.3)' : 'rgba(108,71,255,0.2)'}`,
                color: copiedField === key ? '#10B981' : '#6C47FF',
                borderRadius: 8, padding: '5px 12px',
                fontSize: 12, fontWeight: 600, cursor: 'pointer',
                fontFamily: 'inherit', transition: 'all 0.2s',
              }}
            >
              {copiedField === key ? '✓ Copied' : '📋 Copy'}
            </button>
          </div>
        ))}

        <p style={{ textAlign: 'center', fontSize: 11, color: 'rgba(0,0,0,0.35)', margin: '8px 0 20px' }}>
          Use your <strong>username</strong> (not email) to log in next time
        </p>

        {/* CTA button */}
        <button
          onClick={onDone}
          style={{
            width: '100%', padding: '15px',
            background: 'linear-gradient(135deg, #6C47FF, #EC4899)',
            border: 'none', borderRadius: 99,
            color: '#fff', fontSize: 14, fontWeight: 700,
            fontFamily: 'inherit', cursor: 'pointer',
            boxShadow: '0 8px 24px rgba(108,71,255,0.3)',
          }}
        >
          I've saved my credentials → Continue
        </button>
      </motion.div>
    </motion.div>
  );
}

// ══════════════════════════════════════════════════════════════════
// MAIN WELCOME PAGE
// ══════════════════════════════════════════════════════════════════
const WelcomePage = () => {
  const [showRegisterSplash, setShowRegisterSplash] = useState(false);
  const navigate = useNavigate();
  const { login, setUser, setToken } = useAuth();

  const [selectedRole, setSelectedRole] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [showLoginSplash, setShowLoginSplash] = useState(false);

  const [registerData, setRegisterData] = useState({ fullName: '', email: '', password: '', admissionNo: '' });
  const [registerLoading, setRegisterLoading] = useState(false);

  // After registration → show the dark splash onboarding
  const [showSplashOnboarding, setShowSplashOnboarding] = useState(false);
  const [registeredUser, setRegisteredUser] = useState(null);
  const [savedPassword, setSavedPassword] = useState(''); // keep for auto-login
  const [credentials, setCredentials] = useState(null);
  const [showCredentialsModal, setShowCredentialsModal] = useState(false);
  const [trainerEmail, setTrainerEmail] = useState('');
  const [trainerPassword, setTrainerPassword] = useState('');
  const [trainerLoading, setTrainerLoading] = useState(false);
  const [showTrainerRegister, setShowTrainerRegister] = useState(false);
  const [teacherRegisterData, setTeacherRegisterData] = useState({
    name: '',
    email: '',
    password: '',
    employeeId: '',
    schoolId: '',
    branchId: '',
    grade: '3',
    className: 'Class 3',
    phone: '',
  });

  const [schools, setSchools] = useState([]);
  const [branches, setBranches] = useState([]);
  const [schoolsLoading, setSchoolsLoading] = useState(false);
  const [branchesLoading, setBranchesLoading] = useState(false);

  useEffect(() => {
    const fetchSchools = async () => {
      setSchoolsLoading(true);
      try {
        const res = await API.setup.getSchools();
        const json = await res.json();
        if (json.success) setSchools(json.data || []);
      } catch (err) {
        console.error('Error fetching schools:', err);
      }
      setSchoolsLoading(false);
    };
    fetchSchools();
  }, []);

  const handleSchoolChange = async (schoolId) => {
    setTeacherRegisterData(prev => ({ ...prev, schoolId, branchId: '' }));
    setBranches([]);
    if (!schoolId) return;

    setBranchesLoading(true);
    try {
      const res = await API.setup.getBranches(schoolId);
      const json = await res.json();
      if (json.success) setBranches(json.data || []);
    } catch (err) {
      console.error('Error fetching branches:', err);
    }
    setBranchesLoading(false);
  };

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    if (role.id === 'admin') { setEmail(role.defaultEmail); setPassword(role.defaultPassword); }
  };

  const handleBack = () => {
    setSelectedRole(null); setShowLoginForm(false); setShowTrainerRegister(false);
    setEmail(''); setPassword('');
    setRegisterData({ fullName: '', email: '', password: '', admissionNo: '' });
    setTrainerEmail(''); setTrainerPassword('');
  };

  // ── Step 1: Basic registration (no class/branch yet) ─────────────
  const handleRegister = async (e) => {
    e.preventDefault();
    setRegisterLoading(true);
    try {
      if (!registerData.fullName.trim() || !registerData.email.trim() || !registerData.password || !registerData.admissionNo.trim()) {
        throw new Error('Please fill all registration fields');
      }

      toast.success('Almost done! Now choose your school, grade, branch, and class.');
      setSavedPassword(registerData.password);
      setShowRegisterSplash(true);
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    }
    setRegisterLoading(false);
  };

  // ── Step 2: Splash onboarding done → auto-login → dashboard ──────
  const handleOnboardingDone = useCallback(() => {
    const username = registeredUser?.username || registerData.email.trim();
    const pwd = savedPassword;

    API.auth.login(username, pwd)
      .then(r => r.json())
      .then(json => {
        if (!json.success) throw new Error('Auto login failed');
        localStorage.setItem('accessToken', json.data.accessToken);
        if (json.data.refreshToken) localStorage.setItem('refreshToken', json.data.refreshToken);
        const u = { ...json.data.user, role: json.data.user.role?.toLowerCase() };

        // Merge any locally stored profile data in case backend hasn't propagated yet
        const localUser = JSON.parse(localStorage.getItem('user') || '{}');
        if (localUser.profile?.classId && !u.profile?.classId) {
          u.profile = { ...(u.profile || {}), ...localUser.profile };
        }

        localStorage.setItem('user', JSON.stringify(u));
        setUser(u); setToken(json.data.accessToken);
        toast.success(`Welcome, ${json.data.user.name}!`);
        navigate('/student/dashboard');
      })
      .catch(() => navigate('/student/dashboard'));
  }, [registeredUser, registerData.email, savedPassword, navigate, setUser, setToken]);

  // ── Student login ─────────────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.auth.login(email, password);
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Login failed');

      localStorage.setItem('accessToken', json.data.accessToken);
      if (json.data.refreshToken) localStorage.setItem('refreshToken', json.data.refreshToken);

      const u = { ...json.data.user, role: json.data.user.role?.toLowerCase() };
      if (!u.profile) u.profile = {};
      const classId = json.data.user?.profile?.classId || json.data.user?.classId || json.data.user?.class?.id || null;
      if (classId) {
        u.profile.classId = classId;
        u.profile.schoolId = json.data.user?.profile?.schoolId || json.data.user?.schoolId || null;
        u.profile.id = json.data.user?.profile?.id || json.data.user?.id || null;
      }

      localStorage.setItem('user', JSON.stringify(u));
      setUser(u); setToken(json.data.accessToken);
      setShowLoginSplash(true);
      setTimeout(() => { setShowLoginSplash(false); toast.success(`Welcome back, ${json.data.user.name}!`); navigate('/student/dashboard'); }, 2000);
    } catch (err) {
      toast.error(err.message || 'Invalid username or password');
    }
    setLoading(false);
  };

  // ── Trainer login ─────────────────────────────────────────────────
  const handleTrainerLogin = async (e) => {
    e.preventDefault();
    setTrainerLoading(true);
    try {
      const res = await API.auth.teacherLogin(trainerEmail, trainerPassword);
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Login failed');

      localStorage.setItem('accessToken', json.data.accessToken);
      localStorage.setItem('refreshToken', json.data.refreshToken);

      const u = { ...json.data.user, role: json.data.user.role?.toLowerCase() };

      // Extract class/assignment IDs from login response if backend returns them
      if (!u.profile) u.profile = {};
      const classId = json.data.user?.profile?.classId
        ?? json.data.user?.class?.id
        ?? json.data.user?.teacherAssignment?.classId
        ?? null;
      const assignmentId = json.data.user?.profile?.assignmentId
        ?? json.data.user?.teacherAssignment?.id
        ?? null;
      const teacherId = json.data.user?.profile?.teacherId
        ?? json.data.user?.teacher?.id
        ?? null;

      if (classId) u.profile.classId = classId;
      if (assignmentId) u.profile.assignmentId = assignmentId;
      if (teacherId) u.profile.teacherId = teacherId;

      localStorage.setItem('user', JSON.stringify(u));
      setUser(u);
      setToken(json.data.accessToken);
      toast.success(`Welcome, ${json.data.user.name}!`);
      navigate('/teacher/dashboard');
    } catch (err) {
      toast.error(err.message || 'Invalid credentials');
    }
    setTrainerLoading(false);
  };

  const handleTeacherRegister = async (e) => {
    e.preventDefault();
    setTrainerLoading(true);
    try {
      const payload = {
        name: teacherRegisterData.name.trim(),
        email: teacherRegisterData.email.trim(),
        password: teacherRegisterData.password,
        employeeId: teacherRegisterData.employeeId.trim() || `TCH-${Date.now()}`,
        schoolId: teacherRegisterData.schoolId.trim(),
        branchId: teacherRegisterData.branchId.trim(),
        grade: teacherRegisterData.grade.trim(),
        className: teacherRegisterData.className.trim(),
        phone: teacherRegisterData.phone.trim() || '0000000000',
      };

      const res = await API.auth.registerTeacher(payload);
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Teacher registration failed');

      // Extract both IDs from the response
      const classId = json.data?.class?.id ?? null;                    // "98b182d1-..."
      const assignmentId = json.data?.teacherAssignment?.id ?? null;   // "40167cea-..."
      const teacherId = json.data?.teacher?.id ?? null;                // "5da9993f-..."

      const loginRes = await API.auth.teacherLogin(payload.email, payload.password);
      const loginJson = await loginRes.json();
      if (!loginJson.success) throw new Error(loginJson.message || 'Teacher created. Please login with your new credentials.');

      localStorage.setItem('accessToken', loginJson.data.accessToken);
      if (loginJson.data.refreshToken) localStorage.setItem('refreshToken', loginJson.data.refreshToken);

      const u = {
        ...loginJson.data.user,
        role: loginJson.data.user.role?.toLowerCase(),
        teacher: json.data?.teacher,
        class: json.data?.class,
        teacherAssignment: json.data?.teacherAssignment,
        profile: {
          ...(loginJson.data.user?.profile || {}),
          classId,          // class.id — used by class-based API calls
          assignmentId,     // teacherAssignment.id — used by teaching-assignment API calls
          teacherId,        // teacher.id — needed for some endpoints
          schoolId: json.data?.teacherAssignment?.schoolId ?? payload.schoolId,
          branchId: json.data?.teacherAssignment?.branchId ?? payload.branchId,
          grade: json.data?.class?.grade ?? payload.grade,
          className: json.data?.class?.name ?? payload.className,
        },
      };

      localStorage.setItem('user', JSON.stringify(u));
      setUser(u);
      setToken(loginJson.data.accessToken);
      toast.success(json.message || 'Teacher registered successfully');
      navigate('/teacher/dashboard');
    } catch (err) {
      toast.error(err.message || 'Teacher registration failed');
    }
    setTrainerLoading(false);
  };

  // ── Admin login ───────────────────────────────────────────────────
  const handleAdminLogin = async (e) => {
    e.preventDefault(); setLoading(true);
    const result = await login(email, password, selectedRole.id);
    if (result.success) {
      setShowLoginSplash(true);
      setTimeout(() => { setShowLoginSplash(false); toast.success(`Welcome, ${selectedRole.title}!`); navigate('/admin/dashboard'); }, 2000);
    } else { toast.error(result.error); }
    setLoading(false);
  };

  // ── Right panel renderer ──────────────────────────────────────────
  const renderRight = () => {
    if (showLoginSplash) return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-16 gap-6">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 rounded-full border-4 border-indigo-200 border-t-indigo-600" />
        <div className="text-center">
          <h3 className="text-2xl font-bold text-slate-900">Loading your dashboard…</h3>
          <p className="text-slate-500 mt-1">Welcome back!</p>
        </div>
      </motion.div>
    );

    if (!selectedRole) return (
      <div className="space-y-4">
        {roles.map((role, i) => {
          const Icon = role.icon;
          return (
            <motion.button key={role.id}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              onClick={() => handleRoleSelect(role)}
              className={`w-full p-6 bg-white rounded-2xl border-2 border-slate-200 hover:border-${role.color}-400 hover:shadow-lg transition-all text-left`}>
              <div className="flex items-start gap-4">
                <div className={`w-14 h-14 rounded-xl bg-${role.color}-50 flex items-center justify-center`}>
                  <Icon className={`w-7 h-7 text-${role.color}-600`} />
                </div>
                <div><h3 className="text-xl font-semibold">{role.title}</h3><p className="text-sm text-slate-600">{role.description}</p></div>
              </div>
            </motion.button>
          );
        })}
      </div>
    );

    if (selectedRole.id === 'teacher' && showTrainerRegister) return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <button onClick={handleBack} className="text-sm text-slate-600 hover:text-slate-900 mb-5 flex items-center gap-1">← Back</button>
        <div className="flex items-center gap-3 mb-4">
          {React.createElement(selectedRole.icon, { className: `w-10 h-10 text-${selectedRole.color}-600` })}
          <div><h3 className="text-2xl font-semibold text-slate-900">Trainer Register</h3><p className="text-sm text-slate-500">Create a trainer account and class</p></div>
        </div>
        <form onSubmit={handleTeacherRegister} className="space-y-4">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
              <input type="text" value={teacherRegisterData.name} onChange={e => setTeacherRegisterData({ ...teacherRegisterData, name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 bg-slate-50/50 transition-all"
                placeholder="Priya Teacher" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <input type="email" value={teacherRegisterData.email} onChange={e => setTeacherRegisterData({ ...teacherRegisterData, email: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 bg-slate-50/50 transition-all"
                placeholder="priya.teacher1@test.com" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
              <input type="password" value={teacherRegisterData.password} onChange={e => setTeacherRegisterData({ ...teacherRegisterData, password: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 bg-slate-50/50 transition-all"
                placeholder="teacher123" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">School</label>
                <select
                  value={teacherRegisterData.schoolId}
                  onChange={e => handleSchoolChange(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 bg-slate-50/50 transition-all"
                  required
                >
                  <option value="">Select School</option>
                  {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Branch</label>
                <select
                  value={teacherRegisterData.branchId}
                  onChange={e => setTeacherRegisterData({ ...teacherRegisterData, branchId: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 bg-slate-50/50 transition-all"
                  disabled={!teacherRegisterData.schoolId || branchesLoading}
                  required
                >
                  <option value="">{branchesLoading ? 'Loading...' : 'Select Branch'}</option>
                  {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Class</label>
              <select
                value={teacherRegisterData.grade}
                onChange={e => {
                  const grade = e.target.value;
                  setTeacherRegisterData({
                    ...teacherRegisterData,
                    grade,
                    className: `Class ${grade}`,
                  });
                }}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 bg-slate-50/50 transition-all"
                required
              >
                {TEACHER_CLASS_OPTIONS.map(grade => (
                  <option key={grade} value={grade}>Class {grade}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Name This Class</label>
              <input type="text" value={teacherRegisterData.className} onChange={e => setTeacherRegisterData({ ...teacherRegisterData, className: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 bg-slate-50/50 transition-all"
                placeholder={`Class ${teacherRegisterData.grade}`} required />
            </div>
          </div>
          <button type="submit" disabled={trainerLoading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-200 rounded-full px-8 py-4 font-semibold transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:transform-none">
            {trainerLoading ? 'Creating trainer...' : 'Register Trainer'}
          </button>
        </form>
        <p className="text-center text-sm text-slate-500 mt-5">
          Already registered?{' '}
          <button onClick={() => setShowTrainerRegister(false)} className="text-emerald-600 font-semibold hover:underline">Login here</button>
        </p>
      </motion.div>
    );

    if (selectedRole.id === 'teacher') return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
        <button onClick={handleBack} className="text-sm text-slate-600 hover:text-slate-900 mb-6 flex items-center gap-1">← Back</button>
        <div className="flex items-center gap-3 mb-6">
          {React.createElement(selectedRole.icon, { className: `w-10 h-10 text-${selectedRole.color}-600` })}
          <div><h3 className="text-2xl font-semibold text-slate-900">Trainer Login</h3><p className="text-sm text-slate-500">Sign in with your trainer credentials</p></div>
        </div>
        <form onSubmit={handleTrainerLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
            <input type="email" value={trainerEmail} onChange={e => setTrainerEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 bg-slate-50/50 transition-all"
              placeholder="Enter your email" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
            <input type="password" value={trainerPassword} onChange={e => setTrainerPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 bg-slate-50/50 transition-all"
              placeholder="Enter your password" required />
          </div>
          <button type="submit" disabled={trainerLoading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-200 rounded-full px-8 py-4 font-semibold transition-all transform hover:-translate-y-0.5 disabled:opacity-50">
            {trainerLoading ? 'Signing in…' : 'Login'}
          </button>
        </form>
        <p className="text-center text-sm text-slate-500 mt-6">
          New trainer?{' '}
          <button onClick={() => setShowTrainerRegister(true)} className="text-emerald-600 font-semibold hover:underline">Register instead</button>
        </p>
      </motion.div>
    );

    if (selectedRole.id === 'student') {
      // Login form
      if (showLoginForm) return (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <button onClick={handleBack} className="text-sm text-slate-600 hover:text-slate-900 mb-6 flex items-center gap-1">← Back</button>
          <div className="flex items-center gap-3 mb-6">
            {React.createElement(selectedRole.icon, { className: `w-10 h-10 text-${selectedRole.color}-600` })}
            <div><h3 className="text-2xl font-semibold text-slate-900">Student Login</h3><p className="text-sm text-slate-500">Sign in to your account</p></div>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Username</label>
              <input type="text" value={email} onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 bg-slate-50/50 transition-all"
                placeholder="e.g. priyanka_1235" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 bg-slate-50/50 transition-all"
                placeholder="Enter your password" required />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 rounded-full px-8 py-4 font-semibold transition-all transform hover:-translate-y-0.5 disabled:opacity-50">
              {loading ? 'Logging in…' : 'Login'}
            </button>
          </form>
          <p className="text-center text-sm text-slate-500 mt-6">
            New here?{' '}
            <button onClick={() => setShowLoginForm(false)} className="text-indigo-600 font-semibold hover:underline">Register instead</button>
          </p>
        </motion.div>
      );

      // Register form (basic info only — class/branch chosen in splash next)
      return (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <button onClick={handleBack} className="text-sm text-slate-600 hover:text-slate-900 mb-6 flex items-center gap-1">← Back</button>
          <div className="flex items-center gap-3 mb-4">
            {React.createElement(selectedRole.icon, { className: `w-10 h-10 text-${selectedRole.color}-600` })}
            <div><h3 className="text-2xl font-semibold text-slate-900">Student Register</h3><p className="text-sm text-slate-500">Create your account</p></div>
          </div>

          {/* Step hint pill */}
          <div className="flex items-center gap-2 mb-5 p-3 bg-indigo-50 rounded-xl border border-indigo-100">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wide">Step 1 of 2</span>
            <span className="text-xs text-slate-500">— After this, choose your grade &amp; branch</span>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
              <input type="text" value={registerData.fullName}
                onChange={e => setRegisterData({ ...registerData, fullName: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 bg-slate-50/50 transition-all"
                placeholder="Enter your full name" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
              <input type="email" value={registerData.email}
                onChange={e => setRegisterData({ ...registerData, email: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 bg-slate-50/50 transition-all"
                placeholder="Enter your email" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
              <input type="password" value={registerData.password}
                onChange={e => setRegisterData({ ...registerData, password: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 bg-slate-50/50 transition-all"
                placeholder="Create a password" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Admission No.</label>
              <input type="text" value={registerData.admissionNo}
                onChange={e => setRegisterData({ ...registerData, admissionNo: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 bg-slate-50/50 transition-all"
                placeholder="Enter your admission number" required />
            </div>
            <button type="submit" disabled={registerLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 rounded-full px-8 py-4 font-semibold transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:transform-none">
              {registerLoading ? 'Creating account…' : 'Continue →'}
            </button>
          </form>
          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{' '}
            <button onClick={() => setShowLoginForm(true)} className="text-indigo-600 font-semibold hover:underline">Login here</button>
          </p>
        </motion.div>
      );
    }

    // Admin
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
        <button onClick={handleBack} className="text-sm text-slate-600 hover:text-slate-900 mb-6 flex items-center gap-1">← Back</button>
        <div className="flex items-center gap-3 mb-6">
          {React.createElement(selectedRole.icon, { className: `w-10 h-10 text-${selectedRole.color}-600` })}
          <div><h3 className="text-2xl font-semibold text-slate-900">{selectedRole.title} Login</h3><p className="text-sm text-slate-600">{selectedRole.description}</p></div>
        </div>
        <form onSubmit={handleAdminLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Username</label>
            <input type="text" value={email} onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 bg-slate-50/50 transition-all"
              placeholder="Enter your username" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 bg-slate-50/50 transition-all"
              placeholder="Enter your password" required />
          </div>
          <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-3 text-sm text-indigo-700">
            <strong>Demo:</strong> {selectedRole.defaultEmail} / {selectedRole.defaultPassword}
          </div>
          <button type="submit" disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 rounded-full px-8 py-4 font-semibold transition-all transform hover:-translate-y-0.5 disabled:opacity-50">
            {loading ? 'Logging in…' : 'Login'}
          </button>
        </form>
      </motion.div>
    );
  };

  return (
    <>
      {/* Dark splash onboarding overlay — appears after registration */}
      <AnimatePresence>
        {showRegisterSplash && (
          <SplashScreen onDone={() => {
            setShowRegisterSplash(false);
            setShowSplashOnboarding(true);
          }} />
        )}
        {showSplashOnboarding && (
          <SplashOnboarding
            registrationData={registerData}
            onRegistered={(user, creds) => {
              setRegisteredUser(user);
              if (creds) {
                setCredentials({
                  username: loginJson.data.user?.username || payload.email,
                  password: payload.password,
                });
                setShowCredentialsModal(true);
              }
            }}
            onDone={handleOnboardingDone}
          />
        )}
      </AnimatePresence>

      {showCredentialsModal && credentials && (
  <CredentialsModal
    credentials={credentials}
    onDone={() => {
      setShowCredentialsModal(false);
      if (selectedRole?.id === 'teacher') {
        navigate('/teacher/dashboard');
      } else {
        handleOnboardingDone();
      }
    }}
  />
)}

      <div className="min-h-screen flex flex-col" style={{ visibility: (showRegisterSplash || showSplashOnboarding) ? 'hidden' : 'visible' }}>
        {/* Top navbar */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="w-full flex items-center justify-center gap-4 py-3 px-6"
          style={{
            background: '#0d1117',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            alignItems: 'center',// ensure center alignment,
            transform: 'translateY(1px)'
          }}>
          <motion.img
            src={logo}
            alt="Logo"
            className="h-10 sm:h-12 w-auto object-contain"
            style={{
              filter: 'brightness(0) invert(1)',
              display: 'block'
            }}
          />
          <span className="hidden sm:block w-px h-5 bg-white/30" />
          <motion.img
            src={robo}
            alt="robo"
            className="h-10 sm:h-12 w-auto object-contain"
            style={{
              filter: "drop-shadow(0 0 1px white)",
              display: 'block',
              transform: 'translateY(1px)'
            }}
          />
        </motion.div>

        <div className="flex-1 grid sm:grid-cols-2">
          {/* Left hero panel */}
          <div className="relative bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 overflow-hidden hidden sm:flex items-center justify-center">
            <div className="absolute inset-0 bg-black/10" />
            <motion.div className="absolute top-20 left-20 w-32 h-32 bg-white/10 rounded-full blur-xl"
              animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }} transition={{ duration: 8, repeat: Infinity, ease: 'linear' }} />
            <motion.div className="absolute bottom-20 right-20 w-40 h-40 bg-white/10 rounded-full blur-xl"
              animate={{ scale: [1.2, 1, 1.2], rotate: [360, 180, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'linear' }} />
            <div className="relative z-10 text-center text-white px-8 max-w-lg w-full flex flex-col items-center gap-5">
              <motion.span initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
                className="text-5xl md:text-6xl font-bold tracking-tight select-none"
                style={{
                  background: 'linear-gradient(90deg, #fca5a5 0%, #fb923c 25%, #ef4444 50%, #fb923c 75%, #fca5a5 100%)',
                  backgroundSize: '200% auto', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                }}
              >FunwitAI</motion.span>
              <p className="text-lg text-white/90 leading-relaxed">
                1000+ AI Projects · MOE Aligned · Experiential Learning
              </p>
              <div className="grid grid-cols-2 gap-3 w-full">
                {[
                  { icon: GraduationCap, label: 'Students Enrolled', value: '1,200+' },
                  { icon: Users, label: 'Expert Trainers', value: '48' },
                  { icon: Rocket, label: 'AI Projects', value: '100+' },
                  { icon: BookOpen, label: 'Years of Impact', value: '3+' },
                ].map(({ icon: Icon, label, value }, i) => (
                  <motion.div key={label}
                    initial={{ opacity: 0, scale: 0.85, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ delay: 0.2 + i * 0.1, duration: 0.5 }}
                    whileHover={{ scale: 1.04, y: -2 }}
                    className="bg-white/15 backdrop-blur-sm border border-white/25 rounded-2xl p-4 flex flex-col items-center gap-2 cursor-default">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="text-2xl font-bold text-white leading-none">{value}</div>
                    <div className="text-xs text-white/70 font-medium text-center leading-tight">{label}</div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Right panel */}
          <div className="flex items-center justify-center p-4 sm:p-6 md:p-8 bg-slate-50">
            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}
              className="w-full max-w-md">
              {!showLoginSplash && (
                <>
                  <div className="flex justify-center">
                    {/* <motion.div
                        className="mb-4 text-center text-xl font-bold text-indigo-600 sm:text-2xl"
                        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
                      >
                        Where Learning Meets Imagination
                      </motion.div> */}
                  </div>
                  <div className="mb-8">
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Welcome</h2>
                    {!selectedRole && <p className="text-lg text-slate-600">Select your role to continue</p>}
                  </div>
                </>
              )}
              {renderRight()}
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
};

export default WelcomePage;
