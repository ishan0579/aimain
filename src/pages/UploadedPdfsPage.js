import React, { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { API } from '../lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Download, Search, Trash2, Eye,
  Calendar, HardDrive, BookOpen, Share2,
  MoreVertical, CheckCircle2, Tag, SortAsc,
  Star, ChevronDown, X, Award, MessageSquareQuote,
  TrendingUp, Filter
} from 'lucide-react';

const SUBJECT_COLORS = {
  'Project':     { dot: '#f97316', bg: 'rgba(249,115,22,0.10)' },
  'AI & ML':     { dot: '#8b5cf6', bg: 'rgba(139,92,246,0.10)' },
  'Programming': { dot: '#06b6d4', bg: 'rgba(6,182,212,0.10)'  },
  'Mathematics': { dot: '#10b981', bg: 'rgba(16,185,129,0.10)' },
  'Data Science':{ dot: '#3b82f6', bg: 'rgba(59,130,246,0.10)' },
  'Tools':       { dot: '#ec4899', bg: 'rgba(236,72,153,0.10)' },
};

const getUploadUrl = (upload) =>
  upload?.fileUrl ||
  upload?.url ||
  upload?.downloadUrl ||
  upload?.driveUrl ||
  upload?.file?.url ||
  upload?.file?.fileUrl ||
  '';

const formatSize = (bytes) => {
  const size = Number(bytes) || 0;
  if (!size) return '—';
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const normalizePdfUpload = (upload, index) => {
  const rawScore = upload.score ?? upload.marks ?? upload.evaluation?.score ?? null;
  const numericScore = Number(rawScore);
  const score = rawScore === null || rawScore === undefined || rawScore === '' || Number.isNaN(numericScore) ? null : numericScore;
  const reviewed = upload.reviewStatus === 'REVIEWED' || upload.status === 'GRADED' || score !== null;
  const projectTitle = upload.project?.title || upload.projectTitle || upload.title || 'Project Submission';
  const fileName = upload.fileName || upload.originalName || upload.name || `${projectTitle}.pdf`;

  return {
    id: upload.id || upload._id || `${fileName}-${index}`,
    title: fileName || projectTitle,
    subject: upload.subject || upload.project?.subject || 'Project',
    uploadedAt: upload.uploadedAt || upload.submittedAt || upload.createdAt || new Date().toISOString(),
    size: formatSize(upload.sizeBytes || upload.fileSize || upload.size),
    pages: upload.pageCount || upload.pages || '—',
    status: reviewed ? 'reviewed' : 'pending',
    downloads: upload.downloads || 0,
    tags: Array.isArray(upload.tags) && upload.tags.length ? upload.tags : ['submission', 'pdf'],
    score,
    teacher_feedback: upload.teacherFeedback || upload.feedback || upload.evaluation?.teacherFeedback || null,
    fileUrl: getUploadUrl(upload),
    projectTitle,
  };
};

const getGrade = (score) => {
  if (score >= 90) return { grade: 'A+', color: '#10b981', bar: '#10b981' };
  if (score >= 80) return { grade: 'A',  color: '#8b5cf6', bar: '#8b5cf6' };
  if (score >= 70) return { grade: 'B',  color: '#3b82f6', bar: '#3b82f6' };
  if (score >= 60) return { grade: 'C',  color: '#f59e0b', bar: '#f59e0b' };
  return              { grade: 'D',  color: '#ef4444', bar: '#ef4444' };
};

const triggerDownload = (pdf) => {
  if (pdf.fileUrl) { const a = document.createElement('a'); a.href = pdf.fileUrl; a.download = `${pdf.title}.pdf`; a.click(); return; }
};

/* ── Score ring ─────────────────────────────────── */
const ScoreRing = ({ score }) => {
  if (score === null) return null;
  const { grade, color } = getGrade(score);
  const r = 18, circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <div style={{ position: 'relative', width: 48, height: 48, flexShrink: 0 }}>
      <svg width="48" height="48" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="24" cy="24" r={r} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="3" />
        <circle cx="24" cy="24" r={r} fill="none" stroke={color} strokeWidth="3"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.8s ease' }} />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{ fontSize: 11, fontWeight: 800, color, lineHeight: 1 }}>{grade}</span>
      </div>
    </div>
  );
};

/* ── Stat card ──────────────────────────────────── */
const StatCard = ({ icon: Icon, label, value, accent, delay, isDark }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, type: 'spring', stiffness: 260, damping: 22 }}
    style={{
      background: isDark ? '#111827' : '#fff',
      border: `1px solid ${isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)'}`,
      borderRadius: 16, padding: '18px 20px',
      display: 'flex', alignItems: 'center', gap: 14,
      boxShadow: isDark ? 'none' : '0 1px 3px rgba(0,0,0,0.04)',
    }}
  >
    <div style={{
      width: 40, height: 40, borderRadius: 12,
      background: `${accent}18`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      <Icon size={18} style={{ color: accent }} />
    </div>
    <div>
      <div style={{ fontSize: 20, fontWeight: 800, color: isDark ? '#f1f5f9' : '#0f172a', lineHeight: 1, fontFamily: "'DM Mono', monospace" }}>{value}</div>
      <div style={{ fontSize: 11, color: isDark ? '#475569' : '#94a3b8', marginTop: 3, fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</div>
    </div>
  </motion.div>
);

/* ── Main ───────────────────────────────────────── */
const UploadedPdfsPage = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [search, setSearch]               = useState('');
  const [filter, setFilter]               = useState('all');
  const [sortBy, setSortBy]               = useState('date');
  const [activeMenu, setActiveMenu]       = useState(null);
  const [downloading, setDownloading]     = useState(null);
  const [expandedFeedback, setExpandedFeedback] = useState(null);
  const [pdfs, setPdfs]                   = useState([]);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState('');

  const bg   = isDark ? '#0a0f1a'  : '#f1f5f9';
  const card = isDark ? '#111827'  : '#ffffff';
  const bdr  = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)';
  const text = isDark ? '#f1f5f9'  : '#0f172a';
  const sub  = isDark ? '#4b5563'  : '#94a3b8';
  const sub2 = isDark ? '#6b7280'  : '#64748b';

  useEffect(() => {
    let alive = true;

    const loadPdfs = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await API.student.getPdfs();
        const json = await res.json();
        if (!json.success) throw new Error(json.message || 'Failed to load uploaded PDFs');
        const uploads = Array.isArray(json.data)
          ? json.data
          : (json.data?.uploads || json.data?.items || json.data?.pdfs || []);
        if (alive) setPdfs(uploads.map(normalizePdfUpload));
      } catch (err) {
        console.error('Failed to load PDFs:', err);
        if (alive) setError(err.message || 'Failed to load uploaded PDFs');
      } finally {
        if (alive) setLoading(false);
      }
    };

    loadPdfs();
    return () => { alive = false; };
  }, []);

  const handleDownload = (pdf) => {
    if (!pdf.fileUrl) return;
    setDownloading(pdf.id);
    triggerDownload(pdf);
    setTimeout(() => setDownloading(null), 2000);
  };

  const filtered = pdfs
    .filter((p) => {
      const q = search.toLowerCase();
      const matchSearch = p.title.toLowerCase().includes(q) || p.subject.toLowerCase().includes(q) || p.tags.some(t => t.includes(q));
      const matchFilter = filter === 'all' || p.status === filter;
      return matchSearch && matchFilter;
    })
    .sort((a, b) => {
      if (sortBy === 'date')  return new Date(b.uploadedAt) - new Date(a.uploadedAt);
      if (sortBy === 'size')  return parseFloat(b.size) - parseFloat(a.size);
      if (sortBy === 'pages') return b.pages - a.pages;
      if (sortBy === 'score') return (b.score ?? -1) - (a.score ?? -1);
      return 0;
    });

  const totalSize = pdfs.reduce((s, p) => s + (parseFloat(p.size) || 0), 0).toFixed(1);
  const reviewed  = pdfs.filter(p => p.status === 'reviewed').length;
  const avgScore  = (() => {
    const scored = pdfs.filter(p => p.score !== null);
    return scored.length ? Math.round(scored.reduce((s, p) => s + p.score, 0) / scored.length) : null;
  })();

  return (
    <div style={{ minHeight: '100%', background: bg, padding: '32px 24px 64px', fontFamily: "'DM Sans', system-ui, sans-serif" }}
      onClick={() => setActiveMenu(null)}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=DM+Mono:wght@400;500;700&display=swap');
        .pdf-row { transition: box-shadow 0.18s ease, border-color 0.18s ease; }
        .pdf-row:hover { border-color: ${isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.12)'} !important; box-shadow: ${isDark ? '0 4px 24px rgba(0,0,0,0.35)' : '0 4px 20px rgba(0,0,0,0.07)'} !important; }
        .icon-btn { transition: background 0.15s, color 0.15s; }
        .icon-btn:hover { background: ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'} !important; }
        .filter-pill { transition: all 0.15s; }
        .sort-select option { background: ${isDark ? '#1f2937' : '#fff'}; color: ${isDark ? '#f1f5f9' : '#0f172a'}; }
        ::-webkit-scrollbar { display: none; }
      `}</style>

      <div style={{ maxWidth: 860, margin: '0 auto' }}>

        {/* ── Page header ── */}
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                background: isDark ? 'rgba(139,92,246,0.15)' : 'rgba(139,92,246,0.1)',
                border: `1px solid ${isDark ? 'rgba(139,92,246,0.3)' : 'rgba(139,92,246,0.2)'}`,
                borderRadius: 20, padding: '4px 12px', marginBottom: 10,
              }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#8b5cf6', animation: 'pulse 2s ease-in-out infinite' }} />
                <span style={{ fontSize: 11, fontWeight: 700, color: '#8b5cf6', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Document Library</span>
              </div>
              <h1 style={{ fontSize: 28, fontWeight: 800, color: text, margin: 0, letterSpacing: '-0.025em', lineHeight: 1.1 }}>
                My Uploaded PDFs
              </h1>
              <p style={{ color: sub2, fontSize: 14, margin: '6px 0 0', fontWeight: 400 }}>
                {pdfs.length} documents · {reviewed} reviewed · {totalSize} MB used
              </p>
            </div>
          </div>
        </motion.div>

        {/* ── Stats ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12, marginBottom: 24 }}>
          <StatCard icon={FileText}     label="Total Files"  value={pdfs.length}                               accent="#8b5cf6" delay={0.04} isDark={isDark} />
          <StatCard icon={CheckCircle2} label="Reviewed"     value={`${reviewed}/${pdfs.length}`}              accent="#10b981" delay={0.08} isDark={isDark} />
          <StatCard icon={TrendingUp}   label="Avg Score"    value={avgScore !== null ? `${avgScore}%` : '—'}  accent="#f97316" delay={0.12} isDark={isDark} />
          <StatCard icon={HardDrive}    label="Storage Used" value={`${totalSize} MB`}                         accent="#3b82f6" delay={0.16} isDark={isDark} />
        </div>

        {/* ── Toolbar ── */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.18 }}
          style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>

          {/* Search */}
          <div style={{
            flex: 1, minWidth: 200,
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 14px', borderRadius: 12,
            background: card, border: `1px solid ${bdr}`,
            boxShadow: isDark ? 'none' : '0 1px 2px rgba(0,0,0,0.04)',
          }}>
            <Search size={14} style={{ color: sub, flexShrink: 0 }} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search title, subject, tags…"
              style={{ background: 'transparent', border: 'none', outline: 'none', fontSize: 13, color: text, width: '100%', fontFamily: 'inherit' }}
            />
            {search && (
              <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}>
                <X size={13} style={{ color: sub }} />
              </button>
            )}
          </div>

          {/* Filter pills */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 4, padding: '4px',
            background: card, border: `1px solid ${bdr}`, borderRadius: 12,
            boxShadow: isDark ? 'none' : '0 1px 2px rgba(0,0,0,0.04)',
          }}>
            {[
              { key: 'all',      label: 'All' },
              { key: 'reviewed', label: 'Reviewed' },
              { key: 'pending',  label: 'Pending' },
            ].map(({ key, label }) => (
              <button key={key} onClick={() => setFilter(key)} className="filter-pill"
                style={{
                  padding: '6px 14px', borderRadius: 9, fontSize: 12, fontWeight: 600,
                  border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                  background: filter === key
                    ? (isDark ? 'rgba(139,92,246,0.2)' : 'rgba(139,92,246,0.12)')
                    : 'transparent',
                  color: filter === key ? '#8b5cf6' : sub2,
                }}>
                {label}
              </button>
            ))}
          </div>

          {/* Sort */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px',
            background: card, border: `1px solid ${bdr}`, borderRadius: 12,
            boxShadow: isDark ? 'none' : '0 1px 2px rgba(0,0,0,0.04)',
          }}>
            <SortAsc size={13} style={{ color: sub }} />
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="sort-select"
              style={{ background: 'transparent', border: 'none', outline: 'none', fontSize: 12, color: sub2, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500 }}>
              <option value="date">Newest</option>
              <option value="score">Score</option>
              <option value="size">Size</option>
              <option value="pages">Pages</option>
            </select>
          </div>
        </motion.div>

        {/* ── Result count ── */}
        {search && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            style={{ fontSize: 12, color: sub2, marginBottom: 12, fontWeight: 500 }}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''} for "{search}"
          </motion.p>
        )}

        {/* ── PDF List ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {loading && (
            <div style={{ textAlign: 'center', padding: '40px', color: sub2, fontSize: 13, background: card, borderRadius: 14, border: `1px solid ${bdr}` }}>
              Loading submitted PDFs...
            </div>
          )}

          {!loading && error && (
            <div style={{ textAlign: 'center', padding: '40px', color: '#ef4444', fontSize: 13, background: card, borderRadius: 14, border: `1px solid ${bdr}` }}>
              {error}
            </div>
          )}

          {!loading && !error && filtered.map((pdf, i) => {
            const isExpanded = expandedFeedback === pdf.id;
            const isDown     = downloading === pdf.id;
            const subj       = SUBJECT_COLORS[pdf.subject] || { dot: '#6b7280', bg: 'rgba(107,114,128,0.1)' };

            return (
              <motion.div key={pdf.id} className="pdf-row"
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.045, type: 'spring', stiffness: 280, damping: 26 }}
                style={{
                  background: card, borderRadius: 14,
                  border: `1px solid ${bdr}`,
                  overflow: 'hidden',
                  boxShadow: isDark ? 'none' : '0 1px 3px rgba(0,0,0,0.04)',
                }}
                onClick={e => e.stopPropagation()}
              >
                {/* ── Main row ── */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px' }}>

                  {/* Left: score ring or PDF icon */}
                  {pdf.score !== null ? (
                    <ScoreRing score={pdf.score} />
                  ) : (
                    <div style={{
                      width: 44, height: 48, borderRadius: 10, flexShrink: 0,
                      background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2,
                    }}>
                      <FileText size={16} style={{ color: sub }} />
                      <span style={{ fontSize: 8, fontWeight: 700, color: sub, letterSpacing: '0.05em', fontFamily: "'DM Mono', monospace" }}>PDF</span>
                    </div>
                  )}

                  {/* Middle: info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    {/* Title + status */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                      <h3 style={{ fontSize: 14, fontWeight: 700, color: text, margin: 0, lineHeight: 1.3, letterSpacing: '-0.01em' }}>
                        {pdf.title}
                      </h3>
                      <span style={{
                        fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 6, flexShrink: 0,
                        letterSpacing: '0.04em', textTransform: 'uppercase',
                        color: pdf.status === 'reviewed' ? '#10b981' : '#f59e0b',
                        background: pdf.status === 'reviewed'
                          ? (isDark ? 'rgba(16,185,129,0.15)' : 'rgba(16,185,129,0.1)')
                          : (isDark ? 'rgba(245,158,11,0.15)' : 'rgba(245,158,11,0.1)'),
                      }}>
                        {pdf.status === 'reviewed' ? '✓ Reviewed' : '⏳ Pending'}
                      </span>
                    </div>

                    {/* Meta chips */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      {/* Subject */}
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 6,
                        color: subj.dot, background: subj.bg,
                      }}>
                        <span style={{ width: 5, height: 5, borderRadius: '50%', background: subj.dot, flexShrink: 0 }} />
                        {pdf.subject}
                      </span>

                      <span style={{ color: bdr, fontSize: 12 }}>·</span>

                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, color: sub2 }}>
                        <BookOpen size={11} />{pdf.pages === '—' ? '—' : `${pdf.pages}p`}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, color: sub2 }}>
                        <HardDrive size={11} />{pdf.size}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, color: sub2 }}>
                        <Calendar size={11} />
                        {new Date(pdf.uploadedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' })}
                      </span>

                      {/* Tags */}
                      {pdf.tags.map(t => (
                        <span key={t} style={{
                          fontSize: 10, padding: '2px 7px', borderRadius: 5, fontWeight: 500,
                          color: sub, background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
                          border: `1px solid ${bdr}`,
                        }}>#{t}</span>
                      ))}
                    </div>
                  </div>

                  {/* Right: actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>

                    {/* Feedback */}
                    {pdf.teacher_feedback && (
                      <button className="icon-btn" onClick={() => setExpandedFeedback(isExpanded ? null : pdf.id)}
                        title="Teacher feedback"
                        style={{
                          width: 34, height: 34, borderRadius: 9, border: 'none', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          background: isExpanded ? 'rgba(139,92,246,0.14)' : 'transparent',
                          color: isExpanded ? '#8b5cf6' : sub,
                        }}>
                        <MessageSquareQuote size={15} />
                      </button>
                    )}

                    {/* Preview */}
                    <button className="icon-btn"
                      onClick={() => pdf.fileUrl && window.open(pdf.fileUrl, '_blank', 'noopener,noreferrer')}
                      disabled={!pdf.fileUrl}
                      style={{ width: 34, height: 34, borderRadius: 9, border: 'none', cursor: pdf.fileUrl ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', color: sub, opacity: pdf.fileUrl ? 1 : 0.55 }}>
                      <Eye size={15} />
                    </button>

                    {/* Download */}
                    <motion.button whileTap={{ scale: pdf.fileUrl ? 0.94 : 1 }} onClick={() => handleDownload(pdf)} disabled={!pdf.fileUrl}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 6,
                        padding: '7px 14px', borderRadius: 9, fontSize: 12, fontWeight: 600,
                        border: '1px solid', cursor: pdf.fileUrl ? 'pointer' : 'not-allowed', fontFamily: 'inherit',
                        opacity: pdf.fileUrl ? 1 : 0.55,
                        transition: 'all 0.15s',
                        color:      isDown ? '#10b981' : '#8b5cf6',
                        background: isDown ? (isDark ? 'rgba(16,185,129,0.12)' : 'rgba(16,185,129,0.08)') : (isDark ? 'rgba(139,92,246,0.14)' : 'rgba(139,92,246,0.08)'),
                        borderColor: isDown ? 'rgba(16,185,129,0.3)' : 'rgba(139,92,246,0.25)',
                      }}>
                      {isDown ? <CheckCircle2 size={13} /> : <Download size={13} />}
                      {isDown ? 'Saved' : 'Download'}
                    </motion.button>

                    {/* More */}
                    <div style={{ position: 'relative' }}>
                      <button className="icon-btn"
                        onClick={e => { e.stopPropagation(); setActiveMenu(activeMenu === pdf.id ? null : pdf.id); }}
                        style={{ width: 34, height: 34, borderRadius: 9, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', color: sub }}>
                        <MoreVertical size={15} />
                      </button>

                      <AnimatePresence>
                        {activeMenu === pdf.id && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.94, y: -6 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.94, y: -6 }}
                            transition={{ duration: 0.13 }}
                            onClick={e => e.stopPropagation()}
                            style={{
                              position: 'absolute', right: 0, top: 42, zIndex: 50,
                              width: 140, borderRadius: 12,
                              background: isDark ? '#1f2937' : '#fff',
                              border: `1px solid ${bdr}`,
                              boxShadow: '0 10px 40px rgba(0,0,0,0.18)',
                              overflow: 'hidden',
                            }}>
                            {[
                              { icon: Share2, label: 'Share'   },
                              { icon: Eye,    label: 'Preview' },
                              { icon: Trash2, label: 'Delete', danger: true },
                            ].map(({ icon: Icon, label, danger }) => (
                              <button key={label} onClick={() => setActiveMenu(null)}
                                style={{
                                  width: '100%', display: 'flex', alignItems: 'center', gap: 9,
                                  padding: '10px 14px', fontSize: 12, fontWeight: 500,
                                  border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit',
                                  color: danger ? '#ef4444' : (isDark ? '#d1d5db' : '#374151'),
                                  transition: 'background 0.12s',
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                              >
                                <Icon size={13} />{label}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>

                {/* ── Feedback panel ── */}
                <AnimatePresence>
                  {isExpanded && pdf.teacher_feedback && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div style={{
                        padding: '14px 20px 16px',
                        borderTop: `1px solid ${bdr}`,
                        background: isDark ? 'rgba(139,92,246,0.06)' : 'rgba(139,92,246,0.04)',
                        display: 'flex', gap: 14, alignItems: 'flex-start',
                      }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: 9, flexShrink: 0, marginTop: 2,
                          background: isDark ? 'rgba(139,92,246,0.18)' : 'rgba(139,92,246,0.12)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <MessageSquareQuote size={14} style={{ color: '#8b5cf6' }} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                            <span style={{ fontSize: 10, fontWeight: 700, color: '#8b5cf6', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                              Trainer Feedback
                            </span>
                            {pdf.score !== null && (() => {
                              const { grade, color } = getGrade(pdf.score);
                              return (
                                <span style={{
                                  fontSize: 11, fontWeight: 700, padding: '1px 7px', borderRadius: 5,
                                  color, background: `${color}18`, border: `1px solid ${color}30`,
                                  fontFamily: "'DM Mono', monospace",
                                }}>
                                  {pdf.score}/100 · {grade}
                                </span>
                              );
                            })()}
                          </div>
                          <p style={{ fontSize: 13, color: isDark ? '#9ca3af' : '#475569', margin: 0, lineHeight: 1.6, fontStyle: 'italic' }}>
                            "{pdf.teacher_feedback}"
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Empty */}
        {!loading && !error && filtered.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            style={{ textAlign: 'center', padding: '80px 24px' }}>
            <div style={{
              width: 56, height: 56, borderRadius: 16, margin: '0 auto 16px',
              background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <FileText size={22} style={{ color: sub }} />
            </div>
            <p style={{ fontSize: 15, fontWeight: 600, color: sub2, margin: '0 0 4px' }}>No submitted PDFs found</p>
            <p style={{ fontSize: 13, color: sub, margin: 0 }}>PDFs you submit with projects will appear here.</p>
          </motion.div>
        )}

      </div>
    </div>
  );
};

export default UploadedPdfsPage;
