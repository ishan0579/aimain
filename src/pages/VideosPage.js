import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import {
  PlayCircle,
  FolderOpen,
  Clock,
  CalendarDays,
  Search,
  Film,
  Layers,
  MonitorPlay,
  CheckCircle2,
  Upload,
  MoreVertical,
  Trash2,
  Download,
  Share2,
  Eye,
  Clapperboard,
  Timer,
  BadgeCheck,
  Folder
} from 'lucide-react';

const projectVideos = [
  {
    id: 1,
    projectName: 'AI Chatbot — Phase 1',
    projectPhase: 'Phase 1',
    title: 'Demo Walkthrough — Chatbot Interface',
    description: 'Full demo of the conversational UI, intent detection, and response generation pipeline built in Phase 1.',
    duration: '12:34',
    uploadedAt: '2025-03-18',
    size: '98 MB',
    status: 'reviewed',
    gradient: 'from-violet-600 via-indigo-600 to-blue-700',
    accentColor: 'violet',
    projectIcon: '🤖',
  },
  {
    id: 2,
    projectName: 'AI Chatbot — Phase 2',
    projectPhase: 'Phase 2',
    title: 'NLP Model Integration & Testing',
    description: 'Screen recording of integrating the fine-tuned NLP model with the backend API and running evaluation tests.',
    duration: '08:52',
    uploadedAt: '2025-03-14',
    size: '72 MB',
    status: 'reviewed',
    gradient: 'from-blue-600 via-cyan-600 to-teal-600',
    accentColor: 'cyan',
    projectIcon: '🤖',
  },
  {
    id: 3,
    projectName: 'Image Classifier Project',
    projectPhase: 'Phase 1',
    title: 'Dataset Prep & Model Architecture',
    description: 'Walkthrough of image preprocessing steps, augmentation pipeline, and CNN architecture design choices.',
    duration: '21:10',
    uploadedAt: '2025-03-10',
    size: '167 MB',
    status: 'pending',
    gradient: 'from-emerald-600 via-green-600 to-lime-600',
    accentColor: 'emerald',
    projectIcon: '🖼️',
  },
  {
    id: 4,
    projectName: 'Image Classifier Project',
    projectPhase: 'Phase 2',
    title: 'Training Results & Accuracy Report',
    description: 'Live training session recording showing loss curves, accuracy metrics, and confusion matrix analysis.',
    duration: '15:28',
    uploadedAt: '2025-03-06',
    size: '122 MB',
    status: 'pending',
    gradient: 'from-amber-500 via-orange-500 to-red-500',
    accentColor: 'amber',
    projectIcon: '🖼️',
  },
  {
    id: 5,
    projectName: 'Recommendation Engine',
    projectPhase: 'Phase 1',
    title: 'Collaborative Filtering — Proof of Concept',
    description: 'Demonstrating the first working version of the collaborative filtering algorithm on the MovieLens dataset.',
    duration: '09:45',
    uploadedAt: '2025-02-27',
    size: '79 MB',
    status: 'reviewed',
    gradient: 'from-rose-600 via-pink-600 to-fuchsia-600',
    accentColor: 'rose',
    projectIcon: '⭐',
  },
  {
    id: 6,
    projectName: 'Recommendation Engine',
    projectPhase: 'Phase 2',
    title: 'Real-time Recommendation API Demo',
    description: 'End-to-end demo of the REST API serving personalised recommendations with sub-100ms latency.',
    duration: '18:03',
    uploadedAt: '2025-02-20',
    size: '143 MB',
    status: 'reviewed',
    gradient: 'from-fuchsia-600 via-purple-600 to-violet-700',
    accentColor: 'purple',
    projectIcon: '⭐',
  },
];

const accentMap = {
  violet: {
    dark:  { badge: 'bg-violet-500/15 text-violet-300 border border-violet-500/20' },
    light: { badge: 'bg-violet-100 text-violet-700 border border-violet-200' },
  },
  cyan: {
    dark:  { badge: 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/20' },
    light: { badge: 'bg-cyan-100 text-cyan-700 border border-cyan-200' },
  },
  emerald: {
    dark:  { badge: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/20' },
    light: { badge: 'bg-emerald-100 text-emerald-700 border border-emerald-200' },
  },
  amber: {
    dark:  { badge: 'bg-amber-500/15 text-amber-300 border border-amber-500/20' },
    light: { badge: 'bg-amber-100 text-amber-700 border border-amber-200' },
  },
  rose: {
    dark:  { badge: 'bg-rose-500/15 text-rose-300 border border-rose-500/20' },
    light: { badge: 'bg-rose-100 text-rose-700 border border-rose-200' },
  },
  purple: {
    dark:  { badge: 'bg-purple-500/15 text-purple-300 border border-purple-500/20' },
    light: { badge: 'bg-purple-100 text-purple-700 border border-purple-200' },
  },
};

const VideosPage = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [search, setSearch] = useState('');
  const [filterProject, setFilterProject] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [activeMenu, setActiveMenu] = useState(null);

  const uniqueProjects = [...new Set(projectVideos.map(v => v.projectName.split('—')[0].trim()))];

  const filtered = projectVideos.filter(v => {
    const matchSearch =
      v.title.toLowerCase().includes(search.toLowerCase()) ||
      v.projectName.toLowerCase().includes(search.toLowerCase()) ||
      v.description.toLowerCase().includes(search.toLowerCase());
    const matchProject = filterProject === 'all' || v.projectName.split('—')[0].trim() === filterProject;
    const matchStatus = filterStatus === 'all' || v.status === filterStatus;
    return matchSearch && matchProject && matchStatus;
  });

  const reviewed = projectVideos.filter(v => v.status === 'reviewed').length;
  const totalSecs = projectVideos.reduce((acc, v) => {
    const [m, s] = v.duration.split(':').map(Number);
    return acc + m * 60 + s;
  }, 0);
  const totalMins = Math.floor(totalSecs / 60);

  const accent = (video) =>
    accentMap[video.accentColor]?.[isDark ? 'dark' : 'light'] ||
    accentMap.violet[isDark ? 'dark' : 'light'];

  return (
    <div className={`min-h-full ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>

      {/* Hero Header */}
      <div className={`relative px-8 pt-8 pb-6 border-b overflow-hidden ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
        <div className={`absolute inset-0 pointer-events-none ${isDark
          ? 'bg-gradient-to-br from-indigo-950/40 via-transparent to-transparent'
          : 'bg-gradient-to-br from-indigo-50/80 via-transparent to-transparent'
        }`} />
        <div className={`absolute top-0 right-0 w-80 h-80 rounded-full blur-3xl pointer-events-none ${isDark ? 'bg-indigo-900/15' : 'bg-indigo-100/50'}`} />

        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="relative">
          <div className="flex items-center gap-4 mb-5">
            <div className={`p-3 rounded-2xl ${isDark
              ? 'bg-indigo-500/15 border border-indigo-500/20'
              : 'bg-indigo-600 shadow-lg shadow-indigo-200'
            }`}>
              <Clapperboard className={`w-6 h-6 ${isDark ? 'text-indigo-400' : 'text-white'}`} />
            </div>
            <div>
              <h1 className={`text-2xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Project Videos
              </h1>
              <p className={`text-sm mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                All videos submitted across your AI projects
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-3 flex-wrap">
            {[
              { icon: Film,       label: 'Total Videos',  value: projectVideos.length },
              { icon: BadgeCheck, label: 'Reviewed',       value: `${reviewed} / ${projectVideos.length}` },
              { icon: Timer,      label: 'Total Runtime',  value: `${Math.floor(totalMins / 60)}h ${totalMins % 60}m` },
              { icon: Layers,     label: 'Projects',       value: uniqueProjects.length },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06 + i * 0.05 }}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border ${isDark
                  ? 'bg-slate-900/60 border-white/5'
                  : 'bg-white border-slate-200 shadow-sm'
                }`}
              >
                <s.icon className={`w-4 h-4 ${isDark ? 'text-indigo-400' : 'text-indigo-500'}`} />
                <div>
                  <div className={`text-base font-bold font-mono leading-none ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {s.value}
                  </div>
                  <div className={`text-xs mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>{s.label}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Filters */}
      <div className={`px-8 py-3 flex gap-3 flex-wrap items-center border-b ${isDark ? 'border-white/5 bg-slate-900/30' : 'border-slate-200 bg-white/60'}`}>
        {/* Search */}
        <div className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border flex-1 min-w-48 ${isDark
          ? 'bg-slate-900/60 border-white/5 text-slate-300'
          : 'bg-white border-slate-200'
        }`}>
          <Search className="w-3.5 h-3.5 opacity-40 flex-shrink-0" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search videos or projects..."
            className="bg-transparent outline-none text-sm w-full placeholder:opacity-40"
          />
        </div>

        {/* Project filter */}
        <div className={`flex items-center gap-1 p-1 rounded-xl border ${isDark ? 'bg-slate-900/60 border-white/5' : 'bg-white border-slate-200'}`}>
          <button
            onClick={() => setFilterProject('all')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filterProject === 'all'
              ? isDark ? 'bg-indigo-500/20 text-indigo-300' : 'bg-indigo-100 text-indigo-700'
              : isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Folder className="w-3 h-3" />
            All
          </button>
          {uniqueProjects.map(p => (
            <button
              key={p}
              onClick={() => setFilterProject(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${filterProject === p
                ? isDark ? 'bg-indigo-500/20 text-indigo-300' : 'bg-indigo-100 text-indigo-700'
                : isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {p.split('—')[0].trim()}
            </button>
          ))}
        </div>

        {/* Status filter */}
        <div className={`flex items-center gap-1 p-1 rounded-xl border ${isDark ? 'bg-slate-900/60 border-white/5' : 'bg-white border-slate-200'}`}>
          {['all', 'reviewed', 'pending'].map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${filterStatus === s
                ? isDark ? 'bg-indigo-500/20 text-indigo-300' : 'bg-indigo-100 text-indigo-700'
                : isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Video Grid */}
      <div className="p-8">
        {filtered.length === 0 ? (
          <div className={`flex flex-col items-center justify-center py-24 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
            <MonitorPlay className="w-14 h-14 mb-4 opacity-25" />
            <p className="text-base font-semibold">No videos found</p>
            <p className="text-sm mt-1 opacity-60">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((video, i) => {
              const ac = accent(video);
              return (
                <motion.div
                  key={video.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className={`group relative rounded-2xl overflow-hidden border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${isDark
                    ? 'bg-slate-900/70 border-white/5 hover:border-white/10'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Thumbnail */}
                  <div className={`relative h-44 bg-gradient-to-br ${video.gradient}`}>
                    {/* Grid pattern */}
                    <div
                      className="absolute inset-0 opacity-10"
                      style={{
                        backgroundImage:
                          'linear-gradient(rgba(255,255,255,.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.15) 1px, transparent 1px)',
                        backgroundSize: '24px 24px',
                      }}
                    />
                    <div className="absolute inset-0 bg-black/20" />

                    {/* Project emoji */}
                    <div className="absolute top-3 left-3 text-2xl drop-shadow-lg select-none">
                      {video.projectIcon}
                    </div>

                    {/* Status pill */}
                    <div className={`absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-sm border ${
                      video.status === 'reviewed'
                        ? 'bg-emerald-500/25 border-emerald-400/30 text-emerald-100'
                        : 'bg-amber-500/25 border-amber-400/30 text-amber-100'
                    }`}>
                      {video.status === 'reviewed'
                        ? <><CheckCircle2 className="w-3 h-3" /> Reviewed</>
                        : <><Upload className="w-3 h-3" /> Pending</>
                      }
                    </div>

                    {/* Play button */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <motion.button
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.93 }}
                        className="w-14 h-14 rounded-full bg-white/15 backdrop-blur-md border border-white/30 flex items-center justify-center shadow-xl hover:bg-white/25 transition-all"
                      >
                        <PlayCircle className="w-8 h-8 text-white" />
                      </motion.button>
                    </div>

                    {/* Duration */}
                    <div className="absolute bottom-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/50 backdrop-blur-sm text-white text-xs font-mono font-semibold">
                      <Clock className="w-3 h-3" />
                      {video.duration}
                    </div>

                    {/* Phase */}
                    <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-black/40 backdrop-blur-sm text-white/80 text-xs font-medium">
                      {video.projectPhase}
                    </div>

                    {/* More menu */}
                    <button
                      onClick={e => { e.stopPropagation(); setActiveMenu(activeMenu === video.id ? null : video.id); }}
                      className="absolute top-10 right-3 w-7 h-7 rounded-lg bg-black/30 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <MoreVertical className="w-3.5 h-3.5 text-white" />
                    </button>

                    {/* Dropdown */}
                    {activeMenu === video.id && (
                      <div className={`absolute top-20 right-3 z-30 w-36 rounded-xl shadow-2xl border overflow-hidden ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-slate-200'}`}>
                        {[
                          { icon: Eye,      label: 'Preview' },
                          { icon: Share2,   label: 'Share' },
                          { icon: Download, label: 'Download' },
                          { icon: Trash2,   label: 'Delete', danger: true },
                        ].map(action => (
                          <button
                            key={action.label}
                            onClick={() => setActiveMenu(null)}
                            className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium transition-colors ${
                              action.danger
                                ? isDark ? 'text-rose-400 hover:bg-rose-500/10' : 'text-rose-500 hover:bg-rose-50'
                                : isDark ? 'text-slate-300 hover:bg-white/5' : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <action.icon className="w-3.5 h-3.5" />
                            {action.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Card body */}
                  <div className="p-4">
                    {/* Project name */}
                    <div className="flex items-center gap-1.5 mb-2">
                      <FolderOpen className={`w-3.5 h-3.5 flex-shrink-0 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                      <span className={`text-xs font-medium truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {video.projectName}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className={`text-sm font-bold leading-snug mb-2 line-clamp-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {video.title}
                    </h3>

                    {/* Description */}
                    <p className={`text-xs leading-relaxed line-clamp-2 mb-3 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                      {video.description}
                    </p>

                    {/* Footer */}
                    <div className={`flex items-center justify-between pt-3 border-t ${isDark ? 'border-white/5' : 'border-slate-100'}`}>
                      <div className="flex items-center gap-1.5">
                        <CalendarDays className={`w-3 h-3 ${isDark ? 'text-slate-600' : 'text-slate-400'}`} />
                        <span className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                          {new Date(video.uploadedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>{video.size}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ac.badge}`}>
                          {video.projectPhase}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default VideosPage;