// import React, { useState, useEffect, useCallback, useRef } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { useAuth } from '../context/AuthContext';
// import {
//   Trophy, Clock, CheckCircle, ChevronRight, Award, Lock,
//   BookOpen, Target, Zap, ArrowLeft, RotateCcw, TrendingUp,
//   GraduationCap, FlaskConical, Rocket, Brain, History,
//   BarChart3, Medal, Star, Eye, Calendar, BadgeCheck,
//   CircleAlert, Sparkles, ChevronDown, ChevronUp,
//   AlertTriangle, XCircle, ShieldAlert, Flame, ThumbsUp,
//   TrendingDown, Hash, CheckCircle2, X, ArrowRight,
//   ListChecks, Lightbulb, Timer, MessageSquare, Send,
//   Smile, Frown, Meh, ThumbsDown, HelpCircle, BookMarked,
//   PenLine, CheckCheck, Info
// } from 'lucide-react';
// import { toast } from 'sonner';

// // ─────────────────────────────────────────────────────────────────────────────
// // DATA
// // ─────────────────────────────────────────────────────────────────────────────
// const ALL_ASSESSMENTS = [
//   {
//     id: 'assess-001',
//     title: 'AI Fundamentals',
//     subtitle: 'Core Concepts & Tools',
//     description: 'Test your foundational knowledge of Artificial Intelligence concepts, tools, and basic terminology.',
//     target: 'Grade 6 and above',
//     duration: '40 minutes',
//     passing_score: 70,
//     Icon: Brain,
//     color: 'indigo',
//     questions: [
//       { id:'q1',  question:"A self-driving car's AI identifies a stop sign in a photo. This is an example of:", options:["Generative AI","Image Classification","Reinforcement Learning","Text Summarization"], answer:"Image Classification" },
//       { id:'q2',  question:'To teach an AI to distinguish between a "cat" and a "dog," you must provide:', options:["A faster computer","Dictionary definitions","Many labeled pictures of cats and dogs","A set of if-then rules"], answer:"Many labeled pictures of cats and dogs" },
//       { id:'q3',  question:'The instruction you give to an AI like ChatGPT to generate a story is called a:', options:["Command","Function","Prompt","Variable"], answer:"Prompt" },
//       { id:'q4',  question:'A model trained only on red sports cars fails on a blue truck. This is a problem of:', options:["A slow algorithm","A biased or non-diverse training dataset","Insufficient RAM","A computer virus"], answer:"A biased or non-diverse training dataset" },
//       { id:'q5',  question:'Best tool for a student to build a first image classifier with no coding?', options:["Python with TensorFlow","Google's Teachable Machine","A Raspberry Pi","Visual Studio Code"], answer:"Google's Teachable Machine" },
//       { id:'q6',  question:'A "black box" AI model is one where:', options:["The computer casing is black","An AI has not been trained yet","We cannot understand or explain its reasoning","The dataset contains missing information"], answer:"We cannot understand or explain its reasoning" },
//       { id:'q7',  question:"An AI that predicts a house's price is performing:", options:["Classification","Regression","Clustering","Generation"], answer:"Regression" },
//       { id:'q8',  question:'The Python library Pandas is primarily used for:', options:["Creating 3D graphics","Building neural networks","Loading, cleaning, and analyzing data in tables","Generating images from text"], answer:"Loading, cleaning, and analyzing data in tables" },
//       { id:'q9',  question:'"Collaborative Filtering" is used to build:', options:["A movie recommendation engine","A spam filter","Self-driving car navigation","A medical diagnosis tool"], answer:"A movie recommendation engine" },
//       { id:'q10', question:'An "API" allows a Scratch project to:', options:["Run faster","Use a large pre-trained AI model","Store more files","Work offline"], answer:"Use a large pre-trained AI model" },
//     ]
//   },
//   {
//     id: 'assess-002',
//     title: 'Machine Learning',
//     subtitle: 'Algorithms & Techniques',
//     description: 'Dive deeper into machine learning principles, model training, evaluation techniques and Python libraries.',
//     target: 'Grade 7 and above',
//     duration: '40 minutes',
//     passing_score: 70,
//     Icon: FlaskConical,
//     color: 'violet',
//     questions: [
//       { id:'q11', question:'When a student uses model.fit() in Python, they are:', options:["Checking accuracy","Starting the model training process","Cleaning data","Saving the model"], answer:"Starting the model training process" },
//       { id:'q12', question:'Simple models are unreliable for predicting stocks because:', options:["They are too expensive","The stock market is complex and random","They require too much data","They only work in English"], answer:"The stock market is complex and random" },
//       { id:'q13', question:'An "unplugged" AI activity is one that:', options:["Uses an unplugged laptop","Teaches AI concepts without a computer","Is optional extra credit","Has not been tested yet"], answer:"Teaches AI concepts without a computer" },
//       { id:'q14', question:'A "False Negative" in a medical AI means:', options:["Healthy person told they are healthy","Healthy person told they are sick","Sick person told they are healthy","Sick person told they are sick"], answer:"Sick person told they are healthy" },
//       { id:'q15', question:'An AI learning to play a game by earning reward points is using:', options:["Supervised Learning","Rule-based system","Generative AI","Reinforcement Learning"], answer:"Reinforcement Learning" },
//       { id:'q16', question:'Scikit-learn is a powerful Python tool for:', options:["Creating websites","Editing images","Building classification and regression models","Generating music"], answer:"Building classification and regression models" },
//       { id:'q17', question:'The purpose of a train-test split is to:', options:["Train faster with less data","Back up the dataset","Evaluate on data the model has never seen","Train two models at once"], answer:"Evaluate on data the model has never seen" },
//       { id:'q18', question:'A Convolutional Neural Network (CNN) is best for:', options:["Analyzing images","Predicting stock prices","Understanding text","Controlling robots"], answer:"Analyzing images" },
//       { id:'q19', question:'In AI, "NLP" stands for:', options:["Neural Logic Programming","Non-Linear Prediction","Natural Language Processing","Network Layer Protocol"], answer:"Natural Language Processing" },
//       { id:'q20', question:'"Feature Engineering" is the process of:', options:["Designing app UI features","Creating new data columns to help the model","Adding more processing power","Selecting model settings"], answer:"Creating new data columns to help the model" },
//     ]
//   },
//   {
//     id: 'assess-003',
//     title: 'Advanced AI Topics',
//     subtitle: 'Ethics, Vision & Real-World AI',
//     description: 'Challenge yourself with AI ethics, computer vision, NLP, deepfakes, and advanced real-world applications.',
//     target: 'Grade 8 and above',
//     duration: '40 minutes',
//     passing_score: 70,
//     Icon: Rocket,
//     color: 'emerald',
//     questions: [
//       { id:'q21', question:'"Data" is best described as:', options:["The final answer to a problem","An expert's opinion","Raw facts and figures like numbers and words","Instructions given to a computer"], answer:"Raw facts and figures like numbers and words" },
//       { id:'q22', question:'In a Sign Language Trainer, consistent lighting is important for:', options:["Good dataset quality and model accuracy","Making the video look professional","Reducing processing power","Easier grading"], answer:"Good dataset quality and model accuracy" },
//       { id:'q23', question:'"Stylometry" is a form of:', options:["Generative AI","Pattern Recognition","Reinforcement Learning","Rule-based AI"], answer:"Pattern Recognition" },
//       { id:'q24', question:'A "human-in-the-loop" system means:', options:["The AI acts like a human","A human verifies the AI's work and handles exceptions","Humans are a source of error","The AI is in a robot"], answer:"A human verifies the AI's work and handles exceptions" },
//       { id:'q25', question:'A Regression model is used to answer:', options:["Is this email spam?","Which bird species is this?","How much will this house sell for?","What to write next in a story?"], answer:"How much will this house sell for?" },
//       { id:'q26', question:'Best tool for a chatbot that remembers your name:', options:["Teachable Machine","Python with Scikit-learn","Midjourney","Voiceflow or Botpress"], answer:"Voiceflow or Botpress" },
//       { id:'q27', question:'The main risk of a Deepfake is:', options:["Copyright issues","Spreading misinformation with fake videos","Using too much storage","Slowing the internet"], answer:"Spreading misinformation with fake videos" },
//       { id:'q28', question:'An AI describes an image as "lonely" because:', options:["It has real feelings","The file is corrupted","It learned statistical associations from text data","It was a random guess"], answer:"It learned statistical associations from text data" },
//       { id:'q29', question:'The most important skill in the AI lab is:', options:["Typing quickly","Resilience and systematic debugging","Memorizing Python commands","Working alone"], answer:"Resilience and systematic debugging" },
//       { id:'q30', question:'Data is the foundation of AI because:', options:["Computers need electricity","AI learns patterns from labeled examples","Programming requires logic","Hardware needs software"], answer:"AI learns patterns from labeled examples" },
//     ]
//   }
// ];

// const STORAGE_KEY    = (id) => `assessments_${id}`;
// const HISTORY_KEY    = (id) => `assess_history_${id}`;
// const FEEDBACK_KEY   = (id) => `assess_feedback_${id}`;

// // ─────────────────────────────────────────────────────────────────────────────
// // HELPERS
// // ─────────────────────────────────────────────────────────────────────────────
// const colorTokens = {
//   indigo:  { ring:'ring-indigo-400',  border:'border-indigo-200',  bg:'bg-indigo-50',  text:'text-indigo-600',  pill:'bg-indigo-100 text-indigo-700',  bar:'bg-indigo-500',  btn:'bg-indigo-600 hover:bg-indigo-700',  grad:'from-indigo-500 to-indigo-700'  },
//   violet:  { ring:'ring-violet-400',  border:'border-violet-200',  bg:'bg-violet-50',  text:'text-violet-600',  pill:'bg-violet-100 text-violet-700',  bar:'bg-violet-500',  btn:'bg-violet-600 hover:bg-violet-700',  grad:'from-violet-500 to-violet-700'  },
//   emerald: { ring:'ring-emerald-400', border:'border-emerald-200', bg:'bg-emerald-50', text:'text-emerald-600', pill:'bg-emerald-100 text-emerald-700', bar:'bg-emerald-500', btn:'bg-emerald-600 hover:bg-emerald-700', grad:'from-emerald-500 to-emerald-700' },
// };

// const getGrade = (pct) => {
//   if (pct >= 90) return { letter:'A+', label:'Outstanding',   color:'text-emerald-600', bg:'bg-emerald-50 border-emerald-200' };
//   if (pct >= 80) return { letter:'A',  label:'Excellent',     color:'text-emerald-600', bg:'bg-emerald-50 border-emerald-200' };
//   if (pct >= 70) return { letter:'B',  label:'Good',          color:'text-blue-600',    bg:'bg-blue-50 border-blue-200'       };
//   if (pct >= 60) return { letter:'C',  label:'Average',       color:'text-amber-600',   bg:'bg-amber-50 border-amber-200'     };
//   if (pct >= 50) return { letter:'D',  label:'Below Average', color:'text-orange-600',  bg:'bg-orange-50 border-orange-200'   };
//   return               { letter:'F',  label:'Needs Work',    color:'text-red-600',     bg:'bg-red-50 border-red-200'         };
// };

// const getPerformanceTip = (score, wrongCount, total) => {
//   if (score >= 90) return { tip: "Exceptional! You're in the top tier. Try the next assessment to keep the streak going.", icon: Flame, color: 'text-amber-500', bg: 'bg-amber-50 border-amber-200' };
//   if (score >= 70) return { tip: "Solid pass! Review the questions you missed and your next attempt will be even stronger.", icon: TrendingUp, color: 'text-blue-500', bg: 'bg-blue-50 border-blue-200' };
//   if (score >= 50) return { tip: `You missed ${wrongCount} out of ${total} — focus on reviewing those answers below before retrying.`, icon: Lightbulb, color: 'text-amber-500', bg: 'bg-amber-50 border-amber-200' };
//   return { tip: "Don't give up! Every attempt is practice. Read each question carefully and revisit the material.", icon: TrendingUp, color: 'text-rose-500', bg: 'bg-rose-50 border-rose-200' };
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // EXIT WARNING MODAL
// // ─────────────────────────────────────────────────────────────────────────────
// const ExitWarningModal = ({ onConfirm, onCancel, assessmentTitle }) => (
//   <AnimatePresence>
//     <motion.div
//       initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
//       className="fixed inset-0 z-50 flex items-center justify-center p-4"
//       style={{ backgroundColor: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(6px)' }}
//     >
//       <motion.div
//         initial={{ opacity: 0, scale: 0.88, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }}
//         exit={{ opacity: 0, scale: 0.92, y: 12 }}
//         transition={{ type: 'spring', stiffness: 400, damping: 28 }}
//         className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden"
//       >
//         <div className="bg-gradient-to-br from-red-500 to-rose-600 px-8 pt-8 pb-6 text-white text-center relative overflow-hidden">
//           <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full" />
//           <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/10 rounded-full" />
//           <div className="relative">
//             <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
//               <ShieldAlert className="w-9 h-9 text-white" />
//             </div>
//             <h2 className="text-xl font-black mb-1">Hold On!</h2>
//             <p className="text-red-100 text-sm font-medium">You're about to leave an active assessment</p>
//           </div>
//         </div>
//         <div className="px-8 py-6">
//           <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-5">
//             <div className="flex items-start gap-3">
//               <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
//               <div>
//                 <p className="text-sm font-bold text-red-700 mb-1">Your score will be recorded as 0%</p>
//                 <p className="text-xs text-red-600 leading-relaxed">
//                   Leaving <span className="font-semibold">"{assessmentTitle}"</span> mid-way will immediately end your attempt.
//                 </p>
//               </div>
//             </div>
//           </div>
//           <div className="flex gap-3">
//             <button onClick={onCancel} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl py-3 font-bold text-sm transition-all">
//               Continue Test
//             </button>
//             <button onClick={onConfirm} className="flex-1 bg-red-500 hover:bg-red-600 text-white rounded-xl py-3 font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-200">
//               <XCircle className="w-4 h-4" /> Exit & Score 0
//             </button>
//           </div>
//         </div>
//       </motion.div>
//     </motion.div>
//   </AnimatePresence>
// );

// // ─────────────────────────────────────────────────────────────────────────────
// // SCORE RING
// // ─────────────────────────────────────────────────────────────────────────────
// const ScoreRing = ({ score, passing, size = 160, forceWhite = false }) => {
//   const passed = score >= passing;
//   const r      = size * 0.38;
//   const circ   = 2 * Math.PI * r;
//   const offset = circ - (score / 100) * circ;
//   const trackColor = forceWhite ? 'rgba(255,255,255,0.2)'  : '#f1f5f9';
//   const arcColor   = forceWhite ? 'rgba(255,255,255,0.9)'  : (passed ? '#10b981' : '#f59e0b');
//   const scoreColor = forceWhite ? '#ffffff'                : (passed ? '#10b981' : '#f59e0b');
//   const labelColor = forceWhite ? 'rgba(255,255,255,0.65)' : '#94a3b8';
//   const fontSize   = size > 120 ? '2.25rem' : '1.5rem';
//   return (
//     <div className="relative mx-auto" style={{ width: size, height: size }}>
//       <svg width={size} height={size} className="-rotate-90" viewBox={`0 0 ${size} ${size}`}>
//         <circle cx={size/2} cy={size/2} r={r} strokeWidth={size*0.07} stroke={trackColor} fill="none" />
//         <circle cx={size/2} cy={size/2} r={r} strokeWidth={size*0.07} stroke={arcColor} fill="none"
//           strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
//           style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(.4,0,.2,1)' }} />
//       </svg>
//       <div className="absolute inset-0 flex flex-col items-center justify-center">
//         <span style={{ color: scoreColor, fontWeight: 900, fontSize, lineHeight: 1 }}>{score}%</span>
//         <span style={{ color: labelColor, fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: '2px' }}>
//           {passed ? 'Passed' : 'Failed'}
//         </span>
//       </div>
//     </div>
//   );
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // OVERALL GRADE BANNER
// // ─────────────────────────────────────────────────────────────────────────────
// const OverallGradeBanner = ({ results }) => {
//   const attempted = Object.values(results);
//   if (attempted.length === 0) return null;
//   const avg    = Math.round(attempted.reduce((s, r) => s + r.score, 0) / attempted.length);
//   const passed = attempted.filter(r => r.passed).length;
//   const grade  = getGrade(avg);
//   return (
//     <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}
//       className="relative overflow-hidden rounded-2xl p-6 mb-6 text-white"
//       style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 40%, #a855f7 70%, #ec4899 100%)' }}>
//       <div className="pointer-events-none absolute inset-0 overflow-hidden">
//         <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #fff 0%, transparent 70%)' }} />
//         <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full opacity-15" style={{ background: 'radial-gradient(circle, #fff 0%, transparent 70%)' }} />
//         <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 24px,rgba(255,255,255,1) 24px,rgba(255,255,255,1) 25px),repeating-linear-gradient(90deg,transparent,transparent 24px,rgba(255,255,255,1) 24px,rgba(255,255,255,1) 25px)' }} />
//       </div>
//       <div className="relative flex flex-col sm:flex-row items-center gap-6">
//         <div className="flex-shrink-0 w-24 h-24 rounded-2xl flex flex-col items-center justify-center bg-white/15 backdrop-blur-sm border border-white/25 shadow-lg">
//           <span className="text-4xl font-black text-white">{grade.letter}</span>
//           <span className="text-xs font-bold text-white/70 mt-0.5">{grade.label}</span>
//         </div>
//         <div className="flex-1 text-center sm:text-left">
//           <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest mb-1">Overall Performance</p>
//           <h2 className="text-xl font-black mb-3 drop-shadow-sm">You have to keep learning, keep it up! 🚀</h2>
//           <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
//             {[
//               { label:'Average Score',      value:`${avg}%`,                        Icon: BarChart3     },
//               { label:'Assessments Passed', value:`${passed}/${attempted.length}`,  Icon: BadgeCheck    },
//               { label:'Total Attempted',    value:attempted.length,                 Icon: GraduationCap },
//             ].map(s => {
//               const Icon = s.Icon;
//               return (
//                 <div key={s.label} className="flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 rounded-xl px-3 py-2">
//                   <Icon className="w-4 h-4 text-white/70" />
//                   <div>
//                     <div className="text-sm font-black text-white leading-none">{s.value}</div>
//                     <div className="text-[10px] text-white/55 mt-0.5">{s.label}</div>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         </div>
//         <div className="flex-shrink-0"><ScoreRing score={avg} passing={70} size={100} forceWhite /></div>
//       </div>
//     </motion.div>
//   );
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // FEEDBACK FORM MODAL
// // ─────────────────────────────────────────────────────────────────────────────
// const EMOJI_RATINGS = [
//   { value: 1, emoji: '😣', label: 'Very Hard',   color: 'text-red-500',    bg: 'bg-red-50 border-red-200',    selectedBg: 'bg-red-500'    },
//   { value: 2, emoji: '😕', label: 'Hard',         color: 'text-orange-500', bg: 'bg-orange-50 border-orange-200', selectedBg: 'bg-orange-500' },
//   { value: 3, emoji: '😐', label: 'Okay',         color: 'text-amber-500',  bg: 'bg-amber-50 border-amber-200',  selectedBg: 'bg-amber-500'  },
//   { value: 4, emoji: '🙂', label: 'Easy',         color: 'text-blue-500',   bg: 'bg-blue-50 border-blue-200',    selectedBg: 'bg-blue-500'   },
//   { value: 5, emoji: '😄', label: 'Very Easy',    color: 'text-emerald-500',bg: 'bg-emerald-50 border-emerald-200', selectedBg: 'bg-emerald-500'},
// ];

// const TOPIC_TAGS = [
//   'Questions were clear', 'Too many questions', 'Too few questions',
//   'Content was relevant', 'Needs more examples', 'Difficulty felt right',
//   'Too difficult', 'Too easy', 'Instructions were clear', 'Needs better explanations',
// ];

// const FeedbackFormModal = ({ assessment, resultData, onSubmit, onSkip, existingFeedback }) => {
//   const [step, setStep]             = useState(existingFeedback ? 'done' : 'rating');
//   const [difficulty, setDifficulty] = useState(existingFeedback?.difficulty ?? null);
//   const [enjoyment,  setEnjoyment]  = useState(existingFeedback?.enjoyment  ?? null);
//   const [tags,       setTags]       = useState(existingFeedback?.tags       ?? []);
//   const [comment,    setComment]    = useState(existingFeedback?.comment    ?? '');
//   const [submitting, setSubmitting] = useState(false);

//   const toggleTag = (tag) => setTags(t => t.includes(tag) ? t.filter(x => x !== tag) : [...t, tag]);

//   const handleSubmit = async () => {
//     setSubmitting(true);
//     await new Promise(r => setTimeout(r, 600));
//     onSubmit({ difficulty, enjoyment, tags, comment, date: new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) });
//     setStep('done');
//     setSubmitting(false);
//   };

//   const canProceedRating = difficulty !== null && enjoyment !== null;

//   return (
//     <motion.div
//       initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
//       className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5"
//       style={{ backgroundColor: 'rgba(2,6,23,0.80)', backdropFilter: 'blur(10px)' }}
//     >
//       <motion.div
//         initial={{ opacity: 0, scale: 0.9, y: 32 }} animate={{ opacity: 1, scale: 1, y: 0 }}
//         exit={{ opacity: 0, scale: 0.93, y: 16 }}
//         transition={{ type: 'spring', stiffness: 340, damping: 30 }}
//         className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col"
//         style={{ boxShadow: '0 32px 80px rgba(0,0,0,0.4)' }}
//       >
//         {/* Header */}
//         <div className="relative overflow-hidden flex-shrink-0 bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 px-6 pt-6 pb-5 text-white">
//           <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/5 rounded-full" />
//           <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/5 rounded-full" />

//           {step !== 'done' && (
//             <button onClick={onSkip}
//               className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all z-10">
//               <X className="w-4 h-4 text-white/70" />
//             </button>
//           )}

//           <div className="relative flex items-center gap-4">
//             <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center flex-shrink-0">
//               <MessageSquare className="w-6 h-6 text-white" />
//             </div>
//             <div>
//               <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest mb-0.5">
//                 {step === 'done' ? 'Feedback Received' : 'Quick Feedback'}
//               </p>
//               <h2 className="text-lg font-black text-white leading-tight">
//                 {step === 'done' ? 'Thanks for your input! 🙌' : `Rate: ${assessment.title}`}
//               </h2>
//               <p className="text-white/50 text-xs mt-0.5">{assessment.subtitle}</p>
//             </div>
//           </div>

//           {step !== 'done' && (
//             <div className="relative mt-4 flex gap-2">
//               {['rating', 'details'].map((s, i) => (
//                 <div key={s} className={`h-1 flex-1 rounded-full transition-all duration-300 ${
//                   step === s ? 'bg-white' : (i < ['rating','details'].indexOf(step) ? 'bg-white/50' : 'bg-white/20')
//                 }`} />
//               ))}
//             </div>
//           )}
//         </div>

//         {/* Body */}
//         <div className="flex-1 overflow-y-auto">
//           <AnimatePresence mode="wait">

//             {/* ── STEP 1: RATINGS ── */}
//             {step === 'rating' && (
//               <motion.div key="rating"
//                 initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-20 }}
//                 className="p-6 space-y-6">

//                 {/* Difficulty */}
//                 <div>
//                   <div className="flex items-center gap-2 mb-3">
//                     <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center">
//                       <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
//                     </div>
//                     <h3 className="text-sm font-bold text-slate-800">How difficult was this assessment?</h3>
//                   </div>
//                   <div className="grid grid-cols-5 gap-2">
//                     {EMOJI_RATINGS.map(r => (
//                       <button key={r.value} onClick={() => setDifficulty(r.value)}
//                         className={`flex flex-col items-center gap-1.5 p-2.5 rounded-2xl border-2 transition-all ${
//                           difficulty === r.value
//                             ? 'border-slate-700 bg-slate-800 shadow-lg scale-105'
//                             : 'border-slate-100 bg-slate-50 hover:border-slate-200 hover:bg-white'
//                         }`}>
//                         <span className="text-2xl">{r.emoji}</span>
//                         <span className={`text-[10px] font-bold leading-tight text-center ${difficulty === r.value ? 'text-white' : 'text-slate-400'}`}>{r.label}</span>
//                       </button>
//                     ))}
//                   </div>
//                 </div>

//                 {/* Enjoyment */}
//                 <div>
//                   <div className="flex items-center gap-2 mb-3">
//                     <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center">
//                       <Star className="w-3.5 h-3.5 text-slate-500" />
//                     </div>
//                     <h3 className="text-sm font-bold text-slate-800">How much did you enjoy this assessment?</h3>
//                   </div>
//                   <div className="flex gap-2">
//                     {[
//                       { val:1, Icon: Frown,   label:'Not at all', activeColor:'bg-red-500 border-red-600'    },
//                       { val:2, Icon: Meh,     label:'Neutral',    activeColor:'bg-amber-400 border-amber-500' },
//                       { val:3, Icon: Smile,   label:'Liked it',   activeColor:'bg-blue-500 border-blue-600'   },
//                       { val:4, Icon: ThumbsUp,label:'Loved it',   activeColor:'bg-emerald-500 border-emerald-600' },
//                     ].map(opt => {
//                       const OI = opt.Icon;
//                       const sel = enjoyment === opt.val;
//                       return (
//                         <button key={opt.val} onClick={() => setEnjoyment(opt.val)}
//                           className={`flex-1 flex flex-col items-center gap-2 py-3 px-2 rounded-2xl border-2 transition-all ${
//                             sel ? `${opt.activeColor} text-white shadow-md scale-105` : 'border-slate-100 bg-slate-50 hover:border-slate-200'
//                           }`}>
//                           <OI className={`w-5 h-5 ${sel ? 'text-white' : 'text-slate-400'}`} />
//                           <span className={`text-[10px] font-bold ${sel ? 'text-white' : 'text-slate-400'}`}>{opt.label}</span>
//                         </button>
//                       );
//                     })}
//                   </div>
//                 </div>

//                 {/* Result context */}
//                 <div className={`flex items-center gap-3 p-3.5 rounded-2xl border ${
//                   resultData.passed ? 'bg-emerald-50 border-emerald-100' : 'bg-amber-50 border-amber-100'
//                 }`}>
//                   <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
//                     resultData.passed ? 'bg-emerald-100' : 'bg-amber-100'
//                   }`}>
//                     {resultData.passed ? <Trophy className="w-4 h-4 text-emerald-600" /> : <Target className="w-4 h-4 text-amber-600" />}
//                   </div>
//                   <div>
//                     <p className={`text-xs font-bold ${resultData.passed ? 'text-emerald-700' : 'text-amber-700'}`}>
//                       Your score: {resultData.score}% · {resultData.passed ? '✓ Passed' : '✗ Not passed'}
//                     </p>
//                     <p className="text-[11px] text-slate-400">{resultData.correct}/{resultData.total} correct answers</p>
//                   </div>
//                 </div>
//               </motion.div>
//             )}

//             {/* ── STEP 2: DETAILS ── */}
//             {step === 'details' && (
//               <motion.div key="details"
//                 initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-20 }}
//                 className="p-6 space-y-5">

//                 <div>
//                   <div className="flex items-center gap-2 mb-3">
//                     <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center">
//                       <ListChecks className="w-3.5 h-3.5 text-slate-500" />
//                     </div>
//                     <h3 className="text-sm font-bold text-slate-800">Select all that apply <span className="text-slate-400 font-medium">(optional)</span></h3>
//                   </div>
//                   <div className="flex flex-wrap gap-2">
//                     {TOPIC_TAGS.map(tag => {
//                       const sel = tags.includes(tag);
//                       return (
//                         <button key={tag} onClick={() => toggleTag(tag)}
//                           className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
//                             sel
//                               ? 'bg-slate-800 border-slate-800 text-white shadow-sm'
//                               : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
//                           }`}>
//                           {sel && <span className="mr-1">✓</span>}{tag}
//                         </button>
//                       );
//                     })}
//                   </div>
//                 </div>

//                 <div>
//                   <div className="flex items-center gap-2 mb-3">
//                     <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center">
//                       <PenLine className="w-3.5 h-3.5 text-slate-500" />
//                     </div>
//                     <h3 className="text-sm font-bold text-slate-800">Any additional comments? <span className="text-slate-400 font-medium">(optional)</span></h3>
//                   </div>
//                   <textarea
//                     value={comment}
//                     onChange={e => setComment(e.target.value)}
//                     placeholder="Share your thoughts about the assessment content, difficulty, or anything else..."
//                     maxLength={400}
//                     rows={4}
//                     className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-700 placeholder-slate-300 resize-none focus:outline-none focus:ring-2 focus:ring-slate-300 focus:border-slate-300 transition-all"
//                   />
//                   <p className="text-right text-[10px] text-slate-300 mt-1">{comment.length}/400</p>
//                 </div>
//               </motion.div>
//             )}

//             {/* ── DONE STATE ── */}
//             {step === 'done' && (
//               <motion.div key="done"
//                 initial={{ opacity:0, scale:0.92 }} animate={{ opacity:1, scale:1 }}
//                 className="p-8 flex flex-col items-center text-center">
//                 <motion.div
//                   initial={{ scale:0 }} animate={{ scale:1 }}
//                   transition={{ type:'spring', stiffness:400, damping:20, delay:0.1 }}
//                   className="w-20 h-20 rounded-3xl bg-emerald-50 border-2 border-emerald-100 flex items-center justify-center mb-5">
//                   <CheckCheck className="w-10 h-10 text-emerald-500" />
//                 </motion.div>
//                 <h3 className="text-xl font-black text-slate-900 mb-2">Feedback Submitted!</h3>
//                 <p className="text-sm text-slate-500 leading-relaxed mb-6 max-w-xs">
//                   Your feedback helps improve this assessment for future students. Thank you for taking the time!
//                 </p>
//                 {existingFeedback && (
//                   <div className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-left space-y-2">
//                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Your Previous Feedback</p>
//                     <div className="flex items-center gap-2">
//                       <span className="text-sm font-semibold text-slate-600">Difficulty:</span>
//                       <span className="text-base">{EMOJI_RATINGS.find(r=>r.value===existingFeedback.difficulty)?.emoji}</span>
//                       <span className="text-xs text-slate-400">{EMOJI_RATINGS.find(r=>r.value===existingFeedback.difficulty)?.label}</span>
//                     </div>
//                     {existingFeedback.tags?.length > 0 && (
//                       <div className="flex flex-wrap gap-1.5">
//                         {existingFeedback.tags.map(t => (
//                           <span key={t} className="text-[10px] font-bold bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">{t}</span>
//                         ))}
//                       </div>
//                     )}
//                     {existingFeedback.comment && (
//                       <p className="text-xs text-slate-500 italic">"{existingFeedback.comment}"</p>
//                     )}
//                   </div>
//                 )}
//                 <button onClick={onSkip}
//                   className="mt-6 w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl py-3 font-bold text-sm transition-all flex items-center justify-center gap-2">
//                   <BarChart3 className="w-4 h-4" /> View My Results
//                 </button>
//               </motion.div>
//             )}
//           </AnimatePresence>
//         </div>

//         {/* Footer */}
//         {step !== 'done' && (
//           <div className="flex-shrink-0 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
//             <div className="flex gap-3">
//               {step === 'details' && (
//                 <button onClick={() => setStep('rating')}
//                   className="flex items-center gap-2 px-4 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-bold text-sm transition-all">
//                   <ArrowLeft className="w-4 h-4" /> Back
//                 </button>
//               )}
//               <button onClick={onSkip}
//                 className="px-4 py-3 text-slate-400 hover:text-slate-600 font-semibold text-sm transition-all rounded-xl hover:bg-slate-100">
//                 Skip
//               </button>
//               <button
//                 onClick={step === 'rating' ? () => setStep('details') : handleSubmit}
//                 disabled={step === 'rating' && !canProceedRating}
//                 className="flex-1 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl py-3 font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-sm">
//                 {submitting ? (
//                   <><motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:0.7, ease:'linear' }} className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" /> Submitting...</>
//                 ) : step === 'rating' ? (
//                   <>Next <ChevronRight className="w-4 h-4" /></>
//                 ) : (
//                   <><Send className="w-4 h-4" /> Submit Feedback</>
//                 )}
//               </button>
//             </div>
//           </div>
//         )}
//       </motion.div>
//     </motion.div>
//   );
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // QUESTION REVIEW CARD
// // ─────────────────────────────────────────────────────────────────────────────
// const QuestionReviewCard = ({ q, qIndex, answers, allQuestions }) => {
//   const userAnswer  = answers[q.id];
//   const isCorrect   = userAnswer === q.answer;
//   const wasSkipped  = !userAnswer;

//   const statusConfig = isCorrect
//     ? { bg: 'bg-white', border: 'border-emerald-200', badgeBg: 'bg-emerald-500', badgeText: 'text-white', numberBg: 'bg-emerald-500', symbol: '✓', pillBg: 'bg-emerald-50 border-emerald-100 text-emerald-700' }
//     : wasSkipped
//     ? { bg: 'bg-white', border: 'border-slate-200', badgeBg: 'bg-slate-400', badgeText: 'text-white', numberBg: 'bg-slate-300', symbol: '—', pillBg: 'bg-slate-50 border-slate-200 text-slate-500' }
//     : { bg: 'bg-white', border: 'border-rose-200', badgeBg: 'bg-rose-500', badgeText: 'text-white', numberBg: 'bg-rose-500', symbol: '✗', pillBg: 'bg-rose-50 border-rose-100 text-rose-600' };

//   return (
//     <motion.div
//       layout
//       initial={{ opacity: 0, y: 8 }}
//       animate={{ opacity: 1, y: 0 }}
//       exit={{ opacity: 0, scale: 0.97 }}
//       className={`${statusConfig.bg} border-2 ${statusConfig.border} rounded-2xl overflow-hidden shadow-sm`}
//     >
//       <div className="px-4 pt-4 pb-3 flex items-start gap-3">
//         <div className={`w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center text-sm font-black ${statusConfig.numberBg} ${statusConfig.badgeText}`}>
//           {statusConfig.symbol}
//         </div>
//         <div className="flex-1 min-w-0">
//           <div className="flex items-center gap-2 mb-1.5 flex-wrap">
//             <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider bg-slate-100 px-2 py-0.5 rounded-full">
//               Q{qIndex + 1} of {allQuestions.length}
//             </span>
//             {isCorrect && <span className="text-[10px] font-bold border px-2 py-0.5 rounded-full bg-emerald-50 border-emerald-100 text-emerald-700">Correct ✓</span>}
//             {wasSkipped && <span className="text-[10px] font-bold border px-2 py-0.5 rounded-full bg-slate-50 border-slate-200 text-slate-500">Skipped</span>}
//             {!isCorrect && !wasSkipped && <span className="text-[10px] font-bold border px-2 py-0.5 rounded-full bg-rose-50 border-rose-100 text-rose-600">Incorrect ✗</span>}
//           </div>
//           <p className="text-sm font-semibold text-slate-800 leading-snug">{q.question}</p>
//         </div>
//       </div>

//       <div className="px-4 pb-4">
//         <div className="grid grid-cols-1 gap-1.5">
//           {q.options.map((opt, oi) => {
//             const isCorrectOpt = opt === q.answer;
//             const isUserOpt    = opt === userAnswer;
//             const labels       = ['A', 'B', 'C', 'D'];

//             let optStyle = 'bg-slate-50 border-slate-100 text-slate-500';
//             let labelStyle = 'bg-slate-200 text-slate-600';
//             let icon = null;

//             if (isCorrectOpt) {
//               optStyle = 'bg-emerald-50 border-emerald-200 text-emerald-800';
//               labelStyle = 'bg-emerald-500 text-white';
//               icon = <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />;
//             } else if (isUserOpt && !isCorrect) {
//               optStyle = 'bg-rose-50 border-rose-200 text-rose-700 line-through';
//               labelStyle = 'bg-rose-500 text-white';
//               icon = <XCircle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />;
//             }

//             return (
//               <div key={oi} className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-xs font-medium transition-all ${optStyle}`}>
//                 <span className={`w-5 h-5 rounded-md flex-shrink-0 flex items-center justify-center text-[10px] font-black ${labelStyle}`}>
//                   {labels[oi]}
//                 </span>
//                 <span className="flex-1">{opt}</span>
//                 {icon}
//                 {isCorrectOpt && (
//                   <span className="text-[9px] font-black text-emerald-600 bg-emerald-100 px-1.5 py-0.5 rounded-full flex-shrink-0">CORRECT</span>
//                 )}
//                 {isUserOpt && !isCorrect && (
//                   <span className="text-[9px] font-black text-rose-500 bg-rose-100 px-1.5 py-0.5 rounded-full flex-shrink-0">YOUR PICK</span>
//                 )}
//               </div>
//             );
//           })}
//         </div>
//       </div>
//     </motion.div>
//   );
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // RESULT MODAL
// // ─────────────────────────────────────────────────────────────────────────────
// const ResultModal = ({ showResult, onClose, onDone, onHistory, onNext, onOpenFeedback, feedbackGiven }) => {
//   const scrollRef = useRef(null);
//   const [reviewTab, setReviewTab] = useState('wrong');
//   const [confettiDone, setConfettiDone] = useState(false);

//   const { assessment, resultData, answers } = showResult;
//   const c     = colorTokens[assessment.color];
//   const grade = getGrade(resultData.score);
//   const IC    = assessment.Icon;

//   const allQ    = assessment.questions;
//   const wrong   = allQ.filter(q => answers[q.id] !== q.answer);
//   const correct = allQ.filter(q => answers[q.id] === q.answer);
//   const skipped = allQ.filter(q => !answers[q.id]);

//   const tipData = getPerformanceTip(resultData.score, wrong.length, allQ.length);
//   const TipIcon = tipData.icon;

//   const filteredQ = reviewTab === 'all' ? allQ : reviewTab === 'wrong' ? wrong : correct;

//   // eslint-disable-next-line react-hooks/exhaustive-deps
//   useEffect(() => {
//     if (resultData.passed && !confettiDone) setTimeout(() => setConfettiDone(true), 3000);
//   }, []);

//   const scoreSegments = [
//     { label: 'Correct',   count: correct.length, color: '#10b981', bg: 'bg-emerald-500' },
//     { label: 'Incorrect', count: wrong.length,   color: '#f43f5e', bg: 'bg-rose-400'    },
//     { label: 'Skipped',   count: skipped.length, color: '#94a3b8', bg: 'bg-slate-300'   },
//   ];

//   return (
//     <motion.div
//       initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
//       className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
//       style={{ backgroundColor: 'rgba(2,6,23,0.75)', backdropFilter: 'blur(8px)' }}
//     >
//       {resultData.passed && !confettiDone && (
//         <div className="pointer-events-none fixed inset-0 z-60 overflow-hidden">
//           {['🎉','⭐','🏆','✨','🎊','💫','🌟','🎯'].map((em, i) => (
//             <motion.div key={i}
//               initial={{ y: -40, x: `${10 + i * 11}vw`, opacity: 1, scale: 0.5 }}
//               animate={{ y: '110vh', opacity: [1,1,0], scale: [0.5, 1.2, 0.8], rotate: [0, 180, 360] }}
//               transition={{ duration: 2.5 + i * 0.3, delay: i * 0.15, ease: 'easeIn' }}
//               className="absolute text-3xl"
//             >{em}</motion.div>
//           ))}
//         </div>
//       )}

//       <motion.div
//         initial={{ opacity: 0, scale: 0.9, y: 32 }} animate={{ opacity: 1, scale: 1, y: 0 }}
//         exit={{ opacity: 0, scale: 0.93, y: 16 }}
//         transition={{ type: 'spring', stiffness: 340, damping: 30 }}
//         className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-hidden flex flex-col"
//         style={{ boxShadow: '0 32px 80px rgba(0,0,0,0.35)' }}
//       >
//         {/* Header */}
//         <div className={`relative overflow-hidden flex-shrink-0 ${
//           resultData.passed
//             ? 'bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-700'
//             : 'bg-gradient-to-br from-rose-500 via-orange-500 to-amber-500'
//         } px-6 pt-6 pb-5 text-white`}>
//           <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/10" />
//           <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-white/10" />

//           <button onClick={onClose}
//             className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-all z-10">
//             <X className="w-4 h-4 text-white" />
//           </button>

//           <div className="relative flex items-center gap-5">
//             <div className="flex-shrink-0">
//               <ScoreRing score={resultData.score} passing={assessment.passing_score} size={90} forceWhite />
//             </div>
//             <div className="flex-1 min-w-0">
//               <div className="flex items-center gap-2 mb-1.5">
//                 <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center">
//                   <IC className="w-4 h-4 text-white" />
//                 </div>
//                 <span className="text-white/70 text-xs font-bold uppercase tracking-wider truncate">{assessment.title}</span>
//               </div>
//               <h2 className="text-2xl font-black leading-tight mb-1">
//                 {resultData.passed ? '🏆 You Passed!' : '💪 Keep Going!'}
//               </h2>
//               <p className="text-white/75 text-sm font-medium">{assessment.subtitle}</p>
//               <div className="flex items-center gap-2 mt-3">
//                 <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-white/25 rounded-xl px-3 py-1.5">
//                   <span className="text-xl font-black text-white">{grade.letter}</span>
//                   <div>
//                     <div className="text-[10px] text-white/60 leading-none">Grade</div>
//                     <div className="text-xs text-white font-bold leading-none">{grade.label}</div>
//                   </div>
//                 </div>
//                 {resultData.passed && (
//                   <div className="inline-flex items-center gap-1.5 bg-white/20 border border-white/25 rounded-xl px-3 py-1.5">
//                     <BadgeCheck className="w-4 h-4 text-white" />
//                     <span className="text-xs font-bold text-white">Certified Pass</span>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Body */}
//         <div ref={scrollRef} className="flex-1 overflow-y-auto">

//           {/* Stats row */}
//           <div className="px-6 py-4 grid grid-cols-4 gap-3 border-b border-slate-100">
//             {[
//               { label:'Score',     value:`${resultData.score}%`,              color:'text-indigo-600',  bg:'bg-indigo-50',  Icon: BarChart3   },
//               { label:'Correct',   value:`${correct.length}/${allQ.length}`,  color:'text-emerald-600', bg:'bg-emerald-50', Icon: CheckCircle2 },
//               { label:'Incorrect', value:`${wrong.length}`,                   color:'text-rose-500',    bg:'bg-rose-50',    Icon: XCircle     },
//               { label:'Skipped',   value:`${skipped.length}`,                 color:'text-slate-400',   bg:'bg-slate-50',   Icon: Hash        },
//             ].map(s => {
//               const Si = s.Icon;
//               return (
//                 <div key={s.label} className={`${s.bg} rounded-2xl p-3 text-center`}>
//                   <Si className={`w-4 h-4 ${s.color} mx-auto mb-1.5`} />
//                   <div className={`text-lg font-black ${s.color} leading-none`}>{s.value}</div>
//                   <div className="text-[10px] text-slate-400 font-semibold mt-0.5 uppercase tracking-wide">{s.label}</div>
//                 </div>
//               );
//             })}
//           </div>

//           {/* Score bar breakdown */}
//           <div className="px-6 py-4 border-b border-slate-100">
//             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Score Breakdown</p>
//             <div className="h-3 rounded-full overflow-hidden flex gap-0.5 bg-slate-100">
//               {scoreSegments.filter(s => s.count > 0).map(seg => (
//                 <motion.div key={seg.label}
//                   initial={{ width: 0 }} animate={{ width: `${(seg.count / allQ.length) * 100}%` }}
//                   transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
//                   className={`h-full ${seg.bg} first:rounded-l-full last:rounded-r-full`}
//                   title={`${seg.label}: ${seg.count}`}
//                 />
//               ))}
//             </div>
//             <div className="flex items-center gap-4 mt-2.5">
//               {scoreSegments.map(seg => (
//                 <div key={seg.label} className="flex items-center gap-1.5">
//                   <div className="w-2.5 h-2.5 rounded-full" style={{ background: seg.color }} />
//                   <span className="text-xs text-slate-500 font-medium">{seg.label}: <span className="font-bold text-slate-700">{seg.count}</span></span>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Pass threshold */}
//           <div className="px-6 py-4 border-b border-slate-100">
//             <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
//               <span className="font-bold text-slate-500">Performance vs Pass Mark</span>
//               <span>{resultData.score}% / {assessment.passing_score}% required</span>
//             </div>
//             <div className="relative h-3 bg-slate-100 rounded-full overflow-visible">
//               <div className="absolute top-0 bottom-0 w-0.5 bg-slate-400 z-10" style={{ left: `${assessment.passing_score}%` }}>
//                 <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9px] text-slate-400 font-bold whitespace-nowrap">Pass</div>
//               </div>
//               <motion.div
//                 initial={{ width: 0 }} animate={{ width: `${Math.min(resultData.score, 100)}%` }}
//                 transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
//                 className={`h-full rounded-full ${resultData.passed ? 'bg-emerald-500' : 'bg-rose-400'}`}
//               />
//             </div>
//           </div>

//           {/* Performance tip */}
//           <div className="px-6 py-4 border-b border-slate-100">
//             <div className={`flex items-start gap-3 p-4 rounded-2xl border ${tipData.bg}`}>
//               <TipIcon className={`w-5 h-5 ${tipData.color} flex-shrink-0 mt-0.5`} />
//               <div>
//                 <p className={`text-xs font-bold uppercase tracking-wide ${tipData.color} mb-1`}>Coach's Note</p>
//                 <p className="text-sm text-slate-700 leading-relaxed font-medium">{tipData.tip}</p>
//               </div>
//             </div>
//           </div>

//           {/* Feedback CTA */}
//           <div className="px-6 py-4 border-b border-slate-100">
//             <button onClick={onOpenFeedback}
//               className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 transition-all ${
//                 feedbackGiven
//                   ? 'bg-emerald-50 border-emerald-200 cursor-default'
//                   : 'bg-slate-50 border-slate-200 hover:border-slate-300 hover:bg-white cursor-pointer'
//               }`}>
//               <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${feedbackGiven ? 'bg-emerald-100' : 'bg-slate-200'}`}>
//                 {feedbackGiven ? <CheckCheck className="w-5 h-5 text-emerald-600" /> : <MessageSquare className="w-5 h-5 text-slate-500" />}
//               </div>
//               <div className="flex-1 text-left">
//                 <p className={`text-sm font-bold ${feedbackGiven ? 'text-emerald-700' : 'text-slate-700'}`}>
//                   {feedbackGiven ? 'Feedback Submitted — Thank You!' : 'Share Your Feedback'}
//                 </p>
//                 <p className="text-xs text-slate-400 mt-0.5">
//                   {feedbackGiven ? 'Your input helps improve this assessment' : 'Rate difficulty, share thoughts · takes 30 seconds'}
//                 </p>
//               </div>
//               {!feedbackGiven && <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />}
//             </button>
//           </div>

//           {/* Meta info */}
//           <div className="px-6 py-4 border-b border-slate-100">
//             <div className="flex flex-wrap gap-3">
//               {[
//                 { Icon: Calendar,   label: 'Date',      value: resultData.date         },
//                 { Icon: Target,     label: 'Pass Mark', value: `${assessment.passing_score}%` },
//                 { Icon: ListChecks, label: 'Questions', value: `${allQ.length} total`  },
//                 { Icon: Timer,      label: 'Duration',  value: assessment.duration     },
//               ].map(m => {
//                 const Mi = m.Icon;
//                 return (
//                   <div key={m.label} className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2">
//                     <Mi className="w-3.5 h-3.5 text-slate-400" />
//                     <span className="text-xs text-slate-400">{m.label}:</span>
//                     <span className="text-xs font-bold text-slate-700">{m.value}</span>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>

//           {/* Question Review */}
//           <div className="px-6 py-4">
//             <div className="flex items-center justify-between mb-4">
//               <div>
//                 <p className="text-sm font-black text-slate-800">Question Review</p>
//                 <p className="text-[11px] text-slate-400 mt-0.5">All options shown — correct answer highlighted in green</p>
//               </div>
//               <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
//                 {[
//                   { id:'wrong',   label:`Wrong`,   count: wrong.length   },
//                   { id:'correct', label:`Correct`, count: correct.length },
//                   { id:'all',     label:'All',     count: allQ.length    },
//                 ].map(tab => (
//                   <button key={tab.id} onClick={() => setReviewTab(tab.id)}
//                     className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
//                       reviewTab === tab.id
//                         ? tab.id === 'wrong'   ? 'bg-white text-rose-600 shadow-sm'
//                           : tab.id === 'correct' ? 'bg-white text-emerald-600 shadow-sm'
//                           : 'bg-white text-slate-700 shadow-sm'
//                         : 'text-slate-400 hover:text-slate-600'
//                     }`}>
//                     {tab.label}
//                     <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
//                       reviewTab === tab.id
//                         ? tab.id === 'wrong' ? 'bg-rose-100 text-rose-500' : tab.id === 'correct' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-600'
//                         : 'bg-slate-200 text-slate-400'
//                     }`}>{tab.count}</span>
//                   </button>
//                 ))}
//               </div>
//             </div>

//             {filteredQ.length === 0 ? (
//               <div className="text-center py-10 bg-slate-50 rounded-2xl border border-slate-100">
//                 <CheckCircle className="w-10 h-10 mx-auto mb-3 text-emerald-300" />
//                 <p className="text-sm font-bold text-slate-600">
//                   {reviewTab === 'wrong' ? '🎯 No wrong answers — perfect score!' : 'No correct answers on this attempt.'}
//                 </p>
//                 <p className="text-xs text-slate-400 mt-1">
//                   {reviewTab === 'wrong' ? 'Exceptional work!' : 'Review the material and try again.'}
//                 </p>
//               </div>
//             ) : (
//               <div className="space-y-3">
//                 <AnimatePresence mode="popLayout">
//                   {filteredQ.map((q, qi) => (
//                     <QuestionReviewCard
//                       key={q.id}
//                       q={q}
//                       qIndex={allQ.findIndex(x => x.id === q.id)}
//                       answers={answers}
//                       allQuestions={allQ}
//                     />
//                   ))}
//                 </AnimatePresence>
//               </div>
//             )}
//           </div>
//           <div className="h-4" />
//         </div>

//         {/* Footer — no Back button, Done instead of Retry */}
//         <div className="flex-shrink-0 border-t border-slate-100 bg-white px-6 py-4">
//           <div className="flex gap-3">
//             <button onClick={onHistory}
//               className="flex items-center gap-2 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-sm transition-all">
//               <History className="w-4 h-4" />
//               <span className="hidden sm:inline">History</span>
//             </button>
//             {!resultData.passed ? (
//               <button onClick={onDone}
//                 className="flex-1 bg-slate-800 hover:bg-slate-900 text-white rounded-xl py-3 font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg">
//                 <CheckCircle className="w-4 h-4" /> Done Assessment
//               </button>
//             ) : (
//               <button onClick={onNext}
//                 className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl py-3 font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-200">
//                 <ArrowRight className="w-4 h-4" /> Next Assessment
//               </button>
//             )}
//           </div>
//         </div>
//       </motion.div>
//     </motion.div>
//   );
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // ASSESSMENT CARD
// // ─────────────────────────────────────────────────────────────────────────────
// const AssessmentCard = ({ assessment, result, index, onStart, locked }) => {
//   const c  = colorTokens[assessment.color];
//   const IC = assessment.Icon;
//   const isPassed = result?.passed;
//   return (
//     <motion.div initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }}
//       transition={{ delay: index * 0.07 }}
//       className={`relative group bg-white rounded-2xl border-2 overflow-hidden transition-all duration-200 ${
//         locked   ? 'border-slate-100 opacity-55 cursor-not-allowed' :
//         isPassed ? 'border-emerald-200 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-50' :
//         `${c.border} hover:shadow-xl hover:-translate-y-1`
//       }`}>
//       <div className={`h-1.5 w-full bg-gradient-to-r ${isPassed ? 'from-emerald-400 to-teal-400' : c.grad}`} />
//       <div className="p-6">
//         <div className="flex items-start justify-between mb-5">
//           <div className={`w-12 h-12 rounded-xl ${c.bg} flex items-center justify-center`}>
//             <IC className={`w-6 h-6 ${c.text}`} />
//           </div>
//           {isPassed ? (
//             <span className="flex items-center gap-1.5 bg-emerald-100 text-emerald-700 text-xs font-bold px-3 py-1.5 rounded-full">
//               <BadgeCheck className="w-3.5 h-3.5" /> PASSED · {result.score}%
//             </span>
//           ) : result ? (
//             <span className="flex items-center gap-1.5 bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1.5 rounded-full">
//               <CircleAlert className="w-3.5 h-3.5" /> RETRY · {result.score}%
//             </span>
//           ) : (
//             <span className={`${c.pill} text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1`}>
//               <Sparkles className="w-3 h-3" /> NEW
//             </span>
//           )}
//         </div>
//         <h3 className="text-base font-bold text-slate-900 mb-0.5">{assessment.title}</h3>
//         <p className="text-xs font-semibold text-slate-400 mb-3">{assessment.subtitle}</p>
//         <p className="text-sm text-slate-500 leading-relaxed mb-5">{assessment.description}</p>
//         <div className="flex flex-wrap gap-2 mb-5">
//           {[
//             { icon: BookOpen,      label:`${assessment.questions.length} Questions` },
//             { icon: Clock,         label:assessment.duration },
//             { icon: Target,        label:`Pass: ${assessment.passing_score}%` },
//             { icon: GraduationCap, label:assessment.target },
//           ].map(m => {
//             const Mi = m.icon;
//             return (
//               <span key={m.label} className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 text-slate-500 text-xs px-2.5 py-1.5 rounded-lg font-medium">
//                 <Mi className="w-3 h-3" />{m.label}
//               </span>
//             );
//           })}
//         </div>
//         {result && !isPassed && (
//           <div className="mb-4">
//             <div className="flex justify-between text-xs text-slate-400 mb-1.5">
//               <span>Last attempt</span><span>{result.score}% / {assessment.passing_score}% needed</span>
//             </div>
//             <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
//               <div className="h-full bg-amber-400 rounded-full transition-all" style={{ width:`${result.score}%` }} />
//             </div>
//           </div>
//         )}
//         {locked ? (
//           <div className="w-full flex items-center justify-center gap-2 bg-slate-50 border border-slate-100 text-slate-400 rounded-xl py-3 text-sm font-semibold">
//             <Lock className="w-4 h-4" /> Pass previous assessment to unlock
//           </div>
//         ) : (
//           <button onClick={() => onStart(assessment)}
//             className={`w-full ${isPassed ? 'bg-emerald-600 hover:bg-emerald-700' : c.btn} text-white rounded-xl py-3 font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-sm`}>
//             {isPassed ? <><RotateCcw className="w-4 h-4" /> Retake Assessment</> : <><Zap className="w-4 h-4" /> Begin Assessment <ChevronRight className="w-4 h-4" /></>}
//           </button>
//         )}
//       </div>
//     </motion.div>
//   );
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // HISTORY ROW
// // ─────────────────────────────────────────────────────────────────────────────
// const HistoryRow = ({ attempt, index }) => {
//   const [open, setOpen] = useState(false);
//   const assessment = ALL_ASSESSMENTS.find(a => a.id === attempt.assessmentId);
//   if (!assessment) return null;
//   const grade = getGrade(attempt.score);
//   const IC    = assessment.Icon;
//   const c     = colorTokens[assessment.color];
//   return (
//     <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay: index * 0.04 }}
//       className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
//       <button onClick={() => setOpen(o => !o)}
//         className="w-full flex items-center gap-4 p-5 text-left hover:bg-slate-50 transition-colors">
//         <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center flex-shrink-0`}>
//           <IC className={`w-5 h-5 ${c.text}`} />
//         </div>
//         <div className="flex-1 min-w-0">
//           <div className="flex items-center gap-2 flex-wrap">
//             <span className="font-bold text-slate-900 text-sm">{assessment.title}</span>
//             <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${grade.bg} ${grade.color}`}>{grade.letter}</span>
//             {attempt.passed
//               ? <span className="text-xs font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full flex items-center gap-1"><BadgeCheck className="w-3 h-3" />Passed</span>
//               : <span className="text-xs font-bold bg-red-100 text-red-600 px-2 py-0.5 rounded-full flex items-center gap-1"><CircleAlert className="w-3 h-3" />Failed</span>
//             }
//           </div>
//           <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
//             <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{attempt.date}</span>
//             <span className="flex items-center gap-1"><Target className="w-3 h-3" />{attempt.correct}/{attempt.total} correct</span>
//             <span className="flex items-center gap-1"><BarChart3 className="w-3 h-3" />{attempt.score}%</span>
//           </div>
//         </div>
//         <div className="flex items-center gap-3 flex-shrink-0">
//           <div className={`text-2xl font-black ${grade.color}`}>{attempt.score}%</div>
//           {open ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
//         </div>
//       </button>
//       <AnimatePresence>
//         {open && (
//           <motion.div initial={{ height:0, opacity:0 }} animate={{ height:'auto', opacity:1 }} exit={{ height:0, opacity:0 }} transition={{ duration:0.25 }}
//             className="overflow-hidden border-t border-slate-100">
//             <div className="p-5 space-y-2">
//               <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Question Review</p>
//               {assessment.questions.map((q, qi) => {
//                 const isCorrect = attempt.answers?.[q.id] === q.answer;
//                 return (
//                   <div key={q.id} className={`rounded-2xl border overflow-hidden ${isCorrect ? 'border-emerald-200' : 'border-rose-200'}`}>
//                     <div className={`flex items-start gap-3 p-3 ${isCorrect ? 'bg-emerald-50' : 'bg-rose-50'}`}>
//                       <span className="flex-shrink-0 mt-0.5 text-base">{isCorrect ? '✅' : '❌'}</span>
//                       <div className="flex-1 min-w-0">
//                         <p className="font-semibold text-slate-800 text-sm leading-snug">Q{qi+1}: {q.question}</p>
//                         {!isCorrect && (
//                           <div className="mt-2 space-y-1">
//                             <p className="text-xs text-rose-600 flex items-center gap-1"><XCircle className="w-3 h-3" /> Your answer: {attempt.answers?.[q.id] || '(skipped)'}</p>
//                             <p className="text-xs text-emerald-700 font-semibold flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Correct: {q.answer}</p>
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </motion.div>
//   );
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // MAIN PAGE
// // ─────────────────────────────────────────────────────────────────────────────
// const AssessmentsPage = () => {
//   const { user } = useAuth();
//   const [activeTab,      setActiveTab]      = useState('assessments');
//   const [results,        setResults]        = useState({});
//   const [history,        setHistory]        = useState([]);
//   const [feedbackMap,    setFeedbackMap]    = useState({});
//   const [quiz,           setQuiz]           = useState(null);
//   const [showResult,     setShowResult]     = useState(null);
//   const [showFeedback,   setShowFeedback]   = useState(false);
//   const [showExitWarn,   setShowExitWarn]   = useState(false);
//   const [pendingExit,    setPendingExit]    = useState(null);

//   useEffect(() => {
//     const r = localStorage.getItem(STORAGE_KEY(user.id));
//     const h = localStorage.getItem(HISTORY_KEY(user.id));
//     const f = localStorage.getItem(FEEDBACK_KEY(user.id));
//     if (r) setResults(JSON.parse(r));
//     if (h) setHistory(JSON.parse(h));
//     if (f) setFeedbackMap(JSON.parse(f));
//   }, [user.id]);

//   useEffect(() => {
//     if (!quiz) return;
//     const handler = (e) => { e.preventDefault(); e.returnValue = ''; };
//     window.addEventListener('beforeunload', handler);
//     return () => window.removeEventListener('beforeunload', handler);
//   }, [quiz]);

//   const persist = useCallback((newResults, newHistory) => {
//     setResults(newResults);
//     setHistory(newHistory);
//     localStorage.setItem(STORAGE_KEY(user.id), JSON.stringify(newResults));
//     localStorage.setItem(HISTORY_KEY(user.id), JSON.stringify(newHistory));
//   }, [user.id]);

//   const persistFeedback = (assessmentId, feedback) => {
//     const updated = { ...feedbackMap, [assessmentId]: feedback };
//     setFeedbackMap(updated);
//     localStorage.setItem(FEEDBACK_KEY(user.id), JSON.stringify(updated));
//   };

//   const handleFeedbackSubmit = (feedback) => {
//     if (!showResult) return;
//     persistFeedback(showResult.assessment.id, feedback);
//     toast.success('Feedback submitted — thank you! 🙌');
//   };

//   // eslint-disable-next-line react-hooks/exhaustive-deps
//   const saveZeroResult = useCallback((assessment) => {
//     const resultData = { score:0, passed:false, correct:0, total:assessment.questions.length, date: new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) };
//     const historyEntry = { ...resultData, assessmentId:assessment.id, answers:{}, id:Date.now() };
//     const newResults = { ...results };
//     if (!newResults[assessment.id] || newResults[assessment.id].score === 0) newResults[assessment.id] = resultData;
//     persist(newResults, [historyEntry, ...history]);
//     toast.error('Assessment exited — recorded as 0%.');
//   }, [results, history, persist]);

//   const requestExit = useCallback((onConfirmedCallback) => {
//     if (!quiz) { onConfirmedCallback(); return; }
//     setPendingExit(() => onConfirmedCallback);
//     setShowExitWarn(true);
//   }, [quiz]);

//   const confirmExit = () => {
//     if (quiz) saveZeroResult(quiz.assessment);
//     setQuiz(null);
//     setShowExitWarn(false);
//     if (pendingExit) pendingExit();
//     setPendingExit(null);
//   };

//   const cancelExit = () => { setShowExitWarn(false); setPendingExit(null); };
//   const isUnlocked = (i) => i === 0 || results[ALL_ASSESSMENTS[i-1].id]?.passed === true;

//   const completedList = ALL_ASSESSMENTS.filter(a => results[a.id]?.passed);
//   const pendingList   = ALL_ASSESSMENTS.filter(a => !results[a.id]?.passed);

//   const handleStart = (assessment) => { setQuiz({ assessment, questionIndex:0, answers:{} }); setShowResult(null); };
//   const goNext  = () => setQuiz(q => ({ ...q, questionIndex: q.questionIndex + 1 }));
//   const goPrev  = () => setQuiz(q => ({ ...q, questionIndex: q.questionIndex - 1 }));
//   const setAnswer = (qId, opt) => setQuiz(q => ({ ...q, answers: { ...q.answers, [qId]: opt } }));

//   const handleSubmit = () => {
//     const { assessment, answers } = quiz;
//     let correct = 0;
//     assessment.questions.forEach(q => { if (answers[q.id] === q.answer) correct++; });
//     const score  = Math.round((correct / assessment.questions.length) * 100);
//     const passed = score >= assessment.passing_score;
//     const resultData = { score, passed, correct, total: assessment.questions.length, date: new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) };
//     const historyEntry = { ...resultData, assessmentId:assessment.id, answers, id:Date.now() };
//     const newResults = { ...results };
//     const existing = results[assessment.id];
//     if (!existing || score > existing.score) newResults[assessment.id] = resultData;
//     persist(newResults, [historyEntry, ...history]);
//     setQuiz(null);
//     setShowResult({ assessment, resultData, answers });
//     setShowFeedback(true);
//     if (passed) toast.success(`🎉 Passed ${assessment.title}!`);
//     else        toast.error('Almost there! Review your answers and try again.');
//   };

//   // ─── QUIZ SCREEN ──────────────────────────────────────────────────────────
//   if (quiz) {
//     const { assessment, questionIndex, answers } = quiz;
//     const q             = assessment.questions[questionIndex];
//     const total         = assessment.questions.length;
//     const progress      = ((questionIndex + 1) / total) * 100;
//     const answeredCount = Object.keys(answers).length;
//     const isLast        = questionIndex === total - 1;
//     const allAnswered   = answeredCount === total;
//     const c             = colorTokens[assessment.color];
//     const IC            = assessment.Icon;
//     const labels        = ['A','B','C','D'];

//     return (
//       <div className="min-h-screen bg-slate-50">
//         {showExitWarn && <ExitWarningModal assessmentTitle={assessment.title} onConfirm={confirmExit} onCancel={cancelExit} />}
//         <div className="bg-white border-b border-slate-100 sticky top-0 z-30 shadow-sm">
//           <div className="max-w-2xl mx-auto px-5 py-4">
//             <div className="flex items-center justify-between mb-3">
//               <button onClick={() => requestExit(() => {})}
//                 className="flex items-center gap-1.5 text-slate-500 hover:text-red-500 text-sm font-semibold transition-colors">
//                 <ArrowLeft className="w-4 h-4" /> Exit
//               </button>
//               <div className="flex items-center gap-2">
//                 <div className={`w-7 h-7 rounded-lg ${c.bg} flex items-center justify-center`}>
//                   <IC className={`w-3.5 h-3.5 ${c.text}`} />
//                 </div>
//                 <div className="text-center">
//                   <p className="font-bold text-slate-900 text-sm leading-none">{assessment.title}</p>
//                   <p className="text-xs text-slate-400 mt-0.5">Q{questionIndex+1} of {total}</p>
//                 </div>
//               </div>
//               <div className={`${c.pill} px-3 py-1.5 rounded-full text-xs font-bold`}>{answeredCount}/{total}</div>
//             </div>
//             <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
//               <motion.div className={`h-full ${c.bar} rounded-full`}
//                 initial={{ width:0 }} animate={{ width:`${progress}%` }} transition={{ duration:0.35 }} />
//             </div>
//           </div>
//         </div>
//         <div className="max-w-2xl mx-auto px-5 py-8">
//           <AnimatePresence mode="wait">
//             <motion.div key={questionIndex}
//               initial={{ opacity:0, x:40 }} animate={{ opacity:1, x:0 }}
//               exit={{ opacity:0, x:-40 }} transition={{ duration:0.18 }}>
//               <div className="bg-white rounded-2xl border border-slate-200 p-7 mb-5 shadow-sm">
//                 <div className={`inline-flex items-center gap-2 ${c.pill} px-3 py-1.5 rounded-full text-xs font-bold mb-5`}>
//                   <Target className="w-3 h-3" /> Question {questionIndex + 1}
//                 </div>
//                 <p className="text-xl font-bold text-slate-900 leading-relaxed">{q.question}</p>
//               </div>
//               <div className="space-y-3 mb-8">
//                 {q.options.map((opt, i) => {
//                   const sel = answers[q.id] === opt;
//                   return (
//                     <motion.button key={i} whileHover={{ scale:1.01 }} whileTap={{ scale:0.99 }}
//                       onClick={() => setAnswer(q.id, opt)}
//                       className={`w-full p-4 rounded-xl border-2 text-left transition-all flex items-center gap-4 ${
//                         sel ? `${c.border} ${c.bg} ring-2 ${c.ring} shadow-sm` : 'border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300'
//                       }`}>
//                       <div className={`w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center font-black text-sm transition-all ${
//                         sel ? `${c.btn.split(' ')[0]} text-white shadow-sm` : 'bg-slate-100 text-slate-500'
//                       }`}>{labels[i]}</div>
//                       <span className={`font-semibold text-sm flex-1 ${sel ? 'text-slate-900' : 'text-slate-700'}`}>{opt}</span>
//                       {sel && <CheckCircle className={`w-5 h-5 ${c.text} flex-shrink-0`} />}
//                     </motion.button>
//                   );
//                 })}
//               </div>
//               <div className="flex items-center justify-between">
//                 <button onClick={goPrev} disabled={questionIndex === 0}
//                   className="px-5 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold text-sm disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-2 hover:bg-slate-50">
//                   <ArrowLeft className="w-4 h-4" /> Prev
//                 </button>
//                 {isLast ? (
//                   <button onClick={handleSubmit} disabled={!allAnswered}
//                     className={`px-8 py-3 ${c.btn} text-white rounded-xl font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 shadow-lg`}>
//                     <Award className="w-4 h-4" />
//                     {allAnswered ? 'Submit & See Results' : `${total - answeredCount} unanswered`}
//                   </button>
//                 ) : (
//                   <button onClick={goNext} disabled={!answers[q.id]}
//                     className={`px-8 py-3 ${c.btn} text-white rounded-xl font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2`}>
//                     Next <ChevronRight className="w-4 h-4" />
//                   </button>
//                 )}
//               </div>
//             </motion.div>
//           </AnimatePresence>
//         </div>
//       </div>
//     );
//   }

//   // ─── LISTING SCREEN ───────────────────────────────────────────────────────
//   const TABS = [
//     { id:'assessments', label:'Assessments', Icon: Zap,        count: pendingList.length   },
//     { id:'completed',   label:'Completed',   Icon: BadgeCheck, count: completedList.length },
//     { id:'history',     label:'History',     Icon: History,    count: history.length       },
//   ];

//   return (
//     <div className="min-h-screen bg-slate-50 p-4 sm:p-6">

//       {/* ── FEEDBACK MODAL — always shown first after submit ── */}
//       <AnimatePresence>
//         {showFeedback && showResult && (
//           <FeedbackFormModal
//             assessment={showResult.assessment}
//             resultData={showResult.resultData}
//             existingFeedback={feedbackMap[showResult.assessment.id]}
//             onSubmit={(feedback) => {
//               handleFeedbackSubmit(feedback);
//               setTimeout(() => setShowFeedback(false), 1200);
//             }}
//             onSkip={() => setShowFeedback(false)}
//           />
//         )}
//       </AnimatePresence>

//       {/* ── RESULT MODAL — shown after feedback is dismissed ── */}
//       <AnimatePresence>
//         {showResult && !showFeedback && (
//           <ResultModal
//             showResult={showResult}
//             onClose={() => {
//               setShowResult(null);
//               setActiveTab(showResult.resultData.passed ? 'completed' : 'assessments');
//             }}
//             onDone={() => {
//               setShowResult(null);
//               setActiveTab('assessments');
//             }}
//             onHistory={() => { setShowResult(null); setActiveTab('history'); }}
//             onOpenFeedback={() => setShowFeedback(true)}
//             feedbackGiven={!!feedbackMap[showResult?.assessment?.id]}
//             onNext={() => {
//               const idx = ALL_ASSESSMENTS.findIndex(a => a.id === showResult.assessment.id);
//               setShowResult(null);
//               if (idx < ALL_ASSESSMENTS.length - 1 && isUnlocked(idx + 1)) handleStart(ALL_ASSESSMENTS[idx + 1]);
//               else setActiveTab('completed');
//             }}
//           />
//         )}
//       </AnimatePresence>

//       <div className="max-w-5xl mx-auto">
//         <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} className="mb-6">
//           <div className="flex items-center gap-3 mb-6">
//             <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-200">
//               <GraduationCap className="w-6 h-6 text-white" />
//             </div>
//             <div>
//               <h1 className="text-3xl font-black text-slate-900 leading-none">Assessments</h1>
//               <p className="text-slate-500 text-sm mt-0.5">Pass 70% to unlock the next level · All results saved automatically</p>
//             </div>
//           </div>

//           <OverallGradeBanner results={results} />

//           <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
//             {[
//               { label:'Total Assessments', value: ALL_ASSESSMENTS.length,                                              Icon: BookOpen,   color:'text-indigo-600',  bg:'bg-indigo-50 border-indigo-100'   },
//               { label:'Passed',            value: completedList.length,                                                Icon: BadgeCheck, color:'text-emerald-600', bg:'bg-emerald-50 border-emerald-100' },
//               { label:'Attempts Made',     value: history.length,                                                      Icon: History,    color:'text-violet-600',  bg:'bg-violet-50 border-violet-100'   },
//               { label:'Best Score',        value: history.length ? Math.max(...history.map(h=>h.score))+'%' : '—',    Icon: Star,       color:'text-amber-600',   bg:'bg-amber-50 border-amber-100'     },
//             ].map(s => {
//               const Si = s.Icon;
//               return (
//                 <div key={s.label} className={`${s.bg} border rounded-2xl p-4 flex items-center gap-3`}>
//                   <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center flex-shrink-0 shadow-sm">
//                     <Si className={`w-5 h-5 ${s.color}`} />
//                   </div>
//                   <div>
//                     <div className={`text-2xl font-black ${s.color} leading-none`}>{s.value}</div>
//                     <div className="text-xs text-slate-500 font-medium mt-0.5">{s.label}</div>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         </motion.div>

//         <div className="flex gap-1 bg-white border border-slate-200 rounded-2xl p-1.5 mb-6 w-fit shadow-sm">
//           {TABS.map(tab => {
//             const TI = tab.Icon;
//             const active = activeTab === tab.id;
//             return (
//               <button key={tab.id} onClick={() => setActiveTab(tab.id)}
//                 className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${active ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}>
//                 <TI className="w-4 h-4" />
//                 {tab.label}
//                 <span className={`px-2 py-0.5 rounded-full text-xs font-black ${active ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-500'}`}>{tab.count}</span>
//               </button>
//             );
//           })}
//         </div>

//         <AnimatePresence mode="wait">
//           {activeTab === 'assessments' && (
//             <motion.div key="assessments" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
//               {pendingList.length === 0 ? (
//                 <div className="text-center py-24 bg-white rounded-2xl border border-slate-200">
//                   <div className="text-6xl mb-4">🎉</div>
//                   <h3 className="text-xl font-black text-slate-900 mb-2">All Assessments Passed!</h3>
//                   <p className="text-slate-500">You've passed every assessment. Check the Completed tab.</p>
//                 </div>
//               ) : (
//                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
//                   {ALL_ASSESSMENTS.map((a, i) => {
//                     if (results[a.id]?.passed) return null;
//                     return <AssessmentCard key={a.id} assessment={a} result={results[a.id]} index={i} onStart={handleStart} locked={!isUnlocked(i)} />;
//                   })}
//                 </div>
//               )}
//             </motion.div>
//           )}

//           {activeTab === 'completed' && (
//             <motion.div key="completed" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
//               {completedList.length === 0 ? (
//                 <div className="text-center py-24 bg-white rounded-2xl border border-slate-200">
//                   <div className="text-6xl mb-4">📋</div>
//                   <h3 className="text-xl font-black text-slate-900 mb-2">Nothing here yet</h3>
//                   <p className="text-slate-500 mb-5">Pass an assessment to see it here.</p>
//                   <button onClick={() => setActiveTab('assessments')} className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all">Go to Assessments →</button>
//                 </div>
//               ) : (
//                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
//                   {completedList.map((a, i) => <AssessmentCard key={a.id} assessment={a} result={results[a.id]} index={i} onStart={handleStart} locked={false} />)}
//                 </div>
//               )}
//             </motion.div>
//           )}

//           {activeTab === 'history' && (
//             <motion.div key="history" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
//               {history.length === 0 ? (
//                 <div className="text-center py-24 bg-white rounded-2xl border border-slate-200">
//                   <div className="text-6xl mb-4">📂</div>
//                   <h3 className="text-xl font-black text-slate-900 mb-2">No attempts yet</h3>
//                   <p className="text-slate-500 mb-5">Every assessment you take will be saved here for review.</p>
//                   <button onClick={() => setActiveTab('assessments')} className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all">Take Your First Assessment →</button>
//                 </div>
//               ) : (
//                 <div className="space-y-3">
//                   <div className="flex items-center justify-between mb-2">
//                     <p className="text-sm font-bold text-slate-500">{history.length} attempt{history.length !== 1 ? 's' : ''} · Click any row to review answers</p>
//                   </div>
//                   {history.map((attempt, i) => <HistoryRow key={attempt.id} attempt={attempt} index={i} />)}
//                 </div>
//               )}
//             </motion.div>
//           )}
//         </AnimatePresence>
//       </div>
//     </div>
//   );
// };

// export default AssessmentsPage;

import React, { useEffect, useState } from 'react';
import { Clock, CheckCircle, Users, Info, Layers, Trophy, Target, Flame, BookOpen, TrendingUp } from 'lucide-react';

// ─── DATA ─────────────────────────────────────────────────────────────────────
const METRICS = {
  aiHours: 42,
  projectHours: 18,
  avgScore: 78,
  trainingSessions: 9,
};

const RUBRIC_SCORES = [
  { label: 'AI concepts',    score: 8.4 },
  { label: 'Data literacy',  score: 7.1 },
  { label: 'Model building', score: 6.8 },
  { label: 'Ethics & bias',  score: 8.0 },
  { label: 'Presentation',   score: 7.5 },
];

const WEEKLY_SCORES = [
  { week: 'Wk 1', score: 58 },
  { week: 'Wk 2', score: 63 },
  { week: 'Wk 3', score: 68 },
  { week: 'Wk 4', score: 72 },
  { week: 'Wk 5', score: 79 },
  { week: 'Wk 6', score: 84 },
];

// April 2025: starts on Tuesday (offset=1 from Mon)
const ACTIVE_DAYS = new Set([1,2,4,5,6,8,9,11,13,14,15,17,18,20,22,23,25,26,28,30]);
const DOW = ['M','T','W','T','F','S','S'];

const MILESTONES = [
  { label: 'AI Fundamentals completed',   done: true  },
  { label: 'First project submitted',     done: true  },
  { label: 'Machine Learning assessment', done: true  },
  { label: 'Advanced AI Topics',          done: false },
  { label: 'Final capstone project',      done: false },
];

const ACTIVITIES = [
  { text: 'Submitted Image Classifier project',          time: '2h ago',     color: '#0F6E56' },
  { text: 'Completed Machine Learning assessment · 82%', time: 'Yesterday',  color: '#534AB7' },
  { text: 'Attended NLP training session',               time: '2 days ago', color: '#185FA5' },
  { text: 'Peer reviewed 2 student projects',            time: '3 days ago', color: '#BA7517' },
  { text: 'Started Advanced AI Topics module',           time: '4 days ago', color: '#D85A30' },
];

// Upcoming sessions
const UPCOMING = [
  { title: 'NLP Workshop',          date: 'Apr 25', time: '3:00 PM', tag: 'Workshop' },
  { title: 'Model Eval Deep Dive',  date: 'Apr 27', time: '2:30 PM', tag: 'Session'  },
  { title: 'Capstone Kickoff',      date: 'Apr 30', time: '4:00 PM', tag: 'Project'  },
];

const RUBRIC_COLORS = ['#534AB7','#0F6E56','#185FA5','#D85A30','#BA7517'];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const useCountUp = (target, duration = 900) => {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = null;
    const step = ts => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setVal(Math.round(p * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);
  return val;
};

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
const MetricCard = ({ icon: Icon, value, suffix = '', label, delta, accentColor, accentBg }) => {
  const animated = useCountUp(value);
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
        {animated}{suffix}
      </div>
      <div style={{ fontSize: 12, color: 'var(--color-text-secondary, #64748b)', marginTop: 3 }}>{label}</div>
    </div>
  );
};

// ─── RUBRIC BARS ──────────────────────────────────────────────────────────────
const RubricSection = () => {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAnimated(true), 300); return () => clearTimeout(t); }, []);
  const avg = (RUBRIC_SCORES.reduce((s, r) => s + r.score, 0) / RUBRIC_SCORES.length).toFixed(1);
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <span style={{ fontSize: 11, color: 'var(--color-text-tertiary,#94a3b8)' }}>scored out of 10</span>
        <span style={{ fontSize: 11, fontWeight: 600, color: '#534AB7', background: '#EEEDFE', padding: '2px 9px', borderRadius: 99 }}>avg {avg}</span>
      </div>
      {RUBRIC_SCORES.map((r, i) => (
        <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 9 }}>
          <span style={{ fontSize: 11.5, color: 'var(--color-text-secondary,#64748b)', width: 100, flexShrink: 0 }}>{r.label}</span>
          <div style={{ flex: 1, height: 5, background: 'var(--color-background-tertiary,#f1f5f9)', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: 99, background: RUBRIC_COLORS[i],
              width: animated ? `${(r.score / 10) * 100}%` : '0%',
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
const ProgressChart = () => {
  const W = 400, H = 170, padL = 38, padB = 24, minY = 40, maxY = 100;
  const range = maxY - minY;
  const n = WEEKLY_SCORES.length;
  const getX = i => padL + (i / (n - 1)) * (W - padL - 6);
  const getY = s => ((maxY - s) / range) * (H - padB - 8) + 8;

  const lineParts = WEEKLY_SCORES.map((p, i) => {
    if (i === 0) return `M ${getX(0)} ${getY(p.score)}`;
    const x0 = getX(i - 1), y0 = getY(WEEKLY_SCORES[i - 1].score);
    const x1 = getX(i), y1 = getY(p.score);
    const cx = (x0 + x1) / 2;
    return `C ${cx} ${y0} ${cx} ${y1} ${x1} ${y1}`;
  });
  const linePath = lineParts.join(' ');
  const areaPath = linePath + ` L ${getX(n-1)} ${getY(minY-2)} L ${getX(0)} ${getY(minY-2)} Z`;

  return (
    <div style={{ position: 'relative' }}>
      <div style={{
        position: 'absolute', top: 0, right: 0,
        background: '#EAF3DE', borderRadius: 99, padding: '2px 8px',
        fontSize: 10, fontWeight: 600, color: '#3B6D11',
      }}>↑ +26% in 6 wks</div>
      <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}
        style={{ display: 'block', overflow: 'visible' }}
        role="img" aria-label="Assessment scores rose from 58% to 84% over 6 weeks">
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
        {WEEKLY_SCORES.map((p, i) => {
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
const StreakGrid = () => {
  // April 2025: April 1 = Tuesday → offset 1 from Monday
  const offset = 1;
  const daysInMonth = 30;
  const cells = Array.from({ length: 35 }, (_, i) => {
    const day = i - offset + 1;
    const valid = day >= 1 && day <= daysInMonth;
    return { day, valid, active: valid && ACTIVE_DAYS.has(day) };
  });

  return (
    <div>
      {/* Stat pills */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        {[
          { label: 'Active days', value: '20/30', color: '#534AB7', bg: '#EEEDFE' },
          { label: 'Best streak',  value: '6 days', color: '#0F6E56', bg: '#E1F5EE' },
          { label: 'This week',   value: '5 of 7', color: '#185FA5', bg: '#E6F1FB' },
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
const Milestones = () => {
  const done = MILESTONES.filter(m => m.done).length;
  const pct = Math.round((done / MILESTONES.length) * 100);
  return (
    <div>
      <div style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontSize: 11, color: 'var(--color-text-tertiary,#94a3b8)' }}>{done}/{MILESTONES.length} complete</span>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#0F6E56' }}>{pct}%</span>
        </div>
        <div style={{ height: 4, background: 'var(--color-background-tertiary,#f1f5f9)', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: '#0F6E56', borderRadius: 99 }} />
        </div>
      </div>
      {MILESTONES.map((m, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: i < MILESTONES.length - 1 ? '0.5px solid var(--color-border-tertiary,rgba(0,0,0,0.07))' : 'none' }}>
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
  Session:  { bg: '#E6F1FB', color: '#185FA5' },
  Project:  { bg: '#E1F5EE', color: '#0F6E56' },
};

const UpcomingSessions = () => (
  <div>
    {UPCOMING.map((s, i) => {
      const tc = TAG_COLORS[s.tag] || TAG_COLORS.Session;
      return (
        <div key={i} style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '9px 0',
          borderBottom: i < UPCOMING.length - 1 ? '0.5px solid var(--color-border-tertiary,rgba(0,0,0,0.07))' : 'none',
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

// ─── ACTIVITY LIST ────────────────────────────────────────────────────────────
const ActivityList = () => (
  <ul style={{ listStyle: 'none' }}>
    {ACTIVITIES.map((a, i) => (
      <li key={i} style={{
        display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 0',
        borderBottom: i < ACTIVITIES.length - 1 ? '0.5px solid var(--color-border-tertiary,rgba(0,0,0,0.08))' : 'none',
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
  return (
    <div style={{ padding: '22px 20px', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}>

      {/* Header */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-text-primary,#0f172a)', letterSpacing: '-0.2px' }}>AI Journey</div>
        <div style={{ fontSize: 12, color: 'var(--color-text-tertiary,#94a3b8)', marginTop: 2 }}>
          Student progress overview · Spring 2025
        </div>
      </div>

      {/* Metric cards */}
      <SectionLabel>Key metrics</SectionLabel>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 20 }}>
        <MetricCard icon={Clock}       value={METRICS.aiHours}          suffix="h"  label="AI lab hours"      delta="↑ +3.5h"       accentColor="#534AB7" accentBg="#EEEDFE" />
        <MetricCard icon={Layers}      value={METRICS.projectHours}     suffix="h"  label="Project hours"     delta="↑ 2 active"    accentColor="#0F6E56" accentBg="#E1F5EE" />
        <MetricCard icon={CheckCircle} value={METRICS.avgScore}         suffix="%"  label="Average score"     delta="↑ +4%"         accentColor="#854F0B" accentBg="#FAEEDA" />
        <MetricCard icon={Users}       value={METRICS.trainingSessions} suffix=""   label="Training sessions" delta="3 upcoming"    accentColor="#185FA5" accentBg="#E6F1FB" />
      </div>

      {/* Row 2: Rubric + Chart */}
      <div style={{ display: 'grid', gridTemplateColumns: '0.85fr 1.15fr', gap: 12, marginBottom: 12 }}>
        <Card title="Rubric scores" subtitle="Composite score per learning dimension">
          <RubricSection />
        </Card>
        <Card title="Progress over time" subtitle="Assessment scores · last 6 weeks">
          <ProgressChart />
        </Card>
      </div>

      {/* Row 3: Streak + Milestones */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
        <Card title="Monthly streak" subtitle="April 2025 — active learning days">
          <StreakGrid />
        </Card>
        <Card title="Milestones" subtitle="Learning path achievements">
          <Milestones />
        </Card>
      </div>

      {/* Row 4: Upcoming + Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
        <Card title="Upcoming sessions" subtitle="Next 3 scheduled events">
          <UpcomingSessions />
        </Card>
        <Card title="Recent activity" subtitle="Latest events across your AI journey">
          <ActivityList />
        </Card>
      </div>

      {/* Rubric formula note */}
      <Card style={{ background: 'var(--color-background-secondary, #f8fafc)' }}>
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
      </Card>

    </div>
  );
}