import React, { useEffect, useState, useCallback } from 'react';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { fetchWithAuth, API } from '../lib/api';
import {
  User, Bell, Palette, Sun, Moon,
  GraduationCap, School, Hash, BookOpen, Building2,
  CheckCircle2, AlertCircle, Loader2,
} from 'lucide-react';

const BASE_URL = 'http://localhost:5000/api';

// ── Toggle switch ─────────────────────────────────────────────────
function Toggle({ enabled, onChange, disabled }) {
  return (
    <button
      onClick={() => !disabled && onChange(!enabled)}
      disabled={disabled}
      className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none flex-shrink-0 ${
        enabled ? 'bg-indigo-500' : 'bg-slate-300'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${
          enabled ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

// ── Info row ──────────────────────────────────────────────────────
function InfoRow({ icon: Icon, label, value, isDark }) {
  return (
    <div className={`flex items-center gap-3 py-3 border-b last:border-0 ${isDark ? 'border-white/5' : 'border-slate-100'}`}>
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-slate-700/60' : 'bg-slate-100'}`}>
        <Icon className={`w-4 h-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-[11px] font-semibold uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{label}</p>
        <p className={`text-sm font-medium truncate mt-0.5 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{value || '—'}</p>
      </div>
    </div>
  );
}

// ── Card ──────────────────────────────────────────────────────────
function Card({ children, isDark, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={`rounded-2xl border overflow-hidden ${isDark ? 'bg-slate-900/60 border-white/5' : 'bg-white border-slate-200'}`}
    >
      {children}
    </motion.div>
  );
}

function CardHeader({ icon: Icon, title, accent, isDark }) {
  return (
    <div className={`px-5 py-4 flex items-center gap-3 border-b ${isDark ? 'border-white/5' : 'border-slate-100'}`}>
      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: accent + '22' }}>
        <Icon className="w-4 h-4" style={{ color: accent }} />
      </div>
      <h2 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{title}</h2>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────
const SettingsPage = () => {
  const { theme, toggleTheme, setTheme } = useTheme();
  const isDark = theme === 'dark';

  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');
  const [toast, setToast]     = useState(null);

  // Merged profile fields
  const [profile, setProfile] = useState({
    name: '', username: '', email: '',
    school: '', class: '', grade: '', branch: '', admissionNo: '',
  });

  // Notification toggles
  const [notifs, setNotifs] = useState({
    emailNotifications: true,
    pushNotifications:  true,
    weeklySummary:      true,
  });

  // ── Fetch settings + profile in parallel ──────────────────────
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [settingsRes, profileRes] = await Promise.all([
          fetchWithAuth(`${BASE_URL}/student/settings`),
          fetchWithAuth(`${BASE_URL}/student/profile`),
        ]);

        const [sJson, pJson] = await Promise.all([
          settingsRes.json(),
          profileRes.json(),
        ]);

        // ── Sync notifications from settings ──
        if (sJson.success) {
          const n = sJson.data?.notifications ?? {};
          setNotifs({
            emailNotifications: n.emailNotifications ?? true,
            pushNotifications:  n.pushNotifications  ?? true,
            weeklySummary:      n.weeklySummary       ?? true,
          });
          // Sync theme from server if different
          const serverTheme = sJson.data?.appearance?.theme;
          if (serverTheme && serverTheme !== theme && typeof setTheme === 'function') {
            setTheme(serverTheme);
          }
        }

        // ── Merge: settings API has name/email/school/admissionNo
        //          profile API has class, grade, branch (richer) ──
        const sp = sJson.data?.profile ?? {};
        const pp = pJson.data          ?? {};

        setProfile({
          name:        sp.name         || pp.user?.name     || '',
          username:    sp.username     || pp.user?.username  || '',
          email:       sp.email        || pp.user?.email     || '',
          school:      sp.school       || pp.school?.name    || '',
          class:       pp.class?.name  || sp.class           || '',   // ← from profile API
          grade:       pp.class?.grade || sp.grade           || '',   // ← from profile API
          branch:      pp.branch?.name || sp.branch          || '',   // ← from profile API
          admissionNo: sp.admissionNo  || pp.admissionNo     || '',
        });

      } catch (err) {
        setError(err.message || 'Could not load settings');
      }
      setLoading(false);
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Toast ─────────────────────────────────────────────────────
  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3000);
  };

  // ── Save patch ────────────────────────────────────────────────
  const save = useCallback(async (patch) => {
    setSaving(true);
    try {
      const res  = await API.student.updateSettings(patch);
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Failed to save');
      showToast('success', 'Settings saved');
    } catch (err) {
      showToast('error', err.message || 'Save failed');
    }
    setSaving(false);
  }, []);

  const handleThemeToggle = async () => {
    const next = isDark ? 'light' : 'dark';
    toggleTheme();
    await save({ theme: next });
  };

  const handleNotifToggle = async (key, val) => {
    setNotifs(prev => ({ ...prev, [key]: val }));
    await save({ [key]: val });
  };

  // ── Loading ───────────────────────────────────────────────────
  if (loading) return (
    <div className={`flex items-center justify-center min-h-[60vh] ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        <p className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Loading settings…</p>
      </div>
    </div>
  );

  if (error) return (
    <div className={`flex items-center justify-center min-h-[60vh] ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className={`rounded-2xl border p-8 text-center max-w-sm ${isDark ? 'bg-slate-900 border-white/5' : 'bg-white border-slate-200'}`}>
        <AlertCircle className="w-8 h-8 text-red-400 mx-auto mb-3" />
        <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-800'}`}>Failed to load settings</p>
        <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{error}</p>
      </div>
    </div>
  );

  return (
    <div data-testid="settings-page" className={`min-h-full p-5 sm:p-7 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="max-w-2xl mx-auto">

        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-7">
          <h1 className={`text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>Settings</h1>
          <p className={`text-sm mt-1 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
            Manage your account preferences and notifications
          </p>
        </motion.div>

        <div className="space-y-4">

          {/* Appearance */}
          <Card isDark={isDark} delay={0.05}>
            <CardHeader icon={Palette} title="Appearance" accent="#6366f1" isDark={isDark} />
            <div className="px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                  {isDark ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                </div>
                <div>
                  <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-800'}`}>
                    {isDark ? 'Dark Mode' : 'Light Mode'}
                  </p>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                    {isDark ? 'Easy on the eyes' : 'Bright and clear'}
                  </p>
                </div>
              </div>
              <Toggle enabled={isDark} onChange={handleThemeToggle} disabled={saving} />
            </div>
          </Card>

          {/* Profile — class, grade, branch now from /student/profile */}
          <Card isDark={isDark} delay={0.10}>
            <CardHeader icon={User} title="Profile Information" accent="#8b5cf6" isDark={isDark} />
            <div className="px-5 py-1">
              <InfoRow icon={User}          label="Full Name"    value={profile.name}        isDark={isDark} />
              <InfoRow icon={User}          label="Username"     value={profile.username}    isDark={isDark} />
              <InfoRow icon={User}          label="Email"        value={profile.email}       isDark={isDark} />
              <InfoRow icon={School}        label="School"       value={profile.school}      isDark={isDark} />
              <InfoRow icon={GraduationCap} label="Class"        value={profile.class}       isDark={isDark} />
              <InfoRow icon={BookOpen}      label="Grade"        value={profile.grade ? `Grade ${profile.grade}` : '—'} isDark={isDark} />
              <InfoRow icon={Building2}     label="Branch"       value={profile.branch}      isDark={isDark} />
              <InfoRow icon={Hash}          label="Admission No" value={profile.admissionNo} isDark={isDark} />
            </div>
          </Card>

          {/* Notifications */}
          <Card isDark={isDark} delay={0.15}>
            <CardHeader icon={Bell} title="Notifications" accent="#ec4899" isDark={isDark} />
            <div className={`px-5 divide-y ${isDark ? 'divide-white/5' : 'divide-slate-100'}`}>
              {[
                { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive updates via email' },
                { key: 'pushNotifications',  label: 'Push Notifications',  desc: 'Browser push alerts'       },
                { key: 'weeklySummary',      label: 'Weekly Summary',      desc: 'A digest every Monday'     },
              ].map(({ key, label, desc }) => (
                <div key={key} className="flex items-center justify-between py-4">
                  <div>
                    <p className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{label}</p>
                    <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{desc}</p>
                  </div>
                  <Toggle
                    enabled={notifs[key]}
                    onChange={(val) => handleNotifToggle(key, val)}
                    disabled={saving}
                  />
                </div>
              ))}
            </div>
          </Card>

        </div>

        {/* Toast */}
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl text-sm font-semibold z-50 ${
              toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
            }`}
          >
            {toast.type === 'success'
              ? <CheckCircle2 className="w-4 h-4" />
              : <AlertCircle  className="w-4 h-4" />
            }
            {toast.msg}
          </motion.div>
        )}

      </div>
    </div>
  );
};

export default SettingsPage;