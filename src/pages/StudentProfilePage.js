import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { fetchWithAuth } from '../lib/api';
import {
  GraduationCap, Building2, BookOpen, User,
  Hash, School, Users, BadgeCheck,
  Layers, ShieldCheck
} from 'lucide-react';

// ── Helpers ───────────────────────────────────────────────────────
const fmt = (val, fallback = '—') => {
  if (val === null || val === undefined || val === '') return fallback;
  return String(val);
};

const fmtDate = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

// ── Stat Card ─────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, accent, isDark, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={`rounded-2xl p-4 flex items-center gap-3 border transition-colors ${
        isDark
          ? 'bg-slate-800/60 border-white/5 hover:border-white/10'
          : 'bg-white border-slate-200 hover:border-slate-300'
      }`}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: accent + '22' }}
      >
        <Icon className="w-5 h-5" style={{ color: accent }} />
      </div>
      <div className="min-w-0">
        <p className={`text-[11px] font-semibold uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
          {label}
        </p>
        <p className={`text-sm font-bold truncate mt-0.5 ${isDark ? 'text-white' : 'text-slate-800'}`}>
          {value}
        </p>
      </div>
    </motion.div>
  );
}

// ── Section Block ─────────────────────────────────────────────────
function Section({ title, icon: Icon, accent, children, isDark, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={`rounded-2xl border overflow-hidden ${
        isDark ? 'bg-slate-900/60 border-white/5' : 'bg-white border-slate-200'
      }`}
    >
      <div className={`px-5 py-3.5 flex items-center gap-2.5 border-b ${isDark ? 'border-white/5' : 'border-slate-100'}`}>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: accent + '22' }}>
          <Icon className="w-3.5 h-3.5" style={{ color: accent }} />
        </div>
        <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{title}</h3>
      </div>
      <div className="p-5">{children}</div>
    </motion.div>
  );
}

// ── Field ─────────────────────────────────────────────────────────
function Field({ label, value, isDark }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className={`text-[11px] font-semibold uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
        {label}
      </span>
      <span className={`text-sm font-medium ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
        {value}
      </span>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────
const ProfilePage = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetchWithAuth('http://localhost:5000/api/student/profile');
        const json = await res.json();
        if (!json.success) throw new Error(json.message || 'Failed to load profile');
        setProfile(json.data);
      } catch (err) {
        setError(err.message || 'Could not load profile');
      }
      setLoading(false);
    };
    load();
  }, []);

  // ── Loading ───────────────────────────────────────────────────
  if (loading) return (
    <div className={`flex items-center justify-center h-full min-h-[60vh] ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="flex flex-col items-center gap-4">
        <div className={`w-12 h-12 rounded-full border-2 border-t-indigo-500 animate-spin ${isDark ? 'border-slate-700' : 'border-slate-200'}`} />
        <p className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Loading profile…</p>
      </div>
    </div>
  );

  // ── Error ─────────────────────────────────────────────────────
  if (error) return (
    <div className={`flex items-center justify-center h-full min-h-[60vh] ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className={`rounded-2xl border p-8 text-center max-w-sm ${isDark ? 'bg-slate-900 border-white/5' : 'bg-white border-slate-200'}`}>
        <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-3">
          <ShieldCheck className="w-6 h-6 text-red-400" />
        </div>
        <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-800'}`}>Failed to load profile</p>
        <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{error}</p>
      </div>
    </div>
  );

  if (!profile) return null;

  const { user: u, school, branch, class: cls } = profile;
  const initials = u?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'ST';

  return (
    <div className={`min-h-full ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>

      {/* ── Hero Banner ── */}
      <div className="relative h-36 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background: isDark
              ? 'linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4c1d95 70%, #1e1b4b 100%)'
              : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 40%, #a855f7 70%, #6366f1 100%)',
          }}
        />
        <div className="absolute -top-6 -right-6 w-40 h-40 rounded-full bg-white/5" />
        <div className="absolute -bottom-10 left-1/3 w-52 h-52 rounded-full bg-white/5" />
        <div className="absolute top-4 left-1/4 w-20 h-20 rounded-full bg-white/5" />
        <div className="absolute top-4 left-6">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-100">
            Student Profile
          </span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-10">

        {/* ── Avatar + Name row ── */}
        <div className="flex items-end gap-5 -mt-12 mb-6">
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex-shrink-0"
          >
            <div className="w-24 h-24 rounded-2xl p-[3px] bg-gradient-to-br from-indigo-400 via-purple-500 to-pink-500 shadow-xl">
              <div className={`w-full h-full rounded-[14px] flex items-center justify-center text-2xl font-black ${isDark ? 'bg-slate-900 text-white' : 'bg-white text-indigo-600'}`}>
                {initials}
              </div>
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-slate-950 flex items-center justify-center">
              <BadgeCheck className="w-3.5 h-3.5 text-white" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="pb-1 min-w-0"
          >
            <h1 className={`text-xl font-black leading-tight truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {fmt(u?.name)}
            </h1>
            <p className={`text-sm font-medium mt-0.5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
              @{fmt(u?.username)}
            </p>
          </motion.div>

          {/* School badge — hidden on mobile */}
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15, duration: 0.4 }}
            className={`ml-auto hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold flex-shrink-0 mb-1 ${
              isDark ? 'bg-slate-800 border-white/5 text-slate-300' : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            <School className="w-3.5 h-3.5 text-indigo-500" />
            {fmt(school?.name)}
          </motion.div>
        </div>

        {/* ── Quick Stats ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <StatCard icon={Hash}          label="Admission No" value={fmt(profile.admissionNo)}      accent="#6366f1" isDark={isDark} delay={0.10} />
          <StatCard icon={GraduationCap} label="Grade"        value={`Grade ${fmt(cls?.grade)}`}   accent="#8b5cf6" isDark={isDark} delay={0.15} />
          <StatCard icon={Building2}     label="Branch"       value={fmt(branch?.name)}             accent="#ec4899" isDark={isDark} delay={0.20} />
          <StatCard icon={BookOpen}      label="Class"        value={fmt(cls?.name)}                accent="#0ea5e9" isDark={isDark} delay={0.25} />
        </div>

        {/* ── Detail Sections ── */}
        <div className="grid sm:grid-cols-2 gap-4">

          {/* Personal Info */}
          <Section title="Personal Information" icon={User} accent="#6366f1" isDark={isDark} delay={0.20}>
            <div className="grid grid-cols-1 gap-4">
              <Field label="Full Name"     value={fmt(u?.name)}               isDark={isDark} />
              <Field label="Email"         value={fmt(u?.email)}              isDark={isDark} />
              <Field label="Phone"         value={fmt(u?.phone)}              isDark={isDark} />
              <Field label="Date of Birth" value={fmtDate(profile.dateOfBirth)} isDark={isDark} />
              <Field label="Address"       value={fmt(profile.address)}       isDark={isDark} />
              <Field label="Member Since"  value={fmtDate(u?.createdAt)}      isDark={isDark} />
            </div>
          </Section>

          {/* Parent / Guardian */}
          <Section title="Parent / Guardian" icon={Users} accent="#ec4899" isDark={isDark} delay={0.25}>
            <div className="grid grid-cols-1 gap-4">
              <Field label="Parent Name"  value={fmt(profile.parentName)}  isDark={isDark} />
              <Field label="Parent Phone" value={fmt(profile.parentPhone)} isDark={isDark} />
              <Field label="Parent Email" value={fmt(profile.parentEmail)} isDark={isDark} />
            </div>
          </Section>

          {/* Academic Details */}
          <Section title="Academic Details" icon={GraduationCap} accent="#8b5cf6" isDark={isDark} delay={0.30}>
            <div className="grid grid-cols-1 gap-4">
              <Field label="Class Name"    value={fmt(cls?.name)}                    isDark={isDark} />
              <Field label="Grade"         value={fmt(cls?.grade)}                   isDark={isDark} />
              <Field label="Roll Number"   value={fmt(profile.rollNumber)}           isDark={isDark} />
              <Field label="Section"       value={fmt(cls?.section)}                 isDark={isDark} />
              <Field label="Class Teacher" value={fmt(cls?.teacher?.user?.name)}     isDark={isDark} />
              <Field label="Teacher Email" value={fmt(cls?.teacher?.user?.email)}    isDark={isDark} />
            </div>
          </Section>

          {/* School & Branch */}
          <Section title="School & Branch" icon={School} accent="#0ea5e9" isDark={isDark} delay={0.35}>
            <div className="grid grid-cols-1 gap-4">
              <Field label="School Name" value={fmt(school?.name)} isDark={isDark} />
              <Field label="School Code" value={fmt(school?.code)} isDark={isDark} />
              <Field label="Branch Name" value={fmt(branch?.name)} isDark={isDark} />
              <Field label="Branch Code" value={fmt(branch?.code)} isDark={isDark} />
            </div>
          </Section>

        </div>

        {/* ── Profile ID footer ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className={`mt-4 rounded-xl px-4 py-3 flex items-center gap-2 text-xs font-mono ${
            isDark ? 'bg-slate-900/60 text-slate-600' : 'bg-white text-slate-400 border border-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Profile ID: {fmt(profile.id)}
        </motion.div>

      </div>
    </div>
  );
};

export default ProfilePage;