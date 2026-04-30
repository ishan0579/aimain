import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, Users, Shield, Rocket, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import logo from '../assets/Logo.png';
import robo from '../assets/robo.png';
import { API } from '../lib/api';

const WelcomePage = () => {
  const navigate = useNavigate();
  const { login, register, setUser, setToken } = useAuth();
  const [selectedRole, setSelectedRole] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [registerData, setRegisterData] = useState({ name: '', email: '', admissionNo: '' });
  const [generatedCredentials, setGeneratedCredentials] = useState(null);
  const [showSplash, setShowSplash] = useState(false);
  const [trainerEmail, setTrainerEmail] = useState('');
  const [trainerPassword, setTrainerPassword] = useState('');
  const [trainerLoading, setTrainerLoading] = useState(false);

  const roles = [
    {
      id: 'student',
      title: 'Student',
      description: 'Begin your AI Learning Journey',
      icon: GraduationCap,
      color: 'indigo',
      defaultEmail: 'student@test.com',
      defaultPassword: 'student123',
    },
    {
      id: 'teacher',
      title: 'Trainer',
      description: 'Guide and Mentor Students',
      icon: Users,
      color: 'emerald',
      defaultEmail: 'teacher@test.com',
      defaultPassword: 'teacher123',
    },
    {
      id: 'admin',
      title: 'Enrichment Center Owner',
      description: 'Manage Curriculum and Platform',
      icon: Shield,
      color: 'purple',
      defaultEmail: 'admin@test.com',
      defaultPassword: 'admin123',
    },
  ];

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    if (role.id === 'admin') {
      setEmail(role.defaultEmail);
      setPassword(role.defaultPassword);
    }
  };

  const handleRegister = (e) => {
    e.preventDefault();
    const { username, password: pwd } = register(
      registerData.name,
      registerData.email,
      registerData.admissionNo,
      selectedRole.id
    );
    setGeneratedCredentials({ username, password: pwd });
    setIsRegistered(true);
    setEmail(username);
    setPassword(pwd);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(email, password, selectedRole.id);
    if (result.success) {
      setShowSplash(true);
      setTimeout(() => {
        setShowSplash(false);
        toast.success(`Welcome, ${selectedRole.title}!`);
        if (selectedRole.id === 'student') {
          // Only go to onboarding if they haven't completed it before
          if (result.user?.isNewUser) {
            navigate('/onboarding');
          } else {
            navigate('/student/dashboard');
          }
        } else if (selectedRole.id === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/teacher/dashboard');
        }
      }, 2500);

    } else {
      toast.error(result.error);
    }
    setLoading(false);
  };


const handleTrainerLogin = async (e) => {
    e.preventDefault();
    setTrainerLoading(true);
    try {
      const res = await API.auth.teacherLogin(trainerEmail, trainerPassword);
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Login failed');
      
     localStorage.setItem('accessToken', json.data.accessToken);
      localStorage.setItem('refreshToken', json.data.refreshToken);
      const normalizedUser = { ...json.data.user, role: json.data.user.role?.toLowerCase() };
      localStorage.setItem('user', JSON.stringify(normalizedUser));
      setUser(normalizedUser);
      setToken(json.data.accessToken);
      toast.success(`Welcome, ${json.data.user.name}!`);
      navigate('/teacher/dashboard');
    } catch (err) {
      toast.error(err.message || 'Invalid credentials');
    }
    setTrainerLoading(false);
  };

  const handleBack = () => {
    setSelectedRole(null);
    setIsRegistered(false);
    setShowLoginForm(false);
    setGeneratedCredentials(null);
    setEmail('');
    setPassword('');
  };

  const renderRightContent = () => {

    // SPLASH SCREEN
    if (showSplash) {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-16 gap-6"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
            className="w-16 h-16 rounded-full border-4 border-indigo-200 border-t-indigo-600"
          />
          <div className="text-center">
            <h3 className="text-2xl font-bold text-slate-900">Loading your dashboard...</h3>
            <p className="text-slate-500 mt-1">Welcome, {selectedRole?.title}!</p>
          </div>
        </motion.div>
      );
    }

    // ROLE SELECTION SCREEN
    if (!selectedRole) {
      return (
        <>
          <div className="space-y-4">
            {roles.map((role, index) => {
              const Icon = role.icon;
              return (
                <motion.button
                  key={role.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => handleRoleSelect(role)}
                  className={`w-full p-6 bg-white rounded-2xl border-2 border-slate-200 hover:border-${role.color}-400 hover:shadow-lg transition-all text-left`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-14 h-14 rounded-xl bg-${role.color}-50 flex items-center justify-center`}>
                      <Icon className={`w-7 h-7 text-${role.color}-600`} />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold">{role.title}</h3>
                      <p className="text-sm text-slate-600">{role.description}</p>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="flex flex-col items-center mt-6 pt-6 border-t border-slate-200"
          >
            <img
              src={robo}
              alt="ETA Robotics"
              className="h-12 w-auto object-contain opacity-80 hover:opacity-100 transition-opacity"
            />
          </motion.div>
        </>
      );
    }

   // TRAINER LOGIN SCREEN
    if (selectedRole.id === 'teacher') {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm"
        >
          <button
            onClick={handleBack}
            className="text-sm text-slate-600 hover:text-slate-900 mb-6 flex items-center gap-1"
          >
            ← Back to role selection
          </button>
          <div className="flex items-center gap-3 mb-6">
            {React.createElement(selectedRole.icon, {
              className: `w-10 h-10 text-${selectedRole.color}-600`,
            })}
            <div>
              <h3 className="text-2xl font-semibold text-slate-900">Trainer Login</h3>
              <p className="text-sm text-slate-500">Sign in with your trainer credentials</p>
            </div>
          </div>
          <form onSubmit={handleTrainerLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
              <input
                type="email"
                value={trainerEmail}
                onChange={(e) => setTrainerEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 bg-slate-50/50 transition-all"
                placeholder="Enter your email"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
              <input
                type="password"
                value={trainerPassword}
                onChange={(e) => setTrainerPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 bg-slate-50/50 transition-all"
                placeholder="Enter your password"
                required
              />
            </div>
            <button
              type="submit"
              disabled={trainerLoading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-200 rounded-full px-8 py-4 font-semibold transition-all transform hover:-translate-y-0.5 disabled:opacity-50"
            >
              {trainerLoading ? 'Signing in...' : 'Login'}
            </button>
          </form>
        </motion.div>
      );
    }

    // REGISTER SCREEN (student only)
    if (selectedRole.id === 'student' && !isRegistered && !showLoginForm) {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm"
        >
          <button
            onClick={handleBack}
            className="text-sm text-slate-600 hover:text-slate-900 mb-6 flex items-center gap-1"
          >
            ← Back to role selection
          </button>
          <div className="flex items-center gap-3 mb-6">
            {React.createElement(selectedRole.icon, {
              className: `w-10 h-10 text-${selectedRole.color}-600`,
            })}
            <div>
              <h3 className="text-2xl font-semibold text-slate-900">{selectedRole.title} Register</h3>
              <p className="text-sm text-slate-500">Create your account to get started</p>
            </div>
          </div>
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
              <input
                type="text"
                value={registerData.name}
                onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 bg-slate-50/50 transition-all"
                placeholder="Enter your full name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
              <input
                type="email"
                value={registerData.email}
                onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 bg-slate-50/50 transition-all"
                placeholder="Enter your email"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Admission No.</label>
              <input
                type="text"
                value={registerData.admissionNo}
                onChange={(e) => setRegisterData({ ...registerData, admissionNo: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 bg-slate-50/50 transition-all"
                placeholder="Enter your admission number"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 rounded-full px-8 py-4 font-semibold transition-all transform hover:-translate-y-0.5"
            >
              Register & Get Credentials
            </button>
          </form>
          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{' '}
            <button
              onClick={() => setShowLoginForm(true)}
              className="text-indigo-600 font-semibold hover:underline"
            >
              Login here
            </button>
          </p>
        </motion.div>
      );
    }

    // LOGIN SCREEN
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm"
      >
        <button
          onClick={handleBack}
          className="text-sm text-slate-600 hover:text-slate-900 mb-6 flex items-center gap-1"
        >
          ← Back to role selection
        </button>
        <div className="flex items-center gap-3 mb-6">
          {React.createElement(selectedRole.icon, {
            className: `w-10 h-10 text-${selectedRole.color}-600`,
          })}
          <div>
            <h3 className="text-2xl font-semibold text-slate-900">{selectedRole.title} Login</h3>
            <p className="text-sm text-slate-600">{selectedRole.description}</p>
          </div>
        </div>

        {generatedCredentials && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4"
          >
            <p className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-2">✅ Registration Successful! Your credentials:</p>
            <p className="text-sm text-green-800"><strong>Username:</strong> {generatedCredentials.username}</p>
            <p className="text-sm text-green-800"><strong>Password:</strong> {generatedCredentials.password}</p>
            <p className="text-xs text-green-600 mt-2">Please save these for future logins.</p>
          </motion.div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Username</label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 bg-slate-50/50 transition-all"
              placeholder="Enter your username"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 bg-slate-50/50 transition-all"
              placeholder="Enter your password"
              required
            />
          </div>

          {selectedRole.id === 'admin' && (
            <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-3 text-sm text-indigo-700">
              <strong>Demo credentials:</strong><br />
              Username: {selectedRole.defaultEmail}<br />
              Password: {selectedRole.defaultPassword}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 rounded-full px-8 py-4 font-semibold transition-all transform hover:-translate-y-0.5 disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {/* Toggle to register if they don't have credentials yet */}
        {showLoginForm && (
          <p className="text-center text-sm text-slate-500 mt-6">
            New here?{' '}
            <button
              onClick={() => setShowLoginForm(false)}
              className="text-indigo-600 font-semibold hover:underline"
            >
              Register instead
            </button>
          </p>
        )}
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col">

      {/* ── TOP BANNER ───────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full flex items-center justify-center gap-4 py-3 px-6"
        style={{
          background: '#0d1117',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <motion.img
          src={logo}
          alt="Logo"
          className="h-10 sm:h-12 w-auto object-contain"
          style={{ filter: 'brightness(0) invert(1)' }}
        />
        <span className="hidden sm:block w-px h-5 bg-white/30" />
        <span className="hidden sm:block text-sm text-white font-medium">
          Where Learning Meets Imagination
        </span>
      </motion.div>

      {/* Two-column grid */}
      <div className="flex-1 grid sm:grid-cols-2">

        {/* LEFT SIDE */}
        <div className="relative bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 overflow-hidden hidden sm:flex items-center justify-center">
          <div className="absolute inset-0 bg-black/10" />
          <motion.div
            className="absolute top-20 left-20 w-32 h-32 bg-white/10 rounded-full blur-xl"
            animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          />
          <motion.div
            className="absolute bottom-20 right-20 w-40 h-40 bg-white/10 rounded-full blur-xl"
            animate={{ scale: [1.2, 1, 1.2], rotate: [360, 180, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
          />

          <div className="relative z-10 text-center text-white px-4 sm:px-6 md:px-8 max-w-lg w-full flex flex-col items-center justify-center gap-3 sm:gap-4 md:gap-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="flex flex-col items-center"
            >
              <div className="flex items-center justify-center gap-3">
                <div className="relative w-6 h-6">
                  <motion.div
                    className="absolute w-2 h-2 rounded-full bg-yellow-300"
                    style={{ top: '50%', left: '50%', marginTop: -4, marginLeft: -4 }}
                    animate={{ rotate: 360, x: [10, -10, 10], y: [-10, 10, -10] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
                  />
                  <motion.div
                    className="absolute w-1.5 h-1.5 rounded-full bg-orange-400"
                    style={{ top: '50%', left: '50%', marginTop: -3, marginLeft: -3 }}
                    animate={{ rotate: -360, x: [-8, 8, -8], y: [8, -8, 8] }}
                    transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
                  />
                </div>
                <motion.span
                  className="text-3xl sm:text-4xl md:text-6xl font-bold tracking-tight select-none"
                  style={{
                    background: 'linear-gradient(90deg, #fca5a5 0%, #fb923c 25%, #ef4444 50%, #fb923c 75%, #fca5a5 100%)',
                    backgroundSize: '200% auto',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                  animate={{ backgroundPosition: ['0% center', '200% center'], y: [0, -10, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                >
                  FunwitAI
                </motion.span>
              </div>
              <p className="text-sm sm:text-base md:text-xl text-white/90 leading-relaxed mt-3">
                1000+ AI Projects MOE Aligned Experiential AI Learning.
                Real AI Projects. Real World Impact.
              </p>
            </motion.div>

            <div className="grid grid-cols-2 gap-3 w-full mt-2">
              {[
                { icon: GraduationCap, label: 'Students Enrolled', value: '1,200+', delay: 0.2 },
                { icon: Users, label: 'Expert Trainers', value: '48', delay: 0.3 },
                { icon: Rocket, label: 'AI Projects', value: '100+', delay: 0.4 },
                { icon: BookOpen, label: 'Years of Impact', value: '3+', delay: 0.5 },
              ].map(({ icon: Icon, label, value, delay }) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, scale: 0.85, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay, duration: 0.5, ease: 'easeOut' }}
                  whileHover={{ scale: 1.04, y: -2 }}
                  className="bg-white/15 backdrop-blur-sm border border-white/25 rounded-2xl p-2 sm:p-3 md:p-4 flex flex-col items-center gap-1 sm:gap-2 cursor-default"
                >
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="text-base sm:text-xl md:text-2xl font-bold text-white leading-none">{value}</div>
                  <div className="text-[10px] sm:text-xs text-white/75 font-medium text-center leading-tight">{label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="flex items-center justify-center p-4 sm:p-6 md:p-8 bg-slate-50">
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="w-full max-w-md"
          >
            {!showSplash && (
              <div className="mb-8">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 mb-2">
                  {isRegistered ? 'Welcome Back' : 'Welcome'}
                </h2>
                <p className="text-lg text-slate-600">
                  {!selectedRole ? 'Select your role to continue' : ''}
                </p>
              </div>
            )}
            {renderRightContent()}
          </motion.div>
        </div>

      </div>
    </div>
  );
};

export default WelcomePage;