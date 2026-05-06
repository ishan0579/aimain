import { API } from '../lib/api';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquareText,
  Star,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronDown,
  Trophy,
  Target,
  TrendingUp,
  BarChart3,
  BookOpen,
  Lightbulb,
  AlertTriangle,
  ThumbsUp,
  CalendarDays,
  Zap,
  Award,
  Brain,
} from 'lucide-react';

// ─── Data ────────────────────────────────────────────────────────
const FEEDBACK_DATA = [
  {
    id: 1,
    testTitle: 'Introduction to Machine Learning',
    subject: 'Artificial Intelligence',
    date: '2024-12-18',
    score: 88,
    maxScore: 100,
    timeTaken: '42 min',
    totalQuestions: 20,
    correct: 18,
    incorrect: 2,
    skipped: 0,
    rating: 5,
    difficulty: 'Intermediate',
    tag: 'AI Fundamentals',
    overallFeedback:
      'Excellent performance! You demonstrated a strong understanding of supervised and unsupervised learning concepts. Your answers on neural network architecture were particularly impressive.',
    strengths: [
      'Strong grasp of supervised learning models',
      'Accurate identification of overfitting vs underfitting',
      'Correct application of gradient descent concepts',
    ],
    improvements: [
      'Review reinforcement learning reward functions',
      'Practice more on regularisation techniques (L1 vs L2)',
    ],
    teacherNote:
      'Alex, you are on the right track! Keep exploring real-world ML datasets to solidify these concepts.',
    questions: [
      { no: 1, topic: 'Supervised Learning', status: 'correct', marks: 5, maxMarks: 5, feedback: 'Perfect answer covering all key aspects.' },
      { no: 2, topic: 'Neural Networks', status: 'correct', marks: 5, maxMarks: 5, feedback: 'Great explanation of forward propagation.' },
      { no: 3, topic: 'Reinforcement Learning', status: 'incorrect', marks: 0, maxMarks: 5, feedback: 'Confused reward shaping with policy gradient. Revisit the Bellman equation.' },
      { no: 4, topic: 'Overfitting', status: 'correct', marks: 4, maxMarks: 5, feedback: 'Good but missed mentioning cross-validation as a prevention strategy.' },
      { no: 5, topic: 'Gradient Descent', status: 'correct', marks: 5, maxMarks: 5, feedback: 'Excellent! Covered learning rate and convergence clearly.' },
    ],
  },
  {
    id: 2,
    testTitle: 'Python Data Structures & Algorithms',
    subject: 'Computer Science',
    date: '2024-12-10',
    score: 72,
    maxScore: 100,
    timeTaken: '55 min',
    totalQuestions: 20,
    correct: 14,
    incorrect: 4,
    skipped: 2,
    rating: 3,
    difficulty: 'Advanced',
    tag: 'Programming',
    overallFeedback:
      'Decent attempt on a challenging paper. You showed competency in linear data structures but struggled with tree traversal and dynamic programming.',
    strengths: [
      'Good understanding of arrays and linked lists',
      'Correct implementation of stack and queue operations',
      'Solid knowledge of time complexity for searching algorithms',
    ],
    improvements: [
      'Practice binary tree in-order, pre-order, and post-order traversal',
      'Work on dynamic programming: memoization and tabulation',
      'Revisit graph traversal algorithms (BFS / DFS)',
    ],
    teacherNote:
      "Don't get discouraged! Dynamic programming is tough. Try solving 2–3 DP problems on a coding platform daily.",
    questions: [
      { no: 1, topic: 'Arrays', status: 'correct', marks: 5, maxMarks: 5, feedback: 'Excellent handling of two-pointer technique.' },
      { no: 2, topic: 'Linked Lists', status: 'correct', marks: 5, maxMarks: 5, feedback: 'Accurate reversal algorithm.' },
      { no: 3, topic: 'Binary Trees', status: 'incorrect', marks: 0, maxMarks: 5, feedback: 'Traversal order was wrong. Revisit DFS recursion.' },
      { no: 4, topic: 'Dynamic Prog.', status: 'incorrect', marks: 1, maxMarks: 5, feedback: 'Partial credit for identifying subproblems but recurrence relation was incorrect.' },
      { no: 5, topic: 'Sorting', status: 'skipped', marks: 0, maxMarks: 5, feedback: 'Skipped. Practice merge sort and quick sort implementations.' },
    ],
  },
  {
    id: 3,
    testTitle: 'Web Development Basics',
    subject: 'Frontend Engineering',
    date: '2024-11-28',
    score: 95,
    maxScore: 100,
    timeTaken: '38 min',
    totalQuestions: 20,
    correct: 19,
    incorrect: 1,
    skipped: 0,
    rating: 5,
    difficulty: 'Beginner',
    tag: 'Web Dev',
    overallFeedback:
      'Outstanding! Near-perfect score. You have a thorough understanding of HTML semantics, CSS box model, and JavaScript fundamentals.',
    strengths: [
      'Flawless HTML5 semantic element usage',
      'Perfect CSS specificity and cascade understanding',
      'Strong JavaScript event handling knowledge',
      'Good grasp of responsive design principles',
    ],
    improvements: ['Dive deeper into CSS animations and keyframes for polish'],
    teacherNote: 'Exceptional work, Alex! You are ready to tackle React and modern frontend frameworks.',
    questions: [
      { no: 1, topic: 'HTML Semantics', status: 'correct', marks: 5, maxMarks: 5, feedback: 'Perfectly identified semantic elements and their accessibility roles.' },
      { no: 2, topic: 'CSS Box Model', status: 'correct', marks: 5, maxMarks: 5, feedback: 'Complete and accurate answer.' },
      { no: 3, topic: 'JavaScript DOM', status: 'correct', marks: 5, maxMarks: 5, feedback: 'Great event delegation explanation.' },
      { no: 4, topic: 'Responsive Design', status: 'incorrect', marks: 3, maxMarks: 5, feedback: 'Missed mentioning fluid grids. Media queries were correct.' },
      { no: 5, topic: 'CSS Animations', status: 'correct', marks: 5, maxMarks: 5, feedback: 'Good but could elaborate on performance considerations.' },
    ],
  },
  {
    id: 4,
    testTitle: 'Database Management Systems',
    subject: 'Backend Engineering',
    date: '2024-11-14',
    score: 61,
    maxScore: 100,
    timeTaken: '60 min',
    totalQuestions: 20,
    correct: 12,
    incorrect: 6,
    skipped: 2,
    rating: 2,
    difficulty: 'Advanced',
    tag: 'Databases',
    overallFeedback:
      'You have foundational SQL knowledge but struggled with normalization and indexing strategies. Transaction management concepts need significant revision.',
    strengths: [
      'Basic SELECT, JOIN, and GROUP BY queries',
      'Understanding of primary and foreign key relationships',
    ],
    improvements: [
      'Study database normalization forms (1NF → BCNF) with examples',
      'Revise ACID properties and transaction isolation levels',
      'Practice query optimisation and indexing strategies',
    ],
    teacherNote:
      'Spend dedicated time on ERD diagrams and normalization exercises. I have shared additional resources in the portal.',
    questions: [
      { no: 1, topic: 'SQL Joins', status: 'correct', marks: 5, maxMarks: 5, feedback: 'Correct use of INNER and LEFT JOIN.' },
      { no: 2, topic: 'Normalization', status: 'incorrect', marks: 1, maxMarks: 5, feedback: 'Confused 2NF and 3NF. Partial dependency definition was wrong.' },
      { no: 3, topic: 'Transactions', status: 'incorrect', marks: 0, maxMarks: 5, feedback: 'ACID properties were listed but not explained correctly.' },
      { no: 4, topic: 'Indexing', status: 'skipped', marks: 0, maxMarks: 5, feedback: 'Skipped. B-tree and hash index differences are important.' },
      { no: 5, topic: 'ER Diagrams', status: 'correct', marks: 4, maxMarks: 5, feedback: 'Good diagram but cardinality notation had minor errors.' },
    ],
  },
];

// ─── Helpers ─────────────────────────────────────────────────────
const getScoreTheme = (score) => {
  if (score >= 85) return { text: 'text-emerald-400', stroke: '#10b981', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', label: 'Excellent', labelColor: 'text-emerald-400' };
  if (score >= 65) return { text: 'text-amber-400', stroke: '#f59e0b', bg: 'bg-amber-500/10', border: 'border-amber-500/20', label: 'Good', labelColor: 'text-amber-400' };
  return { text: 'text-rose-400', stroke: '#f43f5e', bg: 'bg-rose-500/10', border: 'border-rose-500/20', label: 'Needs Work', labelColor: 'text-rose-400' };
};

const getDifficultyStyle = (d) => ({
  Beginner: { cls: 'bg-sky-500/10 text-sky-400 border-sky-500/20', dot: 'bg-sky-400' },
  Intermediate: { cls: 'bg-violet-500/10 text-violet-400 border-violet-500/20', dot: 'bg-violet-400' },
  Advanced: { cls: 'bg-rose-500/10 text-rose-400 border-rose-500/20', dot: 'bg-rose-400' },
}[d] || { cls: 'bg-slate-500/10 text-slate-400 border-slate-500/20', dot: 'bg-slate-400' });

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// ─── Star Rating ─────────────────────────────────────────────────
const StarRating = ({ rating }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map(s => (
      <Star key={s} className={`w-3 h-3 ${s <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-700'}`} />
    ))}
  </div>
);

// ─── Score Ring ───────────────────────────────────────────────────
const ScoreRing = ({ score, size = 76 }) => {
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const st = getScoreTheme(score);

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" style={{ display: 'block' }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.05)" strokeWidth={7} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r}
          stroke={st.stroke} strokeWidth={7} fill="none"
          strokeDasharray={`${dash} ${circ - dash}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1.2s cubic-bezier(0.34,1.56,0.64,1)', filter: `drop-shadow(0 0 8px ${st.stroke}55)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-lg font-black leading-none tabular-nums ${st.text}`}>{score}</span>
        <span className="text-[9px] text-slate-600 font-medium tracking-wide">/100</span>
      </div>
    </div>
  );
};

// ─── Summary Stat Card ────────────────────────────────────────────
const StatCard = ({ icon: Icon, label, value, color, delay, isDark }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
    className={`rounded-2xl p-4 border flex items-center gap-3 ${isDark ? 'bg-slate-900/70 border-white/5' : 'bg-white border-slate-200'
      }`}
    style={{ boxShadow: isDark ? '0 4px 24px rgba(0,0,0,0.3)' : '0 2px 16px rgba(0,0,0,0.05)' }}
  >
    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
      style={{ background: `${color}18` }}>
      <Icon className="w-5 h-5" style={{ color }} />
    </div>
    <div>
      <p className="text-xl font-black leading-none" style={{ color }}>{value}</p>
      <p className={`text-[11px] mt-0.5 font-medium ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{label}</p>
    </div>
  </motion.div>
);

// ─── Question Row ─────────────────────────────────────────────────
const QuestionRow = ({ q, isDark }) => {
  const status = q.status || 'correct';
  const statusConfig = {
    correct: { icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />, bg: isDark ? 'bg-emerald-500/8 border-emerald-500/15' : 'bg-emerald-50 border-emerald-100', mark: isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-100 text-emerald-600' },
    incorrect: { icon: <XCircle className="w-4 h-4 text-rose-400" />, bg: isDark ? 'bg-rose-500/8 border-rose-500/15' : 'bg-rose-50 border-rose-100', mark: isDark ? 'bg-rose-500/15 text-rose-400' : 'bg-rose-100 text-rose-600' },
    skipped: { icon: <AlertTriangle className="w-4 h-4 text-amber-400" />, bg: isDark ? 'bg-amber-500/8 border-amber-500/15' : 'bg-amber-50 border-amber-100', mark: isDark ? 'bg-amber-500/15 text-amber-400' : 'bg-amber-100 text-amber-600' },
  }[status] || { icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />, bg: isDark ? 'bg-emerald-500/8 border-emerald-500/15' : 'bg-emerald-50 border-emerald-100', mark: isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-100 text-emerald-600' };

  return (
    <div className={`flex items-start gap-3 rounded-xl p-3.5 border ${statusConfig.bg} transition-all`}>
      <div className="flex-shrink-0 mt-0.5">{statusConfig.icon}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-800'}`}>
            Q{q.no} — {q.topic}
          </span>
          <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded-full flex-shrink-0 ${statusConfig.mark}`}>
            {q.marks}/{q.maxMarks}
          </span>
        </div>
        <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{q.feedback}</p>
      </div>
    </div>
  );
};

// ─── Expanded Detail ──────────────────────────────────────────────
const FeedbackDetail = ({ item, isDark }) => (
  <motion.div
    initial={{ opacity: 0, height: 0 }}
    animate={{ opacity: 1, height: 'auto' }}
    exit={{ opacity: 0, height: 0 }}
    transition={{ duration: 0.38, ease: [0.23, 1, 0.32, 1] }}
    className="overflow-hidden"
  >
    <div className={`border-t px-5 pb-5 pt-4 space-y-5 ${isDark ? 'border-white/5' : 'border-slate-100'}`}>

      {/* Quick stats */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: 'Correct', value: item.correct, color: '#10b981', icon: CheckCircle2 },
          { label: 'Incorrect', value: item.incorrect, color: '#f43f5e', icon: XCircle },
          { label: 'Skipped', value: item.skipped, color: '#f59e0b', icon: AlertTriangle },
          { label: 'Time', value: item.timeTaken, color: '#38bdf8', icon: Clock },
        ].map(s => (
          <div key={s.label} className={`rounded-xl p-3 text-center border ${isDark ? 'bg-slate-800/50 border-white/5' : 'bg-slate-50 border-slate-200'}`}>
            <p className="text-base font-black" style={{ color: s.color }}>{s.value}</p>
            <p className={`text-[10px] font-medium mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Overall feedback */}
      <div className={`rounded-2xl p-4 border ${isDark ? 'bg-indigo-500/6 border-indigo-500/15' : 'bg-indigo-50 border-indigo-100'}`}>
        <div className="flex items-center gap-2 mb-2.5">
          <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${isDark ? 'bg-indigo-500/20' : 'bg-indigo-100'}`}>
            <Lightbulb className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <span className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
            Overall Feedback
          </span>
        </div>
        <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{item.overallFeedback}</p>
      </div>

      {/* Strengths & Improvements */}
      <div className="grid sm:grid-cols-2 gap-3">
        <div className={`rounded-2xl p-4 border ${isDark ? 'bg-emerald-500/6 border-emerald-500/15' : 'bg-emerald-50 border-emerald-100'}`}>
          <div className="flex items-center gap-2 mb-3">
            <ThumbsUp className="w-3.5 h-3.5 text-emerald-400" />
            <span className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>Strengths</span>
          </div>
          <ul className="space-y-2">
            {item.strengths.map((s, i) => (
              <li key={i} className={`text-xs flex items-start gap-2 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </div>

        <div className={`rounded-2xl p-4 border ${isDark ? 'bg-amber-500/6 border-amber-500/15' : 'bg-amber-50 border-amber-100'}`}>
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
            <span className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>Improve</span>
          </div>
          <ul className="space-y-2">
            {item.improvements.map((s, i) => (
              <li key={i} className={`text-xs flex items-start gap-2 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Teacher note */}
      <div className={`rounded-2xl p-4 border flex gap-3 ${isDark ? 'bg-purple-500/6 border-purple-500/15' : 'bg-purple-50 border-purple-100'}`}>
        <div className={`w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center text-sm font-black ${isDark ? 'bg-purple-500/20 text-purple-300' : 'bg-purple-200 text-purple-700'}`}>
          T
        </div>
        <div>
          <p className={`text-[11px] font-bold uppercase tracking-widest mb-1.5 ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
            Teacher's Note
          </p>
          <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{item.teacherNote}</p>
        </div>
      </div>

      {/* Question breakdown */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
          <span className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
            Question Breakdown
          </span>
        </div>
        <div className="space-y-2">
          {item.questions.map(q => <QuestionRow key={q.no} q={q} isDark={isDark} />)}
        </div>
      </div>

    </div>
  </motion.div>
);

// ─── Feedback Card ────────────────────────────────────────────────
const FeedbackCard = ({ item, isDark, index }) => {
  const [open, setOpen] = useState(false);
  const st = getScoreTheme(item.score);
  const diff = getDifficultyStyle(item.difficulty);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
      className={`rounded-2xl border overflow-hidden transition-all duration-300 ${isDark
        ? 'bg-slate-900/60 border-white/5 hover:border-white/10'
        : 'bg-white border-slate-200 hover:border-slate-300'
        }`}
      style={{ boxShadow: isDark ? '0 4px 32px rgba(0,0,0,0.35)' : '0 2px 20px rgba(0,0,0,0.06)' }}
    >
      {/* Colored top accent */}
      <div className="h-0.5" style={{ background: `linear-gradient(90deg, ${st.stroke}, transparent 70%)` }} />

      {/* Header — clickable */}
      <button onClick={() => setOpen(p => !p)} className="w-full text-left">
        <div className={`flex items-center gap-4 px-5 py-4 transition-colors ${isDark ? 'hover:bg-white/[0.015]' : 'hover:bg-slate-50/70'
          }`}>

          <ScoreRing score={item.score} size={72} />

          <div className="flex-1 min-w-0">
            {/* Title row */}
            <div className="flex items-start justify-between gap-3 mb-1.5">
              <div className="min-w-0">
                <h3 className={`text-sm font-bold leading-snug truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {item.testTitle}
                </h3>
                <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>{item.subject}</p>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${diff.cls}`}>
                  {item.difficulty}
                </span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-500'
                  }`}>
                  {item.tag}
                </span>
              </div>
            </div>

            {/* Meta */}
            <div className="flex items-center gap-3 flex-wrap mb-2.5">
              <span className={`flex items-center gap-1 text-[11px] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                <CalendarDays className="w-3 h-3" /> {formatDate(item.date)}
              </span>
              <span className={`flex items-center gap-1 text-[11px] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                <Clock className="w-3 h-3" /> {item.timeTaken}
              </span>
              <span className={`flex items-center gap-1 text-[11px] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                <BookOpen className="w-3 h-3" /> {item.totalQuestions} Qs
              </span>
              <StarRating rating={item.rating} />
              <span className={`text-[11px] font-semibold ${st.labelColor}`}>{st.label}</span>
            </div>

            {/* Progress bar */}
            <div className={`h-1 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${item.score}%` }}
                transition={{ delay: index * 0.08 + 0.3, duration: 1, ease: [0.23, 1, 0.32, 1] }}
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${st.stroke}, ${st.stroke}bb)` }}
              />
            </div>
          </div>

          {/* Chevron */}
          <motion.div
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.25 }}
            className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center ${isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-500'
              }`}
          >
            <ChevronDown className="w-4 h-4" />
          </motion.div>
        </div>
      </button>

      <AnimatePresence>
        {open && <FeedbackDetail item={item} isDark={isDark} />}
      </AnimatePresence>
    </motion.div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────
const FeedbackPage = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFeedback = async () => {
    try {
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
      const classId = user?.profile?.classId || storedUser?.profile?.classId;
      const schoolId = user?.profile?.schoolId || storedUser?.profile?.schoolId;

      const res = await API.student.getProjects(classId, schoolId);
      const json = await res.json();
      if (!json.success) return;

      const projects = json.data?.projects || [];

      const submittedProjects = projects.filter(p => {
        const status = String(p.status || '').toLowerCase();
        return (
          status === 'completed' ||
          status === 'submitted' ||
          status === 'reviewed' ||
          status === 'graded' ||
          p.teacherFeedback ||
          p.feedback ||
          p.score != null
        );
      });

      const feedbackResults = await Promise.allSettled(
        submittedProjects.map(async (p) => {
          let evaluation = null;
          let feedbackForm = null;

          // Fetch teacher evaluation (scores per rubric + feedback)
          try {
            const evalRes = await API.student.getProjectEvaluation(p.id);
            const evalJson = await evalRes.json();
            if (evalJson.success) {
              evaluation = evalJson.data?.evaluation || evalJson.data || null;
            }
          } catch (e) {
            console.warn('No evaluation found for project', p.id);
          }

          // Fetch student-submitted feedback form
          try {
            const formRes = await API.student.getProjectFeedbackForm(p.id);
            const formJson = await formRes.json();
            if (formJson.success) {
              feedbackForm = formJson.data?.feedback || formJson.data || null;
            }
          } catch (e) {
            console.warn('No feedback form found for project', p.id);
          }

          // Build rubric questions from evaluation
          const rubricQuestions = [];
          if (evaluation) {
            const rubricMap = [
              { key: 'scoreClarity', no: 'R1', topic: 'Video Clarity', max: 10 },
              { key: 'scoreExecution', no: 'R2', topic: 'Execution', max: 10 },
              { key: 'scoreCreativity', no: 'R3', topic: 'Creativity', max: 10 },
              { key: 'scorePdfClarity', no: 'R4', topic: 'PDF Documentation', max: 10 },
            ];
            rubricMap.forEach(({ key, no, topic, max }) => {
              // check both evaluation and p (project) for score fields
              const val = evaluation[key] ?? p[key];
              if (val !== undefined && val !== null) {
                rubricQuestions.push({
                  no,
                  topic,
                  status: val >= max * 0.6 ? 'correct' : 'incorrect',
                  marks: val,
                  maxMarks: max,
                  feedback: evaluation[`${key}Feedback`] || evaluation.teacherFeedback || '',
                });
              }
            });
          }

          // Build student-answered feedback questions
          const answers = feedbackForm?.answers || feedbackForm?.responses || [];
          const studentFeedbackQuestions = answers.map((a, i) => ({
            no: i + 1,
            topic: a.question || `Session Feedback Q${i + 1}`,
            status: 'correct',
            marks: '-',
            maxMarks: '-',
            feedback: a.answer || 'No response provided.',
          }));

          // Resolve teacher feedback text — check multiple possible field names
          const teacherFeedbackText =
            evaluation?.feedbackPositive
              ? `${evaluation.feedbackPositive}${evaluation.feedbackProTip ? ' — Pro Tip: ' + evaluation.feedbackProTip : ''}`
              : evaluation?.teacherFeedback ||
              evaluation?.feedback ||
              evaluation?.comments ||
              p.teacherFeedback ||
              p.feedback ||
              'Your project has been submitted and is awaiting teacher review.';

          // Resolve strengths/improvements from evaluation
          const strengths = evaluation?.strengths
            ? (Array.isArray(evaluation.strengths) ? evaluation.strengths : [evaluation.strengths])
            : [];
          const improvements = evaluation?.improvements || evaluation?.areasOfImprovement
            ? (Array.isArray(evaluation?.improvements || evaluation?.areasOfImprovement)
              ? (evaluation?.improvements || evaluation?.areasOfImprovement)
              : [evaluation?.improvements || evaluation?.areasOfImprovement])
            : [];

          // Resolve score — prefer evaluation score, fallback to project score
          const rawScore = evaluation?.score ?? evaluation?.totalScore ?? evaluation?.averageScore ?? p.score ?? p.totalScore ?? null;
          const score = rawScore != null ? Number(rawScore) : 0;

          return {
            id: p.id,
            testTitle: p.title,
            subject: p.phase || 'Project',
            date: evaluation?.createdAt || evaluation?.updatedAt || p.reviewedAt || p.submittedAt || p.uploadedAt || p.updatedAt || new Date().toISOString(),
            score,
            maxScore: 100,
            timeTaken: p.durationHours ? `${p.durationHours} hr` : '—',
            totalQuestions: rubricQuestions.length + studentFeedbackQuestions.length,
            correct: rubricQuestions.filter(q => q.status === 'correct').length,
            incorrect: rubricQuestions.filter(q => q.status === 'incorrect').length,
            skipped: 0,
            rating: feedbackForm?.rating || evaluation?.rating || 5,
            difficulty: p.level || 'Beginner',
            tag: p.phase || 'AI',
            overallFeedback: teacherFeedbackText,
            strengths,
            improvements,
            teacherNote: teacherFeedbackText,
            questions: rubricQuestions.length > 0
              ? [...rubricQuestions, ...studentFeedbackQuestions]
              : studentFeedbackQuestions.length > 0
                ? studentFeedbackQuestions
                : [{ no: 1, topic: 'Submission', status: 'correct', marks: '-', maxMarks: '-', feedback: 'Project submitted and awaiting teacher review.' }],
          };
        })
      );

      const valid = feedbackResults
        .filter(r => r.status === 'fulfilled' && r.value !== null)
        .map(r => r.value);

      setFeedbackList(valid);
    } catch (err) {
      console.error('Error fetching feedback:', err);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchFeedback();
  }, [user]);

  if (loading) return (
    <div className={`flex items-center justify-center h-full ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="text-center">
        <div className="w-10 h-10 border-[3px] border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Loading feedback…</p>
      </div>
    </div>
  );

  const avg = feedbackList.length
    ? Math.round(feedbackList.reduce((a, b) => a + b.score, 0) / feedbackList.length)
    : 0;
  const best = feedbackList.length ? Math.max(...feedbackList.map(d => d.score)) : 0;
  const totalQs = feedbackList.reduce((a, b) => a + b.totalQuestions, 0);

  return (
    <div className={`min-h-full p-6 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      {/* Header — keep exactly as is */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-6"
      >
        <div className="flex items-center gap-3 mb-1">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? 'bg-indigo-500/15 border border-indigo-500/20' : 'bg-indigo-600 shadow-lg shadow-indigo-200'
            }`}>
            <Brain className={`w-5 h-5 ${isDark ? 'text-indigo-400' : 'text-white'}`} />
          </div>
          <div>
            <h1 className={`text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
              My Feedback
            </h1>
            <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
              Detailed review of all your submitted projects
            </p>
          </div>
        </div>
      </motion.div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <StatCard icon={Trophy} label="Projects Reviewed" value={feedbackList.length} color="#6366f1" delay={0.05} isDark={isDark} />
        <StatCard icon={Target} label="Average Score" value={`${avg}%`} color={avg >= 85 ? '#10b981' : avg >= 65 ? '#f59e0b' : '#f43f5e'} delay={0.1} isDark={isDark} />
        <StatCard icon={Zap} label="Best Score" value={`${best}%`} color="#f59e0b" delay={0.15} isDark={isDark} />
        <StatCard icon={BookOpen} label="Total Answers" value={totalQs} color="#38bdf8" delay={0.2} isDark={isDark} />
      </div>

      {/* Cards or empty state */}
      {feedbackList.length === 0 ? (
        <div className={`text-center py-20 rounded-2xl border ${isDark ? 'bg-slate-900/40 border-slate-800 text-slate-600' : 'bg-white border-slate-100 text-slate-400'}`}>
          <Brain className="w-10 h-10 mx-auto mb-3 opacity-20" />
          <p className="text-sm font-medium">No feedback submitted yet</p>
          <p className="text-xs mt-1 opacity-60">Complete and submit a project to see your feedback here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {feedbackList.map((item, i) => (
            <FeedbackCard key={item.id} item={item} isDark={isDark} index={i} />
          ))}
        </div>
      )}
    </div>
  );
};

export default FeedbackPage;