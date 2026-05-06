import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { STATIC_PROJECTS, STATIC_PROGRESS } from '../lib/staticData';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { API } from '../lib/api';
import {
  ArrowLeft, Play, BookOpen, Target, Lightbulb, Wrench,
  CheckCircle, ExternalLink, Clock, Sparkles, FileText,
  Upload, X, AlertCircle, GraduationCap, Link2, Paperclip,
  ChevronRight, Youtube
} from 'lucide-react';
import { toast } from 'sonner';

// ── AI Tool URL map ──────────────────────────────────────────────────────────
const AI_TOOL_URLS = {
  'Google Quick Draw': 'https://quickdraw.withgoogle.com',
  'Quick Draw':        'https://quickdraw.withgoogle.com',
  'Teachable Machine': 'https://teachablemachine.withgoogle.com',
  'Google Translate':  'https://translate.google.com',
  'DALL-E':            'https://labs.openai.com',
  'Stable Diffusion':  'https://stablediffusionweb.com',
  'Midjourney':        'https://www.midjourney.com',
  'AIVA':              'https://www.aiva.ai',
  'Magenta Studio':    'https://magenta.tensorflow.org/studio',
  'Dialogflow':        'https://dialogflow.cloud.google.com',
  'Voiceflow':         'https://www.voiceflow.com',
  'Botpress':          'https://botpress.com',
  'Scratch':           'https://scratch.mit.edu',
  'Python':            'https://www.python.org',
  'Pandas':            'https://pandas.pydata.org',
  'Scikit-learn':      'https://scikit-learn.org',
  'ML5.js':            'https://ml5js.org',
  'Face-API.js':       'https://github.com/justadudewhohacks/face-api.js',
  'TensorFlow':        'https://www.tensorflow.org',
  'ChatGPT':           'https://chat.openai.com',
  'Hugging Face':      'https://huggingface.co',
};

const toDisplayText = (value) => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (typeof value === 'object') {
    return value.name || value.title || value.label || value.text || value.value || '';
  }
  return '';
};

const normalizeList = (value) => {
  if (!value) return [];
  const list = Array.isArray(value) ? value : String(value).split(',');
  return list.map(toDisplayText).map(item => item.trim()).filter(Boolean);
};

const getToolUrl = (toolName) => {
  const toolText = toDisplayText(toolName);
  if (!toolText) return null;
  if (AI_TOOL_URLS[toolText]) return AI_TOOL_URLS[toolText];
  const lower = toolText.toLowerCase();
  for (const [key, url] of Object.entries(AI_TOOL_URLS)) {
    if (lower.includes(key.toLowerCase()) || key.toLowerCase().includes(lower)) return url;
  }
  return null;
};

const normalizeText = (value = '') => toDisplayText(value).toLowerCase().replace(/['"]/g, '').trim();

const mapApiProjectToDetail = (apiProject) => {
  const staticMatch = STATIC_PROJECTS.find(p =>
    p.id === apiProject.id ||
    normalizeText(p.title) === normalizeText(apiProject.title)
  );

  let durationLabel = '2 hours';
  if (apiProject.durationHours) {
    durationLabel = `${apiProject.durationHours} hours`;
  } else if (apiProject.durationMinutes) {
    durationLabel = `${apiProject.durationMinutes} mins`;
  } else if (apiProject.estimated_time || staticMatch?.estimated_time) {
    durationLabel = apiProject.estimated_time || staticMatch?.estimated_time;
  }

  return {
    ...(staticMatch || {}),
    id: apiProject.id,
    title: apiProject.title || staticMatch?.title || 'Untitled Project',
    description: apiProject.description || staticMatch?.description || '',
    mission: apiProject.mission || staticMatch?.mission || apiProject.description || '',
    learning_objectives: normalizeList(apiProject.learningOutcomes || apiProject.learning_objectives || staticMatch?.learning_objectives || []),
    key_concepts: normalizeList(apiProject.concepts || apiProject.key_concepts || staticMatch?.key_concepts || []),
    ai_tools: normalizeList(apiProject.aiTools || apiProject.ai_tools || staticMatch?.ai_tools || []),
    year: apiProject.phase || staticMatch?.year || 'Year 1',
    order: apiProject.number || apiProject.sortOrder || apiProject.order || staticMatch?.order || 1,
    estimated_time: durationLabel,
    difficulty: apiProject.level || apiProject.difficulty || staticMatch?.difficulty || 'Beginner',
    video_url: apiProject.videoUrl || apiProject.video_url || staticMatch?.video_url || '',
    pdf_url: apiProject.pdfUrl || apiProject.pdf_url || staticMatch?.pdf_url || '',
    meet_url: apiProject.meetUrl || apiProject.meet_url || staticMatch?.meet_url || '',
    content: apiProject.content || staticMatch?.content || apiProject.description || '',
    instructions: apiProject.instructions || staticMatch?.instructions || '',
    status: apiProject.status || staticMatch?.status,
  };
};

// ── Google Classroom share URL builder ──────────────────────────────────────
// Uses Google Classroom's share endpoint — works without an API key.
// It opens the "Create assignment" flow in Classroom with the link pre-filled.
const buildClassroomUrl = ({ videoUrl, projectTitle }) => {
  const base = 'https://classroom.google.com/share';
  const params = new URLSearchParams();
  if (videoUrl) params.set('url', videoUrl);
  if (projectTitle) params.set('title', `${projectTitle} — AI Project Submission`);
  return `${base}?${params.toString()}`;
};

// ────────────────────────────────────────────────────────────────────────────

const ProjectDetailPage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme } = useTheme();

  const [project, setProject]         = useState(null);
  const [loading, setLoading]         = useState(true);
  const [activeTab, setActiveTab]     = useState('briefing');
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [submitting, setSubmitting]   = useState(false);
  const [evaluation, setEvaluation]   = useState(null);

  // ── NEW: PDF upload state ──
  const [pdfFile, setPdfFile]         = useState(null);    // File object
  const [pdfDragging, setPdfDragging] = useState(false);   // drag-over highlight
  const fileInputRef                  = useRef(null);

  const isDark = theme === 'dark';

  const fetchProject = useCallback(async () => {
    setLoading(true);
    try {
      const currentRes = await API.student.getCurrentProject();
      const currentJson = await currentRes.json();
      const currentProject = currentJson.success ? currentJson.data?.project : null;

      let foundProject = null;

      if (currentProject?.id === projectId) {
        foundProject = mapApiProjectToDetail(currentProject);
      } else {
        const projectsRes = await API.student.getProjects();
        const projectsJson = await projectsRes.json();
        const apiProject = projectsJson.success
          ? (projectsJson.data?.projects || []).find(p => p.id === projectId)
          : null;

        if (apiProject) {
          foundProject = mapApiProjectToDetail(apiProject);
        } else {
          const staticProject = STATIC_PROJECTS.find(p => p.id === projectId);
          if (staticProject) {
            foundProject = staticProject;
          }
        }
      }

      if (!foundProject) throw new Error('Project not found');
      setProject(foundProject);

      // Fetch evaluation data
      try {
        const gradesRes = await API.student.getGrades('type=projects');
        const gradesJson = await gradesRes.json();
        if (gradesJson.success) {
          const ev = (gradesJson.data?.projects || gradesJson.data?.grades?.projects || []).find(g => g.projectId === projectId);
          setEvaluation(ev);
        }
      } catch (err) {
        console.warn('Could not fetch evaluation:', err);
      }
    } catch (error) {
      console.error('Error fetching project:', error);
      toast.error('Failed to load project');
      setProject(null);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { fetchProject(); }, [fetchProject]);

  // ── PDF helpers ──────────────────────────────────────────────────────────
  const acceptPdf = (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf') { toast.error('Only PDF files are accepted'); return; }
    if (file.size > 20 * 1024 * 1024)   { toast.error('PDF must be under 20 MB');     return; }
    setPdfFile(file);
    toast.success(`"${file.name}" attached`);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setPdfDragging(false);
    const file = e.dataTransfer.files?.[0];
    acceptPdf(file);
  };

  const formatBytes = (bytes) => {
    if (bytes < 1024)         return `${bytes} B`;
    if (bytes < 1024 * 1024)  return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // ── Submit ───────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!submissionUrl.trim()) {
      toast.error('Please enter your YouTube video link');
      return;
    }
    setSubmitting(true);
    try {
      // Simulate API call (replace with real submission logic)
      await new Promise(r => setTimeout(r, 1500));
      toast.success('Project submitted! Waiting for your trainer to review…');
      setTimeout(() => {
        toast.success('Congratulations! Project completed!');
        navigate('/student/dashboard');
      }, 2000);
    } catch (error) {
      console.error('Error submitting project:', error);
      toast.error('Failed to submit project');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Google Classroom ─────────────────────────────────────────────────────
  const handleClassroomSubmit = () => {
    if (!submissionUrl.trim()) {
      toast.error('Please enter your YouTube video link first');
      return;
    }
    const url = buildClassroomUrl({
      videoUrl:     submissionUrl,
      projectTitle: project?.title ?? 'AI Project',
    });
    window.open(url, '_blank', 'noopener,noreferrer');
    toast.success('Opening Google Classroom…');
  };

  // ────────────────────────────────────────────────────────────────────────
  if (loading) return (
    <div className={`flex items-center justify-center h-full ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>Loading project...</p>
      </div>
    </div>
  );

  if (!project) return (
    <div className={`flex items-center justify-center h-full ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>Project not found</p>
    </div>
  );

  const tabs = [
    { id: 'briefing', label: 'Briefing', icon: Target      },
    { id: 'training', label: 'Training', icon: BookOpen    },
    { id: 'submit',   label: 'Submit',   icon: CheckCircle },
  ];
  if (evaluation) {
    tabs.push({ id: 'evaluation', label: 'Evaluation', icon: GraduationCap });
  }

  return (
    <div data-testid="project-detail-page" className={`min-h-full ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>

      {/* ── Sticky header ── */}
      <div className={`sticky top-0 z-10 border-b ${
        isDark ? 'bg-slate-900/80 backdrop-blur-xl border-slate-800' : 'bg-white/80 backdrop-blur-xl border-slate-200'
      }`}>
        <div className="px-6 py-4">
          <button
            onClick={() => navigate('/student/projects')}
            className={`flex items-center gap-2 mb-3 text-sm ${
              isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Projects
          </button>

          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className={`w-4 h-4 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
                <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                  Project {project.order}
                </span>
              </div>
              <h1 className={`text-2xl font-bold mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {project.title}
              </h1>
              <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                {project.mission}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs ${
                isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600'
              }`}>
                <Clock className="w-3 h-3" />
                <span>{project.estimated_time}</span>
              </div>
              <div className={`px-2 py-1 rounded-lg text-xs font-medium ${
                project.difficulty === 'Beginner'
                  ? isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-700'
                  : project.difficulty === 'Intermediate'
                  ? isDark ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-700'
                  : isDark ? 'bg-rose-500/20 text-rose-400' : 'bg-rose-100 text-rose-700'
              }`}>
                {project.difficulty}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6">
          <div className="flex gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  data-testid={`tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-all relative ${
                    isActive
                      ? isDark ? 'text-white' : 'text-indigo-600'
                      : isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {isActive && (
                    <motion.div layoutId="projectTab"
                      className={`absolute bottom-0 left-0 right-0 h-0.5 ${isDark ? 'bg-indigo-400' : 'bg-indigo-600'}`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Tab content ── */}
      <div className="p-6 max-w-4xl">

        {/* ════ BRIEFING ════ */}
        {activeTab === 'briefing' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            {/* Mission */}
            <div className={`rounded-xl border p-5 ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className="flex items-center gap-2 mb-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDark ? 'bg-indigo-500/20' : 'bg-indigo-100'}`}>
                  <Target className={`w-4 h-4 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
                </div>
                <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Mission</h2>
              </div>
              <p className={isDark ? 'text-slate-300' : 'text-slate-700'}>{project.mission}</p>
            </div>

            {/* Learning Objectives */}
            <div className={`rounded-xl border p-5 ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className="flex items-center gap-2 mb-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDark ? 'bg-purple-500/20' : 'bg-purple-100'}`}>
                  <Lightbulb className={`w-4 h-4 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
                </div>
                <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Learning Objectives</h2>
              </div>
              <ul className="space-y-2">
                {project.learning_objectives.map((obj, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${isDark ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-600'}`}>
                      <span className="text-xs font-bold">{i + 1}</span>
                    </div>
                    <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Concepts + Tools grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`rounded-xl border p-5 ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}>
                <h3 className={`text-sm font-semibold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>Key Concepts</h3>
                <div className="flex flex-wrap gap-2">
                  {project.key_concepts.map((concept, i) => (
                    <span key={i} className={`px-3 py-1 rounded-full text-xs font-medium ${isDark ? 'bg-indigo-500/20 text-indigo-300' : 'bg-indigo-100 text-indigo-700'}`}>
                      {concept}
                    </span>
                  ))}
                </div>
              </div>

              <div className={`rounded-xl border p-5 ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}>
                <h3 className={`text-sm font-semibold mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>AI Tools Required</h3>
                <p className={`text-xs mb-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Click a tool to open it →</p>
                <div className="flex flex-wrap gap-2">
                  {project.ai_tools.map((tool, i) => {
                    const url = getToolUrl(tool);
                    return url ? (
                      <a key={i} href={url} target="_blank" rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all group
                          ${isDark
                            ? 'bg-orange-500/20 text-orange-300 hover:bg-orange-500/35 ring-1 ring-orange-500/30 hover:ring-orange-400/60'
                            : 'bg-orange-100 text-orange-700 hover:bg-orange-200 ring-1 ring-orange-200 hover:ring-orange-400'
                          }`}>
                        {tool}
                        <ExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                      </a>
                    ) : (
                      <span key={i} className={`px-3 py-1 rounded-full text-xs font-medium ${isDark ? 'bg-orange-500/20 text-orange-300' : 'bg-orange-100 text-orange-700'}`}>
                        {tool}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ════ TRAINING ════ */}
        {activeTab === 'training' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">

            {/* Step 1: Video */}
            {project.video_url && (
              <div className={`rounded-xl border overflow-hidden ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}>
                <div className={`flex items-center gap-3 px-5 py-3 border-b ${isDark ? 'border-slate-800 bg-red-500/5' : 'border-slate-100 bg-red-50/50'}`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-red-500/20' : 'bg-red-100'}`}>
                    <Play className={`w-4 h-4 ${isDark ? 'text-red-400' : 'text-red-600'}`} />
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Watch Training Video</p>
                    <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Start here — watch before reading</p>
                  </div>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${isDark ? 'bg-red-500/15 text-red-400' : 'bg-red-100 text-red-600'}`}>Step 1</span>
                </div>
                <div className="px-5 py-4">
                  <a href={project.video_url} target="_blank" rel="noopener noreferrer"
                    className={`flex items-center gap-4 p-3.5 rounded-xl border transition-all group ${isDark ? 'bg-slate-800/60 border-slate-700 hover:border-red-500/40 hover:bg-red-500/5' : 'bg-slate-50 border-slate-200 hover:border-red-300 hover:bg-red-50'}`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-red-500/20' : 'bg-red-100'}`}>
                      <svg className={`w-5 h-5 ${isDark ? 'text-red-400' : 'text-red-600'}`} viewBox="0 0 24 24" fill="currentColor">
                        <path d="M21.543 6.498C22 8.28 22 12 22 12s0 3.72-.457 5.502c-.254.985-.997 1.76-1.938 2.022C17.896 20 12 20 12 20s-5.893 0-7.605-.476c-.945-.266-1.687-1.04-1.938-2.022C2 15.72 2 12 2 12s0-3.72.457-5.502c.254-.985.997-1.76 1.938-2.022C6.107 4 12 4 12 4s5.896 0 7.605.476c.945.266 1.687 1.04 1.938 2.022zM10 15.5l6-3.5-6-3.5v7z"/>
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-800'}`}>Project Training Video</p>
                      <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>youtube.com · Opens in new tab</p>
                    </div>
                    <ExternalLink className={`w-4 h-4 flex-shrink-0 transition-transform group-hover:translate-x-0.5 ${isDark ? 'text-slate-500 group-hover:text-red-400' : 'text-slate-400 group-hover:text-red-500'}`} />
                  </a>
                </div>
              </div>
            )}

            {/* Step 2: Reference PDF */}
            <div className={`rounded-xl border overflow-hidden ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className={`flex items-center gap-3 px-5 py-3 border-b ${isDark ? 'border-slate-800 bg-amber-500/5' : 'border-slate-100 bg-amber-50/50'}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-amber-500/20' : 'bg-amber-100'}`}>
                  <FileText className={`w-4 h-4 ${isDark ? 'text-amber-400' : 'text-amber-600'}`} />
                </div>
                <div className="flex-1">
                  <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Reference PDF</p>
                  <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Attached reading material for this project</p>
                </div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${isDark ? 'bg-amber-500/15 text-amber-400' : 'bg-amber-100 text-amber-600'}`}>Step 2</span>
              </div>
              <div className="px-5 py-4">
                {project.pdf_url ? (
                  <a href={project.pdf_url} target="_blank" rel="noopener noreferrer"
                    className={`flex items-center gap-4 p-3.5 rounded-xl border transition-all group ${isDark ? 'bg-slate-800/60 border-slate-700 hover:border-amber-500/40 hover:bg-amber-500/5' : 'bg-slate-50 border-slate-200 hover:border-amber-300 hover:bg-amber-50'}`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-amber-500/20' : 'bg-amber-100'}`}>
                      <FileText className={`w-5 h-5 ${isDark ? 'text-amber-400' : 'text-amber-600'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-800'}`}>{project.title} — Reference Guide</p>
                      <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>PDF · Opens in new tab</p>
                    </div>
                    <ExternalLink className={`w-4 h-4 flex-shrink-0 ${isDark ? 'text-slate-500 group-hover:text-amber-400' : 'text-slate-400 group-hover:text-amber-500'}`} />
                  </a>
                ) : (
                  <div className={`flex items-center gap-4 p-3.5 rounded-xl border border-dashed ${isDark ? 'border-slate-700 bg-slate-800/20' : 'border-slate-200 bg-slate-50'}`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-slate-700/50' : 'bg-slate-100'}`}>
                      <FileText className={`w-5 h-5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                    </div>
                    <div>
                      <p className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>No PDF attached yet</p>
                      <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>Your trainer will upload reference material here</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Step 3: Google Meet */}
            <div className={`rounded-xl border overflow-hidden ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className={`flex items-center gap-3 px-5 py-3 border-b ${isDark ? 'border-slate-800 bg-emerald-500/5' : 'border-slate-100 bg-emerald-50/50'}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-emerald-500/20' : 'bg-emerald-100'}`}>
                  <svg className={`w-4 h-4 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
                  </svg>
                </div>
                <div className="flex-1">
                  <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Live Doubt Session</p>
                  <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Join Google Meet to ask your trainer</p>
                </div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-100 text-emerald-600'}`}>Step 3</span>
              </div>
              <div className="px-5 py-4">
                {project.meet_url ? (
                  <a href={project.meet_url} target="_blank" rel="noopener noreferrer"
                    className={`flex items-center gap-4 p-3.5 rounded-xl border transition-all group ${isDark ? 'bg-slate-800/60 border-slate-700 hover:border-emerald-500/40 hover:bg-emerald-500/5' : 'bg-slate-50 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50'}`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-emerald-500/20' : 'bg-emerald-100'}`}>
                      <svg className={`w-5 h-5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11l-4 4z"/>
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-800'}`}>Join Google Meet</p>
                      <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>meet.google.com · Opens in new tab</p>
                    </div>
                    <div className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-100 text-emerald-700'}`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />Live
                    </div>
                  </a>
                ) : (
                  <div className={`flex items-center gap-4 p-3.5 rounded-xl border border-dashed ${isDark ? 'border-slate-700 bg-slate-800/20' : 'border-slate-200 bg-slate-50'}`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-slate-700/50' : 'bg-slate-100'}`}>
                      <svg className={`w-5 h-5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11l-4 4z"/>
                      </svg>
                    </div>
                    <div>
                      <p className={`text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>No Meet link scheduled yet</p>
                      <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>Your trainer will share a Google Meet link here</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Step 4: Read */}
            <div className={`rounded-xl border overflow-hidden ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className={`flex items-center gap-3 px-5 py-3 border-b ${isDark ? 'border-slate-800 bg-blue-500/5' : 'border-slate-100 bg-blue-50/50'}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
                  <BookOpen className={`w-4 h-4 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                </div>
                <div className="flex-1">
                  <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Read</p>
                  <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Study the concept before you begin</p>
                </div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${isDark ? 'bg-blue-500/15 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>Step 4</span>
              </div>
              <div className="px-5 py-4">
                <p className={`leading-relaxed whitespace-pre-line text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{project.content}</p>
              </div>
            </div>

            {/* Step 5: Do */}
            <div className={`rounded-xl border overflow-hidden ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className={`flex items-center gap-3 px-5 py-3 border-b ${isDark ? 'border-slate-800 bg-indigo-500/5' : 'border-slate-100 bg-indigo-50/50'}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-indigo-500/20' : 'bg-indigo-100'}`}>
                  <CheckCircle className={`w-4 h-4 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
                </div>
                <div className="flex-1">
                  <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Do</p>
                  <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Follow these steps to complete your project</p>
                </div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${isDark ? 'bg-indigo-500/15 text-indigo-400' : 'bg-indigo-100 text-indigo-600'}`}>Step 5</span>
              </div>
              <div className="px-5 py-4">
                <p className={`leading-relaxed whitespace-pre-line text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{project.instructions}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* ════ SUBMIT ════ */}
        {activeTab === 'submit' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 max-w-2xl">

            {/* Requirements banner */}
            <div className={`rounded-xl p-4 border ${isDark ? 'bg-indigo-500/10 border-indigo-500/20' : 'bg-indigo-50 border-indigo-100'}`}>
              <h3 className={`font-semibold text-sm mb-2.5 ${isDark ? 'text-indigo-300' : 'text-indigo-900'}`}>
                Submission Requirements
              </h3>
              <div className="space-y-1.5">
                {[
                  { label: '1-minute YouTube video demonstrating your project', required: true  },
                  { label: 'Project Abstract PDF (optional but recommended)',    required: false },
                ].map(({ label, required }) => (
                  <div key={label} className="flex items-center gap-2">
                    <CheckCircle className={`w-4 h-4 flex-shrink-0 ${isDark ? 'text-indigo-400' : 'text-indigo-500'}`} />
                    <span className={`text-sm ${isDark ? 'text-indigo-300/80' : 'text-indigo-800'}`}>
                      {label}
                      {required && <span className="text-red-400 ml-1">*</span>}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Main submission card ── */}
            <div className={`rounded-xl border overflow-hidden ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className={`px-5 py-3.5 border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                <h2 className={`text-base font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Submit Your Project</h2>
                <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Fill in the details below and choose how to submit</p>
              </div>

              <div className="p-5 space-y-5">

                {/* ── 1. YouTube URL ── */}
                <div>
                  <label className={`flex items-center gap-1.5 text-sm font-medium mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    <Youtube className="w-4 h-4 text-red-500" />
                    YouTube Video Link
                    <span className="text-red-400 text-xs">*</span>
                  </label>
                  <div className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border transition-colors ${
                    isDark
                      ? 'bg-slate-800 border-slate-700 focus-within:border-indigo-500'
                      : 'bg-white border-slate-200 focus-within:border-indigo-400'
                  } focus-within:ring-2 focus-within:ring-indigo-500/20`}>
                    <Link2 className={`w-4 h-4 flex-shrink-0 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                    <input
                      type="url"
                      data-testid="submission-url-input"
                      value={submissionUrl}
                      onChange={e => setSubmissionUrl(e.target.value)}
                      placeholder="https://youtube.com/watch?v=..."
                      className={`flex-1 bg-transparent outline-none text-sm ${isDark ? 'text-white placeholder:text-slate-600' : 'text-slate-900 placeholder:text-slate-400'}`}
                    />
                    {submissionUrl && (
                      <button onClick={() => setSubmissionUrl('')}>
                        <X className={`w-3.5 h-3.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                      </button>
                    )}
                  </div>
                </div>

                {/* ── 2. PDF Upload ── */}
                <div>
                  <label className={`flex items-center gap-1.5 text-sm font-medium mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    <Paperclip className="w-4 h-4 text-amber-500" />
                    Project Abstract PDF
                    <span className={`text-xs font-normal ml-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>(optional)</span>
                  </label>

                  {/* Drop zone */}
                  <div
                    onDragOver={e => { e.preventDefault(); setPdfDragging(true); }}
                    onDragLeave={() => setPdfDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => !pdfFile && fileInputRef.current?.click()}
                    className={`relative rounded-xl border-2 border-dashed transition-all cursor-pointer ${
                      pdfDragging
                        ? isDark ? 'border-indigo-400 bg-indigo-500/10' : 'border-indigo-400 bg-indigo-50'
                        : pdfFile
                        ? isDark ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-emerald-300 bg-emerald-50'
                        : isDark ? 'border-slate-700 hover:border-slate-500 bg-slate-800/30 hover:bg-slate-800/60' : 'border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={e => acceptPdf(e.target.files?.[0])}
                    />

                    <AnimatePresence mode="wait">
                      {pdfFile ? (
                        /* ── File attached state ── */
                        <motion.div key="attached"
                          initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                          className="flex items-center gap-4 p-4"
                        >
                          <div className={`w-10 h-12 rounded-lg flex flex-col items-center justify-center flex-shrink-0 ${isDark ? 'bg-emerald-500/20' : 'bg-emerald-100'}`}>
                            <FileText className={`w-5 h-5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
                            <span className={`text-[8px] font-bold mt-0.5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>PDF</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-semibold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>{pdfFile.name}</p>
                            <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{formatBytes(pdfFile.size)}</p>
                          </div>
                          <button
                            onClick={e => { e.stopPropagation(); setPdfFile(null); }}
                            className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border transition-colors flex-shrink-0 ${
                              isDark ? 'border-slate-700 text-slate-400 hover:text-red-400 hover:border-red-500/40' : 'border-slate-200 text-slate-500 hover:text-red-500 hover:border-red-200'
                            }`}
                          >
                            <X className="w-3 h-3" /> Remove
                          </button>
                        </motion.div>
                      ) : (
                        /* ── Empty / drag state ── */
                        <motion.div key="empty"
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                          className="flex flex-col items-center justify-center py-8 px-4 text-center"
                        >
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${isDark ? 'bg-slate-700/60' : 'bg-slate-200/80'}`}>
                            <Upload className={`w-5 h-5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
                          </div>
                          <p className={`text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                            {pdfDragging ? 'Drop your PDF here' : 'Drag & drop your PDF here'}
                          </p>
                          <p className={`text-xs mt-1 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                            or <span className={`font-medium ${isDark ? 'text-indigo-400' : 'text-indigo-500'}`}>click to browse</span> · PDF only · Max 20 MB
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* ── Submit buttons ── */}
                <div className={`pt-1 border-t ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                  <p className={`text-xs font-medium mb-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Choose how to submit</p>
                  <div className="flex flex-col sm:flex-row gap-3">

                    {/* Submit to Platform */}
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      data-testid="submit-project-button"
                      onClick={handleSubmit}
                      disabled={submitting || !submissionUrl.trim()}
                      className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                        isDark
                          ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/40'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200'
                      }`}
                    >
                      {submitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                          Submitting…
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          Submit to Platform
                        </>
                      )}
                    </motion.button>

                    {/* Submit to Google Classroom */}
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      onClick={handleClassroomSubmit}
                      disabled={!submissionUrl.trim()}
                      className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                        isDark
                          ? 'bg-white/5 hover:bg-white/10 border-white/10 hover:border-white/20 text-white'
                          : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-800'
                      }`}
                    >
                      {/* Google Classroom icon */}
                      <svg viewBox="0 0 24 24" className="w-4 h-4 flex-shrink-0" fill="none">
                        <rect width="24" height="24" rx="4" fill="#0F9D58"/>
                        <path d="M12 7a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm-5 8.5c0-1.66 3.33-2.5 5-2.5s5 .84 5 2.5V17H7v-1.5z" fill="white"/>
                      </svg>
                      Submit to Classroom
                      <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                    </motion.button>
                  </div>

                  {/* Classroom note */}
                  <p className={`text-xs mt-2.5 flex items-start gap-1.5 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                    "Submit to Classroom" opens Google Classroom in a new tab with your video link pre-filled. Sign in with your school Google account if prompted.
                  </p>
                </div>
              </div>
            </div>

            {/* Note */}
            <div className={`rounded-lg p-4 text-sm ${isDark ? 'bg-amber-500/10 border border-amber-500/20 text-amber-300' : 'bg-amber-50 border border-amber-200 text-amber-800'}`}>
              <strong>Note:</strong> Your project will be reviewed by your AI Lab Trainer. Once graded, the next project will be automatically unlocked!
            </div>
          </motion.div>
        )}

        {/* ════ EVALUATION ════ */}
        {activeTab === 'evaluation' && evaluation && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className={`rounded-xl border p-6 ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Instructor Evaluation</h2>
                  <p className={`text-sm ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Graded on {new Date(evaluation.reviewedAt || evaluation.updatedAt || Date.now()).toLocaleDateString()}</p>
                </div>
                <div className={`text-right px-4 py-2 rounded-2xl ${isDark ? 'bg-indigo-500/10' : 'bg-indigo-50'}`}>
                  <div className={`text-2xl font-black ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                    {Math.round(evaluation.averageScore || evaluation.score)}/5
                  </div>
                  <div className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-indigo-400/60' : 'text-indigo-600/60'}`}>
                    Overall Score
                  </div>
                </div>
              </div>

              {/* Rubric Breakdown */}
              {evaluation.rubric && (
                <div className="mb-8">
                  <h3 className={`text-xs font-bold uppercase tracking-widest mb-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Rubric Breakdown</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {Object.entries(evaluation.rubric).map(([key, val]) => (
                      <div key={key} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-medium">
                          <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</span>
                          <span className={isDark ? 'text-white' : 'text-slate-900'}>{val}/5</span>
                        </div>
                        <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(val / 5) * 100}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className="h-full bg-indigo-500"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Qualitative Feedback */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {evaluation.feedbackPositive && (
                  <div className={`p-4 rounded-xl border ${isDark ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-emerald-50 border-emerald-100'}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="w-4 h-4 text-emerald-500" />
                      <span className={`text-sm font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>What Went Well</span>
                    </div>
                    <p className={`text-sm leading-relaxed ${isDark ? 'text-emerald-300/80' : 'text-emerald-800'}`}>{evaluation.feedbackPositive}</p>
                  </div>
                )}
                {evaluation.feedbackProTip && (
                  <div className={`p-4 rounded-xl border ${isDark ? 'bg-amber-500/5 border-amber-500/20' : 'bg-amber-50 border-amber-100'}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <Lightbulb className="w-4 h-4 text-amber-500" />
                      <span className={`text-sm font-bold ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>Pro Tip for Growth</span>
                    </div>
                    <p className={`text-sm leading-relaxed ${isDark ? 'text-amber-300/80' : 'text-amber-800'}`}>{evaluation.feedbackProTip}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Showcase Candidate */}
            {evaluation.isShowcaseCandidate && (
              <div className={`p-4 rounded-xl border flex items-center gap-3 ${isDark ? 'bg-purple-500/10 border-purple-500/20' : 'bg-purple-50 border-purple-100'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isDark ? 'bg-purple-500/20' : 'bg-purple-100'}`}>
                  <Trophy className="w-5 h-5 text-purple-500" />
                </div>
                <div>
                  <div className={`text-sm font-bold ${isDark ? 'text-purple-300' : 'text-purple-900'}`}>Hall of Fame Candidate</div>
                  <div className={`text-xs ${isDark ? 'text-purple-400/80' : 'text-purple-700/80'}`}>Your trainer flagged this project as an exceptional submission!</div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ProjectDetailPage;
