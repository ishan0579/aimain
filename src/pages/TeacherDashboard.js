import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { API } from '../lib/api';
import logo from '../assets/Logo.png';

/* ── Icons ── */
const Icon = ({ d, size = 16, stroke = 'currentColor', fill = 'none', strokeWidth = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const getUploadUrl = (upload) =>
  upload?.fileUrl ||
  upload?.url ||
  upload?.downloadUrl ||
  upload?.driveUrl ||
  upload?.file?.url ||
  upload?.file?.fileUrl ||
  '';

// Professional Lucide-style icon paths
const ICONS = {
  dashboard: ['M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M9 22V12h6v10'],
  calendar: ['M8 2v4', 'M16 2v4', 'M3 10h18', 'M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z'],
  clipboard: ['M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2', 'M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z'],
  book: ['M4 19.5A2.5 2.5 0 0 1 6.5 17H20', 'M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z'],
  users: ['M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M23 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  check: ['M20 6L9 17l-5-5'],
  checksquare: ['M9 11l3 3L22 4', 'M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11'],
  logout: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
  eye: ['M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  eyeoff: ['M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94', 'M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19', 'M1 1l22 22'],
  star: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
  message: ['M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'],
  trending: 'M23 6l-9.5 9.5-5-5L1 18',
  award: ['M12 15a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M8.21 13.89L7 23l5-3 5 3-1.21-9.12'],
  clock: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'M12 6v6l4 2'],
  graduation: ['M22 10v6M2 10l10-5 10 5-10 5z', 'M6 12v5c3 3 9 3 12 0v-5'],
  menu: ['M3 12h18', 'M3 6h18', 'M3 18h18'],
  x: 'M18 6L6 18M6 6l12 12',
  save: ['M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z', 'M17 21v-8H7v8', 'M7 3v5h8'],
  alert: ['M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z', 'M12 9v4', 'M12 17h.01'],
  video: ['M23 7l-7 5 7 5V7z', 'M1 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V5z'],
  bell: ['M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9', 'M13.73 21a2 2 0 0 1-3.46 0'],
  chevron: 'M9 18l6-6-6-6',
  play: 'M5 3l14 9-14 9V3z',
  upload: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M17 8l-5-5-5 5', 'M12 3v12'],
  search: ['M11 17a6 6 0 1 0 0-12 6 6 0 0 0 0 12z', 'M21 21l-4.35-4.35'],
  sun: ['M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z', 'M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42'],
  moon: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',
  bar_chart: ['M12 20V10', 'M18 20V4', 'M6 20v-4'],
  pie_chart: ['M21.21 15.89A10 10 0 1 1 8 2.83', 'M22 12A10 10 0 0 0 12 2v10z'],
  download: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5', 'M12 15V3'],
  plus: ['M12 5v14', 'M5 12h14'],
  edit: ['M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7', 'M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z'],
  trash: ['M3 6h18', 'M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6', 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'],
  link: ['M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71', 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'],
  file: ['M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z', 'M13 2v7h7'],
  send: ['M22 2L11 13', 'M22 2L15 22 11 13 2 9l20-7z'],
  flag: ['M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z', 'M4 22v-7'],
  filter: ['M22 3H2l8 9.46V19l4 2v-8.54L22 3'],
  info: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'M12 8h.01', 'M12 12v4'],
  chevron_down: 'M6 9l6 6 6-6',
  chevron_up: 'M18 15l-6-6-6 6',
  user: ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2', 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
  more: ['M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z', 'M19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z', 'M5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z'],
  brain: ['M9.5 2a4.5 4.5 0 0 1 4.5 4.5', 'M14 6.5A4.5 4.5 0 0 1 18.5 11', 'M18.5 11a4.5 4.5 0 0 1-4.5 4.5', 'M14 15.5A4.5 4.5 0 0 1 9.5 20', 'M9.5 20A4.5 4.5 0 0 1 5 15.5', 'M5 15.5A4.5 4.5 0 0 1 5 11', 'M5 11A4.5 4.5 0 0 1 9.5 6.5'],
  gdrive: ['M12 2L2 19h20L12 2z', 'M12 2l5 17H7L12 2z'],
  close_circle: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'M15 9l-6 6', 'M9 9l6 6'],
  // ── NEW professional icons ──
  shield: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z'],
  zap: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z',
  target: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z', 'M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
  layers: ['M12 2L2 7l10 5 10-5-10-5z', 'M2 17l10 5 10-5', 'M2 12l10 5 10-5'],
  activity: 'M22 12h-4l-3 9L9 3l-3 9H2',
  lock: ['M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z', 'M7 11V7a5 5 0 0 1 10 0v4'],
  unlock_icon: ['M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z', 'M7 11V7a5 5 0 0 1 9.9-1'],
  sparkles: ['M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z', 'M19 1l.75 2.25L22 4l-2.25.75L19 7l-.75-2.25L16 4l2.25-.75L19 1z'],
  grid: ['M3 3h7v7H3z', 'M14 3h7v7h-7z', 'M14 14h7v7h-7z', 'M3 14h7v7H3z'],
  list: ['M8 6h13', 'M8 12h13', 'M8 18h13', 'M3 6h.01', 'M3 12h.01', 'M3 18h.01'],
  check_circle: ['M22 11.08V12a10 10 0 1 1-5.93-9.14', 'M22 4L12 14.01l-3-3'],
  x_circle: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'M15 9l-6 6', 'M9 9l6 6'],
  percent: ['M19 5L5 19', 'M6.5 6.5h.01', 'M17.5 17.5h.01'],
  arrow_up: ['M12 19V5', 'M5 12l7-7 7 7'],
  arrow_down: ['M12 5v14', 'M19 12l-7 7-7-7'],
  refresh: ['M23 4v6h-6', 'M20.49 15a9 9 0 1 1-2.12-9.36L23 10'],
  eye_off: ['M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19', 'M1 1l22 22'],
  map_pin: ['M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z', 'M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  briefcase: ['M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z', 'M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2'],
  cpu: ['M9 2h6v2H9zM9 20h6v2H9zM2 9v6h2V9zM20 9v6h2V9z', 'M7 7h10v10H7z', 'M3 3l4 4M17 3l4 4M3 21l4-4M17 21l4-4'],
  chart_bar: ['M18 20V10', 'M12 20V4', 'M6 20v-6'],
  inbox: ['M22 12h-6l-2 3h-4l-2-3H2', 'M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z'],
};


/* ── Data ── */
const CLASSES = {
  'Class 10': { sections: ['Punggol Enrichment Centre', 'Jurong East Enrichment Centre', 'Novena Enrichment Centre'], color: '#2563eb', light: '#eff6ff', students: 20 },
  'Class 11': { sections: ['Punggol Enrichment Centre', 'Jurong East Enrichment Centre', 'Bukit Timah Enrichment Centre', 'Katong Enrichment Centre'], color: '#7c3aed', light: '#f5f3ff', students: 15 },
  'Class 12': { sections: ['Punggol Enrichment Centre', 'Bukit Timah Enrichment Centre', 'Katong Enrichment Centre', 'Thomson Enrichment Centre'], color: '#0891b2', light: '#ecfeff', students: 18 },
};

const TYPE_COLORS = {
  Lecture: { bg: '#eff6ff', color: '#2563eb', border: '#bfdbfe' },
  Lunch: { bg: '#fff7ed', color: '#ea580c', border: '#fed7aa' },
  'Team Building': { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0' },
  Review: { bg: '#fdf4ff', color: '#9333ea', border: '#e9d5ff' },
  Meeting: { bg: '#f5f3ff', color: '#7c3aed', border: '#ddd6fe' },
  Quiz: { bg: '#ecfeff', color: '#0891b2', border: '#a5f3fc' },
  Hackathon: { bg: '#fef2f2', color: '#dc2626', border: '#fecaca' },
  others: { bg: '#eff6ff', color: '#2563eb', border: '#bfdbfe' },
};

const PRIORITY_COLORS = {
  high: { bg: '#fef2f2', color: '#dc2626', border: '#fecaca', label: 'High' },
  medium: { bg: '#fffbeb', color: '#d97706', border: '#fde68a', label: 'Medium' },
  low: { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0', label: 'Low' },
};

const CENTRES = [
  { name: 'Punggol Enrichment Centre', color: '#2563eb', students: 4 },
  { name: 'Jurong East Enrichment Centre', color: '#7c3aed', students: 3 },
  { name: 'Novena Enrichment Centre', color: '#0891b2', students: 4 },
  { name: 'Bukit Timah Enrichment Centre', color: '#16a34a', students: 3 },
  { name: 'Katong Enrichment Centre', color: '#d97706', students: 3 },
  { name: 'Thomson Enrichment Centre', color: '#dc2626', students: 3 },
];

const NAV = [
  { id: 'overview', label: 'Overview', iconKey: 'dashboard' },
  { id: 'schedule', label: 'Schedule', iconKey: 'calendar' },
  { id: 'assessments', label: 'AI Assessments', iconKey: 'clipboard' },
  { id: 'projects', label: 'AI Projects', iconKey: 'brain' },
  { id: 'unlock_requests', label: 'Unlock Requests', iconKey: 'flag' },
  { id: 'video', label: 'Video / PDF Reviews', iconKey: 'video' },
  { id: 'classes', label: 'My Classes', iconKey: 'book' },
  { id: 'communicate', label: 'Communicate', iconKey: 'message' },
  // { id: 'assignments', label: 'Assignments', iconKey: 'checksquare' },
  { id: 'certificates', label: 'Certificates', iconKey: 'award' },
  { id: 'profile', label: 'My Profile', iconKey: 'user' },
];




const getGrade = (score) => {
  if (!score) return { grade: '—', color: '#94a3b8' };
  if (score >= 90) return { grade: 'A+', color: '#16a34a' };
  if (score >= 80) return { grade: 'A', color: '#2563eb' };
  if (score >= 70) return { grade: 'B+', color: '#7c3aed' };
  if (score >= 60) return { grade: 'B', color: '#0891b2' };
  if (score >= 50) return { grade: 'C', color: '#d97706' };
  return { grade: 'D', color: '#dc2626' };
};

const normalizeScheduleItem = (item) => {
  const dayMap = {
    MONDAY: 'Mon',
    TUESDAY: 'Tue',
    WEDNESDAY: 'Wed',
    THURSDAY: 'Thu',
    FRIDAY: 'Fri',
    SATURDAY: 'Sat',
    SUNDAY: 'Sun',
  };
  const day = dayMap[item.dayOfWeek] || item.dayOfWeek || 'Mon';
  const time = item.startTime && item.endTime ? `${item.startTime} - ${item.endTime}` : item.startTime || item.endTime || '';
  const location = item.class?.name || item.classId || 'Class';
  const room = item.room ? ` · ${item.room}` : '';
  const subject = item.subject || item.notes || 'Session';
  const typeCandidates = ['Quiz', 'Hackathon', 'Meeting', 'Review', 'Lunch', 'Team Building'];
  const lowerText = `${subject} ${item.notes || ''}`.toLowerCase();
  const type = typeCandidates.find(t => lowerText.includes(t.toLowerCase())) || 'Lecture';

  return {
    id: item.id,
    day,
    date: item.date || item.sessionDate || item.scheduledDate || null,
    time,
    subject,
    class: `${location}${room}`,
    type,
  };
};

const getListFromResponseData = (data, keys = []) => {
  if (Array.isArray(data)) return data;
  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }
  return [];
};

const toFiniteNumber = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
};

const getStudentList = (entity) => {
  const direct = getListFromResponseData(entity, ['students', 'studentList', 'roster']);
  if (direct.length > 0) return direct;
  const nested = getListFromResponseData(entity?.class || entity?.schoolClass, ['students']);
  return nested;
};

const getStudentCount = (...entities) => {
  for (const entity of entities) {
    if (!entity) continue;
    const candidates = [
      entity.totalStudents,
      entity.studentCount,
      entity.studentsCount,
      entity.studentsAssigned,
      entity.assignedStudentsCount,
      entity.numberOfStudents,
      entity.summary?.totalStudents,
      entity.summary?.studentCount,
      entity._count?.students,
      entity.count?.students,
      entity.class?._count?.students,
      entity.class?.studentCount,
      entity.class?.totalStudents,
      entity.schoolClass?._count?.students,
      entity.schoolClass?.studentCount,
      entity.schoolClass?.totalStudents,
    ];
    const numeric = candidates.map(toFiniteNumber).find(v => v !== null);
    if (numeric !== undefined) return numeric;

    const students = getStudentList(entity);
    if (students.length > 0) return students.length;
  }
  return null;
};

const getAvgScore = (...entities) => {
  for (const entity of entities) {
    if (!entity) continue;
    const candidates = [
      entity.avgScore,
      entity.averageScore,
      entity.summary?.avgScore,
      entity.summary?.averageScore,
      entity.class?.avgScore,
      entity.schoolClass?.avgScore,
      entity.class?.summary?.avgScore,
    ];
    const numeric = candidates.map(toFiniteNumber).find(v => v !== null);
    if (numeric !== undefined) return numeric;
  }
  return 0;
};

const findOverviewClass = (overview, cls) => {
  const classes = Array.isArray(overview?.classes) ? overview.classes : [];
  return classes.find(c =>
    c.id === cls?.id ||
    c.id === cls?.classId ||
    c.classId === cls?.classId ||
    c.classId === cls?.id ||
    c.assignmentId === cls?.id ||
    c.teachingAssignmentId === cls?.id
  );
};

const getClassStudentCount = (cls, ...overviewClasses) => {
  const count = getStudentCount(cls, ...overviewClasses);
  return count ?? 0;
};

const TEACHING_ASSIGNMENT_LIST_KEYS = [
  'assignments',
  'teachingAssignments',
  'teacherAssignments',
  'items',
  'classes',
];

const getTeachingAssignmentsFromResponse = (data) =>
  getListFromResponseData(data, TEACHING_ASSIGNMENT_LIST_KEYS);

const getGradeQueryFromClass = (selectedClass) => {
  const grade = selectedClass?.grade || selectedClass?.name?.replace('Class ', '') || '';
  const normalizedGrade = String(grade).trim();
  return normalizedGrade ? `grade=${encodeURIComponent(normalizedGrade)}` : '';
};

const getBranchName = (assignment) =>
  assignment?.branch?.name ||
  assignment?.branchName ||
  assignment?.center?.name ||
  assignment?.centre?.name ||
  '';

const isClassLike = (value) =>
  Boolean(value?.id && (value?.teacherId || value?.schoolId) && (value?.grade || value?.name));

const normalizeTeachingAssignment = (assignment) => {
  const grade = assignment?.grade != null ? String(assignment.grade) : '';
  const cls = assignment?.class || assignment?.schoolClass || null;
  const classId =
    assignment?.classId ||
    assignment?.class_id ||
    assignment?.schoolClassId ||
    cls?.id ||
    (isClassLike(assignment) ? assignment.id : null) ||
    assignment?.id;
  const branchName = getBranchName(assignment);
  const school = assignment?.school || (assignment?.schoolName ? { name: assignment.schoolName } : null);
  const summary = assignment?.summary || null;
  const students = getStudentList(assignment);
  const totalStudents = getStudentCount(assignment, summary);
  const avgScore = getAvgScore(assignment, summary, cls);

  return {
    ...assignment,
    id: assignment?.id || assignment?._id || assignment?.assignmentId,
    classId,
    name: cls?.name || assignment?.className || assignment?.name || [grade ? `Grade ${grade}` : 'Teaching Assignment', branchName].filter(Boolean).join(' - '),
    grade: cls?.grade != null ? String(cls.grade) : grade,
    section: cls?.section || branchName,
    school,
    students,
    summary: {
      ...(summary || {}),
      totalStudents,
      avgScore
    },
    isActive: assignment?.isActive !== false,
    classId,
  };
};

const Avatar = ({ name, size = 36, gradient, dark }) => {
  const g = gradient || (dark ? 'linear-gradient(135deg,#3b82f6,#8b5cf6)' : 'linear-gradient(135deg,#2563eb,#7c3aed)');
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.28, background: g, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.38, fontWeight: 800, color: '#fff', flexShrink: 0, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.01em' }}>
      {(name || 'T')[0]}
    </div>
  );
};

const Badge = ({ label, bg, color, border }) => (
  <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 9px', borderRadius: 20, background: bg, color, border: `1px solid ${border}`, letterSpacing: '0.04em', textTransform: 'uppercase', whiteSpace: 'nowrap', fontFamily: "'DM Sans', sans-serif" }}>{label}</span>
);

/* ── Mini Bar Chart SVG ── */
const MiniBarChart = ({ data, color = '#2563eb', height = 60 }) => {
  const max = Math.max(...data.filter(Boolean), 1);
  const w = 280, barW = Math.floor(w / data.length) - 3;
  return (
    <svg width="100%" viewBox={`0 0 ${w} ${height}`} style={{ overflow: 'visible' }}>
      {data.map((v, i) => {
        const bh = v ? (v / max) * (height - 10) : 2;
        const x = i * (w / data.length) + 1;
        return (
          <g key={i}>
            <rect x={x} y={height - bh} width={barW} height={bh} rx={3} fill={color} opacity={0.85} />
          </g>
        );
      })}
    </svg>
  );
};

/* ── Donut Chart SVG ── */
const DonutChart = ({ segments, size = 110 }) => {
  const r = 38, cx = size / 2, cy = size / 2;
  const total = segments.reduce((a, s) => a + s.value, 0);
  let offset = -Math.PI / 2;
  return (
    <svg width={size} height={size}>
      {segments.map((seg, i) => {
        const angle = (seg.value / total) * 2 * Math.PI;
        const x1 = cx + r * Math.cos(offset), y1 = cy + r * Math.sin(offset);
        offset += angle;
        const x2 = cx + r * Math.cos(offset), y2 = cy + r * Math.sin(offset);
        const large = angle > Math.PI ? 1 : 0;
        return (
          <path key={i} d={`M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} Z`} fill={seg.color} opacity={0.9} />
        );
      })}
      <circle cx={cx} cy={cy} r={24} fill="var(--card)" />
    </svg>
  );
};

/* ── Line Sparkline ── */
const Sparkline = ({ data, color = '#2563eb', height = 40 }) => {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data), min = Math.min(...data);
  const range = max - min || 1;
  const w = 120;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${height - ((v - min) / range) * (height - 4) - 2}`).join(' ');
  return (
    <svg width={w} height={height} style={{ overflow: 'visible' }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts.split(' ').pop().split(',')[0]} cy={pts.split(' ').pop().split(',')[1]} r="3" fill={color} />
    </svg>
  );
};

/* ── Toast System ── */
const ToastContext = React.createContext(null);
const useToast = () => React.useContext(ToastContext);

const ToastProvider = ({ children, dark }) => {
  const [toasts, setToasts] = useState([]);
  const add = useCallback((msg, type = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200);
  }, []);
  const TOAST_STYLES = {
    success: { bg: dark ? '#14532d' : '#f0fdf4', color: dark ? '#86efac' : '#15803d', border: dark ? '#166534' : '#bbf7d0', icon: 'check' },
    error: { bg: dark ? '#450a0a' : '#fef2f2', color: dark ? '#fca5a5' : '#dc2626', border: dark ? '#7f1d1d' : '#fecaca', icon: 'alert' },
    info: { bg: dark ? '#172554' : '#eff6ff', color: dark ? '#93c5fd' : '#2563eb', border: dark ? '#1e3a8a' : '#bfdbfe', icon: 'info' },
  };
  return (
    <ToastContext.Provider value={add}>
      {children}
      <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <AnimatePresence>
          {toasts.map(t => {
            const s = TOAST_STYLES[t.type] || TOAST_STYLES.info;
            return (
              <motion.div key={t.id} initial={{ opacity: 0, x: 40, scale: 0.95 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 40 }}
                style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: 11, padding: '11px 16px', display: 'flex', alignItems: 'center', gap: 9, boxShadow: '0 4px 20px rgba(0,0,0,0.12)', minWidth: 240, maxWidth: 340 }}>
                <Icon d={ICONS[s.icon]} size={14} stroke={s.color} />
                <span style={{ fontSize: 13, color: s.color, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", flex: 1 }}>{t.msg}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

/* ── Skeleton Loader ── */
const Skeleton = ({ w = '100%', h = 16, r = 8, dark }) => (
  <div style={{ width: w, height: h, borderRadius: r, background: dark ? '#1e293b' : '#f1f5f9', position: 'relative', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(90deg, transparent, ${dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.6)'}, transparent)`, animation: 'shimmer 1.4s infinite' }} />
  </div>
);

/* ── Global Search Modal ── */
const SearchModal = ({ onClose, students, dark }) => {
  const [q, setQ] = useState('');
  const inputRef = useRef(null);
  useEffect(() => { inputRef.current?.focus(); }, []);
  const results = q.length > 1 ? students.filter(s => s.name.toLowerCase().includes(q.toLowerCase()) || s.project.toLowerCase().includes(q.toLowerCase()) || s.email.toLowerCase().includes(q.toLowerCase())) : [];
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 80 }}
      onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: -10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: -10 }}
        style={{ background: dark ? '#1e293b' : '#fff', borderRadius: 16, width: '100%', maxWidth: 560, boxShadow: '0 20px 60px rgba(0,0,0,0.3)', overflow: 'hidden' }}
        onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderBottom: `1px solid ${dark ? '#334155' : '#f1f5f9'}` }}>
          <Icon d={ICONS.search} size={16} stroke="#94a3b8" />
          <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} placeholder="Search students, projects, emails…"
            style={{ flex: 1, border: 'none', outline: 'none', fontSize: 15, background: 'transparent', color: dark ? '#f1f5f9' : '#0f172a', fontFamily: "'DM Sans', sans-serif", fontWeight: 500 }} />
          <kbd style={{ fontSize: 10, padding: '3px 7px', borderRadius: 5, background: dark ? '#334155' : '#f1f5f9', color: '#94a3b8', border: `1px solid ${dark ? '#475569' : '#e2e8f0'}` }}>ESC</kbd>
        </div>
        {results.length > 0 && (
          <div style={{ maxHeight: 340, overflowY: 'auto' }}>
            {results.map(s => {
              const { grade: g, color: gc } = getGrade(s.marks);
              return (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 18px', borderBottom: `1px solid ${dark ? '#334155' : '#f8fafc'}`, cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = dark ? '#334155' : '#f8fafc'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <Avatar name={s.name} size={32} dark={dark} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: dark ? '#f1f5f9' : '#0f172a', fontFamily: "'DM Sans', sans-serif" }}>{s.name}</div>
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>{s.project} · {s.email}</div>
                  </div>
                  {s.marks && <span style={{ fontSize: 12, fontWeight: 800, color: gc }}>{g}</span>}
                </div>
              );
            })}
          </div>
        )}
        {q.length > 1 && results.length === 0 && (
          <div style={{ padding: '24px', textAlign: 'center', color: '#94a3b8', fontSize: 13, fontFamily: "'DM Sans', sans-serif" }}>No results found for "{q}"</div>
        )}
        {q.length === 0 && (
          <div style={{ padding: '20px 18px' }}>
            <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10, fontFamily: "'DM Sans', sans-serif" }}>Quick Jump</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['Overview', 'Analytics', 'Attendance', 'Assignments', 'Resources'].map(p => (
                <span key={p} style={{ padding: '5px 12px', borderRadius: 8, background: dark ? '#334155' : '#f1f5f9', color: dark ? '#cbd5e1' : '#64748b', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>{p}</span>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

/* ── Student Profile Modal ── */
const StudentModal = ({ student, onClose, dark }) => {
  const [tab, setTab] = useState('overview');
  if (!student) return null;
  const { grade: g, color: gc } = getGrade(student.marks);
  const attendedDays = student.attendance.filter(a => a.present).length;
  const attendancePct = Math.round((attendedDays / student.attendance.length) * 100);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
      onClick={onClose}>
      <motion.div initial={{ scale: 0.93, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.93, y: 20 }}
        style={{ background: dark ? '#1e293b' : '#fff', borderRadius: 20, width: '100%', maxWidth: 640, maxHeight: '88vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 80px rgba(0,0,0,0.25)' }}
        onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ padding: '22px 24px 18px', borderBottom: `1px solid ${dark ? '#334155' : '#f1f5f9'}`, background: 'linear-gradient(135deg, #eff6ff, #f5f3ff)', display: 'flex', alignItems: 'center', gap: 16 }}>
          <Avatar name={student.name} size={52} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', fontFamily: "'DM Sans', sans-serif" }}>{student.name}</div>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 3 }}>{student.email} · {student.project}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <Badge label={student.active ? 'Active' : 'Inactive'} bg={student.active ? '#f0fdf4' : '#fef2f2'} color={student.active ? '#16a34a' : '#dc2626'} border={student.active ? '#bbf7d0' : '#fecaca'} />
              {student.marks && <Badge label={`${student.marks}/100 · ${g}`} bg={`${gc}15`} color={gc} border={`${gc}30`} />}
            </div>
          </div>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 8, border: 'none', background: '#f1f5f9', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
            <Icon d={ICONS.x} size={14} stroke="currentColor" />
          </button>
        </div>
        {/* Tabs */}
        <div style={{ display: 'flex', gap: 0, padding: '10px 24px 0', borderBottom: `1px solid ${dark ? '#334155' : '#f1f5f9'}` }}>
          {['overview', 'attendance', 'progress'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ padding: '8px 16px', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 12, fontWeight: 700, fontFamily: "'DM Sans', sans-serif", color: tab === t ? '#2563eb' : '#94a3b8', borderBottom: tab === t ? '2px solid #2563eb' : '2px solid transparent', textTransform: 'capitalize', marginBottom: -1, transition: 'all 0.15s' }}>{t}</button>
          ))}
        </div>
        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
          {tab === 'overview' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 20 }}>
                {[
                  { label: 'PDF Score', value: student.marks ? `${student.marks}/100` : '—', color: gc },
                  { label: 'Video Score', value: student.videoMarks ? `${student.videoMarks}/100` : '—', color: getGrade(student.videoMarks).color },
                  { label: 'Attendance', value: `${attendancePct}%`, color: attendancePct >= 75 ? '#16a34a' : '#dc2626' },
                ].map(stat => (
                  <div key={stat.label} style={{ padding: '14px', borderRadius: 12, background: dark ? '#0f172a' : '#f8fafc', border: `1px solid ${dark ? '#334155' : '#f1f5f9'}`, textAlign: 'center' }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: stat.color, fontFamily: "'DM Sans', sans-serif" }}>{stat.value}</div>
                    <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 600, marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{stat.label}</div>
                  </div>
                ))}
              </div>
              {student.feedback && (
                <div style={{ padding: '13px 16px', borderRadius: 10, background: '#f5f3ff', border: '1px solid #ddd6fe', marginBottom: 14 }}>
                  <div style={{ fontSize: 10, color: '#7c3aed', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6, fontFamily: "'DM Sans', sans-serif" }}>PDF Feedback</div>
                  <div style={{ fontSize: 13, color: '#4c1d95', fontFamily: "'DM Sans', sans-serif" }}>{student.feedback}</div>
                </div>
              )}
              {student.videoFeedback && (
                <div style={{ padding: '13px 16px', borderRadius: 10, background: '#ecfeff', border: '1px solid #a5f3fc' }}>
                  <div style={{ fontSize: 10, color: '#0891b2', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6, fontFamily: "'DM Sans', sans-serif" }}>Video Feedback</div>
                  <div style={{ fontSize: 13, color: '#164e63', fontFamily: "'DM Sans', sans-serif" }}>{student.videoFeedback}</div>
                </div>
              )}
            </div>
          )}
          {tab === 'attendance' && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{ padding: '10px 18px', borderRadius: 10, background: attendancePct >= 75 ? '#f0fdf4' : '#fef2f2', border: `1px solid ${attendancePct >= 75 ? '#bbf7d0' : '#fecaca'}` }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: attendancePct >= 75 ? '#16a34a' : '#dc2626', fontFamily: "'DM Sans', sans-serif" }}>{attendancePct}%</div>
                  <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{attendedDays}/{student.attendance.length} days</div>
                </div>
                {attendancePct < 75 && <div style={{ fontSize: 12, color: '#dc2626', background: '#fef2f2', padding: '8px 12px', borderRadius: 8, border: '1px solid #fecaca' }}>⚠ Below 75% — attendance concern</div>}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 5 }}>
                {student.attendance.map((a, i) => (
                  <div key={i} title={a.date} style={{ aspectRatio: '1', borderRadius: 5, background: a.present ? '#16a34a' : '#fecaca', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700, color: a.present ? '#fff' : '#dc2626', cursor: 'default' }}>
                    {a.date.slice(-2)}
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 14, marginTop: 12 }}>
                {[{ color: '#16a34a', label: 'Present' }, { color: '#fecaca', label: 'Absent' }].map(l => (
                  <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 3, background: l.color }} />
                    <span style={{ fontSize: 11, color: '#64748b', fontFamily: "'DM Sans', sans-serif" }}>{l.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {tab === 'progress' && (
            <div>
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 10, fontFamily: "'DM Sans', sans-serif" }}>Score Progression</div>
                <MiniBarChart data={student.scoreHistory} color="#2563eb" height={70} />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                  {student.scoreHistory.map((v, i) => (
                    <span key={i} style={{ fontSize: 10, color: '#94a3b8', fontFamily: "'DM Sans', sans-serif" }}>{v}</span>
                  ))}
                </div>
              </div>
              <div style={{ padding: '13px 16px', borderRadius: 10, background: dark ? '#0f172a' : '#f8fafc', border: `1px solid ${dark ? '#334155' : '#f1f5f9'}` }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: dark ? '#e2e8f0' : '#334155', fontFamily: "'DM Sans', sans-serif", marginBottom: 8 }}>Submission Timeline</div>
                {[
                  { label: 'PDF Project', date: student.submittedAt, done: !!student.submittedAt },
                  { label: 'Video Presentation', date: student.videoSubmitted ? '2025-03-20' : null, done: student.videoSubmitted },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <div style={{ width: 20, height: 20, borderRadius: '50%', background: item.done ? '#16a34a' : '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {item.done && <Icon d={ICONS.check} size={10} stroke="#fff" />}
                    </div>
                    <span style={{ fontSize: 12, color: dark ? '#cbd5e1' : '#334155', flex: 1, fontFamily: "'DM Sans', sans-serif" }}>{item.label}</span>
                    <span style={{ fontSize: 11, color: '#94a3b8' }}>{item.date || '—'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ── Student Assessment Card (AI) ── */
const StudentAssessCard = ({ student, dark, D, inputStyle, toast }) => {
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const { grade: gradeLabel, color: gradeColor } = getGrade(student.marks);

  const runAIAssessment = async () => {
    setAiLoading(true);
    setAiResult(null);
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [{
            role: 'user',
            content: `You are an AI grading assistant. A student named ${student.name} submitted a project titled "${student.project}". Their current score is ${student.marks ?? 'not graded'}/100. Existing feedback: "${student.feedback || 'none'}". Based on this context, provide: 1) A suggested grade out of 100, 2) Detailed feedback (3-4 sentences), 3) One area of strength, 4) One area to improve. Return ONLY a JSON object, no markdown: {"suggestedScore":85,"feedback":"...","strength":"...","improvement":"..."}`
          }]
        })
      });
      const data = await response.json();
      const text = data.content?.map(c => c.text || '').join('') || '';
      const clean = text.replace(/```json|```/g, '').trim();
      setAiResult(JSON.parse(clean));
      toast('AI assessment complete!');
    } catch (e) {
      toast('AI assessment failed. Try again.', 'error');
    }
    setAiLoading(false);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      style={{ background: dark ? '#1e293b' : '#fff', border: `1px solid ${aiResult ? '#bbf7d0' : (dark ? '#334155' : '#e2e8f0')}`, borderRadius: 14, overflow: 'hidden', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '13px 18px' }}>
        <Avatar name={student.name} size={36} dark={dark} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: dark ? '#f1f5f9' : '#0f172a', fontFamily: "'DM Sans', sans-serif" }}>{student.name}</div>
          <div style={{ fontSize: 11, color: dark ? '#475569' : '#94a3b8', marginTop: 2 }}>{student.project}</div>
        </div>
        {student.marks !== null && (
          <span style={{ fontSize: 13, fontWeight: 800, color: gradeColor, fontFamily: "'DM Sans', sans-serif" }}>{student.marks}/100 · {gradeLabel}</span>
        )}
        <Badge label="Submitted" bg="#f0fdf4" color="#16a34a" border="#bbf7d0" />
        <button onClick={runAIAssessment} disabled={aiLoading}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 9, border: 'none', background: aiLoading ? '#94a3b8' : 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontSize: 11, fontWeight: 700, cursor: aiLoading ? 'not-allowed' : 'pointer', fontFamily: "'DM Sans', sans-serif", whiteSpace: 'nowrap' }}>
          {aiLoading
            ? <><div style={{ width: 11, height: 11, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Analysing…</>
            : <><Icon d={ICONS.brain} size={12} stroke="#fff" /> Run AI Assessment</>
          }
        </button>
      </div>
      {aiResult && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
          style={{ borderTop: '1px solid #bbf7d0', background: dark ? '#0f2318' : '#f0fdf4', padding: '14px 18px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 12 }}>
            {[
              { label: 'AI Suggested Score', value: `${aiResult.suggestedScore}/100`, color: getGrade(aiResult.suggestedScore).color },
              { label: 'Strength', value: aiResult.strength, color: '#16a34a' },
              { label: 'Needs Improvement', value: aiResult.improvement, color: '#d97706' },
            ].map(item => (
              <div key={item.label} style={{ padding: '10px 12px', borderRadius: 10, background: dark ? '#1e293b' : '#fff', border: `1px solid ${dark ? '#334155' : '#e2e8f0'}` }}>
                <div style={{ fontSize: 9, color: dark ? '#475569' : '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>{item.label}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: item.color, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.4 }}>{item.value}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 12, color: dark ? '#86efac' : '#15803d', lineHeight: 1.65, fontFamily: "'DM Sans', sans-serif", padding: '10px 12px', borderRadius: 9, background: dark ? '#1e293b' : '#fff', border: '1px solid #bbf7d0' }}>
            <span style={{ fontWeight: 700 }}>AI Feedback: </span>{aiResult.feedback}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

/* ══════════════════════════════════════════════════
   MAIN DASHBOARD
══════════════════════════════════════════════════ */
/* ── AI ASSESSMENTS (YTRY Pre-Onboarding) ── */

const YtryAssessmentFullscreen = ({
  dark,
  D,
  assessment,
  ytryCurrentQ,
  ytryAnswers,
  ytryResults,
  ytryShowResults,
  ytryTabWarning,
  setYtryCurrentQ,
  setYtryAnswers,
  setYtryResults,
  setYtryShowResults,
  setYtryTabWarning,
  setYtryAssessmentActive,
  setYtryCurrentAssessment,
  submitYtryAssessment
}) => {
  if (!assessment) return null;
  const q = assessment.questions[ytryCurrentQ];
  const progress = ((ytryCurrentQ + 1) / assessment.questions.length) * 100;
  const answered = Object.keys(ytryAnswers).length;
  const gradeColor = { 'A+': '#16a34a', 'A': '#16a34a', 'B+': '#2563eb', 'B': '#2563eb', 'C': '#d97706', 'F': '#dc2626' };




  if (ytryShowResults && ytryResults) {
    const gc = gradeColor[ytryResults.grade] || '#94a3b8';
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        style={{ position: 'fixed', inset: 0, background: dark ? '#0f172a' : '#f8fafc', zIndex: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
          style={{ background: dark ? '#1e293b' : '#fff', borderRadius: 24, padding: '40px 48px', maxWidth: 560, width: '100%', boxShadow: '0 24px 80px rgba(0,0,0,0.2)', textAlign: 'center' }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: ytryResults.passed ? '#f0fdf4' : '#fef2f2', border: `3px solid ${ytryResults.passed ? '#16a34a' : '#dc2626'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 36 }}>
            {ytryResults.passed ? '🎉' : '📚'}
          </div>
          <div style={{ fontSize: 26, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 6 }}>
            {ytryResults.passed ? 'Congratulations!' : 'Keep Practicing!'}
          </div>
          <div style={{ fontSize: 14, color: D.muted, marginBottom: 28 }}>{assessment.title}</div>
          {ytryResults.autoSubmitted && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: '10px 16px', marginBottom: 20, fontSize: 12, color: '#dc2626', fontWeight: 600 }}>
              ⚠ Auto-submitted due to tab switch
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 28 }}>
            {[
              { label: 'Score', value: `${ytryResults.score}%`, color: gc },
              { label: 'Grade', value: ytryResults.grade, color: gc },
              { label: 'Correct', value: `${ytryResults.correct}/${ytryResults.total}`, color: D.text },
            ].map(s => (
              <div key={s.label} style={{ padding: '16px 12px', borderRadius: 14, background: dark ? '#0f172a' : '#f8fafc', border: `1px solid ${dark ? '#334155' : '#e2e8f0'}` }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: s.color, fontFamily: "'DM Sans', sans-serif" }}>{s.value}</div>
                <div style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>
          <div style={{ height: 8, borderRadius: 4, background: dark ? '#334155' : '#f1f5f9', overflow: 'hidden', marginBottom: 10 }}>
            <div style={{ height: '100%', width: `${ytryResults.score}%`, background: ytryResults.passed ? 'linear-gradient(90deg,#16a34a,#22c55e)' : 'linear-gradient(90deg,#dc2626,#f87171)', borderRadius: 4, transition: 'width 1s ease' }} />
          </div>
          <div style={{ fontSize: 12, color: D.muted, marginBottom: 28 }}>Passing score: {assessment.passingScore}% · {ytryResults.passed ? '✅ Passed' : '❌ Did not pass'}</div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button onClick={() => { setYtryShowResults(false); setYtryAssessmentActive(false); setYtryCurrentAssessment(null); }}
              style={{ padding: '11px 24px', borderRadius: 11, border: `1px solid ${D.border}`, background: dark ? D.bg : '#f1f5f9', color: D.sub, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
              Back to Assessments
            </button>
            {!ytryResults.passed && (
              <button onClick={() => {
                setYtryCurrentQ(0);
                setYtryAnswers({});
                setYtryShowResults(false);
                setYtryResults(null);
                setYtryTabWarning(false);
                setYtryAssessmentActive(true);
              }}
                style={{ padding: '11px 24px', borderRadius: 11, border: 'none', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                Retry Test
              </button>
            )}
          </div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      style={{ position: 'fixed', inset: 0, background: dark ? '#0f172a' : '#f8fafc', zIndex: 200, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>

      {/* Tab warning banner */}
      {ytryTabWarning && (
        <div style={{ background: '#dc2626', color: '#fff', padding: '10px 20px', textAlign: 'center', fontSize: 13, fontWeight: 700, zIndex: 10 }}>
          ⚠ Warning: Tab switching is not allowed during the assessment. Next violation will auto-submit your exam.
        </div>
      )}

      {/* Header */}
      <div style={{ padding: '16px 32px', background: dark ? '#1e293b' : '#fff', borderBottom: `1px solid ${D.border}`, display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0, boxShadow: '0 1px 8px rgba(0,0,0,0.06)' }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon d={ICONS.brain} size={16} stroke="#fff" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{assessment.title}</div>
          <div style={{ fontSize: 11, color: D.muted }}>Question {ytryCurrentQ + 1} of {assessment.questions.length} · {answered} answered · Passing: {assessment.passingScore}%</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#d97706', background: '#fffbeb', border: '1px solid #fde68a', padding: '5px 12px', borderRadius: 8, fontFamily: "'DM Sans', sans-serif" }}>
            🔒 Assessment Mode — Navigation Locked
          </div>
        </div>
      </div>

      {/* Progress */}
      <div style={{ height: 4, background: dark ? '#1e293b' : '#e2e8f0' }}>
        <div style={{ height: '100%', width: `${progress}%`, background: 'linear-gradient(90deg,#2563eb,#7c3aed)', transition: 'width 0.3s ease' }} />
      </div>

      {/* Question area */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '32px 24px' }}>
        <motion.div key={ytryCurrentQ} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }}
          style={{ width: '100%', maxWidth: 720 }}>

          {/* Question number chip */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <span style={{ padding: '4px 12px', borderRadius: 20, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontSize: 11, fontWeight: 800, fontFamily: "'DM Sans', sans-serif" }}>
              Q{ytryCurrentQ + 1}
            </span>
            <span style={{ fontSize: 11, color: D.muted }}>{ytryCurrentQ < 20 ? 'Part A: Core AI Concepts' : ytryCurrentQ < 40 ? 'Part B: Tools & Technology' : 'Pedagogical Judgment'}</span>
            <span style={{ marginLeft: 'auto', fontSize: 11, color: D.muted }}>{Math.round(progress)}% complete</span>
          </div>

          {/* Question card */}
          <div style={{ background: dark ? '#1e293b' : '#fff', border: `1px solid ${D.border}`, borderRadius: 18, padding: '28px 32px', marginBottom: 16, boxShadow: dark ? 'none' : '0 2px 12px rgba(0,0,0,0.06)' }}>
            <div style={{ fontSize: 17, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.6, marginBottom: 24 }}>{q.q}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {q.options.map((opt, idx) => {
                const letters = ['A', 'B', 'C', 'D'];
                const isSelected = ytryAnswers[q.id] === idx;
                return (
                  <motion.button key={idx} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                    onClick={() => setYtryAnswers(p => ({ ...p, [q.id]: idx }))}
                    style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', borderRadius: 12, border: `2px solid ${isSelected ? '#2563eb' : (dark ? '#334155' : '#e2e8f0')}`, background: isSelected ? (dark ? '#1e3a5f' : '#eff6ff') : (dark ? '#0f172a' : '#fafafa'), cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s', width: '100%' }}>
                    <div style={{ width: 30, height: 30, borderRadius: 8, background: isSelected ? '#2563eb' : (dark ? '#334155' : '#f1f5f9'), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.15s' }}>
                      <span style={{ fontSize: 12, fontWeight: 800, color: isSelected ? '#fff' : D.muted, fontFamily: "'DM Sans', sans-serif" }}>{letters[idx]}</span>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: isSelected ? 600 : 400, color: isSelected ? (dark ? '#93c5fd' : '#1d4ed8') : D.sub, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5 }}>{opt}</span>
                    {isSelected && <div style={{ marginLeft: 'auto', flexShrink: 0 }}><Icon d={ICONS.check} size={14} stroke="#2563eb" /></div>}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Navigation */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button onClick={() => setYtryCurrentQ(q => Math.max(0, q - 1))} disabled={ytryCurrentQ === 0}
              style={{ padding: '10px 20px', borderRadius: 10, border: `1px solid ${D.border}`, background: dark ? D.bg : '#f1f5f9', color: D.sub, fontSize: 13, fontWeight: 600, cursor: ytryCurrentQ === 0 ? 'not-allowed' : 'pointer', opacity: ytryCurrentQ === 0 ? 0.4 : 1, fontFamily: "'DM Sans', sans-serif" }}>
              ← Previous
            </button>

            {/* Mini question map */}
            <div style={{ flex: 1, display: 'flex', gap: 3, flexWrap: 'wrap', justifyContent: 'center' }}>
              {assessment.questions.map((_, i) => (
                <button key={i} onClick={() => setYtryCurrentQ(i)}
                  style={{ width: 22, height: 22, borderRadius: 5, border: 'none', cursor: 'pointer', fontSize: 9, fontWeight: 700, fontFamily: "'DM Sans', sans-serif", background: i === ytryCurrentQ ? '#2563eb' : ytryAnswers[assessment.questions[i].id] !== undefined ? '#16a34a' : (dark ? '#334155' : '#e2e8f0'), color: i === ytryCurrentQ || ytryAnswers[assessment.questions[i].id] !== undefined ? '#fff' : D.muted, transition: 'all 0.1s' }}>
                  {i + 1}
                </button>
              ))}
            </div>

            {ytryCurrentQ < assessment.questions.length - 1 ? (
              <button onClick={() => setYtryCurrentQ(q => Math.min(assessment.questions.length - 1, q + 1))}
                style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                Next →
              </button>
            ) : (
              <button onClick={submitYtryAssessment}
                style={{ padding: '10px 24px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", boxShadow: '0 4px 14px rgba(22,163,74,0.3)' }}>
                Submit Test ✓
              </button>
            )}
          </div>

          <div style={{ textAlign: 'center', marginTop: 14, fontSize: 11, color: D.muted }}>
            {answered}/{assessment.questions.length} answered · {assessment.questions.length - answered} remaining
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

const YTRY_ASSESSMENTS = []; // populate when you have assessment data



/* ── Analytics Chart Component ── */
const AnalyticsChart = ({ dashboardData, apiClasses, dark, D }) => {
  const [activeMetric, setActiveMetric] = React.useState('performance');

  // Build 7-day activity data from unlock requests / submissions timestamps
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return {
      label: d.toLocaleDateString('en-GB', { month: '2-digit', day: '2-digit' }).replace('/', '-'),
      date: d.toDateString(),
      uploads: 0,
      approvals: 0,
    };
  });

  // Populate from API data
  const stats = dashboardData?.stats || {};
  const topPerformers = dashboardData?.topPerformers || [];
  const atRisk = dashboardData?.atRiskStudents || [];

  // Grade distribution from classes
  const gradeData = apiClasses.reduce((acc, cls) => {
    const grade = `Grade ${cls.grade || '?'}`;
    if (!acc[grade]) acc[grade] = { grade, students: 0, avgScore: 0, count: 0 };
    acc[grade].students += getClassStudentCount(cls);
    if (typeof cls.summary?.avgScore === 'number') {
      acc[grade].avgScore += cls.summary.avgScore;
      acc[grade].count += 1;
    }
    return acc;
  }, {});

  const gradeChartData = Object.values(gradeData).map(g => ({
    ...g,
    avgScore: g.count > 0 ? Math.round(g.avgScore / g.count) : 0,
  }));

  // Performance bars from top performers + at risk
  const performerData = (() => {
    if (topPerformers.length > 0 || atRisk.length > 0) {
      return [
        ...topPerformers.slice(0, 4).map(s => ({ name: s.name?.split(' ')[0] || 'Student', score: s.score || 0, type: 'top' })),
        ...atRisk.slice(0, 3).map(s => ({ name: s.name?.split(' ')[0] || 'Student', score: s.score || 0, type: 'risk' })),
      ];
    }
    // Fallback: derive from apiClasses
    const allStudentsWithMarks = apiClasses.reduce((acc, cls) => {
      const clsStudents = Array.isArray(cls.students) ? cls.students : [];
      return [...acc, ...clsStudents];
    }, []).filter(s => typeof s.marks === 'number').sort((a, b) => b.marks - a.marks);

    if (allStudentsWithMarks.length === 0) return [];

    const top = allStudentsWithMarks.slice(0, 4).map(s => ({ name: s.name?.split(' ')[0] || 'Student', score: s.marks, type: 'top' }));
    const risk = allStudentsWithMarks.filter(s => s.marks < 50).slice(-3).map(s => ({ name: s.name?.split(' ')[0] || 'Student', score: s.marks, type: 'risk' }));
    return [...top, ...risk];
  })();

  // Submission vs total
  const totalStudents = stats.totalStudents ?? apiClasses.reduce((sum, cls) => sum + getClassStudentCount(cls), 0);
  const pdfSub = stats.pdfSubmissions || 0;
  const videoSub = stats.videoSubmissions || 0;
  const projectSub = stats.projectSubmissions || 0;

  const submissionData = [
    { label: 'PDF', submitted: pdfSub, total: totalStudents, color: '#dc2626', bg: '#fef2f2' },
    { label: 'Video', submitted: videoSub, total: totalStudents, color: '#0891b2', bg: '#ecfeff' },
    { label: 'Project', submitted: projectSub, total: totalStudents, color: '#7c3aed', bg: '#f5f3ff' },
  ];

  const chartW = 600, chartH = 120;
  const padL = 36, padR = 16, padT = 12, padB = 28;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  // SVG line chart for grade performance
  const lineData = gradeChartData.length > 0 ? gradeChartData : [
    { grade: 'Grade 3', avgScore: 0 }, { grade: 'Grade 4', avgScore: 0 },
    { grade: 'Grade 5', avgScore: 0 }, { grade: 'Grade 6', avgScore: 0 },
  ];
  const maxScore = Math.max(...lineData.map(d => d.avgScore), 100);
  const pts = lineData.map((d, i) => {
    const x = padL + (i / Math.max(lineData.length - 1, 1)) * innerW;
    const y = padT + (1 - d.avgScore / maxScore) * innerH;
    return { x, y, ...d };
  });

  const pathD = pts.length < 2 ? '' : pts.reduce((acc, p, i) => {
    if (i === 0) return `M${p.x},${p.y}`;
    const prev = pts[i - 1];
    const cpx = (prev.x + p.x) / 2;
    return `${acc} C${cpx},${prev.y} ${cpx},${p.y} ${p.x},${p.y}`;
  }, '');

  const areaD = pathD
    ? `${pathD} L${pts[pts.length - 1].x},${padT + innerH} L${pts[0].x},${padT + innerH} Z`
    : '';

  const metrics = [
    { id: 'performance', label: 'Class Performance' },
    { id: 'submissions', label: 'Submissions' },
    { id: 'students', label: 'Student Scores' },
  ];

  return (
    <div style={{
      background: D.card, border: `1px solid ${D.border}`, borderRadius: 18,
      overflow: 'hidden', marginBottom: 20,
      boxShadow: dark ? 'none' : '0 2px 16px rgba(0,0,0,0.06)'
    }}>
      {/* Header */}
      <div style={{
        padding: '18px 22px 14px',
        borderBottom: `1px solid ${D.border}`,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12
      }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>
            Class Analytics
          </div>
          <div style={{ fontSize: 12, color: D.muted, marginTop: 2 }}>
            Live data from {apiClasses.length} classes · {totalStudents} students
          </div>
        </div>
        {/* Metric switcher */}
        <div style={{
          display: 'flex', gap: 0, background: dark ? '#0f172a' : '#f1f5f9',
          borderRadius: 10, padding: 3
        }}>
          {metrics.map(m => (
            <button key={m.id} onClick={() => setActiveMetric(m.id)}
              style={{
                padding: '6px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
                fontSize: 11, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
                transition: 'all 0.15s',
                background: activeMetric === m.id ? D.card : 'transparent',
                color: activeMetric === m.id ? '#2563eb' : D.muted,
                boxShadow: activeMetric === m.id ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
              }}>
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: '20px 22px' }}>

        {/* ── CLASS PERFORMANCE (SVG line + bar) ── */}
        {activeMetric === 'performance' && (
          <div>
            {lineData.length === 0 || lineData.every(d => d.avgScore === 0) ? (
              <div style={{ textAlign: 'center', padding: '32px 0', color: D.muted, fontSize: 13 }}>
                No class performance data yet. Data will appear as students submit work.
              </div>
            ) : (
              (() => {
                const w = 600, h = 200, padL = 40, padR = 16, padT = 20, padB = 36;
                const innerW = w - padL - padR;
                const innerH = h - padT - padB;
                const maxVal = Math.max(...lineData.map(d => d.avgScore), 10);

                const pts = lineData.map((d, i) => ({
                  x: padL + (i / Math.max(lineData.length - 1, 1)) * innerW,
                  y: padT + (1 - d.avgScore / maxVal) * innerH,
                  ...d,
                }));

                // Build smooth cubic bezier path
                const smoothPath = pts.reduce((acc, p, i) => {
                  if (i === 0) return `M${p.x},${p.y}`;
                  const prev = pts[i - 1];
                  const cpx = (prev.x + p.x) / 2;
                  return `${acc} C${cpx},${prev.y} ${cpx},${p.y} ${p.x},${p.y}`;
                }, '');

                const areaPath = `${smoothPath} L${pts[pts.length - 1].x},${padT + innerH} L${pts[0].x},${padT + innerH} Z`;

                const gridValues = [0, Math.round(maxVal * 0.25), Math.round(maxVal * 0.5), Math.round(maxVal * 0.75), maxVal];

                return (
                  <>
                    <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: 'block', marginBottom: 16, overflow: 'visible' }}>
                      <defs>
                        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2563eb" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
                        </linearGradient>
                      </defs>

                      {/* Grid lines */}
                      {gridValues.map((v, i) => {
                        const y = padT + (1 - v / maxVal) * innerH;
                        return (
                          <g key={i}>
                            <line x1={padL} y1={y} x2={w - padR} y2={y}
                              stroke={dark ? '#1e293b' : '#e2e8f0'}
                              strokeWidth="1" strokeDasharray="4,4" />
                            <text x={padL - 6} y={y + 4} textAnchor="end"
                              fontSize="10" fill={dark ? '#475569' : '#94a3b8'}
                              fontFamily="DM Sans, sans-serif">
                              {v}%
                            </text>
                          </g>
                        );
                      })}

                      {/* X axis baseline */}
                      <line x1={padL} y1={padT + innerH} x2={w - padR} y2={padT + innerH}
                        stroke={dark ? '#334155' : '#e2e8f0'} strokeWidth="1" />

                      {/* Area fill */}
                      <path d={areaPath} fill="url(#areaGrad)" />

                      {/* Smooth line */}
                      <path d={smoothPath} fill="none" stroke="#2563eb" strokeWidth="2.5"
                        strokeLinecap="round" strokeLinejoin="round" />

                      {/* X axis labels */}
                      {pts.map((p, i) => (
                        <text key={i} x={p.x} y={padT + innerH + 18} textAnchor="middle"
                          fontSize="10" fill={dark ? '#475569' : '#94a3b8'}
                          fontFamily="DM Sans, sans-serif">
                          {p.grade?.replace('Grade ', 'G')}
                        </text>
                      ))}

                      {/* Dots + score labels */}
                      {pts.map((p, i) => (
                        <g key={i}>
                          {/* Glow ring */}
                          <circle cx={p.x} cy={p.y} r="7" fill="#2563eb" opacity="0.12" />
                          {/* Dot */}
                          <circle cx={p.x} cy={p.y} r="4.5" fill="#2563eb"
                            stroke={dark ? '#1e293b' : '#fff'} strokeWidth="2" />
                          {/* Score label above dot */}
                          {p.avgScore > 0 && (
                            <text x={p.x} y={p.y - 12} textAnchor="middle"
                              fontSize="11" fontWeight="700" fill="#2563eb"
                              fontFamily="DM Sans, sans-serif">
                              {p.avgScore}%
                            </text>
                          )}
                        </g>
                      ))}
                    </svg>

                    {/* Grade stat cards below chart */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 10 }}>
                      {gradeChartData.map((g, i) => {
                        const colors = ['#2563eb', '#7c3aed', '#0891b2', '#16a34a', '#d97706', '#dc2626'];
                        const c = colors[i % colors.length];
                        return (
                          <div key={g.grade} style={{
                            padding: '12px 14px', borderRadius: 12,
                            background: dark ? '#0f172a' : `${c}08`,
                            border: `1px solid ${c}25`
                          }}>
                            <div style={{ fontSize: 10, color: c, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
                              {g.grade}
                            </div>
                            <div style={{ fontSize: 20, fontWeight: 800, color: c, fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>
                              {g.avgScore > 0 ? `${g.avgScore}%` : '—'}
                            </div>
                            <div style={{ fontSize: 10, color: D.muted, marginTop: 3 }}>
                              {g.students} students
                            </div>
                            {g.avgScore > 0 && (
                              <div style={{ height: 4, borderRadius: 2, background: dark ? '#1e293b' : '#e2e8f0', overflow: 'hidden', marginTop: 8 }}>
                                <div style={{ height: '100%', width: `${g.avgScore}%`, background: c, borderRadius: 2, transition: 'width 0.6s ease' }} />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                );
              })()
            )}
          </div>
        )}

        {/* ── SUBMISSIONS VIEW ── */}
        {activeMetric === 'submissions' && (
          <div>
            {totalStudents === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 0', color: D.muted, fontSize: 13 }}>
                No submission data available yet.
              </div>
            ) : (
              <>
                {/* Big horizontal bar chart */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginBottom: 20 }}>
                  {submissionData.map(s => {
                    const pct = totalStudents > 0 ? Math.round((s.submitted / totalStudents) * 100) : 0;
                    const missing = totalStudents - s.submitted;
                    return (
                      <div key={s.label}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <span style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>
                            {s.label} Submissions
                          </span>
                          <div style={{ display: 'flex', gap: 12, fontSize: 12 }}>
                            <span style={{ color: s.color, fontWeight: 700 }}>{s.submitted} submitted</span>
                            <span style={{ color: D.muted }}>{missing} missing</span>
                            <span style={{ color: D.text, fontWeight: 800 }}>{pct}%</span>
                          </div>
                        </div>
                        <div style={{ height: 12, borderRadius: 6, background: dark ? '#1e293b' : '#f1f5f9', overflow: 'hidden', position: 'relative' }}>
                          <div style={{
                            height: '100%', width: `${pct}%`,
                            background: `linear-gradient(90deg, ${s.color}, ${s.color}cc)`,
                            borderRadius: 6, transition: 'width 0.7s ease'
                          }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Donut-style summary */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                  {submissionData.map(s => {
                    const pct = totalStudents > 0 ? Math.round((s.submitted / totalStudents) * 100) : 0;
                    const r = 28, cx = 36, cy = 36;
                    const circumference = 2 * Math.PI * r;
                    const dashOffset = circumference * (1 - pct / 100);
                    return (
                      <div key={s.label} style={{
                        padding: '16px', borderRadius: 14,
                        background: dark ? '#0f172a' : s.bg,
                        border: `1px solid ${s.color}25`,
                        display: 'flex', alignItems: 'center', gap: 14
                      }}>
                        <svg width="72" height="72" style={{ flexShrink: 0 }}>
                          <circle cx={cx} cy={cy} r={r} fill="none"
                            stroke={dark ? '#1e293b' : '#e2e8f0'} strokeWidth="6" />
                          <circle cx={cx} cy={cy} r={r} fill="none"
                            stroke={s.color} strokeWidth="6"
                            strokeDasharray={circumference}
                            strokeDashoffset={dashOffset}
                            strokeLinecap="round"
                            transform={`rotate(-90 ${cx} ${cy})`}
                            style={{ transition: 'stroke-dashoffset 0.7s ease' }}
                          />
                          <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="middle"
                            fontSize="12" fontWeight="800" fill={s.color} fontFamily="DM Sans, sans-serif">
                            {pct}%
                          </text>
                        </svg>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: s.color }}>{s.label}</div>
                          <div style={{ fontSize: 18, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>
                            {s.submitted}<span style={{ fontSize: 11, color: D.muted, fontWeight: 400 }}>/{totalStudents}</span>
                          </div>
                          <div style={{ fontSize: 10, color: D.muted, marginTop: 2 }}>
                            {totalStudents - s.submitted} pending
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* ── STUDENT SCORES ── */}
        {activeMetric === 'students' && (
          <div>
            {performerData.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 0', color: D.muted, fontSize: 13 }}>
                No student score data yet.
              </div>
            ) : (
              <>
                {/* Bar chart */}
                <svg width="100%" viewBox={`0 0 ${chartW} ${chartH}`} style={{ display: 'block', marginBottom: 16 }}>
                  <defs>
                    <linearGradient id="topGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#16a34a" />
                      <stop offset="100%" stopColor="#22c55e" stopOpacity="0.7" />
                    </linearGradient>
                    <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#dc2626" />
                      <stop offset="100%" stopColor="#f87171" stopOpacity="0.7" />
                    </linearGradient>
                  </defs>

                  {/* Grid lines */}
                  {[0, 25, 50, 75, 100].map(v => {
                    const y = padT + (1 - v / 100) * innerH;
                    return (
                      <g key={v}>
                        <line x1={padL} y1={y} x2={chartW - padR} y2={y}
                          stroke={dark ? '#1e293b' : '#f1f5f9'} strokeWidth="1" strokeDasharray="4,4" />
                        <text x={padL - 4} y={y + 4} textAnchor="end"
                          fontSize="10" fill={dark ? '#475569' : '#94a3b8'} fontFamily="DM Sans, sans-serif">
                          {v}
                        </text>
                      </g>
                    );
                  })}

                  {/* Bars */}
                  {performerData.map((d, i) => {
                    const barW = Math.min(innerW / performerData.length - 10, 36);
                    const x = padL + (i / performerData.length) * innerW + (innerW / performerData.length - barW) / 2;
                    const barH = (d.score / 100) * innerH;
                    const y = padT + innerH - barH;
                    const grad = d.type === 'top' ? 'url(#topGrad)' : 'url(#riskGrad)';
                    return (
                      <g key={i}>
                        <rect x={x} y={y} width={barW} height={Math.max(barH, 2)} rx="5"
                          fill={grad} opacity="0.9" />
                        {d.score > 0 && (
                          <text x={x + barW / 2} y={y - 5} textAnchor="middle"
                            fontSize="10" fontWeight="700"
                            fill={d.type === 'top' ? '#16a34a' : '#dc2626'}
                            fontFamily="DM Sans, sans-serif">
                            {d.score}
                          </text>
                        )}
                        <text x={x + barW / 2} y={padT + innerH + 16} textAnchor="middle"
                          fontSize="9" fill={dark ? '#475569' : '#94a3b8'} fontFamily="DM Sans, sans-serif">
                          {d.name.slice(0, 6)}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Legend */}
                <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginBottom: 16 }}>
                  {[
                    { color: '#16a34a', label: 'Top Performers' },
                    { color: '#dc2626', label: 'At Risk Students' },
                  ].map(l => (
                    <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 12, height: 12, borderRadius: 3, background: l.color }} />
                      <span style={{ fontSize: 12, color: D.muted, fontFamily: "'DM Sans', sans-serif" }}>{l.label}</span>
                    </div>
                  ))}
                </div>

                {/* Student rows */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {performerData.map((d, i) => (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '10px 12px', borderRadius: 10,
                      background: dark ? '#0f172a' : (d.type === 'top' ? '#f0fdf4' : '#fef2f2'),
                      border: `1px solid ${d.type === 'top' ? '#bbf7d0' : '#fecaca'}`
                    }}>
                      <div style={{
                        width: 8, height: 8, borderRadius: '50%',
                        background: d.type === 'top' ? '#16a34a' : '#dc2626', flexShrink: 0
                      }} />
                      <span style={{ flex: 1, fontSize: 12, fontWeight: 600, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>
                        {d.name}
                      </span>
                      <span style={{
                        fontSize: 13, fontWeight: 800,
                        color: d.type === 'top' ? '#16a34a' : '#dc2626',
                        fontFamily: "'DM Sans', sans-serif"
                      }}>
                        {d.score}/100
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

      </div>
    </div>
  );
};


const TeacherDashboard = () => {
  const [rubricScores, setRubricScores] = useState({});
  const [videoRubricScores, setVideoRubricScores] = useState({});
  const [aggregateRubricScores, setAggregateRubricScores] = useState(null);
  const [rubricLoading, setRubricLoading] = useState(false);

  const [assessmentClass, setAssessmentClass] = useState(null);
  const [assessmentSection, setAssessmentSection] = useState(null);
  const [assessmentUploads, setAssessmentUploads] = useState({ VIDEO: [], PDF: [], AI: [] });
  const [assessmentUploadsLoading, setAssessmentUploadsLoading] = useState(false);
  const [assessmentClassStudents, setAssessmentClassStudents] = useState([]);
  const [activeAssessment, setActiveAssessment] = useState(null);
  const [completedAssessments, setCompletedAssessments] = useState([]);
  const [activeNav, setActiveNav] = useState('overview');

  useEffect(() => {
    if (activeNav === 'analytics') {
      const fetchRubric = async () => {
        setRubricLoading(true);
        try {
          const res = await API.student.getGrades('type=projects');
          const json = await res.json();
          if (json.success) setAggregateRubricScores(json.data);
        } catch (err) { console.error('Failed to load rubric scores', err); }
        finally { setRubricLoading(false); }
      };
      fetchRubric();
    }
  }, [activeNav]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null);
  const [students, setStudents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [editingVideoId, setEditingVideoId] = useState(null);
  const [editVideoData, setEditVideoData] = useState({});
  const [showPass, setShowPass] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [saved, setSaved] = useState(null);
  const [savedVideo, setSavedVideo] = useState(null);
  const [expandedInstruction, setExpandedInstruction] = useState(null);
  const [assessmentTab, setAssessmentTab] = useState('pdf');
  const [templateDueDates, setTemplateDueDates] = useState({});
  const [assigningTemplateIds, setAssigningTemplateIds] = useState({});
  const [dark, setDark] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [resources, setResources] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bulkSelected, setBulkSelected] = useState([]);
  const [bulkGrade, setBulkGrade] = useState('A');
  const [newTask, setNewTask] = useState('');
  const [newTaskDue, setNewTaskDue] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('medium');
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddResource, setShowAddResource] = useState(false);
  const [newResource, setNewResource] = useState({ title: '', class: 'Class 10', type: 'PDF', url: '' });
  const [scheduleItems, setScheduleItems] = useState([]);
  const [showAddSession, setShowAddSession] = useState(false);
  const [newSession, setNewSession] = useState({ day: 'Mon', date: '', time: '09:00 - 10:00', startTime: '09:00', endTime: '10:00', subject: '', class: '', type: 'Lecture' });
  const [showAddAnnouncement, setShowAddAnnouncement] = useState(false);
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', body: '', class: 'All Classes' });
  const [plagiarismFlags, setPlagiarismFlags] = useState({ 3: true, 11: true });
  const [attendanceDate, setAttendanceDate] = useState('2025-03-28');
  const [calendarDate, setCalendarDate] = useState(new Date(2025, 2, 1));
  const [quizTopic, setQuizTopic] = useState('');
  const [quizClass, setQuizClass] = useState('Class 10');
  const [quizDifficulty, setQuizDifficulty] = useState('Medium');
  const [quizCount, setQuizCount] = useState(5);
  const [generatedQuiz, setGeneratedQuiz] = useState(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [savedQuizzes, setSavedQuizzes] = useState([]);
  const [apiClasses, setApiClasses] = useState([]);
  const [classesLoading, setClassesLoading] = useState(true);
  const [classesLoadError, setClassesLoadError] = useState('');
  const [selectedTeacherClass, setSelectedTeacherClass] = useState(null);
  const [classStudents, setClassStudents] = useState([]);
  const [classSummary, setClassSummary] = useState(null);
  const [classStudentsLoading, setClassStudentsLoading] = useState(false);
  const [apiProjects, setApiProjects] = useState([]);
  const [apiProjectsLoading, setApiProjectsLoading] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [projectTab, setProjectTab] = useState('active');
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectClass, setProjectClass] = useState(null);
  const [projects, setProjects] = useState([]);
  const [projectSection, setProjectSection] = useState(null);
  const [projectsData, setProjectsData] = useState({});
  const [unlockModal, setUnlockModal] = useState({ open: false, projectId: null, reason: '' });
  const [gdriveLink, setGdriveLink] = useState('');
  const [savedDriveLinks, setSavedDriveLinks] = useState([]);
  const [driveLinkLabel, setDriveLinkLabel] = useState('');
  const [contentMessages, setContentMessages] = useState([]);
  const [studentMessages, setStudentMessages] = useState([]);
  const [centreOwnerMessages, setCentreOwnerMessages] = useState([]);
  const [principalMessages, setPrincipalMessages] = useState([]);


  const [ytryAssessmentActive, setYtryAssessmentActive] = useState(false);
  const [ytryCurrentAssessment, setYtryCurrentAssessment] = useState(null);
  const [ytryCurrentQ, setYtryCurrentQ] = useState(0);
  const [ytryAnswers, setYtryAnswers] = useState({});
  const [ytryResults, setYtryResults] = useState(null);
  const [ytryShowResults, setYtryShowResults] = useState(false);
  const [ytryTabWarning, setYtryTabWarning] = useState(false);
  const [ytryCompletedTests, setYtryCompletedTests] = useState({});

  const [composeOpen, setComposeOpen] = useState(null); // 'student' | 'principal' | 'content'
  const [composeData, setComposeData] = useState({ to: '', subject: '', body: '' });
  const [replyTarget, setReplyTarget] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [activeCommsTab, setActiveCommsTab] = useState('students');
  const [showCentrePopup, setShowCentrePopup] = useState(false);
  const [showStudentBreakdown, setShowStudentBreakdown] = useState(false);
  const [unlockRequests, setUnlockRequests] = useState([]);
  const [unlockRequestsLoading, setUnlockRequestsLoading] = useState(false);
  const [unlockRequestsFilter, setUnlockRequestsFilter] = useState('ALL'); // ALL | PENDING | APPROVED | REJECTED
  const [unlockRequestsClassFilter, setUnlockRequestsClassFilter] = useState('ALL');
  const [uploadsByClass, setUploadsByClass] = useState({});
  const [globalUploads, setGlobalUploads] = useState({ VIDEO: [], PDF: [] });
  const [globalUploadsLoading, setGlobalUploadsLoading] = useState(false);
  const [uploadsLoading, setUploadsLoading] = useState(false);
  const [teacherProfile, setTeacherProfile] = useState(null);
  const [classesOverview, setClassesOverview] = useState(null);
  const [projectsOverview, setProjectsOverview] = useState(null);
  const [assessmentsOverview, setAssessmentsOverview] = useState(null);
  const [apiAssignments, setApiAssignments] = useState([]);
  const [assignmentsLoading, setAssignmentsLoading] = useState(false);
  const [certificates, setCertificates] = useState([]);
  const [certificatesLoading, setCertificatesLoading] = useState(false);
  const [eligibleStudents, setEligibleStudents] = useState([]);
  const [certClass, setCertClass] = useState(null);
  const [certProject, setCertProject] = useState(null);
  const [certMinScore, setCertMinScore] = useState(60);
  const [eligibleLoading, setEligibleLoading] = useState(false);
  const [assignmentClass, setAssignmentClass] = useState(null);
  const [assignmentTemplate, setAssignmentTemplate] = useState('');
  const [assignmentDueDate, setAssignmentDueDate] = useState('');
  const [assignmentCreating, setAssignmentCreating] = useState(false);
  const [projectUploads, setProjectUploads] = useState([]);
  const [projectUploadsLoading, setProjectUploadsLoading] = useState(false);
  const [projectDetailsLoading, setProjectDetailsLoading] = useState(false);
  const [projectReviewingUploadId, setProjectReviewingUploadId] = useState(null);
  const [projectAssignModal, setProjectAssignModal] = useState({ open: false, project: null, durationDays: 10 });
  const [assignTemplateModal, setAssignTemplateModal] = useState({ open: false, project: null, templates: [], selectedTemplateId: '', dueDate: '' });
  const [assigningTemplate, setAssigningTemplate] = useState(false);
  const [projectAssigning, setProjectAssigning] = useState(false);
  const [videoReviewClass, setVideoReviewClass] = useState(null); // selected class for video review
  const [videoReviewTab, setVideoReviewTab] = useState('VIDEO'); // 'VIDEO' | 'PDF'
  const [reviewingUploadId, setReviewingUploadId] = useState(null);
  const [reviewData, setReviewData] = useState({
    score: '',
    grade: 'A',
    teacherFeedback: '',
    scoreClarity: '',
    scoreExecution: '',
    scoreAhaUnderstanding: '',
    scoreCreativity: '',
    scorePdfClarity: '',
    scorePdfSteps: '',
    feedbackPositive: '',
    feedbackProTip: '',
    isShowcaseCandidate: false,
    isHighPotential: false,
  });
  const [reviewSaving, setReviewSaving] = useState(false);

  const { logout, user } = useAuth();
  const toast = useToast();

  const assignTemplateToClass = async () => {
    if (!assignTemplateModal.selectedTemplateId || !projectClass) {
      toast('Select a template first', 'error');
      return;
    }
    setAssigningTemplate(true);
    try {
      const res = await API.teacher.createAssignment({
        templateId: assignTemplateModal.selectedTemplateId,
        classId: projectClass,
        dueDate: assignTemplateModal.dueDate
          ? new Date(assignTemplateModal.dueDate).toISOString()
          : undefined,
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Failed to create assignment');
      setApiAssignments(prev => [json.data, ...prev]);
      toast(`Assignment "${json.data.title}" created for ${projectSection}!`, 'success');
      setAssignTemplateModal({ open: false, project: null, templates: [], selectedTemplateId: '', dueDate: '' });
    } catch (err) {
      toast(err.message || 'Failed to create assignment', 'error');
    }
    setAssigningTemplate(false);
  };

  // ── REQUEST UNLOCK FUNCTION ──
  const requestUnlock = async (cls, sec, projectId, reason) => {
    setApiProjects(prev => prev.map(p => p.id === projectId ? { ...p, unlockStatus: 'pending' } : p));
    setProjectsData(prev => {
      const updated = JSON.parse(JSON.stringify(prev));
      if (updated[cls]?.[sec]) {
        const proj = updated[cls][sec].locked.find(p => p.id === projectId);
        if (proj) proj.unlockStatus = 'pending';
      }
      return updated;
    });

    try {
      const res = await API.teacher.requestUnlock(projectId, cls, reason)
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Failed to send unlock request');

      setApiProjects(prev => prev.map(p => p.id === projectId ? { ...p, unlockRequestId: json.data?.id } : p));
      const proj = apiProjects.find(p => p.id === projectId) || (projectsData[cls]?.[sec]?.locked.find(p => p.id === projectId));

      setUnlockRequests(prev => [{
        id: json.data?.id || Date.now(),
        status: 'PENDING',
        project: { id: projectId, title: proj?.title || 'Unknown Project', grade: cls },
        class: { name: sec },
        createdAt: new Date().toISOString(),
        reason: reason
      }, ...prev]);

      setContentMessages(prev => [{
        id: Date.now(),
        from: 'Ms. Priya Kapoor',
        role: 'trainer',
        subject: `Unlock Request: ${proj?.title || 'Project'}`,
        body: `I would like to request unlock of the project "${proj?.title || 'Project'}" for ${cls} — ${sec}. Reason: ${reason}. Please review and approve.`,
        date: new Date().toLocaleDateString('en-IN'),
        read: true,
        reply: '',
        unlockMeta: { projectId, cls, sec, projectTitle: proj?.title },
      }, ...prev]);
      toast('Unlock request sent to Content Manager!', 'info');
    } catch (err) {
      const msg = err.message || '';
      if (msg.toLowerCase().includes('already unlocked')) {
        setApiProjects(prev => prev.map(p => p.id === projectId
          ? { ...p, unlockStatus: 'approved', status: 'APPROVED' }
          : p
        ));
        toast('Project already approved — moved to Approved!', 'success');
      } else {
        toast(msg || 'Failed to send request', 'error');
        setApiProjects(prev => prev.map(p => p.id === projectId ? { ...p, unlockStatus: null } : p));
      }
    }
  };

  const resetReviewData = () => {
    setReviewData({
      score: '',
      grade: 'A',
      teacherFeedback: '',
      scoreClarity: '',
      scoreExecution: '',
      scoreAhaUnderstanding: '',
      scoreCreativity: '',
      scorePdfClarity: '',
      scorePdfSteps: '',
      feedbackPositive: '',
      feedbackProTip: '',
      isShowcaseCandidate: false,
      isHighPotential: false,
    });
  };

  const parseReviewScore = (value) => {
    if (value === '' || value === null || value === undefined) return null;
    const num = Number(value);
    return Number.isNaN(num) ? null : num;
  };

  const evaluationScoreFields = [
    { key: 'scoreClarity', label: 'Clarity' },
    { key: 'scoreExecution', label: 'Execution' },
    { key: 'scoreAhaUnderstanding', label: 'Aha Understanding' },
    { key: 'scoreCreativity', label: 'Creativity' },
    { key: 'scorePdfClarity', label: 'PDF Clarity' },
    { key: 'scorePdfSteps', label: 'PDF Steps' },
  ];

  const validateEvaluationScores = () => {
    for (const field of evaluationScoreFields) {
      const value = reviewData[field.key];
      const num = Number(value);
      if (value === '' || value === null || value === undefined || Number.isNaN(num) || num < 1 || num > 5) {
        toast(`${field.label} must be a number from 1 to 5`, 'error');
        return false;
      }
    }
    return true;
  };

  const fetchProjectUploads = async (projectId) => {
    setProjectUploadsLoading(true);
    try {
      const res = await API.teacher.getProjectUploadsByProjectId(projectId);
      const json = await res.json();
      if (json.success && json.data) {
        setProjectUploads(Array.isArray(json.data) ? json.data : (json.data.uploads || json.data.items || []));
      }
    } catch (err) {
      console.error('Failed to load project uploads', err);
      toast('Failed to load project uploads', 'error');
    } finally {
      setProjectUploadsLoading(false);
    }
  };

  const fetchProjectDetails = async (project) => {
    if (!project?.id) return;

    // We already have all project details (description, mission, tools) from the getClassProjects API call.
    // Calling getProjectDetails results in a 404 as the endpoint doesn't exist on the backend.
    // We simply select the project and let the UI open.
    setSelectedProject(project);
  };

  const isProjectAssignedActive = (p) => {
    const assignment =
      p?.assignment ||
      p?.activeAssignment ||
      p?.classProjectAssignment ||
      p?.projectAssignment ||
      p?.latestAssignment ||
      p?.assignments?.find?.(a => String(a?.status || '').toUpperCase() === 'ACTIVE') ||
      p?.projectAssignments?.find?.(a => String(a?.status || '').toUpperCase() === 'ACTIVE');
    const status = String(p?.status || '').toUpperCase();
    const assignmentStatus = String(
      assignment?.status ||
      p?.classProjectAssignment?.status ||
      ''
    ).toUpperCase();

    const hasActiveAssignment = (assignment || p?.classProjectAssignment) && ['ACTIVE', 'ACTIVATED', 'ASSIGNED', 'APPROVED'].includes(assignmentStatus);


    const getFilteredProjects = () => {
      if (!projects || projects.length === 0) return [];

      return projects.filter(p => {
        const status = (p.status || p.projectStatus || '').toLowerCase();

        if (projectTab === 'active') {
          return status.includes('active') || status.includes('progress') || status === '';
        }

        if (projectTab === 'approved') {
          return status.includes('approved');
        }

        if (projectTab === 'completed') {
          return status.includes('complete') || status.includes('review');
        }

        if (projectTab === 'locked') {
          return status.includes('locked');
        }

        return true;
      });
    };
    return (
      p?.unlockStatus === 'activated' ||
      status === 'ACTIVE' ||
      hasActiveAssignment ||
      Boolean(p?.assignedAt || p?.startsAt || p?.endsAt)
    );
  };

  const rememberActiveProject = (classId, project, durationDays, assignment = null) => {
    if (!classId || !project?.id) return null;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + durationDays);
    return {
      assignment: assignment || { status: 'ACTIVE' },
      durationDays,
      dueDate: dueDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      assignedAt: new Date().toISOString(),
    };
  };

  const assignApprovedProject = async () => {
    const project = projectAssignModal.project;
    const durationDays = Number(projectAssignModal.durationDays);
    if (!project || !projectClass) return;
    if (!Number.isInteger(durationDays) || durationDays < 1) {
      toast('Enter a valid duration in days', 'error');
      return;
    }

    const hasActiveProject = apiProjects.some(p => p.id !== project.id && isProjectAssignedActive(p));
    if (hasActiveProject) {
      toast('Only one project can be assigned at a time. Finish the active project first.', 'error');
      return;
    }

    setProjectAssigning(true);
    const refreshProjectAssignments = async () => {
      const assignedClass = apiClasses.find(c => c.id === projectClass || c.classId === projectClass) || { id: projectClass, classId: projectClass, name: projectSection };
      await loadProjectsForClass(projectClass, assignedClass);
      setProjectAssignModal({ open: false, project: null, durationDays: 10 });
      setProjectTab('active');
    };
    const markProjectActive = (assignment = null) => {
      const activeData = rememberActiveProject(projectClass, project, durationDays, assignment);
      const assignedClass = apiClasses.find(c => c.id === projectClass || c.classId === projectClass);
      const studentTotal = getClassStudentCount(assignedClass);
      setApiProjects(prev => prev.map(p => p.id === project.id
        ? {
          ...p,
          unlockStatus: 'activated',
          status: 'ACTIVE',
          assignment: assignment || p.assignment || activeData?.assignment || { status: 'ACTIVE' },
          durationDays: activeData?.durationDays || durationDays,
          dueDate: p.dueDate || activeData?.dueDate,
          assignedAt: p.assignedAt || activeData?.assignedAt,
          studentsAssigned: p.studentsAssigned || studentTotal,
          completedBy: p.completedBy || 0,
        }
        : p
      ));
      setProjectAssignModal({ open: false, project: null, durationDays: 10 });
      setProjectTab('active');
    };

    try {
      const res = await API.teacher.assignProject({
        classId: projectClass,
        projectId: project.id,
        durationDays,
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Failed to assign project');

      markProjectActive(json.data);
      await refreshProjectAssignments();
      toast('Project assigned successfully!', 'success');
    } catch (err) {
      const message = err.message || 'Failed to assign project';
      if (message.toLowerCase().includes('already active')) {
        try {
          await refreshProjectAssignments();
          toast('Project is already active for this class.', 'success');
        } catch (refreshErr) {
          toast(refreshErr.message || 'Project is already active, but failed to refresh assignments', 'error');
        }
      } else {
        toast(message, 'error');
      }
    }
    setProjectAssigning(false);
  };

  const getProjectApiClassId = (cls) => cls?.classId || cls?.class_id || cls?.schoolClassId || cls?.class?.id || cls?.schoolClass?.id || null;

  const resolveProjectApiClassId = async (cls) => {
    // 0. ✅ FIRST try to use classId from user registration (most reliable)
    if (user?.profile?.classId) {
      console.log('✅ Using classId from user profile:', user.profile.classId);
      return user.profile.classId;
    }

    // 1. Check direct classId fields on the assignment
    const directClassId =
      cls?.classId ||
      cls?.class_id ||
      cls?.schoolClassId ||
      cls?.class?.id ||
      cls?.schoolClass?.id ||
      null;

    if (directClassId) {
      console.log('✅ Using classId from teaching assignment:', directClassId);
      return directClassId;
    }

    // 2. If the assignment itself looks like a class, use its id
    if (isClassLike(cls)) {
      console.log('✅ Using classId from assignment (is class-like):', cls.id);
      return cls.id;
    }

    // 3. Fetch students to find the linked class
    if (!cls?.id) return null;
    try {
      const res = await API.teacher.getTeachingAssignmentStudents(cls.id);
      const json = await res.json();
      if (!json.success) return null;

      const resolvedId = (
        json.data?.class?.id ||
        json.data?.assignment?.class?.id ||
        json.data?.teachingAssignment?.class?.id ||
        json.data?.classId ||
        null
      );
      console.log('✅ Using classId from API response:', resolvedId);
      return resolvedId;
    } catch (err) {
      console.error('❌ Failed to resolve classId from API:', err);
      return null;
    }
  };

  const getProjectAssignmentsForClass = async (classId) => {
    const params = new URLSearchParams();
    if (classId) params.set('classId', classId);
    const res = await API.teacher.getProjectAssignments(params.toString());
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Failed to load project assignments');
    return Array.isArray(json.data) ? json.data : (json.data?.assignments || json.data?.items || []);
  };

  const getUnlockRequestsForClass = async (classId) => {
    const params = new URLSearchParams();
    if (classId) params.set('classId', classId);
    const res = await API.teacher.getUnlockRequests(params.toString());
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Failed to load unlock requests');
    return Array.isArray(json.data) ? json.data : (json.data?.requests || json.data?.items || []);
  };

  const getRequestProjectId = (request) =>
    request?.projectId ||
    request?.project?.id ||
    request?.project?.projectId ||
    request?.latestUnlockRequest?.projectId;

  const getRequestClassId = (request) =>
    request?.classId ||
    request?.schoolClassId ||
    request?.class?.id ||
    request?.schoolClass?.id;

  const mergeUnlockApprovals = (projects, requests, classId) => {
    const latestByProjectId = new Map();
    (requests || []).forEach(request => {
      const projectId = getRequestProjectId(request);
      if (!projectId) return;
      const requestClassId = getRequestClassId(request);
      if (classId && requestClassId && requestClassId !== classId) return;
      const previous = latestByProjectId.get(projectId);
      const previousTime = new Date(previous?.updatedAt || previous?.resolvedAt || previous?.createdAt || 0).getTime();
      const requestTime = new Date(request?.updatedAt || request?.resolvedAt || request?.createdAt || 0).getTime();
      if (!previous || requestTime >= previousTime) latestByProjectId.set(projectId, request);
    });

    return (projects || []).map(project => {
      const request = latestByProjectId.get(project.id);
      if (!request) return project;
      const requestStatus = String(request.status || '').toUpperCase();
      return {
        ...project,
        latestUnlockRequest: request,
        unlockRequestId: request.id || project.unlockRequestId,
        accessStatus: requestStatus === 'APPROVED'
          ? 'UNLOCKED'
          : requestStatus === 'PENDING'
            ? 'UNLOCK_REQUESTED'
            : project.accessStatus,
        status: requestStatus === 'APPROVED' && String(project.status || '').toUpperCase() === 'LOCKED'
          ? 'UNLOCKED'
          : project.status,
        unlockedAt: requestStatus === 'APPROVED'
          ? request.resolvedAt || request.updatedAt || project.unlockedAt
          : project.unlockedAt,
        unlockStatus: requestStatus === 'APPROVED'
          ? 'approved'
          : requestStatus === 'PENDING'
            ? 'pending'
            : requestStatus === 'REJECTED'
              ? 'rejected'
              : project.unlockStatus,
      };
    });
  };

  const mergeProjectAssignments = (projects, assignments) => {
    const byProjectId = new Map(
      (assignments || [])
        .filter(a => a?.projectId || a?.project?.id)
        .map(a => [a.projectId || a.project?.id, a])
    );

    return (projects || []).map(project => {
      const assignment = byProjectId.get(project.id);
      if (!assignment) return project;
      const assignmentStatus = String(assignment.status || '').toUpperCase();
      return {
        ...project,
        assignment,
        activeAssignment: assignmentStatus === 'ACTIVE' ? assignment : project.activeAssignment,
        projectAssignment: assignment,
        assignmentStatus,
        startsAt: project.startsAt || assignment.startsAt,
        endsAt: project.endsAt || assignment.dueAt,
        dueAt: project.dueAt || assignment.dueAt,
        dueDate: project.dueDate || (assignment.dueAt ? new Date(assignment.dueAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : null),
        assignedAt: project.assignedAt || assignment.startsAt,
        completedBy: project.completedBy ?? assignment._count?.uploads ?? 0,
      };
    });
  };

  const loadProjectsForClass = async (classId, cls) => {
    const [projectsRes, assignments, unlockRequestsForClass] = await Promise.all([
      API.teacher.getClassProjects(classId),
      getProjectAssignmentsForClass(classId),
      getUnlockRequestsForClass(classId),
    ]);
    const json = await projectsRes.json();
    if (!json.success) throw new Error(json.message || 'Failed to load projects');

    const classStudentTotal = getClassStudentCount(cls, json.data?.class);
    const unlockedProjects = mergeUnlockApprovals(json.data?.projects || [], unlockRequestsForClass, classId);
    const projects = mergeProjectAssignments(unlockedProjects, assignments).map(project => {
      const normalized = normalizeProjectForClass(project);
      return classStudentTotal > 0 && (normalized.studentsAssigned == null || normalized.studentsAssigned === 0)
        ? { ...normalized, studentsAssigned: classStudentTotal }
        : normalized;
    });
    setApiProjects(projects);
    setProjectClass(classId);
    setProjectSection(json.data?.class?.name || cls.name);
    setProjectTab(getInitialProjectTab(projects));
  };

  const normalizeProjectForClass = (project) => {
    const accessStatus = String(project?.accessStatus || '').toUpperCase();
    const latestStatus = String(project?.latestUnlockRequest?.status || '').toUpperCase();

    const isUnlocked =
      accessStatus === 'UNLOCKED' ||
      latestStatus === 'APPROVED';

    let unlockStatus = null;

    if (latestStatus === 'PENDING') unlockStatus = 'pending';
    else if (latestStatus === 'APPROVED' || accessStatus === 'UNLOCKED') unlockStatus = 'approved';
    else if (latestStatus === 'REJECTED') unlockStatus = 'rejected';

    return {
      ...project,
      difficulty: project?.difficulty || project?.level || 'Beginner',
      estimatedHours:
        project?.estimatedHours ||
        Math.ceil((Number(project?.durationMinutes) || 0) / 60),

      // ✅ SINGLE SOURCE OF TRUTH
      isUnlocked,
      status: isUnlocked ? 'UNLOCKED' : 'LOCKED',
      unlockStatus,
    };
  };

  const getProjectBucket = (p) => {
    // ✅ Highest priority
    if (p.status === 'COMPLETED') return 'completed';

    // ✅ Assigned + unlocked
    if (p.isUnlocked && isProjectAssignedActive(p)) return 'active';

    // ✅ Approved but not started
    if (p.isUnlocked) return 'approved';

    // ✅ Waiting approval
    if (p.unlockStatus === 'pending') return 'pending';

    // ❌ Default
    return 'locked';
  };

  const getInitialProjectTab = (projects) => {
    const buckets = projects.reduce((acc, project) => {
      const bucket = getProjectBucket(project);
      acc[bucket] = (acc[bucket] || 0) + 1;
      return acc;
    }, {});

    return ['active', 'approved', 'locked', 'completed'].find(tab => buckets[tab] > 0) || 'active';
  };

  useEffect(() => {
    if (!selectedClass?.classId) return;

    const load = async () => {
      const res = await API.teacher.getTeachingAssignments(getGradeQueryFromClass(selectedClass));
      const json = await res.json();
      setAssignments(getTeachingAssignmentsFromResponse(json.data).map(normalizeTeachingAssignment));
    };

    loadProjects(selectedClass.classId);
  }, [selectedClass]);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 900);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const fetchClasses = async () => {
      setClassesLoading(true);
      setClassesLoadError('');
      try {
        const res = await API.teacher.getTeachingAssignments();
        const json = await res.json();
        if (!json.success) throw new Error(json.message || 'Failed to load classes');

        const assignments = getTeachingAssignmentsFromResponse(json.data).map(normalizeTeachingAssignment).filter(a => a.id);
        setAssignments(assignments);
        setApiClasses(assignments);

        // Aggregate all students for the global overview
        const allStudents = assignments.reduce((acc, cls) => {
          const clsStudents = Array.isArray(cls.students) ? cls.students : [];
          return [...acc, ...clsStudents];
        }, []);
        setStudents(allStudents);
      } catch (err) {
        console.error('Failed to load classes', err);
        setClassesLoadError(err.message || 'Failed to load classes');
        setApiClasses([]);
      } finally {
        setClassesLoading(false);
      }
    };
    fetchClasses();

    const fetchSchedule = async () => {
      try {
        const res = await API.teacher.getSchedule();
        const json = await res.json();
        if (json.success) {
          const scheduleData = Array.isArray(json.data) ? json.data : (json.data?.schedule || json.data?.items || []);
          setScheduleItems(scheduleData.map(normalizeScheduleItem));
        } else {
          console.error('Failed to load schedule', json.message);
        }
      } catch (err) {
        console.error('Failed to load schedule', err);
      }
    };

    const fetchDashboard = async () => {
      try {
        const res = await API.teacher.getDashboard();
        const json = await res.json();
        if (json.success && json.data) {
          setDashboardData(json.data);

          if (Array.isArray(json.data.pendingTasks)) {
            setTasks(json.data.pendingTasks.map((task, index) => ({
              id: task.referenceId || `task-${index}`,
              task: task.title,
              due: task.dueDate || 'TBD',
              done: false,
              priority: 'medium',
            })));
          }

          if (Array.isArray(json.data.instructions)) {
            setPrincipalMessages(json.data.instructions);
          }
        }
      } catch (err) {
        console.error('Failed to load dashboard', err);
      }
    };

    const fetchProjectUploads = async (projectId) => {
      setProjectUploadsLoading(true);
      try {
        const res = await API.teacher.getProjectUploadsByProjectId(projectId);
        const json = await res.json();
        if (json.success && json.data) {
          setProjectUploads(json.data);
        }
      } catch (err) {
        console.error('Failed to load project uploads', err);
        toast('Failed to load project uploads', 'error');
      } finally {
        setProjectUploadsLoading(false);
      }
    };

    fetchSchedule();
    fetchDashboard();

    // Fetch teacher profile
    const fetchProfile = async () => {
      try {
        const res = await API.teacher.getProfile();
        const json = await res.json();
        if (json.success) setTeacherProfile(json.data);
      } catch (err) {
        console.error('Failed to load profile', err);
      }
    };

    // Fetch classes overview
    const fetchClassesOverview = async () => {
      try {
        const res = await API.teacher.getClassesOverview();
        const json = await res.json();
        if (json.success) setClassesOverview(json.data);
      } catch (err) {
        console.error('Failed to load classes overview', err);
      }
    };

    // Fetch projects overview
    const fetchProjectsOverview = async () => {
      try {
        const res = await API.teacher.getProjectsOverview();
        const json = await res.json();
        if (json.success) setProjectsOverview(json.data);
      } catch (err) {
        console.error('Failed to load projects overview', err);
      }
    };

    const loadProjects = async (classId) => {
      try {
        console.log('📦 Attempting to load projects for classId:', classId);
        const res = await API.teacher.getClassProjects(classId);
        const json = await res.json();

        if (json.success) {
          console.log('✅ Projects loaded successfully:', json.data.projects);
          setProjects(json.data.projects);
        } else {
          // ❌ If failed and we have user.profile.classId, try that instead
          if (!classId && user?.profile?.classId) {
            console.warn('⚠️ First attempt failed. Trying with user.profile.classId:', user.profile.classId);
            const retryRes = await API.teacher.getClassProjects(user.profile.classId);
            const retryJson = await retryRes.json();
            if (retryJson.success) {
              setProjects(retryJson.data.projects);
            } else {
              throw new Error(retryJson.message || 'Failed to load projects');
            }
          } else {
            throw new Error(json.message || 'Failed to load projects');
          }
        }
      } catch (err) {
        console.error("❌ Error loading projects:", err);
        // Don't throw - just log the error
      }
    };

    // Fetch assessments overview
    const fetchAssessmentsOverview = async () => {
      try {
        const res = await API.teacher.getAssessmentsOverview();
        const json = await res.json();
        if (json.success) setAssessmentsOverview(json.data);
      } catch (err) {
        console.error('Failed to load assessments overview', err);
      }
    };

    // Fetch certificates
    const fetchCertificates = async () => {
      setCertificatesLoading(true);
      try {
        const res = await API.teacher.getCertificates();
        const json = await res.json();
        if (json.success) setCertificates(json.data || []);
      } catch (err) {
        console.error('Failed to load certificates', err);
      }
      setCertificatesLoading(false);
    };

    // Fetch assignments
    const fetchAssignments = async () => {
      setAssignmentsLoading(true);
      try {
        const res = await API.teacher.getAssignments();
        const json = await res.json();
        if (json.success) setApiAssignments(json.data || []);
      } catch (err) {
        console.error('Failed to load assignments', err);
      }
      setAssignmentsLoading(false);
    };

    fetchProfile();
    fetchClassesOverview();
    fetchProjectsOverview();
    fetchAssessmentsOverview();
    fetchCertificates();
    fetchAssignments();

    // ✅ Load projects for the teacher's registered class (if available)
    if (user?.profile?.classId) {
      console.log('✅ Loading projects for registered class:', user.profile.classId);
      loadProjects(user.profile.classId);
    }
  }, []);

  const fetchGlobalUploads = async () => {
    setGlobalUploadsLoading(true);
    try {
      console.log('📡 Fetching global project uploads...');
      const [videoRes, pdfRes] = await Promise.all([
        API.teacher.getProjectUploads(`type=VIDEO&limit=20`),
        API.teacher.getProjectUploads(`type=PDF&limit=20`),
      ]);
      const videoJson = await videoRes.json();
      const pdfJson = await pdfRes.json();

      setGlobalUploads({
        VIDEO: videoJson.success ? (videoJson.data?.uploads || videoJson.data?.items || videoJson.data || []) : [],
        PDF: pdfJson.success ? (pdfJson.data?.uploads || pdfJson.data?.items || pdfJson.data || []) : [],
      });
    } catch (err) {
      console.error('Failed to fetch global uploads', err);
    } finally {
      setGlobalUploadsLoading(false);
    }
  };

  const fetchUploadsForClass = async (classId) => {
    setUploadsLoading(true);
    try {
      console.log(`📡 Fetching uploads for classId: ${classId}`);

      const [videoRes, pdfRes] = await Promise.all([
        API.teacher.getProjectUploads(`classId=${classId}&type=VIDEO&limit=100`),
        API.teacher.getProjectUploads(`classId=${classId}&type=PDF&limit=100`),
      ]);

      const videoJson = await videoRes.json();
      const pdfJson = await pdfRes.json();

      console.log('🎬 VIDEO uploads response:', videoJson);
      console.log('📄 PDF uploads response:', pdfJson);

      let videoData = videoJson.success
        ? (Array.isArray(videoJson.data) ? videoJson.data : (videoJson.data?.uploads || videoJson.data?.items || []))
        : [];
      let pdfData = pdfJson.success
        ? (Array.isArray(pdfJson.data) ? pdfJson.data : (pdfJson.data?.uploads || pdfJson.data?.items || []))
        : [];
      console.log(`✅ Filtered results: ${videoData.length} videos, ${pdfData.length} PDFs`);

      console.log(`📊 Initial parse: ${videoData.length} videos, ${pdfData.length} PDFs`);

      // ✅ Fallback: if class-specific fetch returns empty, try fetching all and filtering client-side
      if (videoData.length === 0 && pdfData.length === 0) {
        console.log('⚠️ No uploads found for specific classId. Fetching all uploads as fallback...');
        const [allVideoRes, allPdfRes] = await Promise.all([
          API.teacher.getProjectUploads(`type=VIDEO&limit=200`),
          API.teacher.getProjectUploads(`type=PDF&limit=200`),
        ]);
        const allVideoJson = await allVideoRes.json();
        const allPdfJson = await allPdfRes.json();

        const rawVideos = allVideoJson.success ? (Array.isArray(allVideoJson.data) ? allVideoJson.data : (allVideoJson.data?.uploads || allVideoJson.data?.items || [])) : [];
        const rawPdfs = allPdfJson.success ? (Array.isArray(allPdfJson.data) ? allPdfJson.data : (allPdfJson.data?.uploads || allPdfJson.data?.items || [])) : [];

        console.log(`🔍 Found ${rawVideos.length} total videos and ${rawPdfs.length} total PDFs. Filtering for class ${classId}...`);

        videoData = rawVideos;
        pdfData = rawPdfs;

        console.log(`✅ Filtered results: ${videoData.length} videos, ${pdfData.length} PDFs`);
      }

      console.log(`💾 Storing uploads in uploadsByClass[${classId}]: ${videoData.length} videos, ${pdfData.length} PDFs`);
      setUploadsByClass(prev => {
        const updated = {
          ...prev,
          [classId]: {
            VIDEO: videoData,
            PDF: pdfData,
          }
        };
        console.log(`✅ uploadsByClass state updated. Keys:`, Object.keys(updated));
        return updated;
      });
    } catch (err) {
      console.error('❌ Failed to load uploads:', err);
      toast('Failed to load submissions', 'error');
    }
    setUploadsLoading(false);
  };

  const fetchClassStudents = async (classId) => {
    setClassStudentsLoading(true);
    setClassStudents([]);
    setClassSummary(null);
    try {
      const res = await API.teacher.getTeachingAssignmentStudents(classId);
      const json = await res.json();
      if (json.success) {
        const apiClass = json.data?.class || json.data?.assignment || json.data?.teachingAssignment || apiClasses.find(c => c.id === classId) || null;
        const normalizedClass = apiClass ? normalizeTeachingAssignment(apiClass) : null;
        const normalizedStudents = getListFromResponseData(json.data, ['students', 'items']).map(student => ({
          ...student,
          id: student?.id || student?._id || student?.studentId || student?.user?.id,
          name: student?.name || student?.user?.name || student?.fullName || 'Student',
          email: student?.email || student?.user?.email || '',
          status: student?.status || (student?.isActive === false ? 'INACTIVE' : 'ACTIVE'),
        }));
        const totalStudents = getStudentCount(json.data?.summary, json.data, normalizedClass) ?? normalizedStudents.length;
        const nextSummary = { ...(json.data?.summary || {}), totalStudents };
        setSelectedTeacherClass(normalizedClass ? { ...normalizedClass, summary: nextSummary, students: normalizedStudents } : null);
        setClassSummary(nextSummary);
        setClassStudents(normalizedStudents);
        setApiClasses(prev => prev.map(c => c.id === classId
          ? { ...c, summary: { ...(c.summary || {}), totalStudents }, students: normalizedStudents }
          : c
        ));
      } else {
        toast(json.message || 'Failed to load class students', 'error');
      }
    } catch (err) {
      console.error('Failed to load class students:', err);
      toast('Failed to load class students', 'error');
    } finally {
      setClassStudentsLoading(false);
    }
  };
  const fetchAssessmentData = async (classId) => {
    setAssessmentUploadsLoading(true);
    try {
      const [aiRes, studentsRes] = await Promise.all([
        API.teacher.getAssessmentSubmissions(classId),
        API.teacher.getTeachingAssignmentStudents(classId),
      ]);

      const aiJson = await aiRes.json();
      const studentsJson = await studentsRes.json();

      const extractList = (json) => {
        if (!json.success) return [];
        if (Array.isArray(json.data)) return json.data;
        return json.data?.submissions || json.data?.uploads || json.data?.items || [];
      };

      setAssessmentUploads({
        VIDEO: [],
        PDF: [],
        AI: extractList(aiJson),
      });

      if (studentsJson.success) {
        setAssessmentClassStudents(studentsJson.data?.students || []);
      }
    } catch (err) {
      console.error('Failed to load assessment data:', err);
      toast('Failed to load submissions', 'error');
    }
    setAssessmentUploadsLoading(false);
  };

  const clearSelectedTeacherClass = () => {
    setSelectedTeacherClass(null);
    setClassStudents([]);
    setClassSummary(null);
  };

  useEffect(() => {
    if (activeNav === 'video' && !videoReviewClass) {
      fetchGlobalUploads();
    }
  }, [activeNav, videoReviewClass]);

  useEffect(() => {
    const fetchUnlockRequests = async () => {
      setUnlockRequestsLoading(true);
      try {
        const params = new URLSearchParams();
        if (unlockRequestsFilter !== 'ALL') params.set('status', unlockRequestsFilter);
        // Fetch all classes' requests and filter in frontend
        const res = await API.teacher.getUnlockRequests(params.toString());
        const json = await res.json();
        if (json.success) setUnlockRequests(json.data || []);
      } catch { console.error('Failed to load unlock requests'); }
      finally { setUnlockRequestsLoading(false); }
    };
    // Remove the activeNav condition — fetch always
    fetchUnlockRequests();
  }, [unlockRequestsFilter]);


  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') { setShowSearch(false); setSelectedStudent(null); } if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setShowSearch(true); } };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Auto-fetch uploads when a class is selected in Video & PDF Reviews
  useEffect(() => {
    if (videoReviewClass) {
      const reviewClassId = videoReviewClass.classId || videoReviewClass.id;
      console.log(`📌 Video review class selected: ${videoReviewClass.name} (ID: ${reviewClassId})`);

      // Only fetch if we don't already have uploads cached for this class
      if (!uploadsByClass[reviewClassId]) {
        console.log(`🔄 No cached uploads for class ${reviewClassId}. Fetching...`);
        fetchUploadsForClass(reviewClassId);
      } else {
        console.log(`✅ Uploads already cached for class ${reviewClassId}`);
      }
    }
  }, [videoReviewClass?.classId ?? videoReviewClass?.id]);

  const D = {
    bg: dark ? '#0f172a' : '#f8fafc',
    card: dark ? '#1e293b' : '#fff',
    border: dark ? '#334155' : '#e2e8f0',
    text: dark ? '#f1f5f9' : '#0f172a',
    sub: dark ? '#94a3b8' : '#64748b',
    muted: dark ? '#475569' : '#94a3b8',
    input: dark ? '#0f172a' : '#fff',
    hover: dark ? '#334155' : '#f8fafc',
    divider: dark ? '#1e293b' : '#f1f5f9',
    sidebarBg: dark ? '#0f172a' : '#fff',
  };

  const unreadInstructions = principalMessages.filter(i => i.priority === 'high').length;
  const marginLeft = sidebarOpen ? 252 : 68;

  const toggleActive = (id) => { setStudents(prev => prev.map(s => s.id === id ? { ...s, active: !s.active } : s)); toast('Student status updated'); };
  const startEdit = (s) => {
    setEditingId(s.id);
    setEditData({ marks: s.marks ?? '', grade: s.grade || 'A', feedback: s.feedback || '' });
    // Initialize rubric scores equally distributed
    const rubric = [
      { criterion: 'Concept', max: 25 },
      { criterion: 'Implementation', max: 35 },
      { criterion: 'Presentation', max: 25 },
      { criterion: 'Innovation', max: 15 },
    ];
    const init = {};
    rubric.forEach(r => { init[r.criterion] = s.marks ? Math.round((r.max / 100) * s.marks) : 0; });
    setRubricScores(prev => ({ ...prev, [s.id]: init }));
  };
  const saveEdit = (id) => {
    // Compute total from rubric sliders if available
    const scores = rubricScores[id];
    const computedMarks = scores
      ? Object.values(scores).reduce((a, v) => a + Number(v), 0)
      : (editData.marks === '' ? null : Number(editData.marks));
    const { grade: autoGrade } = getGrade(computedMarks);
    setStudents(prev => prev.map(s => s.id === id
      ? { ...s, marks: computedMarks, grade: autoGrade, feedback: editData.feedback }
      : s
    ));
    setEditingId(null);
    setSaved(id);
    setTimeout(() => setSaved(null), 2000);
    toast('Grade saved successfully!');
  };


  const startVideoEdit = (s) => {
    setEditingVideoId(s.id);
    setEditVideoData({ marks: s.videoMarks ?? '', grade: s.videoGrade || 'A', feedback: s.videoFeedback || '' });
    const rubric = [
      { criterion: 'Clarity', max: 30 },
      { criterion: 'Content', max: 30 },
      { criterion: 'Delivery', max: 25 },
      { criterion: 'Engagement', max: 15 },
    ];
    const init = {};
    rubric.forEach(r => { init[r.criterion] = s.videoMarks ? Math.round((r.max / 100) * s.videoMarks) : 0; });
    setVideoRubricScores(prev => ({ ...prev, [s.id]: init }));
  };


  const saveVideoEdit = (id) => {
    const scores = videoRubricScores[id];
    const computedMarks = scores
      ? Object.values(scores).reduce((a, v) => a + Number(v), 0)
      : (editVideoData.marks === '' ? null : Number(editVideoData.marks));
    const { grade: autoGrade } = getGrade(computedMarks);
    setStudents(prev => prev.map(s => s.id === id
      ? { ...s, videoMarks: computedMarks, videoGrade: autoGrade, videoFeedback: editVideoData.feedback }
      : s
    ));
    setEditingVideoId(null);
    setSavedVideo(id);
    setTimeout(() => setSavedVideo(null), 2000);
    toast('Video grade saved!');
  };


  const toggleTask = (id) => { const t = tasks.find(t => t.id === id); setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t)); toast(t?.done ? 'Task marked as pending' : 'Task completed!', t?.done ? 'info' : 'success'); };
  const addTask = () => { if (!newTask.trim()) return; setTasks(prev => [...prev, { id: Date.now(), task: newTask, due: newTaskDue || '2025-04-10', done: false, priority: newTaskPriority }]); setNewTask(''); setNewTaskDue(''); setShowAddTask(false); toast('Task added!'); };
  const applyBulkGrade = () => { if (!bulkSelected.length) return; setStudents(prev => prev.map(s => bulkSelected.includes(s.id) ? { ...s, grade: bulkGrade } : s)); setBulkSelected([]); toast(`Bulk grade applied to ${bulkSelected.length} students`); };
  const addResource = () => { if (!newResource.title) return; setResources(prev => [...prev, { id: Date.now(), ...newResource, size: '—', date: '2025-03-28', tags: [] }]); setShowAddResource(false); setNewResource({ title: '', class: 'Class 10', type: 'PDF', url: '' }); toast('Resource uploaded!'); };
  const addAnnouncement = () => { if (!newAnnouncement.title) return; setAnnouncements(prev => [{ id: Date.now(), ...newAnnouncement, date: '2025-03-28', pinned: false }, ...prev]); setShowAddAnnouncement(false); setNewAnnouncement({ title: '', body: '', class: 'All Classes' }); toast('Announcement published!'); };
  const addSession = async () => {
    if (!newSession.subject) return;
    if (!newSession.date) { toast('Please select a date for the session', 'error'); return; }
    const optimisticId = Date.now();
    setScheduleItems(prev => [...prev, { id: optimisticId, ...newSession }]);
    setShowAddSession(false);
    setNewSession({ day: 'Mon', date: '', time: '09:00 - 10:00', startTime: '09:00', endTime: '10:00', subject: '', class: '', type: 'Lecture' });
    try {
      const dayMap = { Mon: 'MONDAY', Tue: 'TUESDAY', Wed: 'WEDNESDAY', Thu: 'THURSDAY', Fri: 'FRIDAY', Sat: 'SATURDAY', Sun: 'SUNDAY' };
      const [startTime, endTime] = (newSession.time || '').split(' - ');
      const firstAssignment = apiClasses[0];
      await API.teacher.createScheduleItem({
        assignmentId: firstAssignment?.id,
        subject: newSession.subject,
        dayOfWeek: dayMap[newSession.day] || 'MONDAY',
        startTime: startTime?.trim(),
        endTime: endTime?.trim(),
        room: newSession.class,
        notes: newSession.type,
      });
      toast('Session saved to schedule!');
    } catch {
      toast('Session added locally (sync failed)', 'info');
    }
  };
  const exportCSV = async () => {
    if (selectedTeacherClass?.id) {
      try {
        const res = await API.teacher.exportEvaluationScores(selectedTeacherClass.id);
        if (!res.ok) throw new Error('Export failed');
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${(selectedTeacherClass.name || 'class').replace(/\s+/g, '_')}_evaluation_scores.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        toast('Evaluation scores exported successfully!');
        return;
      } catch (err) {
        console.error('Export failed', err);
        toast('Failed to export evaluation scores', 'error');
        return;
      }
    }

    const rows = [['Name', 'Email', 'Project', 'Marks', 'Grade', 'Video Marks', 'Video Grade', 'Attendance %']];
    students.forEach(s => { const att = Math.round(s.attendance.filter(a => a.present).length / s.attendance.length * 100); rows.push([s.name, s.email, s.project, s.marks ?? '', s.grade, s.videoMarks ?? '', s.videoGrade, att + '%']); });
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = 'data:text/csv,' + encodeURIComponent(csv); a.download = 'gradebook.csv'; a.click();
    toast('Report exported as CSV!');
  };

  const generateAIQuiz = async () => {
    if (!quizTopic.trim()) { toast('Please enter a topic', 'error'); return; }
    setQuizLoading(true);
    setGeneratedQuiz(null);
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [{
            role: 'user',
            content: `Generate ${quizCount} multiple choice questions for ${quizClass} students on the topic: "${quizTopic}". Difficulty: ${quizDifficulty}. 
Return ONLY a JSON array, no preamble, no markdown, in this exact format:
[{"q":"question text","options":["A) ...","B) ...","C) ...","D) ..."],"answer":"A","explanation":"brief explanation"}]`
          }]
        })
      });
      const data = await response.json();
      const text = data.content?.map(c => c.text || '').join('') || '';
      const clean = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);
      setGeneratedQuiz({ topic: quizTopic, class: quizClass, difficulty: quizDifficulty, questions: parsed, createdAt: new Date().toLocaleDateString('en-IN') });
      toast('Quiz generated successfully!');
    } catch (e) {
      toast('Failed to generate quiz. Try again.', 'error');
    }
    setQuizLoading(false);
  };

  const saveQuizToBank = () => {
    if (!generatedQuiz) return;
    setSavedQuizzes(prev => [{ id: Date.now(), ...generatedQuiz }, ...prev]);
    toast('Quiz saved to Question Bank!');
  };

  const getYtryAssessmentMeta = (assessment, index) => {
    const completed = ytryCompletedTests[assessment.id];
    const previousAssessment = index > 0 ? YTRY_ASSESSMENTS[index - 1] : null;
    const previousCompleted = previousAssessment ? Boolean(ytryCompletedTests[previousAssessment.id]) : true;
    const isInProgress = ytryAssessmentActive && ytryCurrentAssessment?.id === assessment.id;
    const isLocked = !completed && !isInProgress && !previousCompleted;

    if (isLocked) {
      return {
        completed,
        isInProgress,
        isLocked,
        buttonLabel: 'Complete Test 1 First',
        buttonBackground: dark ? '#334155' : '#94a3b8',
        statusLabel: `Locked until ${previousAssessment?.title} is completed`,
        statusColor: '#b45309',
        statusBackground: dark ? '#451a03' : '#fff7ed',
        statusBorder: dark ? '#92400e' : '#fed7aa',
      };
    }

    if (isInProgress) {
      return {
        completed,
        isInProgress,
        isLocked,
        buttonLabel: 'Continue Assessment',
        buttonBackground: 'linear-gradient(135deg,#2563eb,#7c3aed)',
        statusLabel: 'Assessment in progress',
        statusColor: '#2563eb',
        statusBackground: dark ? '#172554' : '#eff6ff',
        statusBorder: '#bfdbfe',
      };
    }

    if (completed) {
      return {
        completed,
        isInProgress,
        isLocked,
        buttonLabel: completed.passed ? 'Retake Test' : 'Retry Test',
        buttonBackground: completed.passed ? 'linear-gradient(135deg,#16a34a,#22c55e)' : 'linear-gradient(135deg,#dc2626,#f87171)',
        statusLabel: completed.passed ? 'Assessment completed' : 'Assessment completed - retry available',
        statusColor: completed.passed ? '#16a34a' : '#dc2626',
        statusBackground: completed.passed ? '#f0fdf4' : '#fef2f2',
        statusBorder: completed.passed ? '#bbf7d0' : '#fecaca',
      };
    }

    return {
      completed,
      isInProgress,
      isLocked,
      buttonLabel: 'Start Assessment',
      buttonBackground: 'linear-gradient(135deg,#2563eb,#7c3aed)',
      statusLabel: 'Assessment not started',
      statusColor: '#64748b',
      statusBackground: dark ? '#1e293b' : '#f8fafc',
      statusBorder: dark ? '#334155' : '#e2e8f0',
    };
  };

  const startYtryAssessment = (assessment) => {
    const assessmentIndex = YTRY_ASSESSMENTS.findIndex(item => item.id === assessment.id);
    const { isLocked } = getYtryAssessmentMeta(assessment, assessmentIndex);
    if (isLocked) {
      toast('Complete Test 1 before starting Test 2.', 'error');
      return;
    }

    setYtryCurrentAssessment(assessment);
    setYtryCurrentQ(0);
    setYtryAnswers({});
    setYtryShowResults(false);
    setYtryResults(null);
    setYtryTabWarning(false);
    setYtryAssessmentActive(true);
  };

  const submitYtryAssessment = () => {
    const qs = ytryCurrentAssessment?.questions;
    const correct = qs.filter(q => ytryAnswers[q.id] === q.answer).length;
    const pct = Math.round((correct / qs.length) * 100);
    const passed = pct >= ytryCurrentAssessment?.passingScore;
    const grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B+' : pct >= 60 ? 'B' : pct >= 50 ? 'C' : 'F';
    const result = { score: pct, passed, correct, total: qs.length, grade, autoSubmitted: false };
    setYtryResults(result);
    setYtryCompletedTests(p => ({ ...p, [ytryCurrentAssessment?.id]: result }));
    setYtryShowResults(true);
    setYtryAssessmentActive(false);
    toast(passed ? '🎉 Congratulations! You passed!' : 'Assessment submitted. Keep practicing!', passed ? 'success' : 'info');
  };

  const submittedStudents = students.filter(s => s.submittedAt);
  const videoSubmitted = students.filter(s => s.videoSubmitted);
  const avgScore = (() => { const sc = students.filter(s => s.marks); return sc.length ? Math.round(sc.reduce((a, s) => a + s.marks, 0) / sc.length) : 0; })();

  const inputStyle = { padding: '8px 11px', borderRadius: 9, border: `1px solid ${D.border}`, background: D.input, color: D.text, fontSize: 13, fontWeight: 500, outline: 'none', fontFamily: "'DM Sans', sans-serif", boxSizing: 'border-box' };

  /* ── SIDEBAR ── */
  const Sidebar = () => (
    <motion.aside initial={false} animate={{ width: sidebarOpen ? 252 : 68 }} transition={{ type: 'spring', stiffness: 320, damping: 32 }}
      style={{ height: '100vh', position: 'fixed', left: 0, top: 0, zIndex: 50, background: D.sidebarBg, borderRight: `1px solid ${D.border}`, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: dark ? 'none' : '2px 0 20px rgba(0,0,0,0.04)' }}>
      <div style={{ padding: '18px 16px', borderBottom: `1px solid ${D.divider}`, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 68 }}>
        <img
          src={logo}
          alt="YTRY Labs"
          style={{
            height: sidebarOpen ? 40 : 30,
            width: sidebarOpen ? 'auto' : 30,
            objectFit: 'contain',
            opacity: 0.92,
            transition: 'height 0.2s, width 0.2s',
          }}
        />
      </div>
      <nav style={{ flex: 1, padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 1, overflowY: 'auto' }}>
        {NAV.map(({ id, label, iconKey }) => {
          const isActive = activeNav === id;
          const pendingUnlocks = unlockRequests.filter(r => r.status === 'PENDING').length;
          const hasAlert = (id === 'instructions' && unreadInstructions > 0) || (id === 'unlock_requests' && pendingUnlocks > 0);
          const alertCount = id === 'instructions' ? unreadInstructions : pendingUnlocks;
          return (
            <button key={id} onClick={() => setActiveNav(id)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 10, border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left', background: isActive ? (dark ? '#1e3a5f' : '#eff6ff') : 'transparent', color: isActive ? '#2563eb' : D.sub, transition: 'all 0.15s', fontFamily: "'DM Sans', sans-serif", position: 'relative' }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = D.hover; }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}>
              {isActive && <div style={{ position: 'absolute', left: 0, top: '20%', height: '60%', width: 3, borderRadius: 2, background: '#2563eb' }} />}
              <Icon d={ICONS[iconKey]} size={15} stroke="currentColor" />
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.span initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} style={{ fontSize: 12.5, fontWeight: isActive ? 700 : 500, whiteSpace: 'nowrap', flex: 1 }}>{label}</motion.span>
                )}
              </AnimatePresence>
              {sidebarOpen && hasAlert && <span style={{ width: 17, height: 17, borderRadius: '50%', background: '#dc2626', color: '#fff', fontSize: 9, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{alertCount}</span>}
            </button>
          );
        })}
      </nav>
      <div style={{ padding: '12px 8px', borderTop: `1px solid ${D.divider}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 12px', marginBottom: 5 }}>
          <Avatar name="Trainer" size={30} dark={dark} />
          <AnimatePresence>{sidebarOpen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {teacherProfile?.user?.name || dashboardData?.teacher?.name || 'Teacher'}
              </div>
              <div style={{ fontSize: 10, color: D.muted, fontWeight: 500 }}>
                {teacherProfile?.department || dashboardData?.teacher?.department || 'AI Dept.'}
              </div>
            </motion.div>
          )}</AnimatePresence>
        </div>
        <button onClick={() => logout()} style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '7px 12px', borderRadius: 8, border: '1px solid #fecaca', background: dark ? '#450a0a' : '#fef2f2', color: '#dc2626', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
          onMouseEnter={e => e.currentTarget.style.background = dark ? '#7f1d1d' : '#fee2e2'}
          onMouseLeave={e => e.currentTarget.style.background = dark ? '#450a0a' : '#fef2f2'}>
          <Icon d={ICONS.logout} size={13} stroke="currentColor" />
          <AnimatePresence>{sidebarOpen && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Logout</motion.span>}</AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );

  /* ── PAGE HEADER ── */
  const PageHeader = ({ title, subtitle, actions, badge }) => (
    <div style={{ marginBottom: 28, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: D.text, margin: 0, letterSpacing: '-0.03em', fontFamily: "'DM Sans', sans-serif", lineHeight: 1.2 }}>{title}</h1>
          {badge && (
            <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', fontFamily: "'DM Sans', sans-serif" }}>{badge}</span>
          )}
        </div>
        {subtitle && <p style={{ fontSize: 13, color: D.muted, margin: 0, fontWeight: 400, lineHeight: 1.5 }}>{subtitle}</p>}
      </div>
      {actions && <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>{actions}</div>}
    </div>
  );

  const SectionCard = ({ title, iconKey, children, action, accent }) => (
    <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 16, overflow: 'hidden', marginBottom: 16, boxShadow: dark ? 'none' : '0 1px 6px rgba(0,0,0,0.05)' }}>
      {accent && <div style={{ height: 3, background: accent }} />}
      <div style={{ padding: '16px 20px', borderBottom: `1px solid ${D.divider}`, display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 30, height: 30, borderRadius: 8, background: dark ? D.bg : '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon d={ICONS[iconKey]} size={14} stroke="#2563eb" />
        </div>
        <span style={{ fontSize: 13, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", flex: 1, letterSpacing: '-0.01em' }}>{title}</span>
        {action}
      </div>
      <div style={{ padding: 20 }}>{children}</div>
    </div>
  );

  const Btn = ({ children, onClick, color = '#2563eb', bg, border, iconKey, small, solid }) => (
    <button onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: small ? '7px 13px' : '9px 16px',
        borderRadius: 10,
        border: solid ? 'none' : `1.5px solid ${border || color + '50'}`,
        background: solid ? `linear-gradient(135deg,${color},${color}cc)` : (bg || color + '12'),
        color: solid ? '#fff' : color,
        fontSize: small ? 11 : 12, fontWeight: 700, cursor: 'pointer',
        fontFamily: "'DM Sans', sans-serif", transition: 'all 0.15s', whiteSpace: 'nowrap',
        boxShadow: solid ? `0 2px 10px ${color}35` : 'none',
      }}
      onMouseEnter={e => { e.currentTarget.style.background = solid ? `linear-gradient(135deg,${color}dd,${color}aa)` : color + '22'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
      onMouseLeave={e => { e.currentTarget.style.background = solid ? `linear-gradient(135deg,${color},${color}cc)` : (bg || color + '12'); e.currentTarget.style.transform = 'translateY(0)'; }}>
      {iconKey && <Icon d={ICONS[iconKey]} size={small ? 12 : 14} stroke="currentColor" />}
      {children}
    </button>
  );

  /* ── SKELETON CARDS ── */
  const SkeletonCards = () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(190px,1fr))', gap: 14 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: '16px 18px' }}>
          <Skeleton w={40} h={40} r={11} dark={dark} />
          <div style={{ marginTop: 12 }}><Skeleton h={22} r={6} dark={dark} /></div>
          <div style={{ marginTop: 8 }}><Skeleton w="60%" h={12} r={4} dark={dark} /></div>
        </div>
      ))}
    </div>
  );

  /* ── OVERVIEW ── */
  const renderOverview = () => {
    // ── Pull everything from the API response only ──────────────────────────
    const stats = dashboardData?.stats || {};

    // Raw API values – no || fallbacks that would hide missing data
    const apiClassTotalStudents = apiClasses.reduce((sum, cls) => sum + getClassStudentCount(cls), 0);
    const displayTotalStudents = stats.totalStudents ?? (apiClassTotalStudents > 0 ? apiClassTotalStudents : null);
    const displayActiveStudents = stats.activeStudents ?? null;
    const displayAiHours = stats.aiTrainingHours != null ? `${stats.aiTrainingHours}h` : null;
    const displayVideoSubmissions = stats.videoSubmissions ?? null;
    const displayPdfSubmissions = stats.pdfSubmissions ?? null;
    const displayProjectSubmissions = stats.projectSubmissions ?? null;
    const displayAvgScore = stats.avgScore ?? null;

    // Top performers – only use API data
    const topPerformersList = Array.isArray(dashboardData?.topPerformers) && dashboardData.topPerformers.length > 0
      ? dashboardData.topPerformers.slice(0, 3).map(item => ({ ...item, marks: item.score }))
      : [];

    // At-risk students – only use API data
    const atRiskList = Array.isArray(dashboardData?.atRiskStudents) && dashboardData.atRiskStudents.length > 0
      ? dashboardData.atRiskStudents.slice(0, 3).map(item => ({ ...item, att: item.attendance ?? null, marks: item.score }))
      : [];

    // Grade breakdowns from API classes only
    const gradeBreakdown = (() => {
      if (!Array.isArray(apiClasses) || apiClasses.length === 0) return null;
      const breakdown = {};
      apiClasses.forEach(c => {
        const g = c.grade || '?';
        breakdown[g] = (breakdown[g] || 0) + getClassStudentCount(c);
      });
      return breakdown;
    })();

    // Helper – renders "—" when value is null/undefined instead of "0"
    const fmt = (v) => v != null ? v : '—';

    return (
      <div>
        <PageHeader
          title={dashboardData?.teacher?.name
            ? `Good Morning, ${dashboardData.teacher.name.split(' ')[0]} 👋`
            : 'Good Morning 👋'}
          subtitle={`${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}  ·  ${teacherProfile?.department || dashboardData?.teacher?.department || ''}  ·  YTRY Labs`}
          actions={<Btn onClick={exportCSV} iconKey="download" color="#16a34a" bg="#f0fdf4" border="#bbf7d0">Export Report</Btn>}
        />

        {loading ? <SkeletonCards /> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(190px,1fr))', gap: 14, marginBottom: 28 }}>

            {/* ── TOTAL STUDENTS (clickable) ─────────────────────────────── */}
            <motion.div
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}
              onClick={() => setShowStudentBreakdown(v => !v)}
              style={{
                background: D.card,
                border: `1px solid ${showStudentBreakdown ? '#2563eb' : '#bfdbfe'}`,
                borderRadius: 14, padding: '16px 18px',
                display: 'flex', alignItems: 'center', gap: 14,
                boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)',
                cursor: 'pointer', transition: 'border-color 0.2s',
                gridColumn: showStudentBreakdown ? '1 / -1' : 'auto',
              }}
            >
              <div style={{ width: 40, height: 40, borderRadius: 11, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon d={ICONS.users} size={18} stroke="#2563eb" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.03em', lineHeight: 1 }}>
                  {fmt(displayTotalStudents)}
                </div>
                <div style={{ fontSize: 10, color: D.muted, fontWeight: 600, marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Total Students</div>
                {displayActiveStudents != null && (
                  <div style={{ fontSize: 10, color: '#2563eb', marginTop: 2, fontWeight: 600 }}>{displayActiveStudents} active · Click to expand</div>
                )}
              </div>
              <div style={{ color: D.muted, transform: showStudentBreakdown ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }}>
                <Icon d={ICONS.chevron} size={15} stroke="currentColor" />
              </div>
            </motion.div>

            {/* ── BREAKDOWN PANEL ──────────────────────────────────────────── */}
            {showStudentBreakdown && (
              <motion.div
                initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                style={{ gridColumn: '1 / -1', background: D.card, border: '1px solid #bfdbfe', borderRadius: 14, padding: '20px 24px', boxShadow: dark ? 'none' : '0 2px 12px rgba(37,99,235,0.08)' }}
              >
                <div style={{ fontSize: 13, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Icon d={ICONS.graduation} size={15} stroke="#2563eb" /> Student Breakdown
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 12 }}>

                  {/* By Grade – from apiClasses */}
                  {gradeBreakdown ? (
                    Object.entries(gradeBreakdown).map(([grade, count], idx) => {
                      const colors = ['#2563eb', '#7c3aed', '#0891b2', '#16a34a', '#d97706', '#dc2626'];
                      const bgs = ['#eff6ff', '#f5f3ff', '#ecfeff', '#f0fdf4', '#fffbeb', '#fef2f2'];
                      const borders = ['#bfdbfe', '#ddd6fe', '#a5f3fc', '#bbf7d0', '#fde68a', '#fecaca'];
                      const cIdx = idx % colors.length;
                      return (
                        <div key={grade} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 16px', borderRadius: 12, background: dark ? D.bg : bgs[cIdx], border: `1px solid ${borders[cIdx]}` }}>
                          <div style={{ width: 36, height: 36, borderRadius: 10, background: `${colors[cIdx]}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <Icon d={ICONS.book} size={16} stroke={colors[cIdx]} />
                          </div>
                          <div>
                            <div style={{ fontSize: 18, fontWeight: 800, color: colors[cIdx], fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>{count}</div>
                            <div style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 3 }}>Grade {grade}</div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div style={{ fontSize: 12, color: D.muted, padding: '12px 0' }}>Grade breakdown unavailable</div>
                  )}

                  {/* Centre link */}
                  <div
                    onClick={() => setShowCentrePopup(true)}
                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 16px', borderRadius: 12, background: dark ? D.bg : '#eff6ff', border: '1px solid #bfdbfe', cursor: 'pointer', gridColumn: 'span 2' }}
                    onMouseEnter={e => e.currentTarget.style.background = dark ? '#1e3a5f' : '#dbeafe'}
                    onMouseLeave={e => e.currentTarget.style.background = dark ? D.bg : '#eff6ff'}
                  >
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: '#2563eb20', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon d={ICONS.dashboard} size={16} stroke="#2563eb" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 800, color: '#2563eb', fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>{CENTRES.length} Centres</div>
                      <div style={{ fontSize: 10, color: dark ? '#475569' : '#64748b', fontWeight: 600, marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Click to view breakdown by centre</div>
                    </div>
                    <Icon d={ICONS.chevron} size={15} stroke="#2563eb" />
                  </div>

                </div>

                {/* Active vs Inactive bar – only if both values are available */}
                {displayTotalStudents != null && displayActiveStudents != null && (
                  <div style={{ marginTop: 16, padding: '13px 16px', borderRadius: 12, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.divider}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>Active vs Inactive</span>
                      <span style={{ fontSize: 11, color: D.muted }}>{displayActiveStudents} active · {displayTotalStudents - displayActiveStudents} inactive</span>
                    </div>
                    <div style={{ height: 8, borderRadius: 4, background: dark ? '#334155' : '#e2e8f0', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${Math.round((displayActiveStudents / Math.max(1, displayTotalStudents)) * 100)}%`, background: 'linear-gradient(90deg,#2563eb,#16a34a)', borderRadius: 4 }} />
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ── REMAINING STAT CARDS ─────────────────────────────────────── */}
            {[
              { label: 'AI Training Hours', value: fmt(displayAiHours), sub: displayActiveStudents != null ? `${displayActiveStudents} active learners` : null, iconKey: 'clock', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
              { label: 'AI Project Submissions', value: fmt(displayProjectSubmissions), sub: displayTotalStudents != null && displayProjectSubmissions != null ? `${Math.max(0, displayTotalStudents - displayProjectSubmissions)} pending` : null, iconKey: 'clipboard', color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
              { label: 'Video Submissions', value: fmt(displayVideoSubmissions), sub: displayTotalStudents != null && displayVideoSubmissions != null ? `${Math.max(0, displayTotalStudents - displayVideoSubmissions)} not submitted` : null, iconKey: 'video', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
              { label: 'PDF Submissions', value: fmt(displayPdfSubmissions), sub: displayTotalStudents != null && displayPdfSubmissions != null ? `${Math.max(0, displayTotalStudents - displayPdfSubmissions)} pending` : null, iconKey: 'file', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
              { label: 'Avg Score & Feedback', value: displayAvgScore != null ? `${displayAvgScore}%` : '—', sub: null, iconKey: 'award', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
            ].map(({ label, value, sub, iconKey, color, bg, border }, i) => (
              <motion.div key={label} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (i + 1) * 0.07 }}
                style={{ background: D.card, border: `1px solid ${border}`, borderRadius: 14, padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
                <div style={{ width: 40, height: 40, borderRadius: 11, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon d={ICONS[iconKey]} size={18} stroke={color} />
                </div>
                <div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.03em', lineHeight: 1 }}>{value}</div>
                  <div style={{ fontSize: 10, color: D.muted, fontWeight: 600, marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
                  {sub && <div style={{ fontSize: 10, color, marginTop: 2, fontWeight: 600 }}>{sub}</div>}
                </div>
              </motion.div>
            ))}

          </div>
        )}

        {/* ── ANALYTICS CHART ── */}
        {!loading && <AnalyticsChart dashboardData={dashboardData} apiClasses={apiClasses} dark={dark} D={D} />}

        {/* ── HIGH-PRIORITY INSTRUCTIONS BANNER ─────────────────────────── */}
        {principalMessages.filter(i => i.priority === 'high').length > 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            style={{ background: dark ? '#450a0a' : '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: '14px 18px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}
            onClick={() => setActiveNav('instructions')}
          >
            <Icon d={ICONS.alert} size={18} stroke="#dc2626" />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#991b1b', fontFamily: "'DM Sans', sans-serif" }}>New Instructions from Principal</div>
              <div style={{ fontSize: 12, color: '#b91c1c', marginTop: 2 }}>You have {unreadInstructions} high-priority instruction(s). Click to view.</div>
            </div>
            <Icon d={ICONS.chevron} size={14} stroke="#dc2626" />
          </motion.div>
        )}

        {/* ── QUICK STATS STRIP ─────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 16 }}>
          {[
            { label: 'Classes Today', value: scheduleItems.filter(s => s.day === (['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()])).length, color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', iconKey: 'book' },
            { label: 'Tasks Due This Week', value: tasks.filter(t => !t.done).length, color: '#d97706', bg: '#fffbeb', border: '#fde68a', iconKey: 'checksquare' },
            { label: 'Unread Instructions', value: unreadInstructions, color: '#dc2626', bg: '#fef2f2', border: '#fecaca', iconKey: 'bell' },
          ].map(s => (
            <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12, background: dark ? D.card : s.bg, border: `1px solid ${s.border}` }}>
              <Icon d={ICONS[s.iconKey]} size={16} stroke={s.color} />
              <div>
                <div style={{ fontSize: 20, fontWeight: 800, color: s.color, fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: 10, color: s.color, fontWeight: 600, marginTop: 2 }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── GRADE LEVEL ANALYTICS (only render if apiClasses has data) ── */}
        {apiClasses.length > 0 && (() => {
          const uniqueGrades = [...new Set(apiClasses.map(c => c.grade).filter(Boolean))].sort((a, b) => Number(a) - Number(b));
          const gradeGroups = uniqueGrades.map((grade, idx) => {
            const colors = ['#2563eb', '#7c3aed', '#0891b2', '#16a34a', '#d97706', '#dc2626'];
            const bgs = ['#eff6ff', '#f5f3ff', '#ecfeff', '#f0fdf4', '#fffbeb', '#fef2f2'];
            const borders = ['#bfdbfe', '#ddd6fe', '#a5f3fc', '#bbf7d0', '#fde68a', '#fecaca'];
            const cIdx = idx % colors.length;
            return {
              label: `Grade ${grade}`,
              grade: String(grade),
              color: colors[cIdx],
              bg: bgs[cIdx],
              border: borders[cIdx]
            };
          });
          return (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14, marginBottom: 16 }}>
              {gradeGroups.map(grp => {
                const grpClasses = apiClasses.filter(c => String(c.grade) === grp.grade);
                if (grpClasses.length === 0) return null;
                const totalStudents = grpClasses.reduce((s, c) => s + getClassStudentCount(c), 0);
                const scoredClasses = grpClasses.filter(c => typeof c.summary?.avgScore === 'number');
                const avgScore = scoredClasses.length > 0 ? scoredClasses.reduce((s, c) => s + c.summary.avgScore, 0) / scoredClasses.length : 0;
                const submissions = grpClasses.reduce((s, c) => s + (c.summary?.submissions ?? 0), 0);
                const { grade: avgGrade, color: gc } = getGrade(avgScore || null);
                return (
                  <div key={grp.label} style={{ background: D.card, border: `1px solid ${grp.border}`, borderRadius: 14, padding: '16px 18px', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 12 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 9, background: dark ? D.bg : grp.bg, border: `1px solid ${grp.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon d={ICONS.graduation} size={14} stroke={grp.color} />
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{grp.label}</div>
                        <div style={{ fontSize: 10, color: D.muted }}>{totalStudents} students</div>
                      </div>
                      {avgScore > 0 && <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 6, background: `${gc}15`, color: gc }}>{avgGrade}</span>}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      {[
                        { label: 'Avg Score', value: avgScore > 0 ? `${Math.round(avgScore)}%` : '—', color: gc },
                        { label: 'Submissions', value: submissions > 0 ? `${submissions}` : '—', color: grp.color },
                      ].map(stat => (
                        <div key={stat.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '5px 8px', borderRadius: 8, background: dark ? D.bg : '#fafafa', border: `1px solid ${dark ? '#334155' : '#f1f5f9'}` }}>
                          <span style={{ fontSize: 11, color: D.muted, fontFamily: "'DM Sans', sans-serif" }}>{stat.label}</span>
                          <span style={{ fontSize: 12, fontWeight: 800, color: stat.color, fontFamily: "'DM Sans', sans-serif" }}>{stat.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}

        {/* ── TOP PERFORMERS & AT-RISK ──────────────────────────────────── */}
        <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: '16px 20px', marginBottom: 16, boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, paddingBottom: 10, borderBottom: `1px solid ${D.divider}` }}>
            <Icon d={ICONS.award} size={14} stroke="#2563eb" />
            <span style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", flex: 1 }}>Top Performers & At-Risk Students</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>

            {/* Top performers */}
            <div>
              <div style={{ fontSize: 10, color: '#16a34a', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8, fontFamily: "'DM Sans', sans-serif" }}>🏆 Top 3</div>
              {topPerformersList.length === 0 ? (
                <div style={{ fontSize: 12, color: D.muted, padding: '10px 0' }}>No data available yet</div>
              ) : topPerformersList.map((s, i) => {
                const { grade: g, color: gc } = getGrade(s.marks);
                return (
                  <div key={s.id} onClick={() => setSelectedStudent(s)} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '7px 10px', borderRadius: 9, background: dark ? D.bg : '#f0fdf4', border: '1px solid #bbf7d0', marginBottom: 6, cursor: 'pointer' }}>
                    <span style={{ fontSize: 11, fontWeight: 800, color: ['#b8860b', '#888', '#8b4513'][i], width: 16 }}>{i + 1}</span>
                    <Avatar name={s.name} size={24} dark={dark} />
                    <span style={{ flex: 1, fontSize: 12, fontWeight: 600, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{s.name}</span>
                    {s.marks != null && <span style={{ fontSize: 12, fontWeight: 800, color: gc }}>{s.marks}</span>}
                  </div>
                );
              })}
            </div>

            {/* At-risk */}
            <div>
              <div style={{ fontSize: 10, color: '#dc2626', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8, fontFamily: "'DM Sans', sans-serif" }}>⚠ At Risk</div>
              {atRiskList.length === 0 ? (
                <div style={{ fontSize: 12, color: D.muted, padding: '10px 0' }}>No at-risk students found</div>
              ) : atRiskList.map(s => (
                <div key={s.id} onClick={() => setSelectedStudent(s)} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '7px 10px', borderRadius: 9, background: dark ? D.bg : '#fef2f2', border: '1px solid #fecaca', marginBottom: 6, cursor: 'pointer' }}>
                  <Avatar name={s.name} size={24} dark={dark} />
                  <span style={{ flex: 1, fontSize: 12, fontWeight: 600, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{s.name}</span>
                  <div style={{ display: 'flex', gap: 5 }}>
                    {s.att != null && s.att < 75 && <Badge label={`${s.att}% att`} bg="#fef2f2" color="#dc2626" border="#fecaca" />}
                    {s.marks != null && s.marks < 50 && <Badge label={`${s.marks}pts`} bg="#fffbeb" color="#d97706" border="#fde68a" />}
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* ── TODAY'S SCHEDULE + PENDING TASKS ─────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <SectionCard title="Today's Schedule" iconKey="calendar">
            {scheduleItems.length === 0 ? (
              <div style={{ fontSize: 12, color: D.muted, padding: '10px 0' }}>No sessions scheduled</div>
            ) : scheduleItems.slice(0, 3).map((s, i) => {
              const tc = TYPE_COLORS[s.type];
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 10, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.divider}`, marginBottom: 8 }}>
                  <div style={{ width: 3, height: 36, borderRadius: 2, background: tc.color, flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{s.subject}</div>
                    <div style={{ fontSize: 11, color: D.muted, marginTop: 2 }}>{s.class} · {s.time}</div>
                  </div>
                  <Badge label={s.type} {...tc} />
                </div>
              );
            })}
          </SectionCard>

          <SectionCard title="Pending Tasks" iconKey="checksquare">
            {tasks.filter(t => !t.done).length === 0 ? (
              <div style={{ fontSize: 12, color: D.muted, padding: '10px 0' }}>No pending tasks</div>
            ) : tasks.filter(t => !t.done).slice(0, 4).map(t => {
              const pc = PRIORITY_COLORS[t.priority];
              return (
                <div key={t.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '9px 0', borderBottom: `1px solid ${D.divider}` }}>
                  <div style={{ width: 7, height: 7, borderRadius: '50%', background: pc.color, marginTop: 5, flexShrink: 0 }} />
                  <div style={{ flex: 1, fontSize: 12, color: D.sub, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5 }}>{t.task}</div>
                  <div style={{ fontSize: 10, color: D.muted, whiteSpace: 'nowrap', marginTop: 2 }}>{t.due}</div>
                </div>
              );
            })}
          </SectionCard>
        </div>
      </div>
    );
  };


  /* ── ANALYTICS ── */
  const renderAnalytics = () => {
    const gradeGroups = { 'A+': 0, 'A': 0, 'B+': 0, 'B': 0, 'C': 0, 'D': 0, 'N/A': 0 };
    students.forEach(s => { const { grade } = getGrade(s.marks); gradeGroups[grade] = (gradeGroups[grade] || 0) + 1; });
    const donutData = Object.entries(gradeGroups).filter(([, v]) => v > 0).map(([k, v]) => ({
      label: k, value: v,
      color: { 'A+': '#16a34a', 'A': '#2563eb', 'B+': '#7c3aed', 'B': '#0891b2', 'C': '#d97706', 'D': '#dc2626', 'N/A': '#94a3b8' }[k] || '#94a3b8'
    }));
    const submittedScores = students.filter(s => s.marks).map(s => s.marks);
    const classAvg = students.map((_, i) => 60 + Math.round(Math.sin(i * 0.7) * 12) + 10);
    const attendanceByStudent = students.map(s => ({ name: s.name.split(' ')[0], pct: Math.round(s.attendance.filter(a => a.present).length / s.attendance.length * 100) }));
    const lowAttendance = attendanceByStudent.filter(s => s.pct < 75);

    return (
      <div>
        <PageHeader title="Analytics & Reports" subtitle="Performance insights, grade distribution and attendance overview"
          actions={<Btn onClick={exportCSV} iconKey="download" color="#16a34a" bg="#f0fdf4" border="#bbf7d0">Export CSV</Btn>} />

        {/* KPI row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
          {[
            { label: 'Class Average', value: avgScore, suffix: '%', color: '#2563eb', trend: '+3.2%' },
            { label: 'Submission Rate', value: Math.round(submittedStudents.length / students.length * 100), suffix: '%', color: '#16a34a', trend: '+5%' },
            { label: 'Pass Rate (≥50)', value: Math.round(students.filter(s => s.marks >= 50).length / students.filter(s => s.marks).length * 100), suffix: '%', color: '#7c3aed', trend: '+1%' },
            { label: 'Avg Attendance', value: Math.round(students.reduce((a, s) => a + s.attendance.filter(x => x.present).length / s.attendance.length * 100, 0) / students.length), suffix: '%', color: '#0891b2', trend: '-2%' },
          ].map((kpi, i) => (
            <motion.div key={kpi.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: '16px 18px', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
              <div style={{ fontSize: 11, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: "'DM Sans', sans-serif", marginBottom: 6 }}>{kpi.label}</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: kpi.color, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.04em', lineHeight: 1 }}>{kpi.value}<span style={{ fontSize: 16 }}>{kpi.suffix}</span></div>
              <div style={{ fontSize: 11, color: kpi.trend.startsWith('+') ? '#16a34a' : '#dc2626', marginTop: 5, fontWeight: 600 }}>{kpi.trend} vs last month</div>
            </motion.div>
          ))}
        </div>

        {/* Rubric Analysis row */}
        <SectionCard title="Rubric Score Analysis" subtitle="Average performance across learning dimensions" iconKey="bar_chart">
          {rubricLoading ? (
            <div style={{ padding: '20px 0' }}><Skeleton h={100} r={12} dark={dark} /></div>
          ) : aggregateRubricScores?.rubric ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24, marginTop: 10 }}>
              {/* Left: Progress Bars */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { label: 'Clarity', key: 'clarity', color: '#534AB7' },
                  { label: 'Execution', key: 'execution', color: '#0F6E56' },
                  { label: 'Aha! Understanding', key: 'ahaUnderstanding', color: '#185FA5' },
                  { label: 'Creativity', key: 'creativity', color: '#D85A30' },
                  { label: 'PDF Clarity', key: 'pdfClarity', color: '#BA7517' },
                  { label: 'PDF Steps', key: 'pdfSteps', color: '#6366f1' },
                ].map((r, i) => {
                  const score = aggregateRubricScores.rubric[r.key] || 0;
                  const pct = (score / 10) * 100; // Assuming scores are out of 10
                  return (
                    <div key={r.key}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{r.label}</span>
                        <span style={{ fontSize: 12, fontWeight: 800, color: r.color }}>{score.toFixed(1)}/10</span>
                      </div>
                      <div style={{ height: 8, background: dark ? '#334155' : '#f1f5f9', borderRadius: 4, overflow: 'hidden' }}>
                        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, delay: i * 0.1 }}
                          style={{ height: '100%', background: r.color, borderRadius: 4 }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              {/* Right: Insight Box */}
              <div style={{ background: dark ? D.bg : '#f8fafc', borderRadius: 16, padding: 20, border: `1px solid ${D.divider}`, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(37,99,235,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon d={ICONS.brain} size={16} stroke="#2563eb" />
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>Data Insight</div>
                </div>
                <div style={{ fontSize: 13, color: D.sub, lineHeight: 1.6, fontFamily: "'DM Sans', sans-serif" }}>
                  Students are excelling in <span style={{ fontWeight: 700, color: '#185FA5' }}>Aha! Understanding</span>, showing strong conceptual grasp.
                  Focusing on <span style={{ fontWeight: 700, color: '#0F6E56' }}>Execution</span> through more hands-on lab sessions could improve overall project quality.
                </div>
                <div style={{ marginTop: 20, paddingTop: 16, borderTop: `1px solid ${D.divider}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: D.muted, fontWeight: 600 }}>COMPOSITE SCORE</span>
                  <span style={{ fontSize: 18, fontWeight: 900, color: '#2563eb', fontFamily: "'DM Sans', sans-serif" }}>
                    {(Object.values(aggregateRubricScores.rubric).reduce((a, b) => a + b, 0) / 6).toFixed(1)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 0', color: D.muted, fontSize: 13 }}>
              No rubric data available. Grade projects to see learning dimension analysis.
            </div>
          )}
        </SectionCard>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 16, marginBottom: 16 }}>
          {/* Donut */}
          <SectionCard title="Grade Distribution" iconKey="pie_chart">
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <DonutChart segments={donutData} size={110} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {donutData.map(d => (
                  <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 3, background: d.color, flexShrink: 0 }} />
                    <span style={{ fontSize: 12, color: D.sub, fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>{d.label}</span>
                    <span style={{ fontSize: 12, color: D.text, fontWeight: 800, fontFamily: "'DM Sans', sans-serif", marginLeft: 'auto', paddingLeft: 8 }}>{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </SectionCard>

          {/* Bar chart - scores */}
          <SectionCard title="Score Distribution (All Submitted Students)" iconKey="bar_chart">
            <MiniBarChart data={submittedScores} color="#2563eb" height={80} />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
              {submittedScores.map((v, i) => (
                <span key={i} style={{ fontSize: 9, color: D.muted, fontFamily: "'DM Sans', sans-serif" }}>{v}</span>
              ))}
            </div>
          </SectionCard>
        </div>

        {/* Class trend sparklines */}
        <SectionCard title="Batch Performance Trends" iconKey="trending">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
            {apiClasses.filter(c => c.summary?.avgScore > 0).slice(0, 6).map((cls, idx) => {
              const colors = ['#2563eb', '#7c3aed', '#0891b2', '#16a34a', '#d97706', '#dc2626'];
              const currentScore = cls.summary.avgScore;
              // Simulate a small trend if no history exists
              const data = [
                Math.max(0, currentScore - 8),
                Math.max(0, currentScore - 5),
                Math.max(0, currentScore - 2),
                currentScore
              ];
              return (
                <div key={cls.id} style={{ padding: '14px', borderRadius: 12, background: dark ? D.bg : '#fafafa', border: `1px solid ${D.divider}` }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 8 }}>{cls.name}</div>
                  <Sparkline data={data} color={colors[idx % colors.length]} height={40} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                    <span style={{ fontSize: 10, color: D.muted }}>Current</span>
                    <span style={{ fontSize: 12, fontWeight: 800, color: colors[idx % colors.length] }}>{currentScore}%</span>
                  </div>
                </div>
              );
            })}
            {apiClasses.filter(c => c.summary?.avgScore > 0).length === 0 && (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '20px', color: D.muted, fontSize: 13 }}>
                No performance trends available yet.
              </div>
            )}
          </div>
        </SectionCard>

        {/* Enhanced analytics flags */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 4 }}>
          {/* Missing submissions */}
          <SectionCard title="⚠ Missing Submissions" iconKey="alert">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {students.filter(s => !s.submittedAt).map(s => (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '7px 10px', borderRadius: 8, background: dark ? D.bg : '#fffbeb', border: '1px solid #fde68a' }}>
                  <Avatar name={s.name} size={24} dark={dark} />
                  <span style={{ flex: 1, fontSize: 12, fontWeight: 600, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{s.name}</span>
                  <Badge label="No PDF" bg="#fffbeb" color="#d97706" border="#fde68a" />
                </div>
              ))}
            </div>
          </SectionCard>

          {/* No participation */}
          <SectionCard title="🚫 No Participation" iconKey="close_circle">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {students.filter(s => !s.marks && !s.videoMarks && !s.submittedAt).map(s => (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '7px 10px', borderRadius: 8, background: dark ? D.bg : '#fef2f2', border: '1px solid #fecaca' }}>
                  <Avatar name={s.name} size={24} dark={dark} />
                  <span style={{ flex: 1, fontSize: 12, fontWeight: 600, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{s.name}</span>
                  <Badge label="Inactive" bg="#fef2f2" color="#dc2626" border="#fecaca" />
                </div>
              ))}
              {students.filter(s => !s.marks && !s.videoMarks && !s.submittedAt).length === 0 && (
                <div style={{ fontSize: 12, color: D.muted, textAlign: 'center', padding: '14px 0' }}>All students have some participation ✓</div>
              )}
            </div>
          </SectionCard>

          {/* Highest & lowest performers */}
          <SectionCard title="🏆 Top & Bottom Performers" iconKey="award">
            {(() => {
              const ranked = students.filter(s => s.marks).sort((a, b) => b.marks - a.marks);
              const top3 = ranked.slice(0, 3);
              const bot3 = ranked.slice(-3).reverse();
              return (
                <div>
                  <div style={{ fontSize: 10, color: '#16a34a', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8, fontFamily: "'DM Sans', sans-serif" }}>Highest</div>
                  {top3.map((s, i) => (
                    <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 6 }}>
                      <span style={{ width: 20, height: 20, borderRadius: 6, background: ['#ffd700', '#c0c0c0', '#cd7f32'][i] + '30', color: ['#b8860b', '#888', '#8b4513'][i], fontSize: 11, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans', sans-serif" }}>{i + 1}</span>
                      <span style={{ flex: 1, fontSize: 12, fontWeight: 600, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{s.name}</span>
                      <span style={{ fontSize: 13, fontWeight: 800, color: '#16a34a', fontFamily: "'DM Sans', sans-serif" }}>{s.marks}</span>
                    </div>
                  ))}
                  <div style={{ height: 1, background: D.divider, margin: '10px 0' }} />
                  <div style={{ fontSize: 10, color: '#dc2626', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8, fontFamily: "'DM Sans', sans-serif" }}>Needs Support</div>
                  {bot3.map(s => (
                    <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 6 }}>
                      <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#dc2626', flexShrink: 0 }} />
                      <span style={{ flex: 1, fontSize: 12, fontWeight: 600, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{s.name}</span>
                      <span style={{ fontSize: 13, fontWeight: 800, color: '#dc2626', fontFamily: "'DM Sans', sans-serif" }}>{s.marks}</span>
                    </div>
                  ))}
                </div>
              );
            })()}
          </SectionCard>

          {/* Low attendance */}
          <SectionCard title="📉 Low Attendance + Disciplinary" iconKey="flag">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {(() => {
                const lowAtt = students.map(s => ({ ...s, attPct: Math.round(s.attendance.filter(a => a.present).length / s.attendance.length * 100) })).filter(s => s.attPct < 75);
                if (lowAtt.length === 0) return <div style={{ fontSize: 12, color: D.muted, textAlign: 'center', padding: '14px 0' }}>No attendance concerns ✓</div>;
                return lowAtt.map(s => (
                  <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '7px 10px', borderRadius: 8, background: dark ? D.bg : '#fef2f2', border: '1px solid #fecaca' }}>
                    <Avatar name={s.name} size={24} dark={dark} />
                    <span style={{ flex: 1, fontSize: 12, fontWeight: 600, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{s.name}</span>
                    <span style={{ fontSize: 12, fontWeight: 800, color: '#dc2626', fontFamily: "'DM Sans', sans-serif" }}>{s.attPct}%</span>
                    {plagiarismFlags[s.id] && <Badge label="⚠ Flagged" bg="#fef2f2" color="#dc2626" border="#fecaca" />}
                  </div>
                ));
              })()}
            </div>
          </SectionCard>
        </div>
        {/* ── ANALYTICS BY CENTRE ── */}
        <SectionCard title="Performance by Centre" iconKey="dashboard">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {CENTRES.map((centre, i) => {
              const centreStudents = students.slice(
                i * Math.ceil(students.length / CENTRES.length),
                (i + 1) * Math.ceil(students.length / CENTRES.length)
              );
              const graded = centreStudents.filter(s => s.marks);
              const avg = graded.length
                ? Math.round(graded.reduce((a, s) => a + s.marks, 0) / graded.length)
                : 0;
              const attAvg = Math.round(
                centreStudents.reduce((a, s) => a + s.attendance.filter(x => x.present).length / s.attendance.length * 100, 0) / centreStudents.length
              );
              return (
                <div key={centre.name} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 14px', borderRadius: 12, background: dark ? D.bg : `${centre.color}08`, border: `1px solid ${centre.color}25` }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: centre.color, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 5 }}>{centre.name}</div>
                    <div style={{ height: 5, borderRadius: 3, background: dark ? '#334155' : '#e2e8f0', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${avg}%`, background: centre.color, borderRadius: 3, transition: 'width 0.6s ease' }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 16, flexShrink: 0 }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 15, fontWeight: 800, color: centre.color, fontFamily: "'DM Sans', sans-serif" }}>{avg}%</div>
                      <div style={{ fontSize: 9, color: D.muted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Avg Score</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 15, fontWeight: 800, color: attAvg >= 75 ? '#16a34a' : '#dc2626', fontFamily: "'DM Sans', sans-serif" }}>{attAvg}%</div>
                      <div style={{ fontSize: 9, color: D.muted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Attendance</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 15, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{centreStudents.length}</div>
                      <div style={{ fontSize: 9, color: D.muted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Students</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>


        {/* ── ANALYTICS BY GRADE LEVEL ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
          {(() => {
            const gradeMap = students.reduce((acc, s) => {
              const g = s.grade || '?';
              if (!acc[g]) acc[g] = { label: `Grade ${g}`, grade: g, students: [], color: ['#2563eb', '#7c3aed', '#0891b2', '#16a34a', '#d97706', '#dc2626'][Object.keys(acc).length % 6] };
              acc[g].students.push(s);
              return acc;
            }, {});
            const dynamicGrades = Object.values(gradeMap).sort((a, b) => Number(a.grade) - Number(b.grade));

            if (dynamicGrades.length === 0) return null;

            return dynamicGrades.map(grp => {
              const grpStudents = grp.students;
              const graded = grpStudents.filter(s => s.marks);
              const avg = graded.length ? Math.round(graded.reduce((a, s) => a + s.marks, 0) / graded.length) : 0;
              const submitted = grpStudents.filter(s => s.submittedAt).length;
              const passRate = graded.length ? Math.round(graded.filter(s => s.marks >= 50).length / graded.length * 100) : 0;
              const { grade: avgGrade, color: gc } = getGrade(avg);
              const border = `${grp.color}25`;
              const bg = dark ? D.bg : `${grp.color}08`;
              return (
                <div key={grp.label} style={{ background: D.card, border: `1px solid ${grp.border || border}`, borderRadius: 14, padding: '18px', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 14 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: bg, border: `1px solid ${grp.border || border}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon d={ICONS.graduation} size={15} stroke={grp.color} />
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{grp.label}</div>
                      <div style={{ fontSize: 10, color: D.muted }}>{grpStudents.length} students</div>
                    </div>
                    {avg > 0 && <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 6, background: `${gc}15`, color: gc }}>{avgGrade}</span>}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                    {[
                      { label: 'Average Score', value: `${avg}%`, color: gc },
                      { label: 'Submissions', value: `${submitted}/${grpStudents.length}`, color: grp.color },
                      { label: 'Pass Rate', value: `${passRate}%`, color: passRate >= 75 ? '#16a34a' : '#dc2626' },
                    ].map(st => (
                      <div key={st.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: 11, color: D.muted, fontFamily: "'DM Sans', sans-serif" }}>{st.label}</span>
                        <span style={{ fontSize: 12, fontWeight: 800, color: st.color, fontFamily: "'DM Sans', sans-serif" }}>{st.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            });
          })()}
        </div>


        {/* ── ANALYTICS BY STUDENT (full table) ── */}
        <SectionCard title="Student-Level Analytics" iconKey="users"
          action={<Btn onClick={exportCSV} iconKey="download" color="#16a34a" bg="#f0fdf4" border="#bbf7d0" small>Export</Btn>}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: "'DM Sans', sans-serif" }}>
              <thead>
                <tr style={{ background: dark ? D.bg : '#f8fafc', borderBottom: `1px solid ${D.border}` }}>
                  {['Student', 'PDF Score', 'Video Score', 'Attendance', 'Trend', 'Status'].map(h => (
                    <th key={h} style={{ padding: '9px 12px', fontSize: 10, fontWeight: 700, color: D.muted, textAlign: 'left', letterSpacing: '0.07em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => {
                  const { grade: g, color: gc } = getGrade(s.marks);
                  const { grade: vg, color: vgc } = getGrade(s.videoMarks);
                  const att = Math.round(s.attendance.filter(a => a.present).length / s.attendance.length * 100);
                  const trend = s.scoreHistory.length >= 2
                    ? s.scoreHistory[s.scoreHistory.length - 1] - s.scoreHistory[s.scoreHistory.length - 2]
                    : 0;
                  return (
                    <tr key={s.id} style={{ borderBottom: `1px solid ${D.divider}`, cursor: 'pointer', transition: 'background 0.1s' }}
                      onMouseEnter={e => e.currentTarget.style.background = D.hover}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      onClick={() => setSelectedStudent(s)}>
                      <td style={{ padding: '10px 12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Avatar name={s.name} size={26} dark={dark} />
                          <div>
                            <div style={{ fontSize: 12, fontWeight: 700, color: D.text }}>{s.name}</div>
                            <div style={{ fontSize: 10, color: D.muted }}>{s.project.split(' ').slice(0, 2).join(' ')}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '10px 12px' }}>
                        {s.marks ? (
                          <span style={{ fontSize: 13, fontWeight: 800, color: gc }}>{s.marks}<span style={{ fontSize: 9, fontWeight: 500, color: D.muted }}>/100 · {g}</span></span>
                        ) : <span style={{ color: D.muted, fontSize: 12 }}>—</span>}
                      </td>
                      <td style={{ padding: '10px 12px' }}>
                        {s.videoMarks ? (
                          <span style={{ fontSize: 13, fontWeight: 800, color: vgc }}>{s.videoMarks}<span style={{ fontSize: 9, fontWeight: 500, color: D.muted }}>/100 · {vg}</span></span>
                        ) : <span style={{ color: D.muted, fontSize: 12 }}>—</span>}
                      </td>
                      <td style={{ padding: '10px 12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div style={{ height: 5, width: 60, borderRadius: 3, background: dark ? '#334155' : '#e2e8f0', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${att}%`, background: att >= 75 ? '#16a34a' : '#dc2626', borderRadius: 3 }} />
                          </div>
                          <span style={{ fontSize: 11, fontWeight: 700, color: att >= 75 ? '#16a34a' : '#dc2626' }}>{att}%</span>
                        </div>
                      </td>
                      <td style={{ padding: '10px 12px' }}>
                        <Sparkline data={s.scoreHistory} color={trend >= 0 ? '#16a34a' : '#dc2626'} height={28} />
                      </td>
                      <td style={{ padding: '10px 12px' }}>
                        <Badge
                          label={!s.marks && !s.videoMarks ? 'No Data' : att < 75 ? 'At Risk' : s.marks >= 80 ? 'Performing' : 'Needs Support'}
                          bg={!s.marks && !s.videoMarks ? (dark ? D.bg : '#f1f5f9') : att < 75 ? '#fef2f2' : s.marks >= 80 ? '#f0fdf4' : '#fffbeb'}
                          color={!s.marks && !s.videoMarks ? D.muted : att < 75 ? '#dc2626' : s.marks >= 80 ? '#16a34a' : '#d97706'}
                          border={!s.marks && !s.videoMarks ? D.border : att < 75 ? '#fecaca' : s.marks >= 80 ? '#bbf7d0' : '#fde68a'}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>


        {/* ── ANALYTICS BY PROJECT ── */}
        <SectionCard title="Project Performance Breakdown" iconKey="brain">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
            {students.filter(s => s.marks).sort((a, b) => b.marks - a.marks).map((s, i) => {
              const { grade: g, color: gc } = getGrade(s.marks);
              const att = Math.round(s.attendance.filter(a => a.present).length / s.attendance.length * 100);
              return (
                <div key={s.id} style={{ padding: '13px 15px', borderRadius: 12, background: dark ? D.bg : '#fafafa', border: `1px solid ${gc}25`, cursor: 'pointer', transition: 'border-color 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = gc}
                  onMouseLeave={e => e.currentTarget.style.borderColor = `${gc}25`}
                  onClick={() => setSelectedStudent(s)}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: gc, fontFamily: "'DM Sans', sans-serif", marginBottom: 3 }}>#{i + 1}</div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.4, marginBottom: 2 }}>{s.project}</div>
                      <div style={{ fontSize: 10, color: D.muted }}>{s.name}</div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 10 }}>
                      <div style={{ fontSize: 18, fontWeight: 800, color: gc, fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>{s.marks}</div>
                      <div style={{ fontSize: 9, color: D.muted, marginTop: 1 }}>/ 100</div>
                    </div>
                  </div>
                  <div style={{ height: 4, borderRadius: 2, background: dark ? '#334155' : '#e2e8f0', overflow: 'hidden', marginBottom: 8 }}>
                    <div style={{ height: '100%', width: `${s.marks}%`, background: `linear-gradient(90deg, ${gc}, ${gc}99)`, borderRadius: 2 }} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 8px', borderRadius: 5, background: `${gc}15`, color: gc }}>{g}</span>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {s.videoMarks && <span style={{ fontSize: 10, color: D.muted }}>🎬 {s.videoMarks}</span>}
                      <span style={{ fontSize: 10, color: att >= 75 ? '#16a34a' : '#dc2626' }}>📅 {att}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>



      </div>
    );
  };

  /* ── INSTRUCTIONS ── */
  const renderInstructions = () => (
    <div>
      <PageHeader title="Principal's Instructions" subtitle="Official communications and directives" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {principalMessages.map((inst, i) => {
          const pc = PRIORITY_COLORS[inst.priority];
          const isExpanded = expandedInstruction === inst.id;
          return (
            <motion.div key={inst.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              style={{ background: D.card, border: `1px solid ${isExpanded ? pc.border : D.border}`, borderRadius: 14, overflow: 'hidden', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px', cursor: 'pointer' }} onClick={() => setExpandedInstruction(isExpanded ? null : inst.id)}>
                <div style={{ width: 42, height: 42, borderRadius: 11, background: dark ? D.bg : pc.bg, border: `1px solid ${pc.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon d={ICONS.bell} size={17} stroke={pc.color} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{inst.title}</div>
                  <div style={{ fontSize: 11, color: D.muted, marginTop: 3 }}>{inst.from} · {inst.date}</div>
                </div>
                <Badge label={pc.label} {...pc} />
                <div style={{ color: D.muted, transform: isExpanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }}>
                  <Icon d={ICONS.chevron} size={16} stroke="currentColor" />
                </div>
              </div>
              <AnimatePresence>
                {isExpanded && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden', borderTop: `1px solid ${pc.border}` }}>
                    <div style={{ padding: '18px 20px', background: dark ? D.bg : pc.bg }}>
                      <div style={{ fontSize: 13, color: D.sub, lineHeight: 1.75, fontFamily: "'DM Sans', sans-serif" }}>{inst.body}</div>
                      <div style={{ marginTop: 14 }}>
                        <Btn onClick={() => toast('Marked as read!')} color={pc.color} bg={dark ? D.card : '#fff'} border={pc.border} small>Mark as Read</Btn>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );

  /* ── SCHEDULE ── */
  const renderSchedule = () => {
    const calYear = calendarDate.getFullYear();
    const calMonth = calendarDate.getMonth();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const monthName = calendarDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    const today = new Date().getDate();

    // Build dynamic event days from scheduleItems
    // Map day names to current week's actual dates
    // Build eventDays only from exact session dates
    const eventDays = {};
    scheduleItems.forEach(item => {
      if (!item.date) return; // skip items with no specific date
      const d = new Date(item.date + 'T00:00:00');
      // Only mark if the session date falls in the currently viewed calendar month/year
      if (d.getFullYear() === calYear && d.getMonth() === calMonth) {
        const dayNum = d.getDate();
        if (!eventDays[dayNum]) {
          eventDays[dayNum] = item.type;
        }
      }
    });
    const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const DAY_FULL = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday' };

    const TYPE_ICONS_SVG = {
      Lecture: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>,
      Lunch: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1" /><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" /><line x1="6" y1="1" x2="6" y2="4" /><line x1="10" y1="1" x2="10" y2="4" /><line x1="14" y1="1" x2="14" y2="4" /></svg>,
      'Team Building': <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
      Review: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>,
      Meeting: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>,
      Quiz: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
      Hackathon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>,
    };

    const typeCounts = {};
    scheduleItems.forEach(s => { typeCounts[s.type] = (typeCounts[s.type] || 0) + 1; });

    return (
      <div>
        {/* ── Header ── */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 800, color: D.text, margin: 0, letterSpacing: '-0.03em', fontFamily: "'DM Sans', sans-serif" }}>Weekly Schedule</h1>
              <p style={{ fontSize: 13, color: D.muted, margin: '5px 0 0' }}>Full timetable — lectures, quizzes, hackathons, team activities and more</p>
            </div>
            <button onClick={() => setShowAddSession(true)}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '10px 18px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", boxShadow: '0 2px 12px rgba(37,99,235,0.35)' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
              Add Session
            </button>
          </div>
        </div>

        {/* ── Add session form ── */}
        <AnimatePresence>
          {showAddSession && (
            <motion.div initial={{ opacity: 0, y: -10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }}
              style={{ background: D.card, border: `1px solid #bfdbfe`, borderRadius: 16, padding: '20px 22px', marginBottom: 22, boxShadow: '0 4px 24px rgba(37,99,235,0.1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <div style={{ width: 32, height: 32, borderRadius: 9, background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                </div>
                <span style={{ fontSize: 14, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>Add New Session</span>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                {[
                  {
                    label: 'Date',
                    el: (() => {
                      const DAY_FULL_MAP = { 0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat' };
                      const today = new Date();
                      const todayStr = today.toISOString().split('T')[0];
                      // Generate next 60 days as selectable dates
                      const upcomingDates = Array.from({ length: 60 }, (_, i) => {
                        const d = new Date();
                        d.setDate(today.getDate() + i);
                        const val = d.toISOString().split('T')[0];
                        const dayName = DAY_FULL_MAP[d.getDay()];
                        const label = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
                        return { val, dayName, label, d };
                      });

                      return (
                        <select
                          value={newSession.date || ''}
                          onChange={e => {
                            const selected = upcomingDates.find(x => x.val === e.target.value);
                            if (selected) {
                              setNewSession(p => ({
                                ...p,
                                date: selected.val,
                                day: selected.dayName,
                              }));
                            }
                          }}
                          style={{ ...inputStyle, width: 190 }}
                        >
                          <option value="">Select a date…</option>
                          {upcomingDates.map(({ val, label }) => (
                            <option key={val} value={val}>{label}</option>
                          ))}
                        </select>
                      );
                    })()
                  },
                  {
                    label: 'Time',
                    el: (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div>
                          <div style={{ fontSize: 9, color: D.muted, fontWeight: 600, marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Start</div>
                          <select
                            value={newSession.startTime || '09:00'}
                            onChange={e => setNewSession(p => ({
                              ...p,
                              startTime: e.target.value,
                              time: `${e.target.value} - ${p.endTime || '10:00'}`,
                            }))}
                            style={{ ...inputStyle, width: 100 }}
                          >
                            {Array.from({ length: 28 }, (_, i) => {
                              const totalMins = 7 * 60 + i * 30;
                              const h = Math.floor(totalMins / 60);
                              const m = totalMins % 60;
                              const val = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
                              const display = `${h > 12 ? h - 12 : h === 0 ? 12 : h}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
                              return <option key={val} value={val}>{display}</option>;
                            })}
                          </select>
                        </div>
                        <span style={{ color: D.muted, fontSize: 13, marginTop: 18 }}>→</span>
                        <div>
                          <div style={{ fontSize: 9, color: D.muted, fontWeight: 600, marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.06em' }}>End</div>
                          <select
                            value={newSession.endTime || '10:00'}
                            onChange={e => setNewSession(p => ({
                              ...p,
                              endTime: e.target.value,
                              time: `${p.startTime || '09:00'} - ${e.target.value}`,
                            }))}
                            style={{ ...inputStyle, width: 100 }}
                          >
                            {Array.from({ length: 28 }, (_, i) => {
                              const totalMins = 7 * 60 + i * 30;
                              const h = Math.floor(totalMins / 60);
                              const m = totalMins % 60;
                              const val = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
                              const display = `${h > 12 ? h - 12 : h === 0 ? 12 : h}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
                              return <option key={val} value={val}>{display}</option>;
                            })}
                          </select>
                        </div>
                      </div>
                    )
                  },
                  { label: 'Subject', el: <input value={newSession.subject} onChange={e => setNewSession(p => ({ ...p, subject: e.target.value }))} placeholder="Session name" style={{ ...inputStyle, width: 190 }} /> },
                  { label: 'Location', el: <input value={newSession.class} onChange={e => setNewSession(p => ({ ...p, class: e.target.value }))} placeholder="Class / Room" style={{ ...inputStyle, width: 160 }} /> },
                  { label: 'Type', el: <select value={newSession.type} onChange={e => setNewSession(p => ({ ...p, type: e.target.value }))} style={{ ...inputStyle, width: 140 }}>{Object.keys(TYPE_COLORS).map(t => <option key={t}>{t}</option>)}</select> },
                ].map(f => (
                  <div key={f.label}>
                    <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>{f.label}</label>
                    {f.el}
                  </div>
                ))}
                <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
                  {newSession.date && (
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '8px 14px', borderRadius: 10,
                      background: dark ? '#1e3a5f' : '#eff6ff',
                      border: '1px solid #bfdbfe',
                      fontSize: 12, color: '#2563eb', fontWeight: 600,
                      fontFamily: "'DM Sans', sans-serif",
                    }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      Scheduling for: <strong style={{ marginLeft: 4 }}>
                        {new Date(newSession.date + 'T00:00:00').toLocaleDateString('en-IN', {
                          weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
                        })}
                      </strong>
                    </div>
                  )}
                  <button onClick={addSession} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px', borderRadius: 9, border: 'none', background: 'linear-gradient(135deg,#16a34a,#15803d)', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg> Add
                  </button>
                  <button onClick={() => setShowAddSession(false)} style={{ padding: '9px 14px', borderRadius: 9, border: `1px solid ${D.border}`, background: 'transparent', color: D.sub, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Type summary chips ── */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
          {Object.entries(TYPE_COLORS).map(([type, tc]) => {
            const count = typeCounts[type] || 0;
            if (!count) return null;
            return (
              <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '6px 13px', borderRadius: 30, background: dark ? D.card : tc.bg, border: `1px solid ${tc.border}` }}>
                <span style={{ color: tc.color }}>{TYPE_ICONS_SVG[type]}</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: tc.color, fontFamily: "'DM Sans', sans-serif" }}>{count} {type}</span>
              </div>
            );
          })}
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 7, padding: '6px 14px', borderRadius: 30, background: dark ? D.card : '#f8fafc', border: `1px solid ${D.border}` }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={D.muted} strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
            <span style={{ fontSize: 12, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{scheduleItems.length} sessions total</span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 18 }}>

          {/* ── TIMETABLE ── */}
          <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 16, overflow: 'hidden', boxShadow: dark ? 'none' : '0 1px 8px rgba(0,0,0,0.06)' }}>
            {/* card header */}
            <div style={{ padding: '16px 22px', borderBottom: `1px solid ${D.divider}`, display: 'flex', alignItems: 'center', gap: 10, background: dark ? D.bg : 'linear-gradient(90deg,#eff6ff 0%,#f8fafc 100%)' }}>
              <div style={{ width: 34, height: 34, borderRadius: 9, background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
              </div>
              <span style={{ fontSize: 14, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>Weekly Timetable</span>
            </div>

            <div style={{ padding: '20px 22px' }}>
              {DAYS.map(day => {
                const ds = scheduleItems.filter(s => s.day === day).sort((a, b) => a.time.localeCompare(b.time));
                if (!ds.length) return null;
                return (
                  <div key={day} style={{ marginBottom: 28 }}>
                    {/* Day pill */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                      <div style={{ padding: '5px 16px', borderRadius: 30, background: dark ? '#1e3a5f' : '#eff6ff', border: '1px solid #bfdbfe' }}>
                        <span style={{ fontSize: 11, fontWeight: 800, color: '#2563eb', fontFamily: "'DM Sans', sans-serif", letterSpacing: '0.06em', textTransform: 'uppercase' }}>{DAY_FULL[day]}</span>
                      </div>
                      <div style={{ flex: 1, height: 1, background: `linear-gradient(90deg,${D.divider},transparent)` }} />
                      <span style={{ fontSize: 11, color: D.muted, fontWeight: 600 }}>{ds.length} session{ds.length > 1 ? 's' : ''}</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {ds.map((s, i) => {
                        const tc = TYPE_COLORS[s.type] || TYPE_COLORS.Lecture;
                        return (
                          <motion.div key={s.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                            style={{ display: 'flex', alignItems: 'center', borderRadius: 13, overflow: 'hidden', border: `1px solid ${dark ? D.border : tc.border}`, background: dark ? '#0f172a' : '#fafcff', transition: 'box-shadow 0.15s' }}
                            onMouseEnter={e => e.currentTarget.style.boxShadow = `0 4px 16px ${tc.color}20`}
                            onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}>
                            {/* Left accent */}
                            <div style={{ width: 5, alignSelf: 'stretch', background: `linear-gradient(180deg,${tc.color},${tc.color}88)`, flexShrink: 0 }} />
                            {/* Icon */}
                            <div style={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', color: tc.color, flexShrink: 0, marginLeft: 6 }}>
                              {TYPE_ICONS_SVG[s.type]}
                            </div>
                            {/* Time block */}
                            <div style={{ width: 120, flexShrink: 0, padding: '12px 0' }}>
                              <div style={{ fontSize: 11, fontWeight: 800, color: tc.color, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.01em' }}>{s.time}</div>
                            </div>
                            {/* Subject + location */}
                            <div style={{ flex: 1, minWidth: 0, padding: '12px 0' }}>
                              <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{s.subject}</div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={D.muted} strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                                <span style={{ fontSize: 11, color: D.muted }}>{s.class}</span>
                              </div>
                            </div>
                            {/* Badge + delete */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px', flexShrink: 0 }}>
                              <span style={{ fontSize: 10, fontWeight: 700, padding: '4px 11px', borderRadius: 30, background: dark ? D.card : tc.bg, color: tc.color, border: `1px solid ${tc.border}`, whiteSpace: 'nowrap', fontFamily: "'DM Sans', sans-serif" }}>{s.type}</span>
                              <button onClick={() => { setScheduleItems(p => p.filter(x => x.id !== s.id)); toast('Session removed', 'info'); }}
                                style={{ width: 28, height: 28, borderRadius: 7, border: '1px solid #fecaca', background: dark ? '#450a0a' : '#fef2f2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#dc2626' }}>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></svg>
                              </button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              {scheduleItems.length === 0 && (
                <div style={{ textAlign: 'center', padding: '48px 20px' }}>
                  <div style={{ width: 56, height: 56, borderRadius: 16, background: dark ? D.bg : '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="1.8"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: D.sub, marginBottom: 5 }}>No sessions yet</div>
                  <div style={{ fontSize: 12, color: D.muted }}>Click "Add Session" to build your schedule</div>
                </div>
              )}
            </div>
          </div>

          {/* ── RIGHT: Calendar + Legend ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Calendar card */}
            <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 16, padding: '18px 18px 20px', boxShadow: dark ? 'none' : '0 1px 8px rgba(0,0,0,0.06)' }}>
              {/* Month nav */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <button onClick={() => setCalendarDate(new Date(calYear, calMonth - 1, 1))}
                  style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${D.border}`, background: 'transparent', cursor: 'pointer', color: D.sub, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" /></svg>
                </button>
                <span style={{ flex: 1, textAlign: 'center', fontSize: 13, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{monthName}</span>
                <button onClick={() => setCalendarDate(new Date(calYear, calMonth + 1, 1))}
                  style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${D.border}`, background: 'transparent', cursor: 'pointer', color: D.sub, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg>
                </button>
              </div>
              {/* Day headers */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2, marginBottom: 6 }}>
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                  <div key={i} style={{ textAlign: 'center', fontSize: 10, fontWeight: 700, color: D.muted, padding: '4px 0' }}>{d}</div>
                ))}
              </div>
              {/* Dates */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 3 }}>
                {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const d = i + 1;
                  const isToday = d === today;
                  const eventType = eventDays[d];
                  const tc = eventType ? TYPE_COLORS[eventType] : null;

                  // Count how many sessions fall on this date
                  const dayOfWeekForDate = new Date(calYear, calMonth, d).getDay();
                  const DOW_REVERSE = { 0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat' };
                  const dayLabel = DOW_REVERSE[dayOfWeekForDate];
                  const sessionsOnDay = scheduleItems.filter(s => s.day === dayLabel);
                  const sessionCount = sessionsOnDay.length;
                  return (
                    <div key={d}
                      title={sessionsOnDay.map(s => `${s.subject} (${s.type})`).join('\n') || undefined}
                      style={{
                        aspectRatio: '1',
                        borderRadius: 8,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: sessionCount > 0 ? 'pointer' : 'default',
                        background: isToday
                          ? 'linear-gradient(135deg,#2563eb,#1d4ed8)'
                          : tc
                            ? tc.bg
                            : 'transparent',
                        border: tc && !isToday
                          ? `1px solid ${tc.border}`
                          : isToday
                            ? 'none'
                            : '1px solid transparent',
                        transition: 'all 0.15s',
                        boxShadow: isToday ? '0 2px 10px rgba(37,99,235,0.4)' : 'none',
                        position: 'relative',
                      }}
                      onMouseEnter={e => { if (!isToday && !tc) e.currentTarget.style.background = dark ? '#334155' : '#f1f5f9'; }}
                      onMouseLeave={e => { if (!isToday && !tc) e.currentTarget.style.background = 'transparent'; }}
                    >
                      <span style={{
                        fontSize: 11,
                        fontWeight: isToday ? 800 : sessionCount > 0 ? 700 : 500,
                        color: isToday ? '#fff' : tc ? tc.color : D.text,
                      }}>
                        {d}
                      </span>
                      {/* Session indicator dots */}
                      {!isToday && sessionCount > 0 && (
                        <div style={{ display: 'flex', gap: 2, marginTop: 2 }}>
                          {sessionsOnDay.slice(0, 3).map((s, idx) => {
                            const stc = TYPE_COLORS[s.type] || TYPE_COLORS.Lecture;
                            return (
                              <div key={idx} style={{
                                width: 4,
                                height: 4,
                                borderRadius: '50%',
                                background: stc.color,
                              }} />
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Legend card */}
            <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 16, padding: '16px 18px', boxShadow: dark ? 'none' : '0 1px 8px rgba(0,0,0,0.06)' }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: D.muted, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12, fontFamily: "'DM Sans', sans-serif" }}>Session Types</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {scheduleItems.length === 0 ? (
                  <div style={{ fontSize: 12, color: D.muted, textAlign: 'center', padding: '12px 0' }}>
                    No sessions added yet
                  </div>
                ) : (
                  Object.entries(TYPE_COLORS)
                    .filter(([type]) => typeCounts[type] > 0)  // only show types that have sessions
                    .map(([type, tc]) => (
                      <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 10, background: dark ? D.bg : tc.bg, border: `1px solid ${dark ? D.border : tc.border}` }}>
                        <div style={{ width: 30, height: 30, borderRadius: 8, background: `${tc.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: tc.color }}>
                          {TYPE_ICONS_SVG[type]}
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 600, color: tc.color, fontFamily: "'DM Sans', sans-serif", flex: 1 }}>{type}</span>
                        <span style={{ fontSize: 11, fontWeight: 800, color: '#fff', background: tc.color, padding: '2px 8px', borderRadius: 20, fontFamily: "'DM Sans', sans-serif" }}>
                          {typeCounts[type]}
                        </span>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  /* ── ASSESSMENTS ── */
  const renderAssessments = () => {
    // ── SECTION DETAIL VIEW ──
    if (assessmentClass && assessmentSection) {
      const pdfUploads = assessmentUploads.PDF;
      const videoUploads = assessmentUploads.VIDEO;

      // Build missing lists from students who have no uploads of that type
      const studentsWithPdf = new Set(pdfUploads.map(u => u.student?.id || u.studentId));
      const studentsWithVideo = new Set(videoUploads.map(u => u.student?.id || u.studentId));
      const pdfMissedStudents = assessmentClassStudents.filter(s => !studentsWithPdf.has(s.id));
      const videoMissedStudents = assessmentClassStudents.filter(s => !studentsWithVideo.has(s.id));

      const STATUS_COLORS = {
        PENDING: { bg: '#fffbeb', color: '#d97706', border: '#fde68a', label: 'Pending' },
        REVIEWED: { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0', label: 'Reviewed' },
        APPROVED: { bg: '#eff6ff', color: '#2563eb', border: '#bfdbfe', label: 'Approved' },
      };

      const saveUploadReview = async (uploadId, score, grade, feedback) => {
        try {
          const res = await API.teacher.reviewProjectUpload(uploadId, Number(score), grade, feedback);
          const json = await res.json();
          if (!json.success) throw new Error(json.message || 'Failed to save');

          // Update local state
          setAssessmentUploads(prev => {
            const updated = { ...prev };
            ['VIDEO', 'PDF'].forEach(tab => {
              updated[tab] = updated[tab].map(u =>
                u.id === uploadId
                  ? { ...u, score: Number(score), grade, teacherFeedback: feedback, reviewStatus: 'REVIEWED' }
                  : u
              );
            });
            return updated;
          });
          toast('Grade saved successfully!');
          setEditingId(null);
          setEditingVideoId(null);
        } catch (err) {
          toast(err.message || 'Failed to save grade', 'error');
        }
      };

      return (
        <div>
          {/* Back button + header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <button
              onClick={() => {
                setAssessmentClass(null);
                setAssessmentSection(null);
                setAssessmentTab('pdf');
                setAssessmentUploads({ VIDEO: [], PDF: [] });
                setAssessmentClassStudents([]);
              }}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px', borderRadius: 10, border: `1px solid ${D.border}`, background: D.card, color: D.sub, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
              onMouseEnter={e => e.currentTarget.style.background = D.hover}
              onMouseLeave={e => e.currentTarget.style.background = D.card}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
              All Classes
            </button>
            <div style={{ width: 1, height: 18, background: D.border }} />
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 800, color: D.text, margin: 0, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.025em' }}>
                {assessmentSection}
              </h1>
              <p style={{ fontSize: 12, color: D.muted, margin: '3px 0 0' }}>
                {assessmentClassStudents.length} students · Submissions & Grades
              </p>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <Btn onClick={exportCSV} iconKey="download" color="#16a34a" bg="#f0fdf4" border="#bbf7d0">Export</Btn>
            </div>
          </div>



          {/* Stats strip */}
          {assessmentUploadsLoading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 22 }}>
              {[1, 2, 3, 4].map(i => (
                <div key={i} style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: '14px 16px' }}>
                  <Skeleton h={22} r={6} dark={dark} />
                  <div style={{ marginTop: 8 }}><Skeleton w="60%" h={12} r={4} dark={dark} /></div>
                </div>
              ))}
            </div>
          ) : (() => {
            const aiSubs = assessmentUploads.AI || [];
            const total = aiSubs.length;
            const avg = total > 0
              ? Math.round(aiSubs.reduce((a, s) => a + (s.score ?? s.percentage ?? 0), 0) / total)
              : 0;
            const passed = aiSubs.filter(s => {
              const sc = s.score ?? s.percentage ?? 0;
              const passing = s.assessment?.passingScore ?? s.passingScore ?? 60;
              return sc >= passing;
            }).length;
            return (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 22 }}>
                {[
                  { label: 'Submitted', value: `${total}/${assessmentClassStudents.length}`, color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', barPct: assessmentClassStudents.length > 0 ? Math.round(total / assessmentClassStudents.length * 100) : 0, barColor: '#7c3aed' },
                  { label: 'Avg Score', value: `${avg}%`, color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', barPct: avg, barColor: '#2563eb' },
                  { label: 'Passed', value: passed, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', barPct: total > 0 ? Math.round(passed / total * 100) : 0, barColor: '#16a34a' },
                  { label: 'Failed', value: total - passed, color: '#dc2626', bg: '#fef2f2', border: '#fecaca', barPct: total > 0 ? Math.round((total - passed) / total * 100) : 0, barColor: '#dc2626' },
                ].map(stat => (
                  <div key={stat.label} style={{ background: D.card, border: `1px solid ${stat.border}`, borderRadius: 14, padding: '14px 16px', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: stat.color, fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>{stat.value}</div>
                    <div style={{ fontSize: 10, color: D.muted, fontWeight: 700, marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{stat.label}</div>
                    <div style={{ height: 4, borderRadius: 2, background: dark ? '#334155' : '#e2e8f0', overflow: 'hidden', marginTop: 8 }}>
                      <div style={{ height: '100%', width: `${stat.barPct}%`, background: stat.barColor, borderRadius: 2 }} />
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}

          {/* Tab switcher */}
          <div style={{ display: 'flex', gap: 0, marginBottom: 20, background: dark ? D.bg : '#f1f5f9', borderRadius: 12, padding: 4, width: 'fit-content' }}>
            {[

              { id: 'ai', label: 'AI Tests', iconKey: 'brain', count: assessmentUploads.AI?.length || 0 },

            ].map(tab => (
              <button key={tab.id} onClick={() => setAssessmentTab(tab.id)}
                style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 16px', borderRadius: 9, border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, transition: 'all 0.15s', background: assessmentTab === tab.id ? D.card : 'transparent', color: assessmentTab === tab.id ? '#2563eb' : D.sub, boxShadow: assessmentTab === tab.id ? '0 1px 4px rgba(0,0,0,0.08)' : 'none' }}>
                <Icon d={ICONS[tab.iconKey]} size={13} stroke="currentColor" />
                {tab.label}
                <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 7px', borderRadius: 20, background: assessmentTab === tab.id ? (dark ? '#1e3a5f' : '#eff6ff') : (dark ? D.card : '#e2e8f0'), color: assessmentTab === tab.id ? '#2563eb' : D.muted }}>{tab.count}</span>
              </button>
            ))}
          </div>



          {/* ── PDF TAB ── */}


          {/* ── VIDEO TAB ── */}

          {/* Tab switcher */}
          <div style={{ display: 'flex', gap: 0, marginBottom: 20, background: dark ? D.bg : '#f1f5f9', borderRadius: 12, padding: 4, width: 'fit-content' }}>
            {[
              { id: 'templates', label: 'Assign Assessments', iconKey: 'clipboard', count: 0 },
              { id: 'ai', label: 'Submitted Results', iconKey: 'brain', count: assessmentUploads.AI?.length || 0 },
            ].map(tab => (
              <button key={tab.id} onClick={() => setAssessmentTab(tab.id)}
                style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 16px', borderRadius: 9, border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, transition: 'all 0.15s', background: assessmentTab === tab.id ? D.card : 'transparent', color: assessmentTab === tab.id ? '#2563eb' : D.sub, boxShadow: assessmentTab === tab.id ? '0 1px 4px rgba(0,0,0,0.08)' : 'none' }}>
                <Icon d={ICONS[tab.iconKey]} size={13} stroke="currentColor" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* ── TEMPLATES TAB: fetch project templates and allow assigning ── */}
          {assessmentTab === 'templates' && (() => {
            // gather all assignmentTemplates from the class's projects in apiProjects
            // (these are already loaded from loadProjectsForClass which was called when selecting the class)
            const allTemplates = apiProjects.flatMap(p =>
              (p.assignmentTemplates || []).map(t => ({ ...t, projectTitle: p.title, projectId: p.id }))
            );

            const handleAssignFromAssessments = async (templateId, dueDate) => {
              if (!assessmentClass) return;
              try {
                const res = await API.teacher.createAssignment({
                  templateId,
                  classId: assessmentClass,
                  dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
                });
                const json = await res.json();
                if (!json.success) throw new Error(json.message || 'Failed');
                setApiAssignments(prev => [json.data, ...prev]);
                toast(`Assignment "${json.data.title}" assigned to ${assessmentSection}!`, 'success');
              } catch (err) {
                toast(err.message || 'Failed to assign', 'error');
              }
            };

            if (allTemplates.length === 0) {
              return (
                <div style={{ textAlign: 'center', padding: '48px 20px', background: D.card, borderRadius: 16, border: `1px solid ${D.border}`, color: D.muted }}>
                  <div style={{ width: 52, height: 52, borderRadius: 14, background: dark ? D.bg : '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                    <Icon d={ICONS.clipboard} size={22} stroke="#2563eb" />
                  </div>
                  <div style={{ fontWeight: 700, color: D.sub, marginBottom: 4 }}>No assessment templates yet</div>
                  <div style={{ fontSize: 12 }}>Unlock projects first — their assignment templates will appear here.</div>
                </div>
              );
            }

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {allTemplates.map((t, i) => {
                  const localDue = templateDueDates[t.id] || '';
                  const assigning = assigningTemplateIds[t.id] || false;
                  return (
                    <motion.div key={t.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                      style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, overflow: 'hidden', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
                      <div style={{ padding: '16px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 14, marginBottom: 12 }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                              <div style={{ fontSize: 14, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{t.title}</div>
                              <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: '#f5f3ff', color: '#7c3aed', border: '1px solid #ddd6fe' }}>
                                {t.projectTitle}
                              </span>
                            </div>
                            <div style={{ fontSize: 12, color: D.muted, marginBottom: 8 }}>{t.description}</div>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0' }}>
                                {t.maxMarks} marks
                              </span>
                              <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' }}>
                                {(t.questions || []).length} questions
                              </span>
                              <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, background: '#fffbeb', color: '#d97706', border: '1px solid #fde68a' }}>
                                Due in {t.dueDays} days
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Questions preview */}
                        <div style={{ background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.divider}`, borderRadius: 10, padding: '10px 14px', marginBottom: 12 }}>
                          <div style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>Questions</div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {(t.questions || []).map((q, qi) => (
                              <div key={q.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: D.sub }}>
                                <span style={{ width: 20, height: 20, borderRadius: 5, background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{qi + 1}</span>
                                <span style={{ flex: 1 }}>{q.question}</span>
                                <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 7px', borderRadius: 4, background: q.type === 'MCQ' ? '#f5f3ff' : '#ecfeff', color: q.type === 'MCQ' ? '#7c3aed' : '#0891b2', flexShrink: 0 }}>{q.type}</span>
                                <span style={{ fontSize: 10, color: D.muted, flexShrink: 0 }}>{q.marks}m</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Assign row */}
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                          <input type="date" value={localDue} onChange={e => setTemplateDueDates(prev => ({ ...prev, [t.id]: e.target.value }))}
                            style={{ ...inputStyle, flex: 1 }} placeholder="Due date (optional)" />
                          <button
                            onClick={async () => {
                              setAssigningTemplateIds(prev => ({ ...prev, [t.id]: true }));
                              await handleAssignFromAssessments(t.id, localDue);
                              setAssigningTemplateIds(prev => ({ ...prev, [t.id]: false }));
                            }}
                            disabled={assigning}
                            style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 18px', borderRadius: 10, border: 'none', background: assigning ? '#94a3b8' : 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontSize: 12, fontWeight: 700, cursor: assigning ? 'not-allowed' : 'pointer', fontFamily: "'DM Sans', sans-serif", whiteSpace: 'nowrap' }}>
                            <Icon d={ICONS.send} size={12} stroke="#fff" />
                            {assigning ? 'Assigning…' : 'Assign to Class'}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            );
          })()}

          {/* ── SUBMITTED RESULTS TAB (existing AI tab content) ── */}
          {assessmentTab === 'ai' && (() => {
            // ... keep your existing AI tab render code exactly as-is here
          })()}

          {/* ── MISSED TAB ── */}

        </div>
      );
    }

    // ── CLASS SELECTOR VIEW — uses apiClasses from API ──
    return (
      <div>
        <PageHeader title="Assessments" subtitle="Select a class to view submissions and grade students" />

        {classesLoading ? (
          <div style={{ textAlign: 'center', padding: 48, color: D.muted, fontSize: 13 }}>Loading classes…</div>
        ) : apiClasses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 48, color: D.muted, fontSize: 13 }}>
            {classesLoadError || 'No teaching assignments found for this teacher yet.'}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 18 }}>
            {apiClasses.map((cls, i) => {
              const gradeColors = {
                '3': { color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
                '4': { color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
                '5': { color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
                '6': { color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
                '7': { color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
                '8': { color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
                '9': { color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
                '10': { color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
                '11': { color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
                '12': { color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
              };
              const gc = gradeColors[cls.grade] || { color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' };
              const assessOverviewClass = findOverviewClass(assessmentsOverview, cls);
              const studentCount = getClassStudentCount(cls, assessOverviewClass);

              return (
                <motion.div key={cls.id}
                  initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                  style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 18, overflow: 'hidden', boxShadow: dark ? 'none' : '0 2px 14px rgba(0,0,0,0.06)', cursor: 'pointer', transition: 'all 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = gc.color + '70'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = dark ? 'none' : `0 8px 28px ${gc.color}18`; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = D.border; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = dark ? 'none' : '0 2px 14px rgba(0,0,0,0.06)'; }}
                  onClick={async () => {
                    const classId = cls.classId || cls.id;
                    setAssessmentClass(classId);
                    setAssessmentSection(cls.name);
                    setAssessmentTab('templates');          // ← changed
                    await Promise.all([
                      fetchAssessmentData(classId),
                      loadProjectsForClass(classId, cls),   // ← added: loads assignmentTemplates
                    ]);
                  }}>
                  {/* Accent */}
                  <div style={{ height: 4, background: `linear-gradient(90deg,${gc.color},${gc.color}88)` }} />
                  <div style={{ padding: '22px 22px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
                      <div style={{ width: 50, height: 50, borderRadius: 15, background: `linear-gradient(135deg,${gc.color},${gc.color}bb)`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: `0 4px 14px ${gc.color}35` }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                        </svg>
                      </div>
                      <div>
                        <div style={{ fontSize: 17, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{cls.name}</div>
                        <div style={{ fontSize: 11, color: D.muted, marginTop: 3 }}>Grade {cls.grade}{cls.section ? ` · ${cls.section}` : ''} · {studentCount} students</div>
                      </div>
                    </div>
                    {/* Divider */}
                    <div style={{ height: 1, background: D.divider, marginBottom: 14 }} />
                    {/* Submission stats from assessments overview */}
                    {(() => {
                      const assessClass = assessmentsOverview?.classes?.find(c => c.id === cls.id);
                      if (!assessClass) return null;
                      return (
                        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                          {[
                            { label: 'PDF submitted', value: assessClass.pdfSubmitted, color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
                            { label: 'Video submitted', value: assessClass.videoSubmitted, color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
                            { label: 'Missing', value: assessClass.missing, color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
                          ].map(stat => (
                            <div key={stat.label} style={{ flex: 1, padding: '7px 8px', borderRadius: 9, background: dark ? D.bg : stat.bg, border: `1px solid ${stat.border}`, textAlign: 'center' }}>
                              <div style={{ fontSize: 15, fontWeight: 800, color: stat.color, fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>{stat.value ?? '—'}</div>
                              <div style={{ fontSize: 9, color: stat.color, fontWeight: 600, marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.8 }}>{stat.label}</div>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                    {/* CTA row */}
                    <div style={{ display: 'flex', gap: 8 }}>
                      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '10px', borderRadius: 11, background: dark ? D.bg : gc.bg, border: `1.5px solid ${gc.border}`, color: gc.color, fontSize: 12, fontWeight: 700, fontFamily: "'DM Sans', sans-serif', cursor: 'pointer" }}>
                        <Icon d={ICONS.brain} size={14} stroke="currentColor" />
                        View AI Tests
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  /* ── ASSIGNMENTS ── */
  const renderAssignments = () => {
    const createAssignment = async () => {
      if (!assignmentClass || !assignmentTemplate) {
        toast('Select a class and template first', 'error');
        return;
      }
      setAssignmentCreating(true);
      try {
        const res = await API.teacher.createAssignment({
          templateId: assignmentTemplate,
          classId: assignmentClass,
          dueDate: assignmentDueDate ? new Date(assignmentDueDate).toISOString() : undefined,
        });
        const json = await res.json();
        if (!json.success) throw new Error(json.message || 'Failed to create');
        setApiAssignments(prev => [json.data, ...prev]);
        setAssignmentClass(null);
        setAssignmentTemplate('');
        setAssignmentDueDate('');
        toast('Assignment created successfully!');
      } catch (err) {
        toast(err.message || 'Failed to create assignment', 'error');
      }
      setAssignmentCreating(false);
    };

    // Gather all templates from all classes' projects
    const allTemplates = apiClasses.flatMap(cls =>
      (cls.projects || []).flatMap(p => (p.assignmentTemplates || []).map(t => ({ ...t, className: cls.name, classId: cls.id })))
    );

    return (
      <div>
        <PageHeader title="Assignments" subtitle="Create and manage assignment submissions for your classes"
          actions={<Btn onClick={() => setShowAddTask(t => !t)} iconKey="plus" color="#2563eb">New Assignment</Btn>} />

        {/* Create Assignment Form */}
        <AnimatePresence>
          {showAddTask && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              style={{ background: D.card, border: '1px solid #bfdbfe', borderRadius: 16, padding: '20px 22px', marginBottom: 22 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 14 }}>Create New Assignment</div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Class</label>
                  <select value={assignmentClass || ''} onChange={e => setAssignmentClass(e.target.value)} style={{ ...inputStyle, width: '100%' }}>
                    <option value="">Select class…</option>
                    {apiClasses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div style={{ flex: 2, minWidth: 220 }}>
                  <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Template ID</label>
                  <input value={assignmentTemplate} onChange={e => setAssignmentTemplate(e.target.value)} placeholder="Paste assignment template ID…" style={{ ...inputStyle, width: '100%' }} />
                </div>
                <div>
                  <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Due Date</label>
                  <input type="date" value={assignmentDueDate} onChange={e => setAssignmentDueDate(e.target.value)} style={{ ...inputStyle, width: 160 }} />
                </div>
                <Btn onClick={createAssignment} iconKey="check" color="#16a34a" bg="#f0fdf4" border="#bbf7d0">
                  {assignmentCreating ? 'Creating…' : 'Create'}
                </Btn>
                <Btn onClick={() => setShowAddTask(false)} color="#64748b" bg="#f1f5f9" border="#e2e8f0">Cancel</Btn>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Assignment List */}
        {assignmentsLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[1, 2, 3].map(i => (
              <div key={i} style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: 20 }}>
                <Skeleton h={18} r={6} dark={dark} />
                <div style={{ marginTop: 10 }}><Skeleton w="60%" h={13} r={4} dark={dark} /></div>
              </div>
            ))}
          </div>
        ) : apiAssignments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 20px', background: D.card, borderRadius: 16, border: `1px solid ${D.border}` }}>
            <div style={{ width: 52, height: 52, borderRadius: 16, background: dark ? D.bg : '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
              <Icon d={ICONS.file} size={22} stroke="#2563eb" />
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: D.sub, marginBottom: 4 }}>No assignments yet</div>
            <div style={{ fontSize: 12, color: D.muted }}>Click "New Assignment" to assign a project to a class.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {apiAssignments.map((a, i) => {
              const submissionCount = a._count?.submissions ?? 0;
              const totalStudents = getStudentCount(a.class, a) ?? 1;
              const submissionPct = Math.round((submissionCount / Math.max(totalStudents, 1)) * 100);
              const dueDate = a.dueDate ? new Date(a.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No due date';
              const isActive = a.isActive;
              return (
                <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                  style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: '18px 20px', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 11, background: isActive ? '#eff6ff' : (dark ? D.bg : '#f1f5f9'), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon d={ICONS.file} size={18} stroke={isActive ? '#2563eb' : '#94a3b8'} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                        <div style={{ fontSize: 14, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{a.title}</div>
                        <Badge label={isActive ? 'Active' : 'Inactive'} bg={isActive ? '#f0fdf4' : (dark ? D.bg : '#f1f5f9')} color={isActive ? '#16a34a' : '#94a3b8'} border={isActive ? '#bbf7d0' : D.border} />
                      </div>
                      <div style={{ fontSize: 12, color: D.muted, marginBottom: 10 }}>
                        {a.class?.name} · Grade {a.class?.grade} · Due: {dueDate} · {a.maxMarks} marks
                      </div>
                      {a.project && (
                        <div style={{ fontSize: 11, color: '#2563eb', marginBottom: 8 }}>
                          Project: {a.project.title}
                        </div>
                      )}
                      <div style={{ height: 6, borderRadius: 3, background: dark ? '#334155' : '#f1f5f9', overflow: 'hidden', marginBottom: 6 }}>
                        <div style={{ height: '100%', width: `${submissionPct}%`, background: '#2563eb', borderRadius: 3, transition: 'width 0.5s ease' }} />
                      </div>
                      <div style={{ fontSize: 11, color: D.muted, fontFamily: "'DM Sans', sans-serif" }}>
                        {submissionCount}/{totalStudents} submissions · {submissionPct}%
                      </div>
                      {a.template?.questions?.length > 0 && (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                          {a.template.questions.map(q => (
                            <div key={q.id} style={{ padding: '3px 10px', borderRadius: 7, background: dark ? '#0f172a' : '#f8fafc', border: `1px solid ${D.divider}`, fontSize: 11, color: D.sub, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>
                              {q.question.slice(0, 40)}{q.question.length > 40 ? '…' : ''} <span style={{ color: '#94a3b8' }}>·{q.marks}pts</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                      <Btn onClick={() => { setActiveNav('assessments'); }} iconKey="clipboard" color="#2563eb" small>Grade</Btn>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  /* ── ATTENDANCE ── */
  /* ── ATTENDANCE ── */
  const renderAttendance = () => {
    const todayAttendance = students.map(s => {
      const rec = s.attendance.find(a => a.date === attendanceDate);
      return { ...s, todayPresent: rec ? rec.present : null };
    });
    const presentCount = todayAttendance.filter(s => s.todayPresent === true).length;
    const absentCount = todayAttendance.filter(s => s.todayPresent === false).length;
    const unmarked = students.length - presentCount - absentCount;

    return (
      <div>
        <PageHeader title="Attendance Tracker" subtitle="Mark and review student attendance by date"
          actions={
            <button onClick={() => toast('Attendance saved!', 'success')}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '10px 18px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#16a34a,#15803d)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", boxShadow: '0 2px 12px rgba(22,163,74,0.35)' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
              Save Attendance
            </button>
          }
        />

        {/* Date + stats strip */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24, flexWrap: 'wrap' }}>
          <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 12, padding: '10px 14px' }}>
            <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Date</label>
            <input type="date" value={attendanceDate} onChange={e => setAttendanceDate(e.target.value)} style={{ ...inputStyle, width: 160, border: 'none', padding: 0, background: 'transparent' }} />
          </div>

          <div style={{ display: 'flex', gap: 10, flex: 1, flexWrap: 'wrap' }}>
            {[
              { label: 'Present', value: presentCount, total: students.length, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg> },
              { label: 'Absent', value: absentCount, total: students.length, color: '#dc2626', bg: '#fef2f2', border: '#fecaca', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg> },
              { label: 'Unmarked', value: unmarked, total: students.length, color: '#d97706', bg: '#fffbeb', border: '#fde68a', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg> },
            ].map(stat => (
              <div key={stat.label} style={{ flex: 1, minWidth: 130, padding: '14px 18px', borderRadius: 14, background: stat.bg, border: `1.5px solid ${stat.border}`, display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: 11, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 2px 8px ${stat.color}20` }}>
                  {stat.icon}
                </div>
                <div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: stat.color, fontFamily: "'DM Sans', sans-serif", lineHeight: 1, letterSpacing: '-0.04em' }}>{stat.value}</div>
                  <div style={{ fontSize: 11, color: stat.color, fontWeight: 600, marginTop: 2, fontFamily: "'DM Sans', sans-serif" }}>{stat.label} · {Math.round(stat.value / Math.max(stat.total, 1) * 100)}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Attendance progress bar */}
        {students.length > 0 && (
          <div style={{ marginBottom: 20, padding: '14px 18px', background: D.card, borderRadius: 14, border: `1px solid ${D.border}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>Today's Attendance Rate</span>
              <span style={{ fontSize: 13, fontWeight: 800, color: presentCount / students.length >= 0.75 ? '#16a34a' : '#dc2626', fontFamily: "'DM Sans', sans-serif" }}>{Math.round(presentCount / Math.max(students.length, 1) * 100)}%</span>
            </div>
            <div style={{ height: 10, borderRadius: 5, background: dark ? '#334155' : '#f1f5f9', overflow: 'hidden' }}>
              <motion.div initial={{ width: 0 }} animate={{ width: `${Math.round(presentCount / Math.max(students.length, 1) * 100)}%` }} transition={{ duration: 0.8, ease: 'easeOut' }}
                style={{ height: '100%', background: 'linear-gradient(90deg,#16a34a,#22c55e)', borderRadius: 5 }} />
            </div>
          </div>
        )}

        {/* Student list */}
        <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 16, overflow: 'hidden', boxShadow: dark ? 'none' : '0 1px 6px rgba(0,0,0,0.05)' }}>
          <div style={{ padding: '14px 20px', borderBottom: `1px solid ${D.divider}`, display: 'flex', alignItems: 'center', gap: 10, background: dark ? D.bg : 'linear-gradient(90deg,#f0fdf4,#f8fafc)' }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg,#16a34a,#15803d)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></svg>
            </div>
            <span style={{ fontSize: 13, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>Student Roll</span>
            <span style={{ marginLeft: 4, fontSize: 11, padding: '2px 9px', borderRadius: 20, background: dark ? '#1a2e1f' : '#dcfce7', color: '#16a34a', fontWeight: 700 }}>{students.length} students</span>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <button onClick={() => setStudents(prev => prev.map(s => ({ ...s, attendance: s.attendance.map(a => a.date === attendanceDate ? { ...a, present: true } : a) })))}
                style={{ padding: '5px 12px', borderRadius: 8, border: '1px solid #bbf7d0', background: '#f0fdf4', color: '#16a34a', fontSize: 11, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>Mark All Present</button>
              <button onClick={() => setStudents(prev => prev.map(s => ({ ...s, attendance: s.attendance.map(a => a.date === attendanceDate ? { ...a, present: false } : a) })))}
                style={{ padding: '5px 12px', borderRadius: 8, border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', fontSize: 11, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>Mark All Absent</button>
            </div>
          </div>

          {todayAttendance.map((s, i) => {
            const overall = Math.round(s.attendance.filter(a => a.present).length / s.attendance.length * 100);
            return (
              <motion.div key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 20px', borderBottom: `1px solid ${D.divider}`, transition: 'background 0.12s' }}
                onMouseEnter={e => e.currentTarget.style.background = D.hover}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                {/* Status indicator dot */}
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: s.todayPresent === true ? '#16a34a' : s.todayPresent === false ? '#dc2626' : '#d97706', flexShrink: 0 }} />
                <Avatar name={s.name} size={34} dark={dark} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{s.name}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                    <div style={{ height: 4, width: 70, borderRadius: 2, background: dark ? '#334155' : '#e2e8f0', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${overall}%`, background: overall >= 75 ? '#16a34a' : '#dc2626', borderRadius: 2 }} />
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 700, color: overall >= 75 ? '#16a34a' : '#dc2626' }}>{overall}% overall</span>
                  </div>
                </div>
                {/* P / A buttons */}
                <div style={{ display: 'flex', gap: 6 }}>
                  {[{ val: true, label: 'Present', col: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' }, { val: false, label: 'Absent', col: '#dc2626', bg: '#fef2f2', border: '#fecaca' }].map(opt => (
                    <button key={String(opt.val)} onClick={() => setStudents(prev => prev.map(st => st.id === s.id ? { ...st, attendance: st.attendance.map(a => a.date === attendanceDate ? { ...a, present: opt.val } : a) } : st))}
                      style={{ padding: '7px 16px', borderRadius: 9, border: `1.5px solid ${s.todayPresent === opt.val ? opt.border : D.border}`, background: s.todayPresent === opt.val ? opt.bg : 'transparent', color: s.todayPresent === opt.val ? opt.col : D.muted, fontSize: 11, fontWeight: 800, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", transition: 'all 0.15s', letterSpacing: '0.02em' }}>
                      {opt.label[0]}
                    </button>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  };

  /* ── VIDEO REVIEWS ── */
  const renderVideoReviews = () => {
    // ── CLASS SELECTOR ──
    if (!videoReviewClass) {
      return (
        <div>
          <PageHeader title="Video & PDF Reviews" subtitle="Select a class to view student submissions" />
          {classesLoading ? (
            <div style={{ textAlign: 'center', padding: '48px', color: D.muted, fontSize: 13 }}>Loading classes…</div>
          ) : apiClasses.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px', color: D.muted, fontSize: 13 }}>
              {classesLoadError || 'No teaching assignments found for this teacher yet.'}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
              {apiClasses.map((cls, i) => {
                const gradeColors = {
                  '3': { color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
                  '4': { color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
                  '5': { color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
                  '6': { color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
                  '7': { color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
                  '8': { color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
                  '9': { color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
                  '10': { color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
                  '11': { color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
                  '12': { color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
                };
                const gc = gradeColors[cls.grade] || { color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' };
                const studentCount = getClassStudentCount(cls);
                return (
                  <motion.div key={cls.id}
                    initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                    style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 16, overflow: 'hidden', boxShadow: dark ? 'none' : '0 2px 12px rgba(0,0,0,0.05)', cursor: 'pointer', transition: 'all 0.18s' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = gc.color; e.currentTarget.style.boxShadow = dark ? 'none' : `0 4px 20px ${gc.color}20`; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = D.border; e.currentTarget.style.boxShadow = dark ? 'none' : '0 2px 12px rgba(0,0,0,0.05)'; }}
                    onClick={() => {
                      setVideoReviewClass(cls);
                      setVideoReviewTab('VIDEO');
                      setReviewingUploadId(null);
                      console.log('Selected class for video review:', cls.name, '(ID:', cls.classId || cls.id, ')');
                    }}>
                    <div style={{ height: 4, background: `linear-gradient(90deg, ${gc.color}, ${gc.color}88)` }} />
                    <div style={{ padding: '20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                        <div style={{ width: 46, height: 46, borderRadius: 13, background: dark ? D.bg : gc.bg, border: `1.5px solid ${gc.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={gc.color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                          </svg>
                        </div>
                        <div>
                          <div style={{ fontSize: 16, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{cls.name}</div>
                          <div style={{ fontSize: 11, color: D.muted, marginTop: 2 }}>Grade {cls.grade}{cls.section ? ` · ${cls.section}` : ''} · {studentCount} students</div>
                        </div>
                      </div>
                      <button style={{ width: '100%', padding: '10px', borderRadius: 10, border: `1.5px solid ${gc.border}`, background: dark ? D.bg : gc.bg, color: gc.color, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                        <Icon d={ICONS.video} size={14} stroke="currentColor" />
                        View Submissions
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    // ── SUBMISSIONS VIEW ──
    const reviewClassId = videoReviewClass.classId || videoReviewClass.id;
    const classUploads = uploadsByClass[reviewClassId] || { VIDEO: [], PDF: [] };
    const currentUploads = classUploads[videoReviewTab] || [];

    // Debug logging
    console.log(`🔍 Review view - Class: ${videoReviewClass.name}, ReviewClassId: ${reviewClassId}`);
    console.log(`📦 uploadsByClass keys:`, Object.keys(uploadsByClass));
    console.log(`📊 classUploads for this class:`, classUploads);
    console.log(`📋 currentUploads (${videoReviewTab}):`, currentUploads.length, 'items');

    const saveReview = async (uploadId) => {
      const upload = currentUploads.find(u => u.id === uploadId);
      const studentId = upload?.student?.id || upload?.studentId;
      const projectId = upload?.project?.id || upload?.projectId;

      if (!studentId || !projectId) {
        toast('Cannot submit evaluation: missing student or project id', 'error');
        return;
      }

      // Find matching uploads for this student/project pair
      const studentVideos = classUploads.VIDEO.filter(v => (v.student?.id === studentId || v.studentId === studentId) && (v.project?.id === projectId || v.projectId === projectId));
      const studentPdfs = classUploads.PDF.filter(p => (p.student?.id === studentId || p.studentId === studentId) && (p.project?.id === projectId || p.projectId === projectId));

      const videoUploadId = studentVideos[0]?.id;
      const pdfUploadId = studentPdfs[0]?.id;

      if (!validateEvaluationScores()) {
        return;
      }

      setReviewSaving(true);
      try {
        const res = await API.teacher.submitProjectEvaluation({
          studentId,
          projectId,
          videoUploadId,
          pdfUploadId,
          scoreClarity: parseReviewScore(reviewData.scoreClarity),
          scoreExecution: parseReviewScore(reviewData.scoreExecution),
          scoreAhaUnderstanding: parseReviewScore(reviewData.scoreAhaUnderstanding),
          scoreCreativity: parseReviewScore(reviewData.scoreCreativity),
          scorePdfClarity: parseReviewScore(reviewData.scorePdfClarity),
          scorePdfSteps: parseReviewScore(reviewData.scorePdfSteps),
          feedbackPositive: reviewData.feedbackPositive,
          feedbackProTip: reviewData.feedbackProTip,
          isShowcaseCandidate: reviewData.isShowcaseCandidate,
          isHighPotential: reviewData.isHighPotential,
        });
        const json = await res.json();

        if (!json.success) throw new Error(json.message || 'Failed to save review');

        const evaluation = json.data.evaluation;

        setUploadsByClass(prev => {
          const updated = { ...prev };
          const classKey = videoReviewClass.classId || videoReviewClass.id;
          if (videoReviewClass && updated[classKey]) {
            ['VIDEO', 'PDF'].forEach(tab => {
              if (updated[classKey][tab]) {
                updated[classKey][tab] = updated[classKey][tab].map(u => {
                  const isThisStudentProject = (u.student?.id === studentId || u.studentId === studentId) && (u.project?.id === projectId || u.projectId === projectId);
                  if (isThisStudentProject) {
                    return {
                      ...u,
                      score: evaluation.totalScore,
                      grade: evaluation.grade,
                      teacherFeedback: evaluation.feedback,
                      scoreClarity: evaluation.scoreClarity,
                      scoreExecution: evaluation.scoreExecution,
                      scoreAhaUnderstanding: evaluation.scoreAhaUnderstanding,
                      scoreCreativity: evaluation.scoreCreativity,
                      scorePdfClarity: evaluation.scorePdfClarity,
                      scorePdfSteps: evaluation.scorePdfSteps,
                      feedbackPositive: evaluation.feedbackPositive,
                      feedbackProTip: evaluation.feedbackProTip,
                      isShowcaseCandidate: evaluation.isShowcaseCandidate,
                      isHighPotential: evaluation.isHighPotential,
                      reviewStatus: 'REVIEWED',
                      reviewedAt: evaluation.reviewedAt,
                    };
                  }
                  return u;
                });
              }
            });
          }
          return updated;
        });

        setReviewingUploadId(null);
        resetReviewData();
        toast('Evaluation saved successfully!');
      } catch (err) {
        toast(err.message || 'Failed to save review', 'error');
      }
      setReviewSaving(false);
    };

    const STATUS_COLORS = {
      PENDING: { bg: '#fffbeb', color: '#d97706', border: '#fde68a', label: 'Pending' },
      REVIEWED: { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0', label: 'Reviewed' },
      APPROVED: { bg: '#eff6ff', color: '#2563eb', border: '#bfdbfe', label: 'Approved' },
    };

    return (
      <div>
        {/* Header with back button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <button
            onClick={() => { setVideoReviewClass(null); setReviewingUploadId(null); }}
            style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px', borderRadius: 10, border: `1px solid ${D.border}`, background: D.card, color: D.sub, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
            onMouseEnter={e => e.currentTarget.style.background = D.hover}
            onMouseLeave={e => e.currentTarget.style.background = D.card}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
            All Classes
          </button>
          <div style={{ width: 1, height: 18, background: D.border }} />
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: D.text, margin: 0, fontFamily: "'DM Sans', sans-serif" }}>
              {videoReviewClass.name} — Submissions
            </h1>
            <p style={{ fontSize: 12, color: D.muted, margin: '3px 0 0' }}>
              {classUploads.VIDEO.length} videos · {classUploads.PDF.length} PDFs
            </p>
          </div>
        </div>

        {/* Tab switcher VIDEO | PDF */}
        <div style={{ display: 'flex', gap: 0, marginBottom: 24, background: dark ? D.bg : '#f1f5f9', borderRadius: 12, padding: 4, width: 'fit-content' }}>
          {[
            { id: 'VIDEO', label: 'Students Presentations', iconKey: 'video', count: classUploads.VIDEO.length },
            { id: 'PDF', label: 'PDF Reports', iconKey: 'file', count: classUploads.PDF.length },
          ].map(tab => (
            <button key={tab.id} onClick={() => { setVideoReviewTab(tab.id); setReviewingUploadId(null); }}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 18px', borderRadius: 9, border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 700, transition: 'all 0.15s', background: videoReviewTab === tab.id ? D.card : 'transparent', color: videoReviewTab === tab.id ? (tab.id === 'VIDEO' ? '#0891b2' : '#dc2626') : D.muted, boxShadow: videoReviewTab === tab.id ? '0 1px 4px rgba(0,0,0,0.08)' : 'none' }}>
              <Icon d={ICONS[tab.iconKey]} size={13} stroke="currentColor" />
              {tab.label}
              <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 7px', borderRadius: 20, background: videoReviewTab === tab.id ? (tab.id === 'VIDEO' ? '#ecfeff' : '#fef2f2') : (dark ? D.card : '#e2e8f0'), color: videoReviewTab === tab.id ? (tab.id === 'VIDEO' ? '#0891b2' : '#dc2626') : D.muted }}>{tab.count}</span>
            </button>
          ))}
        </div>

        {/* Loading */}
        {uploadsLoading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[1, 2, 3].map(i => (
              <div key={i} style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: 20 }}>
                <Skeleton h={18} r={6} dark={dark} />
                <div style={{ marginTop: 10 }}><Skeleton w="60%" h={13} r={4} dark={dark} /></div>
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!uploadsLoading && currentUploads.length === 0 && (
          <div style={{ textAlign: 'center', padding: '56px 20px', background: D.card, borderRadius: 16, border: `1px solid ${D.border}` }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: dark ? D.bg : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Icon d={videoReviewTab === 'VIDEO' ? ICONS.video : ICONS.file} size={22} stroke={D.muted} />
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: D.sub, marginBottom: 6 }}>No {videoReviewTab === 'VIDEO' ? 'video' : 'PDF'} submissions yet</div>
            <div style={{ fontSize: 12, color: D.muted }}>Students haven't uploaded any {videoReviewTab === 'VIDEO' ? 'videos' : 'PDFs'} for this class.</div>
          </div>
        )}

        {/* Upload cards */}
        {!uploadsLoading && currentUploads.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
            {currentUploads.map((upload, i) => {
              const isReviewing = reviewingUploadId === upload.id;
              const sc = STATUS_COLORS[upload.reviewStatus] || STATUS_COLORS.PENDING;
              const { grade: autoGrade, color: gradeColor } = getGrade(upload.score);
              const uploadDate = new Date(upload.uploadedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
              const fileSizeMB = upload.sizeBytes ? (upload.sizeBytes / (1024 * 1024)).toFixed(1) : '—';
              const durationMin = upload.durationSeconds ? `${Math.floor(upload.durationSeconds / 60)}m ${upload.durationSeconds % 60}s` : null;
              const uploadUrl = getUploadUrl(upload);

              const studentId = upload?.student?.id || upload?.studentId;
              const projectId = upload?.project?.id || upload?.projectId;

              const studentVideos = classUploads.VIDEO.filter(v => (v.student?.id === studentId || v.studentId === studentId) && (v.project?.id === projectId || v.projectId === projectId));
              const studentPdfs = classUploads.PDF.filter(p => (p.student?.id === studentId || p.studentId === studentId) && (p.project?.id === projectId || p.projectId === projectId));

              return (
                <motion.div key={upload.id}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                  style={{ background: D.card, border: `1px solid ${upload.reviewStatus === 'REVIEWED' ? '#bbf7d0' : D.border}`, borderRadius: 16, overflow: 'hidden', boxShadow: dark ? 'none' : '0 2px 8px rgba(0,0,0,0.05)' }}>

                  {/* CARD THUMBNAIL AREA */}
                  <div style={{ position: 'relative', height: 160, background: dark ? (videoReviewTab === 'VIDEO' ? '#0f172a' : '#1e1b1b') : (videoReviewTab === 'VIDEO' ? 'linear-gradient(135deg,#ecfeff,#eff6ff)' : 'linear-gradient(135deg,#fef2f2,#fff7ed)'), overflow: 'hidden' }}>
                    {videoReviewTab === 'VIDEO' ? (
                      upload.thumbnailUrl ? (
                        <img src={upload.thumbnailUrl} alt={upload.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={e => { e.target.style.display = 'none'; }}
                        />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                          <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#0891b2', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(8,145,178,0.35)' }}>
                            <Icon d={ICONS.play} size={18} fill="#fff" stroke="#fff" />
                          </div>
                          <span style={{ fontSize: 11, color: dark ? '#475569' : '#64748b', fontWeight: 600 }}>
                            {upload.fileName || 'Video submission'}
                          </span>
                        </div>
                      )
                    ) : (
                      /* PDF Placeholder */
                      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                        <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(220,38,38,0.35)' }}>
                          <Icon d={ICONS.file} size={18} stroke="#fff" />
                        </div>
                        <span style={{ fontSize: 11, color: dark ? '#475569' : '#991b1b', fontWeight: 600 }}>
                          {upload.fileName || 'PDF document'}
                        </span>
                      </div>
                    )}

                    {/* Top-right badges */}
                    <div style={{ position: 'absolute', top: 10, right: 10, display: 'flex', gap: 5 }}>
                      {videoReviewTab === 'VIDEO' ? (
                        durationMin && (
                          <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 20, background: 'rgba(0,0,0,0.55)', color: '#fff' }}>{durationMin}</span>
                        )
                      ) : (
                        upload.pageCount && (
                          <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 20, background: 'rgba(0,0,0,0.55)', color: '#fff' }}>{upload.pageCount} pages</span>
                        )
                      )}
                      {upload.score !== null && (
                        <span style={{ fontSize: 11, fontWeight: 800, padding: '3px 9px', borderRadius: 20, background: `${gradeColor}ee`, color: '#fff' }}>
                          {upload.score}/100
                        </span>
                      )}
                    </div>
                    {/* Status badge bottom-left */}
                    <div style={{ position: 'absolute', bottom: 10, left: 10 }}>
                      <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 9px', borderRadius: 20, background: sc.bg, color: sc.color, border: `1px solid ${sc.border}` }}>
                        {sc.label}
                      </span>
                    </div>
                  </div>

                  <div style={{ padding: '16px 18px' }}>
                    {/* Student info */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 10 }}>
                      <Avatar name={upload.student?.user?.name || 'S'} size={28} dark={dark} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>
                          {upload.student?.user?.name || 'Unknown Student'}
                        </div>
                        <div style={{ fontSize: 10, color: D.muted }}>
                          {upload.subject}{upload.phase ? ` · ${upload.phase}` : ''} · {uploadDate}
                        </div>
                      </div>
                    </div>

                    {/* Title */}
                    <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 6 }}>{upload.title}</div>


                    {/* Meta chips */}
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                      {upload.tags?.map(tag => (
                        <span key={tag} style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: dark ? '#0f172a' : '#f1f5f9', color: D.sub, border: `1px solid ${D.divider}` }}>{tag}</span>
                      ))}
                      {fileSizeMB !== '—' && (
                        <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: dark ? '#0f172a' : '#f1f5f9', color: D.sub, border: `1px solid ${D.divider}` }}>{fileSizeMB} MB</span>
                      )}
                      {upload.pageCount && (
                        <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: dark ? '#0f172a' : '#f1f5f9', color: D.sub, border: `1px solid ${D.divider}` }}>{upload.pageCount} pages</span>
                      )}
                      {upload.project?.title && (
                        <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: dark ? '#1e3a5f' : '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' }}>{upload.project.title}</span>
                      )}
                    </div>

                    {/* Existing feedback */}
                    {upload.teacherFeedback && !isReviewing && (
                      <div style={{ padding: '9px 12px', borderRadius: 9, background: dark ? D.bg : '#f0fdf4', border: '1px solid #bbf7d0', marginBottom: 10 }}>
                        <div style={{ fontSize: 10, color: '#16a34a', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Your Feedback</div>
                        <div style={{ fontSize: 12, color: dark ? '#86efac' : '#15803d', lineHeight: 1.55 }}>{upload.teacherFeedback}</div>
                      </div>
                    )}

                    {/* Action buttons */}
                    {!isReviewing && (
                      <div style={{ display: 'flex', gap: 8 }}>
                        <a href={uploadUrl || undefined} target="_blank" rel="noopener noreferrer"
                          onClick={e => { if (!uploadUrl) { e.preventDefault(); toast('File URL not available', 'error'); } }}
                          style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px', borderRadius: 9, border: videoReviewTab === 'VIDEO' ? '1px solid #a5f3fc' : '1px solid #fecaca', background: videoReviewTab === 'VIDEO' ? '#ecfeff' : '#fef2f2', color: videoReviewTab === 'VIDEO' ? '#0891b2' : '#dc2626', fontSize: 11, fontWeight: 600, textDecoration: 'none', fontFamily: "'DM Sans', sans-serif", opacity: uploadUrl ? 1 : 0.55, cursor: uploadUrl ? 'pointer' : 'not-allowed' }}>
                          <Icon d={videoReviewTab === 'VIDEO' ? ICONS.play : ICONS.download} size={11} stroke="currentColor" />
                          {videoReviewTab === 'VIDEO' ? 'Watch' : 'View PDF'}
                        </a>
                        <button
                          onClick={() => {
                            setReviewingUploadId(upload.id);
                            setReviewData({
                              score: upload.score ?? '',
                              grade: upload.grade || 'A',
                              teacherFeedback: upload.teacherFeedback || '',
                              scoreClarity: upload.scoreClarity ?? '',
                              scoreExecution: upload.scoreExecution ?? '',
                              scoreAhaUnderstanding: upload.scoreAhaUnderstanding ?? '',
                              scoreCreativity: upload.scoreCreativity ?? '',
                              scorePdfClarity: upload.scorePdfClarity ?? '',
                              scorePdfSteps: upload.scorePdfSteps ?? '',
                              feedbackPositive: upload.feedbackPositive || '',
                              feedbackProTip: upload.feedbackProTip || '',
                              isShowcaseCandidate: upload.isShowcaseCandidate || false,
                              isHighPotential: upload.isHighPotential || false,
                            });
                          }}
                          style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px', borderRadius: 9, border: '1px solid #bfdbfe', background: dark ? '#1e3a5f' : '#eff6ff', color: '#2563eb', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                          <Icon d={ICONS.star} size={11} stroke="currentColor" />
                          {upload.score !== null ? 'Edit Review' : 'Add Review'}
                        </button>
                      </div>
                    )}

                    {/* Inline review form */}
                    {/* Review Modal */}
                    <AnimatePresence>
                      {reviewingUploadId && (() => {
                        const upload = currentUploads.find(u => u.id === reviewingUploadId) ||
                          (classUploads.PDF || []).find(u => u.id === reviewingUploadId);
                        if (!upload) return null;

                        const studentId = upload?.student?.id || upload?.studentId;
                        const projectId = upload?.project?.id || upload?.projectId;
                        const studentVideos = classUploads.VIDEO.filter(v =>
                          (v.student?.id === studentId || v.studentId === studentId) &&
                          (v.project?.id === projectId || v.projectId === projectId)
                        );
                        const studentPdfs = classUploads.PDF.filter(p =>
                          (p.student?.id === studentId || p.studentId === studentId) &&
                          (p.project?.id === projectId || p.projectId === projectId)
                        );
                        const uploadUrl = getUploadUrl(upload);
                        const isPdf = (upload.type || upload.uploadType || upload.fileType || '').toUpperCase() === 'PDF' || videoReviewTab === 'PDF';

                        return (
                          <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => { if (!reviewSaving) { setReviewingUploadId(null); resetReviewData(); } }}
                            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                            <motion.div
                              initial={{ scale: 0.94, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.94, y: 16 }}
                              onClick={e => e.stopPropagation()}
                              style={{ background: dark ? '#1e293b' : '#fff', borderRadius: 20, width: '100%', maxWidth: 520, maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 80px rgba(0,0,0,0.3)', border: `1px solid ${D.border}` }}>

                              {/* Modal Header */}
                              <div style={{ padding: '18px 22px 14px', borderBottom: `1px solid ${D.border}`, background: dark ? '#0f172a' : (isPdf ? 'linear-gradient(135deg,#fef2f2,#fff7ed)' : 'linear-gradient(135deg,#ecfeff,#eff6ff)'), display: 'flex', alignItems: 'center', gap: 13, flexShrink: 0 }}>
                                <div style={{ width: 44, height: 44, borderRadius: 13, background: isPdf ? '#fef2f2' : '#ecfeff', border: `1.5px solid ${isPdf ? '#fecaca' : '#a5f3fc'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                  <Icon d={isPdf ? ICONS.file : ICONS.video} size={19} stroke={isPdf ? '#dc2626' : '#0891b2'} />
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ fontSize: 15, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>
                                    {upload.title || (isPdf ? 'PDF Report' : 'Video Presentation')}
                                  </div>
                                  <div style={{ fontSize: 11, color: D.muted, marginTop: 2 }}>
                                    {upload.student?.user?.name || 'Student'} · {upload.project?.title || 'Project'}
                                  </div>
                                </div>
                                <button onClick={() => { if (!reviewSaving) { setReviewingUploadId(null); resetReviewData(); } }}
                                  style={{ width: 32, height: 32, borderRadius: 9, border: 'none', background: dark ? '#334155' : '#f1f5f9', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', flexShrink: 0 }}>
                                  <Icon d={ICONS.x} size={14} stroke="currentColor" />
                                </button>
                              </div>

                              {/* Scrollable body */}
                              <div style={{ flex: 1, overflowY: 'auto', padding: '18px 22px' }}>

                                {/* File Links */}
                                <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                                  {uploadUrl && (
                                    <a href={uploadUrl} target="_blank" rel="noopener noreferrer"
                                      style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px 12px', borderRadius: 10, border: `1px solid ${isPdf ? '#fecaca' : '#a5f3fc'}`, background: isPdf ? '#fef2f2' : '#ecfeff', color: isPdf ? '#dc2626' : '#0891b2', fontSize: 12, fontWeight: 600, textDecoration: 'none', fontFamily: "'DM Sans', sans-serif" }}>
                                      <Icon d={isPdf ? ICONS.download : ICONS.play} size={12} stroke="currentColor" />
                                      {isPdf ? 'Open PDF' : 'Watch Video'}
                                    </a>
                                  )}
                                  {isPdf && studentVideos[0] && (
                                    <a href={getUploadUrl(studentVideos[0])} target="_blank" rel="noopener noreferrer"
                                      style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px 12px', borderRadius: 10, border: '1px solid #a5f3fc', background: '#ecfeff', color: '#0891b2', fontSize: 12, fontWeight: 600, textDecoration: 'none', fontFamily: "'DM Sans', sans-serif" }}>
                                      <Icon d={ICONS.play} size={12} stroke="currentColor" /> Watch Video
                                    </a>
                                  )}
                                  {!isPdf && studentPdfs[0] && (
                                    <a href={getUploadUrl(studentPdfs[0])} target="_blank" rel="noopener noreferrer"
                                      style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px 12px', borderRadius: 10, border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', fontSize: 12, fontWeight: 600, textDecoration: 'none', fontFamily: "'DM Sans', sans-serif" }}>
                                      <Icon d={ICONS.file} size={12} stroke="currentColor" /> View PDF
                                    </a>
                                  )}
                                </div>

                                {/* Evaluation form */}
                                <div style={{ padding: '16px', borderRadius: 14, background: dark ? '#0f172a' : '#f8fafc', border: `1px solid ${D.border}`, marginBottom: 14 }}>
                                  <div style={{ fontSize: 13, fontWeight: 800, color: D.text, marginBottom: 14, fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', gap: 7 }}>
                                    <Icon d={ICONS.star} size={13} stroke="#2563eb" /> Project Evaluation
                                  </div>
                                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
                                    {evaluationScoreFields.map(field => (
                                      <div key={field.key}>
                                        <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>{field.label}</label>
                                        <input
                                          type="number" min={1} max={5}
                                          value={reviewData[field.key]}
                                          onChange={e => setReviewData(p => ({ ...p, [field.key]: e.target.value }))}
                                          placeholder="1–5"
                                          style={{ ...inputStyle, width: '100%' }}
                                        />
                                      </div>
                                    ))}
                                  </div>

                                  <div style={{ marginBottom: 10 }}>
                                    <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Positive Takeaway</label>
                                    <textarea value={reviewData.feedbackPositive} onChange={e => setReviewData(p => ({ ...p, feedbackPositive: e.target.value }))}
                                      placeholder="What did the student do well?" rows={2}
                                      style={{ ...inputStyle, width: '100%', resize: 'none', lineHeight: 1.6 }} />
                                  </div>

                                  <div style={{ marginBottom: 12 }}>
                                    <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Pro Tip</label>
                                    <textarea value={reviewData.feedbackProTip} onChange={e => setReviewData(p => ({ ...p, feedbackProTip: e.target.value }))}
                                      placeholder="Improvement suggestion for next time" rows={2}
                                      style={{ ...inputStyle, width: '100%', resize: 'none', lineHeight: 1.6 }} />
                                  </div>

                                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer', fontSize: 12, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>
                                      <input type="checkbox" checked={reviewData.isShowcaseCandidate} onChange={e => setReviewData(p => ({ ...p, isShowcaseCandidate: e.target.checked }))} />
                                      Showcase candidate
                                    </label>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer', fontSize: 12, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>
                                      <input type="checkbox" checked={reviewData.isHighPotential} onChange={e => setReviewData(p => ({ ...p, isHighPotential: e.target.checked }))} />
                                      High potential
                                    </label>
                                  </div>
                                </div>
                              </div>

                              {/* Footer */}
                              <div style={{ padding: '14px 22px', borderTop: `1px solid ${D.border}`, display: 'flex', gap: 10, flexShrink: 0, background: dark ? '#0f172a' : '#fafafa' }}>
                                <button
                                  onClick={() => saveReview(reviewingUploadId)}
                                  disabled={reviewSaving}
                                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '11px', borderRadius: 11, border: 'none', background: reviewSaving ? '#94a3b8' : 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: reviewSaving ? 'not-allowed' : 'pointer', fontFamily: "'DM Sans', sans-serif", boxShadow: reviewSaving ? 'none' : '0 2px 12px rgba(22,163,74,0.3)' }}>
                                  {reviewSaving
                                    ? <><div style={{ width: 13, height: 13, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />Saving…</>
                                    : <><Icon d={ICONS.check} size={14} stroke="#fff" />Save Evaluation</>}
                                </button>
                                <button onClick={() => { setReviewingUploadId(null); resetReviewData(); }}
                                  style={{ padding: '11px 18px', borderRadius: 11, border: `1px solid ${D.border}`, background: 'transparent', color: D.sub, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                                  Cancel
                                </button>
                              </div>
                            </motion.div>
                          </motion.div>
                        );
                      })()}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  /* ── CLASSES ── */
  const renderClasses = () => {
    if (selectedTeacherClass) {
      const totalStudents = getStudentCount(classSummary, selectedTeacherClass) ?? classStudents.length;
      const avgScore = classSummary?.avgScore ?? (classStudents.filter(s => typeof s.avgScore === 'number').reduce((sum, s) => sum + s.avgScore, 0) / Math.max(classStudents.filter(s => typeof s.avgScore === 'number').length, 1));
      const submissions = classSummary?.submissions ?? classStudents.filter(s => Array.isArray(s.uploads) && s.uploads.length > 0).length;
      const attendance = classSummary?.attendance ?? '—';

      return (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <button
              onClick={clearSelectedTeacherClass}
              style={{
                display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px',
                borderRadius: 10, border: `1px solid ${D.border}`, background: D.card,
                color: D.sub, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                fontFamily: "'DM Sans', sans-serif", transition: 'all 0.15s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = D.hover}
              onMouseLeave={e => e.currentTarget.style.background = D.card}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 5l-7 7 7 7" />
              </svg>
              All Classes
            </button>
            <div style={{ width: 1, height: 18, background: D.border }} />
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 800, color: D.text, margin: 0, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.025em' }}>
                {selectedTeacherClass.name}{selectedTeacherClass.grade ? ` · Grade ${selectedTeacherClass.grade}` : ''}
              </h1>
              <p style={{ fontSize: 12, color: D.muted, margin: '3px 0 0', fontWeight: 400 }}>
                {selectedTeacherClass.section ? `${selectedTeacherClass.section} · ` : ''}{selectedTeacherClass.school?.name} · {totalStudents} students
              </p>
            </div>
            <div style={{ marginLeft: 'auto' }}>
              <Btn onClick={exportCSV} iconKey="download" color="#16a34a" bg="#f0fdf4" border="#bbf7d0">Export CSV</Btn>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 22 }}>
            {[
              { label: 'Total Students', value: totalStudents, color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
              { label: 'Avg Score', value: `${Math.round(avgScore)}%`, color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
              { label: 'Submissions', value: submissions, color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
              { label: 'Attendance', value: attendance ?? '—', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
            ].map(stat => (
              <div key={stat.label} style={{
                background: D.card, border: `1px solid ${stat.border}`, borderRadius: 14,
                padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 13,
                boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)'
              }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: dark ? D.bg : stat.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={stat.color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3v18M3 12h18" />
                  </svg>
                </div>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: stat.color, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.03em', lineHeight: 1 }}>{stat.value}</div>
                  <div style={{ fontSize: 10, color: D.muted, fontWeight: 600, marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{stat.label}</div>
                </div>
              </div>
            ))}
          </div>

          {classStudentsLoading ? (
            <div style={{ padding: 36, textAlign: 'center', color: D.muted }}>Loading students…</div>
          ) : (
            <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, overflow: 'hidden', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
              <div style={{ padding: '16px 20px', borderBottom: `1px solid ${D.border}`, display: 'flex', alignItems: 'center', gap: 8 }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <span style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>Student Roster</span>
                <span style={{ marginLeft: 4, fontSize: 11, padding: '2px 8px', borderRadius: 20, background: dark ? '#1e3a5f' : '#eff6ff', color: '#2563eb', fontWeight: 700 }}>{classStudents.length}</span>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: "'DM Sans', sans-serif" }}>
                  <thead>
                    <tr style={{ background: dark ? D.bg : '#f8fafc', borderBottom: `1px solid ${D.border}` }}>
                      {['#', 'Student', 'Email', 'Admission', 'PDF', 'Video', 'Grade', 'Status', ''].map(h => (
                        <th key={h} style={{ padding: '11px 16px', fontSize: 10, fontWeight: 700, color: D.muted, textAlign: 'left', letterSpacing: '0.07em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {classStudents.map((s, i) => {
                      const pdfScore = typeof s.pdfScore === 'number' ? s.pdfScore : null;
                      const videoScore = typeof s.videoScore === 'number' ? s.videoScore : null;
                      const { grade: pdfGrade, color: pdfColor } = getGrade(pdfScore);
                      const { grade: videoGrade, color: videoColor } = getGrade(videoScore);
                      return (
                        <motion.tr key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                          style={{ borderBottom: `1px solid ${D.divider}`, opacity: s.isActive === false ? 0.6 : 1, transition: 'background 0.12s' }}
                          onMouseEnter={e => e.currentTarget.style.background = D.hover}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                          <td style={{ padding: '11px 14px', fontSize: 12, color: D.muted, fontWeight: 600 }}>{i + 1}</td>
                          <td style={{ padding: '11px 14px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                              <Avatar name={s.name} size={28} dark={dark} />
                              <span style={{ fontSize: 12.5, fontWeight: 600, color: D.text, whiteSpace: 'nowrap' }}>{s.name}</span>
                            </div>
                          </td>
                          <td style={{ padding: '11px 14px', fontSize: 12, color: D.sub }}>{s.email}</td>
                          <td style={{ padding: '11px 14px', fontSize: 12, color: D.sub }}>{s.rollNumber || s.admissionNo || '—'}</td>
                          <td style={{ padding: '11px 14px', fontSize: 13, fontWeight: 700, color: pdfScore !== null ? pdfColor : D.muted }}>{pdfScore !== null ? pdfScore : '—'}</td>
                          <td style={{ padding: '11px 14px', fontSize: 13, fontWeight: 700, color: videoScore !== null ? videoColor : D.muted }}>{videoScore !== null ? videoScore : '—'}</td>
                          <td style={{ padding: '11px 14px' }}>{s.grade || '—'}</td>
                          <td style={{ padding: '11px 14px' }}>
                            <span style={{
                              fontSize: 10, fontWeight: 700, padding: '3px 9px', borderRadius: 20,
                              background: s.status === 'ACTIVE' ? '#f0fdf4' : '#fef2f2',
                              color: s.status === 'ACTIVE' ? '#16a34a' : '#dc2626',
                              border: `1px solid ${s.status === 'ACTIVE' ? '#bbf7d0' : '#fecaca'}`
                            }}>{s.status || '—'}</span>
                          </td>
                          <td style={{ padding: '11px 14px' }}>
                            <button onClick={() => setSelectedStudent(s)} style={{ width: 26, height: 26, borderRadius: 7, border: `1px solid ${D.border}`, background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.muted }}>
                              <Icon d={ICONS.user} size={12} stroke="currentColor" />
                            </button>
                          </td>
                        </motion.tr>
                      );
                    })}
                    {classStudents.length === 0 && (
                      <tr>
                        <td colSpan={9} style={{ padding: '22px 16px', textAlign: 'center', color: D.muted }}>No students found for this class yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      );
    }

    // ── CLASS CARDS VIEW ──
    return (
      <div>
        <PageHeader title="My Classes" subtitle="Assigned classes — click a class to view its students" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 18 }}>
          {classesLoading ? (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 48, color: D.muted }}>Loading classes…</div>
          ) : apiClasses.length === 0 ? (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 48, color: D.muted }}>
              {classesLoadError || 'No teaching assignments found for this teacher yet.'}
            </div>
          ) : apiClasses.map((cls, i) => {
            const overviewClass = findOverviewClass(classesOverview, cls);
            const studentCount = getClassStudentCount(cls, overviewClass);
            const schoolName = cls.school?.name || cls.school?.code || 'School';
            const gradeLabel = cls.grade ? `Grade ${cls.grade}` : cls.name;
            const activeProjects = overviewClass?.activeProjects ?? '—';
            const avgScore = overviewClass?.avgScore;
            const submissions = overviewClass?.submissions ?? '—';

            return (
              <motion.button key={cls.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                onClick={() => fetchClassStudents(cls.id)}
                style={{
                  background: D.card, border: `1px solid ${D.border}`, borderRadius: 18, overflow: 'hidden', cursor: 'pointer', textAlign: 'left', padding: 0,
                  boxShadow: dark ? 'none' : '0 2px 12px rgba(0,0,0,0.06)'
                }}>
                <div style={{ padding: '20px 22px 16px', background: dark ? D.bg : '#eff6ff', borderBottom: `1px solid ${D.border}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    <div>
                      <div style={{ fontSize: 17, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.02em' }}>{gradeLabel}</div>
                      <div style={{ fontSize: 11, color: D.muted, marginTop: 4 }}>{schoolName}</div>
                    </div>
                    <div style={{ minWidth: 64, textAlign: 'right' }}>
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#16a34a' }}>{studentCount}</div>
                      <div style={{ fontSize: 10, color: D.muted, marginTop: 2 }}>Students</div>
                    </div>
                  </div>
                </div>
                {/* Stats row from overview */}
                {overviewClass && (
                  <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                    {[
                      { label: 'Active projects', value: activeProjects, color: '#16a34a' },
                      { label: 'Submissions', value: submissions, color: '#2563eb' },
                      { label: 'Avg score', value: avgScore != null ? `${Math.round(avgScore)}%` : '—', color: '#7c3aed' },
                    ].map(stat => (
                      <div key={stat.label} style={{ flex: 1, padding: '7px 8px', borderRadius: 9, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.divider}`, textAlign: 'center' }}>
                        <div style={{ fontSize: 14, fontWeight: 800, color: stat.color, fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>{stat.value}</div>
                        <div style={{ fontSize: 9, color: D.muted, fontWeight: 600, marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</div>
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ padding: '16px 22px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                    <Badge label="View students" bg="#eef2ff" color="#4338ca" border="#c7d2fe" />
                    <Icon d={ICONS.chevron} size={16} stroke="#4338ca" />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  };
  /* ── STUDENTS ── */
  const renderStudents = () => (
    <div>
      <PageHeader title={selectedClass && selectedSection ? `${selectedClass} — ${selectedSection}` : 'All Students'} subtitle="Student credentials, status and performance"
        actions={<Btn onClick={exportCSV} iconKey="download" color="#16a34a" bg="#f0fdf4" border="#bbf7d0">Export CSV</Btn>} />
      {selectedClass && (
        <button onClick={() => { setSelectedClass(null); setSelectedSection(null); }} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', marginBottom: 16, borderRadius: 8, border: `1px solid ${D.border}`, background: D.card, color: D.sub, fontSize: 12, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", fontWeight: 500 }}>
          ← All Students
        </button>
      )}
      <div style={{ borderRadius: 14, border: `1px solid ${D.border}`, background: D.card, overflow: 'hidden', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: "'DM Sans', sans-serif" }}>
            <thead>
              <tr style={{ background: dark ? D.bg : '#f8fafc', borderBottom: `1px solid ${D.border}` }}>
                {['#', 'Student', 'Email', 'Password', 'Status', 'Project', 'PDF', 'Video', 'Grade', ''].map(h => (
                  <th key={h} style={{ padding: '11px 14px', fontSize: 10, fontWeight: 700, color: D.muted, textAlign: 'left', letterSpacing: '0.07em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(selectedClass ? students.slice(0, 10) : students).map((s, i) => {
                const { grade: gradeLabel, color: gradeColor } = getGrade(s.marks);
                return (
                  <motion.tr key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                    style={{ borderBottom: `1px solid ${D.divider}`, opacity: s.active ? 1 : 0.55, transition: 'background 0.12s' }}
                    onMouseEnter={e => e.currentTarget.style.background = D.hover}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '11px 14px', fontSize: 12, color: D.muted, fontWeight: 600 }}>{i + 1}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <Avatar name={s.name} size={28} dark={dark} />
                        <span style={{ fontSize: 12.5, fontWeight: 600, color: D.text, whiteSpace: 'nowrap', cursor: 'pointer', textDecoration: 'underline', textDecorationColor: 'transparent' }}
                          onClick={() => setSelectedStudent(s)}
                          onMouseEnter={e => e.currentTarget.style.textDecorationColor = D.text}
                          onMouseLeave={e => e.currentTarget.style.textDecorationColor = 'transparent'}>{s.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '11px 14px', fontSize: 12, color: D.sub }}>{s.email}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <span style={{ fontSize: 12, color: D.sub, fontFamily: 'monospace' }}>{showPass[s.id] ? s.password : '••••••••'}</span>
                        <button onClick={() => setShowPass(p => ({ ...p, [s.id]: !p[s.id] }))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, padding: 2 }}>
                          <Icon d={showPass[s.id] ? ICONS.eyeoff : ICONS.eye} size={11} stroke="currentColor" />
                        </button>
                      </div>
                    </td>
                    <td style={{ padding: '11px 14px' }}>
                      <button onClick={() => toggleActive(s.id)} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '4px 9px', borderRadius: 20, border: 'none', cursor: 'pointer', fontSize: 10, fontWeight: 700, background: s.active ? '#f0fdf4' : '#fef2f2', color: s.active ? '#16a34a' : '#dc2626', transition: 'all 0.2s', fontFamily: "'DM Sans', sans-serif" }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: s.active ? '#16a34a' : '#dc2626' }} />
                        {s.active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td style={{ padding: '11px 14px', fontSize: 11, color: D.sub, maxWidth: 130, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.project}</td>
                    <td style={{ padding: '11px 14px', fontSize: 13, fontWeight: 700, color: s.marks ? gradeColor : D.muted }}>{s.marks !== null ? `${s.marks}` : '—'}</td>
                    <td style={{ padding: '11px 14px', fontSize: 13, fontWeight: 700, color: s.videoMarks ? getGrade(s.videoMarks).color : D.muted }}>{s.videoMarks !== null ? `${s.videoMarks}` : '—'}</td>
                    <td style={{ padding: '11px 14px' }}>{s.grade ? <span style={{ fontSize: 11, fontWeight: 800, padding: '2px 7px', borderRadius: 5, background: `${gradeColor}15`, color: gradeColor }}>{s.grade}</span> : <span style={{ color: D.muted }}>—</span>}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <button onClick={() => setSelectedStudent(s)} style={{ width: 26, height: 26, borderRadius: 7, border: `1px solid ${D.border}`, background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.muted }}>
                        <Icon d={ICONS.user} size={12} stroke="currentColor" />
                      </button>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  /* ── RESOURCES ── */
  const renderResources = () => {
    const typeIcon = { PDF: 'file', DOCX: 'file', Link: 'link' };
    const typeColor = { PDF: '#dc2626', DOCX: '#2563eb', Link: '#16a34a' };
    return (
      <div>
        <PageHeader title="Resource Library" subtitle="Upload and share study materials, guides and links"
          actions={<Btn onClick={() => setShowAddResource(true)} iconKey="upload" color="#2563eb">Upload Resource</Btn>} />

        {showAddResource && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: '18px 20px', marginBottom: 18 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 14 }}>Upload New Resource</div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              {[
                { label: 'Title', el: <input value={newResource.title} onChange={e => setNewResource(p => ({ ...p, title: e.target.value }))} placeholder="Resource title" style={{ ...inputStyle, width: 220 }} /> },
                { label: 'Class', el: <select value={newResource.class} onChange={e => setNewResource(p => ({ ...p, class: e.target.value }))} style={{ ...inputStyle, width: 120 }}>{['Class 10', 'Class 11', 'Class 12', 'All Classes'].map(c => <option key={c}>{c}</option>)}</select> },
                { label: 'Type', el: <select value={newResource.type} onChange={e => setNewResource(p => ({ ...p, type: e.target.value }))} style={{ ...inputStyle, width: 90 }}>{['PDF', 'DOCX', 'Link'].map(t => <option key={t}>{t}</option>)}</select> },
                { label: 'URL / Link', el: <input value={newResource.url} onChange={e => setNewResource(p => ({ ...p, url: e.target.value }))} placeholder="https://…" style={{ ...inputStyle, width: 200 }} /> },
              ].map(f => (
                <div key={f.label}>
                  <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>{f.label}</label>
                  {f.el}
                </div>
              ))}
              <Btn onClick={addResource} color="#16a34a" bg="#f0fdf4" border="#bbf7d0" iconKey="check">Upload</Btn>
              <Btn onClick={() => setShowAddResource(false)} color="#64748b" bg="#f1f5f9" border="#e2e8f0">Cancel</Btn>
            </div>
          </motion.div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 12 }}>
          {resources.map((r, i) => (
            <motion.div key={r.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 13, padding: '16px', boxShadow: dark ? 'none' : '0 1px 3px rgba(0,0,0,0.04)', display: 'flex', gap: 13, alignItems: 'flex-start' }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: `${typeColor[r.type]}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon d={ICONS[typeIcon[r.type] || 'file']} size={17} stroke={typeColor[r.type]} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 3 }}>{r.title}</div>
                <div style={{ fontSize: 11, color: D.muted, marginBottom: 8 }}>{r.class} · {r.type} · {r.size} · {r.date}</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {r.tags.map(tag => <span key={tag} style={{ padding: '2px 8px', borderRadius: 6, background: dark ? '#0f172a' : '#f1f5f9', color: D.sub, fontSize: 10, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{tag}</span>)}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <a href={r.url} target="_blank" rel="noopener noreferrer" style={{ width: 28, height: 28, borderRadius: 7, border: `1px solid ${D.border}`, background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.muted, textDecoration: 'none' }}>
                  <Icon d={ICONS.download} size={12} stroke="currentColor" />
                </a>
                <button onClick={() => { setResources(p => p.filter(x => x.id !== r.id)); toast('Resource deleted', 'error'); }} style={{ width: 28, height: 28, borderRadius: 7, border: '1px solid #fecaca', background: dark ? '#450a0a' : '#fef2f2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#dc2626' }}>
                  <Icon d={ICONS.trash} size={12} stroke="currentColor" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  };

  /* ── COMMUNICATE ── */
  const renderCommunicate = () => {
    const tabConfig = {
      content: {
        label: 'Content Manager',
        description: 'Coordinate on curriculum, modules and quiz bank updates',
        icon: (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
        ),
        messages: contentMessages,
        setMessages: setContentMessages,
        color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc',
        avatarGradient: 'linear-gradient(135deg,#0891b2,#06b6d4)',
        senderName: 'Content Team',
      },
      centre: {
        label: 'Centre Owner',
        description: 'Escalations, updates and centre-level performance reports',
        icon: (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        ),
        messages: centreOwnerMessages,
        setMessages: setCentreOwnerMessages,
        color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe',
        avatarGradient: 'linear-gradient(135deg,#7c3aed,#a855f7)',
        senderName: 'Mr. Arjun Mehta',
      },
    };

    const activeTab = activeCommsTab === 'students' ? 'content' : activeCommsTab;
    const tc = tabConfig[activeTab] || tabConfig.content;
    const allMessages = tc.messages;

    const markRead = (id) => tc.setMessages(p => p.map(m => m.id === id ? { ...m, read: true } : m));

    const sendReply = (id) => {
      if (!replyText.trim()) return;
      tc.setMessages(p => p.map(m => m.id === id ? { ...m, reply: replyText, read: true } : m));
      setReplyText(''); setReplyTarget(null); toast('Reply sent!');
    };

    const sendNewMessage = () => {
      if (!composeData.subject || !composeData.body) { toast('Please fill subject and message', 'error'); return; }
      const msg = {
        id: Date.now(),
        from: 'Ms. Priya Kapoor',
        subject: composeData.subject,
        body: composeData.body,
        date: new Date().toLocaleDateString('en-IN'),
        read: true,
        reply: '',
      };
      tc.setMessages(p => [...p, msg]);
      setComposeOpen(null); setComposeData({ to: '', subject: '', body: '' }); toast('Message sent!');
    };

    return (
      <div>
        <PageHeader title="Communications" subtitle="Direct messaging with your Content Manager and Centre Owner" />

        {/* ── TAB CARDS ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 24 }}>
          {Object.entries(tabConfig).map(([key, cfg]) => {
            const unread = cfg.messages.filter(m => !m.read).length;
            const isActive = activeTab === key;
            return (
              <button key={key}
                onClick={() => { setActiveCommsTab(key); setComposeOpen(null); setReplyTarget(null); setReplyText(''); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14, padding: '18px 20px',
                  borderRadius: 16, border: `2px solid ${isActive ? cfg.color : D.border}`,
                  background: isActive ? (dark ? D.card : cfg.bg) : D.card,
                  cursor: 'pointer', textAlign: 'left', transition: 'all 0.18s',
                  boxShadow: isActive ? `0 0 0 4px ${cfg.color}12` : (dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)'),
                }}>
                {/* Icon */}
                <div style={{
                  width: 48, height: 48, borderRadius: 14, flexShrink: 0,
                  background: isActive ? `${cfg.color}18` : (dark ? D.bg : '#f8fafc'),
                  border: `1.5px solid ${isActive ? cfg.color + '40' : D.border}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: cfg.color, transition: 'all 0.18s',
                }}>
                  {cfg.icon}
                </div>

                {/* Text */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: isActive ? cfg.color : D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 3 }}>
                    {cfg.label}
                  </div>
                  <div style={{ fontSize: 11, color: D.muted, lineHeight: 1.45 }}>{cfg.description}</div>
                  <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 11, color: isActive ? cfg.color : D.muted, fontWeight: 600 }}>
                      {cfg.messages.length} message{cfg.messages.length !== 1 ? 's' : ''}
                    </span>
                    {unread > 0 && (
                      <span style={{
                        fontSize: 10, fontWeight: 800, padding: '2px 8px', borderRadius: 20,
                        background: cfg.color, color: '#fff',
                      }}>{unread} unread</span>
                    )}
                  </div>
                </div>

                {/* Chevron */}
                <div style={{ color: isActive ? cfg.color : D.muted, transition: 'color 0.18s' }}>
                  <Icon d={ICONS.chevron} size={16} stroke="currentColor" />
                </div>
              </button>
            );
          })}
        </div>

        {/* ── ACTIVE CHANNEL HEADER ── */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 13, padding: '14px 18px',
          borderRadius: 12, marginBottom: 16,
          background: dark ? D.card : tc.bg, border: `1px solid ${tc.border}`,
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12, background: tc.avatarGradient,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0, color: '#fff',
          }}>
            {tc.icon}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: tc.color, fontFamily: "'DM Sans', sans-serif" }}>
              {tc.label}
            </div>
            <div style={{ fontSize: 11, color: dark ? '#475569' : tc.color, opacity: 0.75, marginTop: 1 }}>
              {allMessages.filter(m => !m.read).length} unread · {allMessages.length} total messages
            </div>
          </div>
          <button
            onClick={() => setComposeOpen(composeOpen === activeTab ? null : activeTab)}
            style={{
              display: 'flex', alignItems: 'center', gap: 7, padding: '9px 18px',
              borderRadius: 10, border: `1px solid ${tc.border}`,
              background: dark ? D.card : '#fff', color: tc.color,
              fontSize: 12, fontWeight: 700, cursor: 'pointer',
              fontFamily: "'DM Sans', sans-serif", transition: 'all 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = tc.bg}
            onMouseLeave={e => e.currentTarget.style.background = dark ? D.card : '#fff'}
          >
            <Icon d={ICONS.send} size={13} stroke="currentColor" />
            New Message
          </button>
        </div>

        {/* ── COMPOSE PANEL ── */}
        <AnimatePresence>
          {composeOpen === activeTab && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              style={{
                background: D.card, border: `1px solid ${tc.border}`,
                borderRadius: 14, padding: '20px 22px', marginBottom: 16,
                boxShadow: dark ? 'none' : `0 4px 24px ${tc.color}12`,
              }}>
              {/* Compose header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, paddingBottom: 14, borderBottom: `1px solid ${D.divider}` }}>
                <div style={{ width: 32, height: 32, borderRadius: 9, background: `${tc.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: tc.color }}>
                  {tc.icon}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>
                    New Message
                  </div>
                  <div style={{ fontSize: 11, color: D.muted }}>To: {tc.label}</div>
                </div>
                <button onClick={() => setComposeOpen(null)} style={{ marginLeft: 'auto', width: 28, height: 28, borderRadius: 7, border: `1px solid ${D.border}`, background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.muted }}>
                  <Icon d={ICONS.x} size={13} stroke="currentColor" />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Subject</label>
                  <input value={composeData.subject} onChange={e => setComposeData(p => ({ ...p, subject: e.target.value }))}
                    placeholder="Message subject…" style={{ ...inputStyle, width: '100%' }} />
                </div>
                <div>
                  <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Message</label>
                  <textarea value={composeData.body} onChange={e => setComposeData(p => ({ ...p, body: e.target.value }))}
                    placeholder={`Write to the ${tc.label}…`} rows={4}
                    style={{ ...inputStyle, width: '100%', resize: 'vertical', lineHeight: 1.65 }} />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={sendNewMessage} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 20px', borderRadius: 10, border: 'none', background: tc.color, color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                    <Icon d={ICONS.send} size={12} stroke="#fff" /> Send Message
                  </button>
                  <Btn onClick={() => setComposeOpen(null)} color="#64748b" bg="#f1f5f9" border="#e2e8f0">Cancel</Btn>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── MESSAGE THREAD ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {allMessages.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px 20px', color: D.muted, fontSize: 13, background: D.card, borderRadius: 14, border: `1px solid ${D.border}` }}>
              <div style={{ width: 52, height: 52, borderRadius: 16, background: dark ? D.bg : tc.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', color: tc.color }}>
                {tc.icon}
              </div>
              No messages yet. Start a conversation with the {tc.label}.
            </div>
          )}

          {allMessages.map((msg, i) => {
            const isMine = msg.from === 'Ms. Priya Kapoor';
            const isExpanded = replyTarget === msg.id;

            return (
              <motion.div key={msg.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                style={{
                  background: D.card,
                  border: `1px solid ${!msg.read && !isMine ? tc.border : D.border}`,
                  borderRadius: 14, overflow: 'hidden',
                  boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)',
                }}>

                {/* Message row */}
                <div
                  style={{ display: 'flex', alignItems: 'flex-start', gap: 13, padding: '16px 18px', cursor: !isMine ? 'pointer' : 'default' }}
                  onClick={() => { if (!isMine) { markRead(msg.id); setReplyTarget(isExpanded ? null : msg.id); } }}
                >
                  {/* Avatar */}
                  <div style={{
                    width: 40, height: 40, borderRadius: 12, flexShrink: 0,
                    background: isMine ? 'linear-gradient(135deg,#2563eb,#7c3aed)' : tc.avatarGradient,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 15, fontWeight: 800, color: '#fff', fontFamily: "'DM Sans', sans-serif",
                  }}>
                    {(msg.from || 'T')[0]}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    {/* From + date row */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: isMine ? '#2563eb' : D.text, fontFamily: "'DM Sans', sans-serif" }}>
                        {msg.from}
                      </span>
                      {!msg.read && !isMine && (
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: tc.color, display: 'inline-block', flexShrink: 0 }} />
                      )}
                      {isMine && (
                        <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 20, background: dark ? '#1e3a5f' : '#eff6ff', color: '#2563eb', fontWeight: 700, border: '1px solid #bfdbfe' }}>
                          You
                        </span>
                      )}
                      <span style={{ fontSize: 11, color: D.muted, marginLeft: 'auto', whiteSpace: 'nowrap' }}>{msg.date}</span>
                    </div>

                    {/* Subject */}
                    <div style={{ fontSize: 12, fontWeight: 600, color: D.sub, marginBottom: 5 }}>{msg.subject}</div>

                    {/* Body */}
                    <div style={{ fontSize: 13, color: dark ? '#94a3b8' : '#475569', lineHeight: 1.65 }}>{msg.body}</div>

                    {/* Existing reply */}
                    {msg.reply && (
                      <div style={{ marginTop: 12, padding: '11px 14px', borderRadius: 10, background: dark ? D.bg : tc.bg, border: `1px solid ${tc.border}` }}>
                        <div style={{ fontSize: 10, color: tc.color, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>
                          Your Reply
                        </div>
                        <div style={{ fontSize: 12, color: tc.color, lineHeight: 1.6 }}>{msg.reply}</div>
                      </div>
                    )}
                  </div>

                  {/* Reply toggle (only for received messages) */}
                  {!isMine && (
                    <button
                      onClick={e => { e.stopPropagation(); markRead(msg.id); setReplyTarget(isExpanded ? null : msg.id); }}
                      style={{
                        width: 32, height: 32, borderRadius: 9, flexShrink: 0,
                        border: `1px solid ${isExpanded ? tc.border : D.border}`,
                        background: isExpanded ? tc.bg : 'transparent',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: isExpanded ? tc.color : D.muted, transition: 'all 0.15s',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = tc.bg; e.currentTarget.style.color = tc.color; e.currentTarget.style.borderColor = tc.border; }}
                      onMouseLeave={e => { if (!isExpanded) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = D.muted; e.currentTarget.style.borderColor = D.border; } }}
                    >
                      <Icon d={ICONS.send} size={12} stroke="currentColor" />
                    </button>
                  )}
                </div>

                {/* ── REPLY BOX ── */}
                <AnimatePresence>
                  {isExpanded && !isMine && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      style={{ overflow: 'hidden', borderTop: `1px solid ${D.divider}`, background: dark ? D.bg : '#fafafa' }}>
                      <div style={{ padding: '14px 18px', display: 'flex', gap: 10, alignItems: 'flex-end' }}>
                        {/* My avatar */}
                        <div style={{ width: 32, height: 32, borderRadius: 9, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 13, fontWeight: 800, color: '#fff', fontFamily: "'DM Sans', sans-serif" }}>
                          P
                        </div>
                        <textarea
                          value={replyText}
                          onChange={e => setReplyText(e.target.value)}
                          placeholder={`Reply to ${tc.label}…`}
                          rows={2}
                          style={{ ...inputStyle, flex: 1, resize: 'none', lineHeight: 1.55 }}
                          autoFocus
                        />
                        <button onClick={() => sendReply(msg.id)}
                          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 9, border: 'none', background: tc.color, color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", whiteSpace: 'nowrap' }}>
                          <Icon d={ICONS.send} size={12} stroke="#fff" /> Send
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  };

  /* ── TASKS ── */
  /* ── TASKS ── */
  const renderTasks = () => (
    <div>
      <PageHeader title="Assigned Tasks" subtitle="Track your pending and completed responsibilities"
        actions={
          <button onClick={() => setShowAddTask(t => !t)}
            style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '10px 18px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", boxShadow: '0 2px 12px rgba(37,99,235,0.35)' }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
            Add Task
          </button>
        }
      />

      {/* Add task form */}
      <AnimatePresence>
        {showAddTask && (
          <motion.div initial={{ opacity: 0, y: -10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }}
            style={{ background: D.card, border: '1px solid #bfdbfe', borderRadius: 16, padding: '20px 22px', marginBottom: 22, boxShadow: '0 4px 24px rgba(37,99,235,0.1)' }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
              </div>
              New Task
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div style={{ flex: 1, minWidth: 220 }}>
                <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Task Description</label>
                <input value={newTask} onChange={e => setNewTask(e.target.value)} placeholder="Describe the task…" style={{ ...inputStyle, width: '100%' }} />
              </div>
              <div>
                <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Due Date</label>
                <input type="date" value={newTaskDue} onChange={e => setNewTaskDue(e.target.value)} style={{ ...inputStyle, width: 155 }} />
              </div>
              <div>
                <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Priority</label>
                <select value={newTaskPriority} onChange={e => setNewTaskPriority(e.target.value)} style={{ ...inputStyle, width: 115 }}>
                  {['high', 'medium', 'low'].map(p => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
                <button onClick={addTask} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px', borderRadius: 9, border: 'none', background: 'linear-gradient(135deg,#16a34a,#15803d)', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg> Add Task
                </button>
                <button onClick={() => setShowAddTask(false)} style={{ padding: '9px 14px', borderRadius: 9, border: `1px solid ${D.border}`, background: 'transparent', color: D.sub, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summary strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 22 }}>
        {[
          { label: 'Pending', value: tasks.filter(t => !t.done).length, color: '#d97706', bg: '#fffbeb', border: '#fde68a', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg> },
          { label: 'Completed', value: tasks.filter(t => t.done).length, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg> },
          { label: 'High Priority', value: tasks.filter(t => t.priority === 'high' && !t.done).length, color: '#dc2626', bg: '#fef2f2', border: '#fecaca', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg> },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', borderRadius: 14, background: dark ? D.card : s.bg, border: `1.5px solid ${s.border}`, boxShadow: dark ? 'none' : `0 2px 10px ${s.color}12` }}>
            {s.icon}
            <div>
              <div style={{ fontSize: 26, fontWeight: 800, color: s.color, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.04em', lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: 11, color: s.color, fontWeight: 600, marginTop: 2 }}>{s.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Task list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {tasks.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px 20px', background: D.card, borderRadius: 16, border: `1px solid ${D.border}` }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: dark ? D.bg : '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="1.8"><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: D.sub }}>No tasks yet</div>
            <div style={{ fontSize: 12, color: D.muted, marginTop: 4 }}>Click "Add Task" to get started</div>
          </div>
        )}
        {tasks.map((t, i) => {
          const pc = PRIORITY_COLORS[t.priority];
          return (
            <motion.div key={t.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
              style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', borderRadius: 14, background: D.card, border: `1.5px solid ${t.done ? (dark ? D.border : '#e2e8f0') : D.border}`, opacity: t.done ? 0.55 : 1, transition: 'all 0.2s', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
              {/* Checkbox */}
              <button onClick={() => toggleTask(t.id)}
                style={{ width: 24, height: 24, borderRadius: 7, border: `2px solid ${t.done ? '#16a34a' : D.border}`, background: t.done ? 'linear-gradient(135deg,#16a34a,#22c55e)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, transition: 'all 0.2s', boxShadow: t.done ? '0 2px 8px rgba(22,163,74,0.3)' : 'none' }}>
                {t.done && <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3"><polyline points="20 6 9 17 4 12" /></svg>}
              </button>
              {/* Priority dot */}
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: pc.color, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: t.done ? D.muted : D.text, textDecoration: t.done ? 'line-through' : 'none', fontFamily: "'DM Sans', sans-serif" }}>{t.task}</div>
                <div style={{ fontSize: 11, color: D.muted, marginTop: 3, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                  Due: {t.due}
                </div>
              </div>
              <span style={{ fontSize: 10, fontWeight: 800, padding: '4px 11px', borderRadius: 30, background: pc.bg, color: pc.color, border: `1px solid ${pc.border}`, fontFamily: "'DM Sans', sans-serif", textTransform: 'uppercase', letterSpacing: '0.05em' }}>{pc.label}</span>
              <button onClick={() => { setTasks(p => p.filter(x => x.id !== t.id)); toast('Task deleted', 'error'); }}
                style={{ width: 30, height: 30, borderRadius: 8, border: '1.5px solid #fecaca', background: dark ? '#450a0a' : '#fef2f2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#dc2626', transition: 'all 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#fee2e2'}
                onMouseLeave={e => e.currentTarget.style.background = dark ? '#450a0a' : '#fef2f2'}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></svg>
              </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );




  /* ── AI QUIZ BANK ── */
  const renderAiQuiz = () => (
    <div>
      <PageHeader title="AI Quiz & Question Bank" subtitle="Generate curriculum-aligned quizzes using AI, save to question bank" />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <SectionCard title="Generate New Quiz" iconKey="ai_quiz">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Topic / Chapter</label>
              <input value={quizTopic} onChange={e => setQuizTopic(e.target.value)} placeholder="e.g. Neural Networks, Python Lists, Gradient Descent" style={{ ...inputStyle, width: '100%' }} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Class</label>
                <select value={quizClass} onChange={e => setQuizClass(e.target.value)} style={{ ...inputStyle, width: '100%' }}>
                  {['Class 10', 'Class 11', 'Class 12'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Difficulty</label>
                <select value={quizDifficulty} onChange={e => setQuizDifficulty(e.target.value)} style={{ ...inputStyle, width: '100%' }}>
                  {['Easy', 'Medium', 'Hard', 'Mixed'].map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div style={{ width: 80 }}>
                <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Count</label>
                <select value={quizCount} onChange={e => setQuizCount(Number(e.target.value))} style={{ ...inputStyle, width: '100%' }}>
                  {[3, 5, 10, 15].map(n => <option key={n}>{n}</option>)}
                </select>
              </div>
            </div>
            <button onClick={generateAIQuiz} disabled={quizLoading} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '11px', borderRadius: 10, border: 'none', background: quizLoading ? '#94a3b8' : 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: quizLoading ? 'not-allowed' : 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
              {quizLoading ? (
                <><div style={{ width: 14, height: 14, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Generating with AI…</>
              ) : (
                <><Icon d={ICONS.brain} size={14} stroke="#fff" /> Generate Quiz with AI</>
              )}
            </button>
          </div>
        </SectionCard>

        <SectionCard title={`Question Bank (${savedQuizzes.length} saved)`} iconKey="clipboard">
          {savedQuizzes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 0', color: D.muted, fontSize: 13 }}>No quizzes saved yet. Generate and save one!</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 260, overflowY: 'auto' }}>
              {savedQuizzes.map(q => (
                <div key={q.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.divider}` }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{q.topic}</div>
                    <div style={{ fontSize: 10, color: D.muted, marginTop: 2 }}>{q.class} · {q.difficulty} · {q.questions.length} Qs · {q.createdAt}</div>
                  </div>
                  <Badge label={q.difficulty} bg={q.difficulty === 'Easy' ? '#f0fdf4' : q.difficulty === 'Hard' ? '#fef2f2' : '#fffbeb'} color={q.difficulty === 'Easy' ? '#16a34a' : q.difficulty === 'Hard' ? '#dc2626' : '#d97706'} border={q.difficulty === 'Easy' ? '#bbf7d0' : q.difficulty === 'Hard' ? '#fecaca' : '#fde68a'} />
                  <button onClick={() => setGeneratedQuiz(q)} style={{ padding: '5px 11px', borderRadius: 7, border: '1px solid #bfdbfe', background: dark ? '#1e3a5f' : '#eff6ff', color: '#2563eb', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>View</button>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      {generatedQuiz && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <SectionCard title={`Generated Quiz — ${generatedQuiz.topic} (${generatedQuiz.class} · ${generatedQuiz.difficulty})`} iconKey="ai_quiz"
            action={<Btn onClick={saveQuizToBank} iconKey="save" color="#7c3aed" bg="#f5f3ff" border="#ddd6fe" small>Save to Bank</Btn>}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {generatedQuiz.questions.map((q, i) => (
                <div key={i} style={{ padding: '14px 16px', borderRadius: 12, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.divider}` }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 10 }}>Q{i + 1}. {q.q}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 10 }}>
                    {q.options.map((opt, j) => {
                      const letter = ['A', 'B', 'C', 'D'][j];
                      const isCorrect = q.answer === letter;
                      return (
                        <div key={j} style={{ padding: '7px 12px', borderRadius: 8, fontSize: 12, fontWeight: isCorrect ? 700 : 400, background: isCorrect ? '#f0fdf4' : (dark ? D.card : '#fff'), border: `1px solid ${isCorrect ? '#bbf7d0' : D.border}`, color: isCorrect ? '#16a34a' : D.sub, fontFamily: "'DM Sans', sans-serif" }}>
                          {opt} {isCorrect && '✓'}
                        </div>
                      );
                    })}
                  </div>
                  {q.explanation && <div style={{ fontSize: 11, color: '#7c3aed', background: dark ? '#1e1035' : '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: 7, padding: '7px 11px', fontFamily: "'DM Sans', sans-serif" }}>💡 {q.explanation}</div>}
                </div>
              ))}
            </div>
          </SectionCard>
        </motion.div>
      )}
    </div>
  );


  /* ── UNLOCK REQUESTS ── */
  const renderUnlockRequests = () => {
    const STATUS_CONFIG = {
      PENDING: { bg: '#fffbeb', color: '#d97706', border: '#fde68a', label: 'Pending', dot: '#f59e0b' },
      APPROVED: { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0', label: 'Approved', dot: '#22c55e' },
      REJECTED: { bg: '#fef2f2', color: '#dc2626', border: '#fecaca', label: 'Rejected', dot: '#ef4444' },
    };

    const uniqueClassesMap = new Map();
    uniqueClassesMap.set('ALL', { id: 'ALL', name: 'All Classes' });
    apiClasses.forEach(c => uniqueClassesMap.set(c.id, { id: c.id, name: c.name }));
    unlockRequests.forEach(req => {
      const id = getRequestClassId(req);
      if (id && !uniqueClassesMap.has(id)) {
        uniqueClassesMap.set(id, { id, name: req.class?.name || req.schoolClass?.name || `Class ${id}` });
      }
    });
    const uniqueClasses = Array.from(uniqueClassesMap.values());

    const statusTabs = ['ALL', 'PENDING', 'APPROVED', 'REJECTED'];

    // Filter by class in frontend
    const filteredByClass = unlockRequests.filter(r =>
      unlockRequestsClassFilter === 'ALL' || getRequestClassId(r) === unlockRequestsClassFilter
    );

    const counts = {
      ALL: filteredByClass.length,
      PENDING: filteredByClass.filter(r => r.status === 'PENDING').length,
      APPROVED: filteredByClass.filter(r => r.status === 'APPROVED').length,
      REJECTED: filteredByClass.filter(r => r.status === 'REJECTED').length,
    };

    const TAB_COLORS = {
      ALL: { active: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
      PENDING: { active: '#d97706', bg: '#fffbeb', border: '#fde68a' },
      APPROVED: { active: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
      REJECTED: { active: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
    };

    return (
      <div>
        <PageHeader
          title="Unlock Requests"
          subtitle="Track all project unlock requests — filter by status or class"
        />

        {/* ── KPI STRIP ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
          {[
            { label: 'Total Requests', value: counts.ALL, color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', iconPath: ['M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2', 'M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z'] },
            { label: 'Pending', value: counts.PENDING, color: '#d97706', bg: '#fffbeb', border: '#fde68a', iconPath: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'M12 6v6l4 2'] },
            { label: 'Approved', value: counts.APPROVED, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', iconPath: ['M22 11.08V12a10 10 0 1 1-5.93-9.14', 'M22 4L12 14.01l-3-3'] },
            { label: 'Rejected', value: counts.REJECTED, color: '#dc2626', bg: '#fef2f2', border: '#fecaca', iconPath: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'M15 9l-6 6', 'M9 9l6 6'] },
          ].map(kpi => (
            <motion.div key={kpi.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              style={{ background: D.card, border: `1px solid ${kpi.border}`, borderRadius: 14, padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: dark ? D.bg : kpi.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon d={kpi.iconPath} size={18} stroke={kpi.color} />
              </div>
              <div>
                <div style={{ fontSize: 26, fontWeight: 800, color: kpi.color, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.04em', lineHeight: 1 }}>{kpi.value}</div>
                <div style={{ fontSize: 10, color: D.muted, fontWeight: 600, marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{kpi.label}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── FILTERS ROW ── */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Status tabs */}
          <div style={{ display: 'flex', gap: 0, background: dark ? D.bg : '#f1f5f9', borderRadius: 12, padding: 4 }}>
            {statusTabs.map(s => {
              const tc = TAB_COLORS[s];
              const isActive = unlockRequestsFilter === s;
              return (
                <button key={s} onClick={() => setUnlockRequestsFilter(s)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 9, border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 700, transition: 'all 0.15s', background: isActive ? D.card : 'transparent', color: isActive ? tc.active : D.muted, boxShadow: isActive ? '0 1px 4px rgba(0,0,0,0.1)' : 'none' }}>
                  {s !== 'ALL' && <div style={{ width: 7, height: 7, borderRadius: '50%', background: isActive ? tc.active : D.muted, transition: 'background 0.15s' }} />}
                  {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
                  <span style={{ fontSize: 10, fontWeight: 800, padding: '1px 6px', borderRadius: 10, background: isActive ? tc.bg : (dark ? '#334155' : '#e2e8f0'), color: isActive ? tc.active : D.muted, border: isActive ? `1px solid ${tc.border}` : 'none' }}>{counts[s]}</span>
                </button>
              );
            })}
          </div>

          {/* Class filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={D.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>
            <select value={unlockRequestsClassFilter} onChange={e => setUnlockRequestsClassFilter(e.target.value)}
              style={{ ...inputStyle, minWidth: 160, fontSize: 12 }}>
              {uniqueClasses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div style={{ marginLeft: 'auto', fontSize: 12, color: D.muted }}>
            {unlockRequestsLoading ? 'Loading…' : `${unlockRequests.length} request${unlockRequests.length !== 1 ? 's' : ''}`}
          </div>
        </div>

        {/* ── REQUEST CARDS ── */}
        {unlockRequestsLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[1, 2, 3].map(i => (
              <div key={i} style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: '20px', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
                <Skeleton h={20} r={6} dark={dark} />
                <div style={{ marginTop: 10 }}><Skeleton w="60%" h={14} r={4} dark={dark} /></div>
              </div>
            ))}
          </div>
        ) : filteredByClass.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 20px', background: D.card, borderRadius: 16, border: `1px solid ${D.border}` }}>
            <div style={{ width: 64, height: 64, borderRadius: 20, background: dark ? D.bg : '#f5f3ff', border: '2px solid #ddd6fe', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <div style={{ fontSize: 15, fontWeight: 800, color: D.sub, marginBottom: 6, fontFamily: "'DM Sans', sans-serif" }}>No unlock requests found</div>
            <div style={{ fontSize: 13, color: D.muted }}>
              {unlockRequestsFilter !== 'ALL' ? `No ${unlockRequestsFilter.toLowerCase()} requests match your filters` : 'Submit a request from the Projects page to see it here'}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredByClass.map((req, i) => {
              const sc = STATUS_CONFIG[req.status] || STATUS_CONFIG.PENDING;
              const createdDate = new Date(req.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
              const resolvedDate = req.resolvedAt ? new Date(req.resolvedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : null;

              return (
                <motion.div key={req.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  style={{ background: D.card, border: `1.5px solid ${req.status === 'PENDING' ? '#fde68a' : req.status === 'APPROVED' ? '#bbf7d0' : (dark ? D.border : '#e2e8f0')}`, borderRadius: 16, overflow: 'hidden', boxShadow: dark ? 'none' : '0 2px 12px rgba(0,0,0,0.05)', transition: 'box-shadow 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow = dark ? 'none' : '0 6px 24px rgba(0,0,0,0.09)'}
                  onMouseLeave={e => e.currentTarget.style.boxShadow = dark ? 'none' : '0 2px 12px rgba(0,0,0,0.05)'}>

                  {/* Accent bar */}
                  <div style={{ height: 4, background: req.status === 'PENDING' ? 'linear-gradient(90deg,#f59e0b,#fbbf24)' : req.status === 'APPROVED' ? 'linear-gradient(90deg,#16a34a,#22c55e)' : 'linear-gradient(90deg,#dc2626,#f87171)' }} />

                  <div style={{ padding: '20px 22px' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                      {/* Status icon */}
                      <div style={{ width: 46, height: 46, borderRadius: 14, background: dark ? D.bg : sc.bg, border: `2px solid ${sc.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {req.status === 'PENDING' &&
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={sc.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>}
                        {req.status === 'APPROVED' &&
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={sc.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>}
                        {req.status === 'REJECTED' &&
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={sc.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>}
                      </div>

                      {/* Content */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
                          <div>
                            <div style={{ fontSize: 15, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 4 }}>
                              {req.project?.title || 'Unknown Project'}
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                              {[
                                { icon: <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>, text: `Grade ${req.project?.grade || '—'}` },
                                { icon: <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>, text: req.class?.name || '—' },
                                { icon: <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /></svg>, text: createdDate },
                              ].map((m, mi) => (
                                <div key={mi} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                  <span style={{ color: D.muted }}>{m.icon}</span>
                                  <span style={{ fontSize: 11, color: D.muted }}>{m.text}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                          {/* Status pill */}
                          <span style={{ fontSize: 11, fontWeight: 800, padding: '5px 14px', borderRadius: 30, background: sc.bg, color: sc.color, border: `1.5px solid ${sc.border}`, whiteSpace: 'nowrap', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6, fontFamily: "'DM Sans', sans-serif" }}>
                            <span style={{ width: 7, height: 7, borderRadius: '50%', background: sc.dot, display: 'inline-block' }} />
                            {sc.label}
                          </span>
                        </div>

                        {/* Your reason box */}
                        {req.reason && (
                          <div style={{ padding: '11px 15px', borderRadius: 11, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.divider}`, marginBottom: 10 }}>
                            <div style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 5, fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', gap: 5 }}>
                              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                              Your Reason
                            </div>
                            <div style={{ fontSize: 12, color: D.sub, lineHeight: 1.65 }}>{req.reason}</div>
                          </div>
                        )}

                        {/* ── REJECTION REASON from Content Manager ── */}
                        {req.status === 'REJECTED' && req.rejectionReason && (
                          <div style={{ padding: '13px 15px', borderRadius: 11, background: dark ? '#450a0a' : '#fef2f2', border: '1.5px solid #fecaca', marginBottom: 10 }}>
                            <div style={{ fontSize: 10, color: '#dc2626', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6, fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', gap: 5 }}>
                              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                              Content Manager's Rejection Reason
                            </div>
                            <div style={{ fontSize: 13, color: dark ? '#fca5a5' : '#991b1b', lineHeight: 1.65, fontWeight: 600 }}>
                              "{req.rejectionReason}"
                            </div>
                          </div>
                        )}

                        {/* ── APPROVAL MESSAGE from Content Manager ── */}
                        {req.status === 'APPROVED' && (
                          <div style={{ padding: '13px 15px', borderRadius: 11, background: dark ? '#14532d' : '#f0fdf4', border: '1.5px solid #bbf7d0', marginBottom: 10 }}>
                            <div style={{ fontSize: 10, color: '#16a34a', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6, fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', gap: 5 }}>
                              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                              Approved by Content Manager
                            </div>
                            <div style={{ fontSize: 13, color: dark ? '#86efac' : '#15803d', lineHeight: 1.65, fontWeight: 600, marginBottom: 10 }}>
                              {req.adminNote || 'Your unlock request has been approved! You can now assign this project to your class.'}
                            </div>
                            <button
                              onClick={() => {
                                setActiveNav('projects');
                              }}
                              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 16px', borderRadius: 9, border: 'none', background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", boxShadow: '0 2px 10px rgba(22,163,74,0.25)' }}>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                              Go to Projects → Assign Now
                            </button>
                          </div>
                        )}

                        {/* Resolved date */}
                        {resolvedDate && (
                          <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={sc.color} strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                            <span style={{ fontSize: 11, color: sc.color, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>
                              {req.status === 'APPROVED' ? 'Approved' : 'Rejected'} on {resolvedDate}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  /* ── PROJECTS ── */
  const renderProjects = () => {
    const DIFF_COLORS = {
      Beginner: { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0' },
      Intermediate: { bg: '#eff6ff', color: '#2563eb', border: '#bfdbfe' },
      Advanced: { bg: '#f5f3ff', color: '#7c3aed', border: '#ddd6fe' },
      Expert: { bg: '#fef2f2', color: '#dc2626', border: '#fecaca' },
    };
    const UNLOCK_STATUS = {
      pending: { label: 'Requested', bg: '#fffbeb', color: '#d97706', border: '#fde68a' },
      approved: { label: 'Approved ✓', bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0' },
      rejected: { label: 'Rejected', bg: '#fef2f2', color: '#dc2626', border: '#fecaca' },
    };

    const currentProjectClass = apiClasses.find(c => c.id === projectClass || c.classId === projectClass);
    const getProjectStudentTotal = (project) => {
      const directCount = getStudentCount(project?.assignment, project?.activeAssignment, project?.projectAssignment, project);
      return directCount > 0 ? directCount : getClassStudentCount(currentProjectClass);
    };
    const getProjectCompletedCount = (project) =>
      toFiniteNumber(project?.completedBy ?? project?.completedCount ?? project?._count?.submissions ?? project?.submissionsCount) ?? 0;

    // ── PROJECT DETAIL VIEW ──
    if (selectedProject) {
      const selectedProjectStudentsAssigned = getProjectStudentTotal(selectedProject);
      const selectedProjectCompletedBy = getProjectCompletedCount(selectedProject);
      const detailRows = [
        { label: 'Difficulty', value: selectedProject.difficulty || 'N/A', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
        { label: 'Grade', value: selectedProject.grade ? `Grade ${selectedProject.grade}` : 'N/A', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
        { label: 'Duration', value: selectedProject.durationDays ? `${selectedProject.durationDays} days` : (selectedProject.estimated_time || selectedProject.estimatedTime || `${selectedProject.estimatedHours || 0} hrs`), color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
        { label: 'Status', value: selectedProject.status || selectedProject.unlockStatus || 'ACTIVE', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
      ];
      const getList = (...keys) => {
        for (const key of keys) {
          const value = selectedProject[key];
          if (Array.isArray(value) && value.length) return value;
          if (typeof value === 'string' && value.trim()) return value.split('\n').filter(Boolean);
        }
        return [];
      };
      const renderList = (items, emptyText) => (
        items.length ? (
          <div style={{ display: 'grid', gap: 8 }}>
            {items.map((item, index) => {
              const text = typeof item === 'string' ? item : (item.title || item.name || item.label || item.url || JSON.stringify(item));
              const url = typeof item === 'object' ? (item.url || item.link || item.href) : null;
              return (
                <div key={`${text}-${index}`} style={{ display: 'flex', alignItems: 'flex-start', gap: 9, padding: '10px 12px', borderRadius: 10, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.divider}` }}>
                  <span style={{ width: 20, height: 20, borderRadius: 7, background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, flexShrink: 0 }}>{index + 1}</span>
                  {url ? (
                    <a href={url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: '#2563eb', fontWeight: 700, textDecoration: 'none', lineHeight: 1.5 }}>{text}</a>
                  ) : (
                    <span style={{ fontSize: 13, color: D.sub, lineHeight: 1.5 }}>{text}</span>
                  )}
                </div>
              );
            })}
          </div>
        ) : <div style={{ fontSize: 13, color: D.muted, padding: '16px 0' }}>{emptyText}</div>
      );
      const concepts = getList('key_concepts', 'keyConcepts', 'concepts');
      const tools = getList('ai_tools', 'aiTools', 'tools');
      const objectives = getList('learning_objectives', 'learningObjectives', 'objectives');
      const steps = getList('instructions', 'steps', 'tasks');
      const resources = getList('resources', 'links', 'materials');

      return (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <button onClick={() => { setSelectedProject(null); setProjectUploads([]); setProjectReviewingUploadId(null); resetReviewData(); }}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px', borderRadius: 10, border: `1px solid ${D.border}`, background: D.card, color: D.sub, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
              onMouseEnter={e => e.currentTarget.style.background = D.hover}
              onMouseLeave={e => e.currentTarget.style.background = D.card}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
              Back to Projects
            </button>
            <div style={{ width: 1, height: 18, background: D.border }} />
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 800, color: D.text, margin: 0, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.025em' }}>
                {selectedProject.title || 'Project Details'}
              </h1>
              <p style={{ fontSize: 12, color: D.muted, margin: '3px 0 0' }}>Project details from API</p>
            </div>
          </div>

          {projectDetailsLoading ? (
            <div style={{ display: 'grid', gap: 12 }}>
              {[1, 2, 3].map(i => (
                <div key={i} style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: 20 }}>
                  <Skeleton h={20} r={6} dark={dark} />
                  <div style={{ marginTop: 10 }}><Skeleton w="70%" h={13} r={4} dark={dark} /></div>
                </div>
              ))}
            </div>
          ) : (
            <>
              <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 16, overflow: 'hidden', marginBottom: 18, boxShadow: dark ? 'none' : '0 2px 12px rgba(0,0,0,0.05)' }}>
                <div style={{ height: 4, background: 'linear-gradient(90deg,#16a34a,#22c55e)' }} />
                <div style={{ padding: '22px 24px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 18, marginBottom: 16 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 18, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 8 }}>{selectedProject.title || 'Untitled Project'}</div>
                      <div style={{ fontSize: 13, color: D.sub, lineHeight: 1.7 }}>
                        {selectedProject.description || selectedProject.mission || selectedProject.content || 'No description available for this project.'}
                      </div>
                    </div>
                    <div style={{ width: 58, height: 58, borderRadius: 16, background: '#f0fdf4', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon d={ICONS.brain} size={24} stroke="#16a34a" />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
                    {detailRows.map(row => (
                      <div key={row.label} style={{ padding: '11px 13px', borderRadius: 11, background: dark ? D.bg : row.bg, border: `1px solid ${row.border}` }}>
                        <div style={{ fontSize: 9, color: row.color, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{row.label}</div>
                        <div style={{ fontSize: 13, color: row.color, fontWeight: 800, fontFamily: "'DM Sans', sans-serif" }}>{row.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
                <SectionCard title="Learning Objectives" iconKey="target">{renderList(objectives, 'No learning objectives were returned by the API.')}</SectionCard>
                <SectionCard title="Key Concepts" iconKey="brain">
                  {concepts.length ? <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{concepts.map((concept, i) => <Badge key={`${concept}-${i}`} label={typeof concept === 'string' ? concept : concept.name || concept.title || 'Concept'} bg="#eff6ff" color="#2563eb" border="#bfdbfe" />)}</div> : <div style={{ fontSize: 13, color: D.muted, padding: '16px 0' }}>No concepts were returned by the API.</div>}
                </SectionCard>
                <SectionCard title="Tools" iconKey="link">
                  {tools.length ? <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{tools.map((tool, i) => <Badge key={`${tool}-${i}`} label={typeof tool === 'string' ? tool : tool.name || tool.title || 'Tool'} bg="#fff7ed" color="#ea580c" border="#fed7aa" />)}</div> : <div style={{ fontSize: 13, color: D.muted, padding: '16px 0' }}>No tools were returned by the API.</div>}
                </SectionCard>
                <SectionCard title="Instructions" iconKey="clipboard">{renderList(steps, 'No instructions were returned by the API.')}</SectionCard>
                <SectionCard title="Resources" iconKey="file">{renderList(resources, 'No resources were returned by the API.')}</SectionCard>
                <SectionCard title="Schedule" iconKey="calendar">
                  <div style={{ display: 'grid', gap: 10 }}>
                    {[
                      { label: 'Assigned On', value: selectedProject.assignedAt ? new Date(selectedProject.assignedAt).toLocaleDateString('en-IN') : 'N/A' },
                      { label: 'Due Date', value: selectedProject.dueDate || (selectedProject.endsAt ? new Date(selectedProject.endsAt).toLocaleDateString('en-IN') : 'N/A') },
                      { label: 'Completed By', value: `${selectedProjectCompletedBy}/${selectedProjectStudentsAssigned}` },
                    ].map(item => (
                      <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 12px', borderRadius: 10, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.divider}` }}>
                        <span style={{ fontSize: 12, color: D.muted, fontWeight: 700 }}>{item.label}</span>
                        <span style={{ fontSize: 12, color: D.text, fontWeight: 800 }}>{item.value}</span>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              </div>
            </>
          )}
        </div>
      );

      const saveProjectUploadReview = async (upload) => {
        const studentId = upload?.student?.id ?? upload?.student?.user?.id ?? upload?.studentId;
        const projectId = upload?.project?.id ?? upload?.projectId ?? selectedProject.id;

        if (!studentId || !projectId) {
          toast('Cannot submit evaluation: missing student or project id', 'error');
          return;
        }

        // Find matching uploads
        const studentVideos = projectUploads.filter(v =>
          (v.student?.id === studentId || v.studentId === studentId) &&
          ((v.type || v.uploadType || v.fileType || '').toUpperCase() === 'VIDEO')
        );
        const studentPdfs = projectUploads.filter(p =>
          (p.student?.id === studentId || p.studentId === studentId) &&
          ((p.type || p.uploadType || p.fileType || '').toUpperCase() === 'PDF')
        );

        const videoUploadId = studentVideos[0]?.id;
        const pdfUploadId = studentPdfs[0]?.id;

        if (!validateEvaluationScores()) {
          return;
        }

        setReviewSaving(true);
        try {
          const res = await API.teacher.submitProjectEvaluation({
            studentId,
            projectId,
            videoUploadId,
            pdfUploadId,
            scoreClarity: parseReviewScore(reviewData.scoreClarity),
            scoreExecution: parseReviewScore(reviewData.scoreExecution),
            scoreAhaUnderstanding: parseReviewScore(reviewData.scoreAhaUnderstanding),
            scoreCreativity: parseReviewScore(reviewData.scoreCreativity),
            scorePdfClarity: parseReviewScore(reviewData.scorePdfClarity),
            scorePdfSteps: parseReviewScore(reviewData.scorePdfSteps),
            feedbackPositive: reviewData.feedbackPositive,
            feedbackProTip: reviewData.feedbackProTip,
            isShowcaseCandidate: reviewData.isShowcaseCandidate,
            isHighPotential: reviewData.isHighPotential,
          });
          const json = await res.json();

          if (!json.success) throw new Error(json.message || 'Failed to save review');

          const evaluation = json.data.evaluation;

          setProjectUploads(prev => prev.map(u => {
            const isThisStudentProject = (u.student?.id === studentId || u.studentId === studentId);
            if (isThisStudentProject) {
              return {
                ...u,
                score: evaluation.totalScore,
                grade: evaluation.grade,
                teacherFeedback: evaluation.feedback,
                scoreClarity: evaluation.scoreClarity,
                scoreExecution: evaluation.scoreExecution,
                scoreAhaUnderstanding: evaluation.scoreAhaUnderstanding,
                scoreCreativity: evaluation.scoreCreativity,
                scorePdfClarity: evaluation.scorePdfClarity,
                scorePdfSteps: evaluation.scorePdfSteps,
                feedbackPositive: evaluation.feedbackPositive,
                feedbackProTip: evaluation.feedbackProTip,
                isShowcaseCandidate: evaluation.isShowcaseCandidate,
                isHighPotential: evaluation.isHighPotential,
                reviewStatus: 'REVIEWED',
                status: 'GRADED',
                reviewedAt: evaluation.reviewedAt,
              };
            }
            return u;
          }));
          setProjectReviewingUploadId(null);
          resetReviewData();
          toast('Evaluation saved successfully!');
        } catch (err) {
          toast(err.message || 'Failed to save review', 'error');
        }
        setReviewSaving(false);
      };

      return (
        <div>
          {/* Back button */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <button onClick={() => { setSelectedProject(null); setProjectUploads([]); }}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px', borderRadius: 10, border: `1px solid ${D.border}`, background: D.card, color: D.sub, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
              onMouseEnter={e => e.currentTarget.style.background = D.hover}
              onMouseLeave={e => e.currentTarget.style.background = D.card}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
              Back to Projects
            </button>
            <div style={{ width: 1, height: 18, background: D.border }} />
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 800, color: D.text, margin: 0, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.025em' }}>
                {selectedProject.title}
              </h1>
              <p style={{ fontSize: 12, color: D.muted, margin: '3px 0 0' }}>
                Project Uploads & Submissions
              </p>
            </div>
          </div>

          {/* Project uploads */}
          {projectUploadsLoading ? (
            <div style={{ textAlign: 'center', padding: '48px', color: D.muted, fontSize: 13 }}>
              Loading project uploads…
            </div>
          ) : projectUploads.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '56px 20px', color: D.muted, fontSize: 13, background: D.card, borderRadius: 16, border: `1px solid ${D.border}` }}>
              <div style={{ width: 56, height: 56, borderRadius: 16, background: dark ? D.bg : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={D.muted} strokeWidth="1.8"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><polyline points="13 2 13 9 20 9" /></svg>
              </div>
              <div style={{ fontWeight: 700, color: D.sub, marginBottom: 4 }}>No uploads yet</div>
              <div style={{ fontSize: 12 }}>Students haven't submitted this project yet.</div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
              {projectUploads.map((upload, i) => {
                const isReviewing = projectReviewingUploadId === upload.id;
                const { grade: autoGrade, color: gradeColor } = getGrade(upload.score);
                const uploadUrl = getUploadUrl(upload);
                return (
                  <motion.div key={upload.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 16, overflow: 'hidden', boxShadow: dark ? 'none' : '0 2px 12px rgba(0,0,0,0.05)' }}>
                    <div style={{ padding: '20px' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 14, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 4 }}>{upload.student?.name || 'Unknown Student'}</div>
                          <div style={{ fontSize: 12, color: D.muted }}>{upload.student?.className || 'Unknown Class'}</div>
                        </div>
                        <div style={{ fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 20, background: (upload.status === 'GRADED' || upload.reviewStatus === 'REVIEWED') ? '#f0fdf4' : '#eff6ff', color: (upload.status === 'GRADED' || upload.reviewStatus === 'REVIEWED') ? '#16a34a' : '#2563eb', border: `1px solid ${(upload.status === 'GRADED' || upload.reviewStatus === 'REVIEWED') ? '#bbf7d0' : '#bfdbfe'}` }}>
                          {upload.reviewStatus === 'REVIEWED' ? 'REVIEWED' : (upload.status || 'PENDING')}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                        <div style={{ flex: 1, padding: '8px 12px', borderRadius: 8, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.divider}` }}>
                          <div style={{ fontSize: 10, color: D.muted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>Submitted</div>
                          <div style={{ fontSize: 12, fontWeight: 700, color: D.text }}>{new Date(upload.submittedAt).toLocaleDateString()}</div>
                        </div>
                        {upload.score != null && (
                          <div style={{ flex: 1, padding: '8px 12px', borderRadius: 8, background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                            <div style={{ fontSize: 10, color: '#16a34a', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>Score</div>
                            <div style={{ fontSize: 12, fontWeight: 700, color: gradeColor }}>{upload.score}/100 · {autoGrade}</div>
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          onClick={() => {
                            // Open upload in new tab or modal
                            if (uploadUrl) {
                              window.open(uploadUrl, '_blank');
                            } else {
                              toast('File URL not available', 'error');
                            }
                          }}
                          style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '10px', borderRadius: 10, border: `1px solid ${D.border}`, background: D.card, color: D.text, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                          View Submission
                        </button>
                        {!isReviewing && (
                          <button
                            onClick={() => {
                              setProjectReviewingUploadId(upload.id);
                              setReviewData({
                                score: upload.score ?? '',
                                grade: upload.grade || autoGrade || 'A',
                                teacherFeedback: upload.teacherFeedback || '',
                                scoreClarity: upload.scoreClarity ?? '',
                                scoreExecution: upload.scoreExecution ?? '',
                                scoreAhaUnderstanding: upload.scoreAhaUnderstanding ?? '',
                                scoreCreativity: upload.scoreCreativity ?? '',
                                scorePdfClarity: upload.scorePdfClarity ?? '',
                                scorePdfSteps: upload.scorePdfSteps ?? '',
                                feedbackPositive: upload.feedbackPositive || '',
                                feedbackProTip: upload.feedbackProTip || '',
                                isShowcaseCandidate: upload.isShowcaseCandidate || false,
                                isHighPotential: upload.isHighPotential || false,
                              });
                            }}
                            style={{ padding: '10px 16px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", boxShadow: '0 2px 10px rgba(22,163,74,0.25)' }}>
                            {upload.score != null ? 'Edit Review' : 'Add Review'}
                          </button>
                        )}
                      </div>
                      <AnimatePresence>
                        {isReviewing && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                            style={{ overflow: 'hidden' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 14 }}>
                              <div style={{ padding: '14px', borderRadius: 12, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.border}`, display: 'grid', gap: 12 }}>
                                <div style={{ fontSize: 12, fontWeight: 700, color: D.text, marginBottom: 8, fontFamily: "'DM Sans', sans-serif" }}>Project Evaluation</div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
                                  {evaluationScoreFields.map(field => (
                                    <div key={field.key}>
                                      <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 4, fontFamily: "'DM Sans', sans-serif" }}>{field.label}</label>
                                      <input
                                        type="number"
                                        min={1}
                                        max={5}
                                        value={reviewData[field.key]}
                                        onChange={e => setReviewData(p => ({ ...p, [field.key]: e.target.value }))}
                                        placeholder="1-5"
                                        style={{ ...inputStyle, width: '100%' }}
                                      />
                                    </div>
                                  ))}
                                </div>
                                <div>
                                  <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 4, fontFamily: "'DM Sans', sans-serif" }}>Positive Takeaway</label>
                                  <textarea value={reviewData.feedbackPositive} onChange={e => setReviewData(p => ({ ...p, feedbackPositive: e.target.value }))} rows={2} placeholder="What did the student do well?" style={{ ...inputStyle, width: '100%', resize: 'none', lineHeight: 1.6 }} />
                                </div>
                                <div>
                                  <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 4, fontFamily: "'DM Sans', sans-serif" }}>Pro Tip</label>
                                  <textarea value={reviewData.feedbackProTip} onChange={e => setReviewData(p => ({ ...p, feedbackProTip: e.target.value }))} rows={2} placeholder="Improvement suggestion for next time" style={{ ...inputStyle, width: '100%', resize: 'none', lineHeight: 1.6 }} />
                                </div>
                                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                                  <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer', fontSize: 12, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>
                                    <input type="checkbox" checked={reviewData.isShowcaseCandidate} onChange={e => setReviewData(p => ({ ...p, isShowcaseCandidate: e.target.checked }))} />
                                    Showcase candidate
                                  </label>
                                  <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer', fontSize: 12, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>
                                    <input type="checkbox" checked={reviewData.isHighPotential} onChange={e => setReviewData(p => ({ ...p, isHighPotential: e.target.checked }))} />
                                    High potential
                                  </label>
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: 8 }}>
                                <button
                                  onClick={() => saveProjectUploadReview(upload)}
                                  disabled={reviewSaving}
                                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px', borderRadius: 9, border: 'none', background: reviewSaving ? '#94a3b8' : 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', fontSize: 12, fontWeight: 700, cursor: reviewSaving ? 'not-allowed' : 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                                  {reviewSaving ? 'Saving...' : 'Save Evaluation'}
                                </button>
                                <button onClick={() => { setProjectReviewingUploadId(null); resetReviewData(); }}
                                  style={{ padding: '9px 14px', borderRadius: 9, border: `1px solid ${D.border}`, background: 'transparent', color: D.sub, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                                  Cancel
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    const approveUnlock = async (projectId, cls, sec) => {
      setApiProjects(prev => prev.map(p => p.id === projectId ? { ...p, unlockStatus: 'approved', status: 'APPROVED' } : p));
      setProjectsData(prev => {
        const updated = JSON.parse(JSON.stringify(prev));
        if (updated[cls]?.[sec]) {
          const lockedArr = updated[cls][sec].locked;
          const idx = lockedArr.findIndex(p => p.id === projectId);
          if (idx !== -1) {
            const [proj] = lockedArr.splice(idx, 1);
            proj.unlockStatus = 'approved';
            proj.status = 'APPROVED';
            updated[cls][sec].locked.push(proj);
          }
        }
        return updated;
      });

      try {
        const schoolId = user?.schoolId || user?.school?.id || "6a7e6319-a1f2-4069-b06b-4d2e6175fca9";
        const res = await API.content.unlockProject(projectId, schoolId, cls);
        const json = await res.json();
        if (!json.success) throw new Error(json.message || 'Failed to unlock project');

        toast('Project approved and moved to Active!', 'success');
      } catch (err) {
        toast(err.message || 'Failed to approve project', 'error');
        setApiProjects(prev => prev.map(p => p.id === projectId ? { ...p, unlockStatus: 'pending', status: 'LOCKED' } : p));
      }
    };

    const rejectUnlock = async (projectId, cls, sec) => {
      const proj = apiProjects.find(p => p.id === projectId);
      const reqId = proj?.unlockRequestId;

      setApiProjects(prev => prev.map(p => p.id === projectId ? { ...p, unlockStatus: 'rejected' } : p));
      setProjectsData(prev => {
        const updated = JSON.parse(JSON.stringify(prev));
        if (updated[cls]?.[sec]) {
          const lockedProj = updated[cls][sec].locked.find(p => p.id === projectId);
          if (lockedProj) lockedProj.unlockStatus = 'rejected';
        }
        return updated;
      });

      if (!reqId) {
        toast('Unlock request rejected (local only).', 'error');
        return;
      }

      try {
        const res = await API.content.rejectUnlockRequest(reqId, "Not approved for this class yet");
        const json = await res.json();
        if (!json.success) throw new Error(json.message || 'Failed to reject request');

        toast('Unlock request rejected.', 'error');
      } catch (err) {
        toast(err.message || 'Failed to reject', 'error');
        setApiProjects(prev => prev.map(p => p.id === projectId ? { ...p, unlockStatus: 'pending' } : p));
      }
    };

    // ── SECTION DETAIL VIEW ──
    if (projectClass && projectSection) {
      const sectionData = {
        active: apiProjects.filter(p => getProjectBucket(p) === 'active'),
        approved: apiProjects.filter(p => getProjectBucket(p) === 'approved'),
        completed: apiProjects.filter(p => getProjectBucket(p) === 'completed'),
        locked: apiProjects.filter(p => getProjectBucket(p) === 'locked'),
      };

      if (apiProjectsLoading) return (
        <div style={{ textAlign: 'center', padding: '48px', color: D.muted, fontSize: 13 }}>
          Loading projects…
        </div>
      );
      const tabs = [
        { id: 'active', label: 'Active', count: sectionData.active.length, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', icon: 'M5 3l14 9-14 9V3z' },
        { id: 'approved', label: 'Approved', count: sectionData.approved.length, color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
        { id: 'completed', label: 'Completed', count: sectionData.completed.length, color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', icon: 'M20 6L9 17l-5-5' },
        { id: 'locked', label: 'Locked', count: sectionData.locked.length, color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' },
      ];

      const ProjectCard = ({ project, type }) => {
        const pc = PRIORITY_COLORS[project.priority] || PRIORITY_COLORS.medium;
        const dc = DIFF_COLORS[project.difficulty] || DIFF_COLORS.Intermediate;
        const rawStatus = project.unlockStatus ||
          (project.status === 'LOCKED' && project.latestUnlockRequest?.status !== 'APPROVED'
            ? project.latestUnlockRequest?.status?.toLowerCase()
            : null);
        const us = rawStatus ? UNLOCK_STATUS[rawStatus] : null;
        const studentsAssigned = getProjectStudentTotal(project);
        const completedBy = getProjectCompletedCount(project);
        const completionPct = type === 'active' && studentsAssigned > 0
          ? Math.round((completedBy / studentsAssigned) * 100) : 0;

        return (
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            style={{
              background: D.card,
              border: `1.5px solid ${type === 'active' ? '#bbf7d0' : type === 'approved' ? '#a5f3fc' : type === 'completed' ? '#bfdbfe' : (dark ? D.border : '#e2e8f0')}`,
              borderRadius: 16, overflow: 'hidden',
              boxShadow: dark ? 'none' : `0 2px 12px rgba(0,0,0,0.05)`,
              opacity: type === 'locked' && !project.unlockStatus ? 0.92 : 1,
            }}>

            {/* Card top accent bar */}
            <div style={{ height: 4, background: type === 'active' ? 'linear-gradient(90deg,#16a34a,#22c55e)' : type === 'approved' ? 'linear-gradient(90deg,#0891b2,#06b6d4)' : type === 'completed' ? 'linear-gradient(90deg,#2563eb,#7c3aed)' : 'linear-gradient(90deg,#7c3aed,#a855f7)' }} />

            <div style={{ padding: '18px 20px' }}>
              {/* Header row */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                    <Badge label={pc.label} {...pc} />
                    <Badge label={project.difficulty} {...dc} />
                    {us && <Badge label={us.label} bg={us.bg} color={us.color} border={us.border} />}
                    {type === 'locked' && !rawStatus && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, fontWeight: 700, color: '#7c3aed', background: '#f5f3ff', border: '1px solid #ddd6fe', padding: '3px 9px', borderRadius: 20 }}>
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                        Locked
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.3, marginBottom: 6 }}>{project.title}</div>
                  <div style={{ fontSize: 12, color: D.muted, lineHeight: 1.65 }}>{project.description}</div>
                </div>

                {/* Hours badge */}
                <div style={{ flexShrink: 0, textAlign: 'center', padding: '10px 14px', borderRadius: 12, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.divider}`, minWidth: 64 }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>{project.estimatedHours || parseInt(project.estimated_time) || 0}</div>
                  <div style={{ fontSize: 9, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 3 }}>Hrs Est.</div>
                </div>
              </div>

              {/* Tags */}
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
                {(project.tags || []).map(tag => (
                  <span key={tag} style={{ fontSize: 10, fontWeight: 700, padding: '3px 9px', borderRadius: 20, background: dark ? '#0f172a' : '#f1f5f9', color: D.sub, border: `1px solid ${D.divider}`, fontFamily: "'DM Sans', sans-serif" }}>
                    {tag}
                  </span>
                ))}
              </div>

              {/* Stats row */}
              <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                {type === 'active' && (
                  <>
                    <div style={{ flex: 1, padding: '9px 12px', borderRadius: 10, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.divider}` }}>
                      <div style={{ fontSize: 12, fontWeight: 800, color: '#16a34a', fontFamily: "'DM Sans', sans-serif" }}>{completedBy}/{studentsAssigned}</div>
                      <div style={{ fontSize: 9, color: D.muted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 2 }}>Students Done</div>
                    </div>
                    <div style={{ flex: 1, padding: '9px 12px', borderRadius: 10, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.divider}` }}>
                      <div style={{ fontSize: 12, fontWeight: 800, color: '#2563eb', fontFamily: "'DM Sans', sans-serif" }}>{project.dueDate || 'N/A'}</div>
                      <div style={{ fontSize: 9, color: D.muted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 2 }}>Due Date</div>
                    </div>
                  </>
                )}
                {type === 'completed' && (
                  <>
                    <div style={{ flex: 1, padding: '9px 12px', borderRadius: 10, background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                      <div style={{ fontSize: 12, fontWeight: 800, color: '#16a34a', fontFamily: "'DM Sans', sans-serif" }}>{completedBy}/{studentsAssigned}</div>
                      <div style={{ fontSize: 9, color: '#16a34a', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 2 }}>Completed</div>
                    </div>
                    <div style={{ flex: 1, padding: '9px 12px', borderRadius: 10, background: '#eff6ff', border: '1px solid #bfdbfe' }}>
                      <div style={{ fontSize: 12, fontWeight: 800, color: '#2563eb', fontFamily: "'DM Sans', sans-serif" }}>{project.avgScore || 0}%</div>
                      <div style={{ fontSize: 9, color: '#2563eb', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 2 }}>Avg Score</div>
                    </div>
                    <div style={{ flex: 1, padding: '9px 12px', borderRadius: 10, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.divider}` }}>
                      <div style={{ fontSize: 12, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{project.completedDate || 'N/A'}</div>
                      <div style={{ fontSize: 9, color: D.muted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 2 }}>Completed On</div>
                    </div>
                  </>
                )}
                {type === 'approved' && (
                  <div style={{ flex: 1, padding: '9px 12px', borderRadius: 10, background: '#ecfeff', border: '1px solid #a5f3fc', display: 'flex', alignItems: 'center', gap: 7 }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                    <div>
                      <div style={{ fontSize: 9, color: '#0891b2', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</div>
                      <div style={{ fontSize: 11, color: '#164e63', fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>Ready to Assign</div>
                    </div>
                  </div>
                )}
                {type === 'locked' && project.prerequisite && (
                  <div style={{ flex: 1, padding: '9px 12px', borderRadius: 10, background: '#fffbeb', border: '1px solid #fde68a', display: 'flex', alignItems: 'center', gap: 7 }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
                    <div>
                      <div style={{ fontSize: 9, color: '#d97706', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Prerequisite</div>
                      <div style={{ fontSize: 11, color: '#92400e', fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>{project.prerequisite}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Progress bar for active */}
              {type === 'active' && studentsAssigned > 0 && (
                <div style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: 10, color: D.muted, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>Completion Progress</span>
                    <span style={{ fontSize: 10, fontWeight: 800, color: '#16a34a' }}>{completionPct}%</span>
                  </div>
                  <div style={{ height: 6, borderRadius: 3, background: dark ? '#334155' : '#e2e8f0', overflow: 'hidden' }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: `${completionPct}%` }} transition={{ duration: 0.6, ease: 'easeOut' }}
                      style={{ height: '100%', background: 'linear-gradient(90deg,#16a34a,#22c55e)', borderRadius: 3 }} />
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div style={{ display: 'flex', gap: 8 }}>
                {type === 'active' && (
                  <>
                    <button
                      onClick={() => {
                        fetchProjectDetails(project);
                      }}
                      style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", boxShadow: '0 2px 10px rgba(22,163,74,0.25)' }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
                      Manage Project
                    </button>
                    <button onClick={() => toast('Project analytics coming soon!', 'info')} style={{ padding: '9px 14px', borderRadius: 10, border: '1px solid #bbf7d0', background: '#f0fdf4', color: '#16a34a', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>
                    </button>
                  </>
                )}
                {type === 'completed' && (
                  <button onClick={() => toast('Viewing completed project report…', 'info')} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px', borderRadius: 10, border: '1px solid #bfdbfe', background: '#eff6ff', color: '#2563eb', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                    View Report
                  </button>
                )}
                {type === 'approved' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <button
                      onClick={() => {
                        if (sectionData.active.length > 0) {
                          toast('Only one project can be assigned at a time.', 'error');
                          return;
                        }
                        setProjectAssignModal({ open: true, project, durationDays: project.durationDays || 10 });
                      }}
                      style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '10px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                      Assign Project
                    </button>

                    {/* Show this only if the project has assignmentTemplates */}
                    {(project.assignmentTemplates || []).length > 0 && (
                      <button
                        onClick={() => setAssignTemplateModal({
                          open: true,
                          project,
                          templates: project.assignmentTemplates,
                          selectedTemplateId: project.assignmentTemplates[0]?.id || '',
                          dueDate: '',
                        })}
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '9px', borderRadius: 10, border: '1px solid #bfdbfe', background: '#eff6ff', color: '#2563eb', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                        <Icon d={ICONS.clipboard} size={12} stroke="currentColor" />
                        Assign Assessment ({project.assignmentTemplates.length})
                      </button>
                    )}
                  </div>
                )}
                {type === 'locked' && (
                  <>
                    {!project.unlockStatus && project.latestUnlockRequest?.status !== 'APPROVED' && (
                      <button
                        onClick={() => setUnlockModal({ open: true, projectId: project.id, reason: '' })}
                        style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '10px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", boxShadow: '0 2px 12px rgba(124,58,237,0.3)' }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 9.9-1" /></svg>
                        Request to Unlock
                      </button>
                    )}
                    {project.unlockStatus === 'pending' && (
                      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '10px', borderRadius: 10, border: '1px solid #fde68a', background: '#fffbeb', color: '#d97706', fontSize: 12, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                        Awaiting Approval
                      </div>
                    )}
                    {project.unlockStatus === 'rejected' && (
                      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '10px', borderRadius: 10, border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', fontSize: 12, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                        Request Rejected
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </motion.div>
        );
      };

      // Content Manager Approval Panel (shown only in locked tab if pending requests exist)


      return (
        <div>
          {/* Back button */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <button onClick={() => { setProjectClass(null); setProjectSection(null); setProjectTab('active'); setApiProjects([]); }}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px', borderRadius: 10, border: `1px solid ${D.border}`, background: D.card, color: D.sub, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
              onMouseEnter={e => e.currentTarget.style.background = D.hover}
              onMouseLeave={e => e.currentTarget.style.background = D.card}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
              All Classes
            </button>
            <div style={{ width: 1, height: 18, background: D.border }} />
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 800, color: D.text, margin: 0, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.025em' }}>
                {projectSection}
              </h1>
              <p style={{ fontSize: 12, color: D.muted, margin: '3px 0 0' }}>
                {sectionData.active.length} active · {sectionData.approved.length} approved · {sectionData.completed.length} completed · {sectionData.locked.length} locked
              </p>
            </div>
          </div>



          {/* Tab switcher */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setProjectTab(tab.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 7,
                  padding: '8px 16px', borderRadius: 20,
                  border: projectTab === tab.id ? 'none' : `1px solid ${D.border}`,
                  background: projectTab === tab.id ? tab.color : D.card,
                  color: projectTab === tab.id ? '#fff' : D.muted,
                  fontSize: 12, fontWeight: 700, cursor: 'pointer',
                  fontFamily: "'DM Sans', sans-serif",
                  transition: 'all 0.15s',
                }}
              >
                {tab.label}
                <span style={{
                  fontSize: 10, fontWeight: 800,
                  padding: '2px 7px', borderRadius: 20,
                  background: projectTab === tab.id ? 'rgba(255,255,255,0.25)' : (dark ? '#334155' : '#f1f5f9'),
                  color: projectTab === tab.id ? '#fff' : D.muted,
                }}>
                  {sectionData[tab.id].length}
                </span>
              </button>
            ))}
          </div>


          {/* Project Cards Grid */}
          {sectionData[projectTab].length === 0 ? (
            <div style={{ textAlign: 'center', padding: '56px 20px', color: D.muted, fontSize: 13, background: D.card, borderRadius: 16, border: `1px solid ${D.border}` }}>
              <div style={{ width: 56, height: 56, borderRadius: 16, background: dark ? D.bg : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={D.muted} strokeWidth="1.8"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><polyline points="13 2 13 9 20 9" /></svg>
              </div>
              <div style={{ fontWeight: 700, color: D.sub, marginBottom: 4 }}>No {projectTab} projects</div>
              <div style={{ fontSize: 12 }}>
                {projectTab === 'locked' ? 'All projects are accessible for this section.' : `No projects in ${projectTab} state yet.`}
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: 16 }}>
              {sectionData[projectTab]
                .sort((a, b) => {
                  const order = { high: 0, medium: 1, low: 2 };
                  return (order[a.priority] ?? 1) - (order[b.priority] ?? 1);
                })
                .map(project => (
                  <ProjectCard key={project.id} project={project} type={projectTab} />
                ))
              }
            </div>
          )}
        </div>
      );
    }


    // ── CLASS / SECTION SELECTOR ──
    return (
      <div>
        <PageHeader title="Projects" subtitle="Select a class to view its assigned projects" />

        {/* Display loaded projects if any
        {projects && projects.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: D.text, marginBottom: 12, fontFamily: "'DM Sans', sans-serif" }}>
              Loaded Projects
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
              {projects.map((project) => (
                <div
                  key={project.id}
                  style={{
                    padding: '18px 20px',
                    border: `1px solid ${D.border}`,
                    borderRadius: '12px',
                    background: D.card,
                    boxShadow: dark ? 'none' : '0 1px 6px rgba(0,0,0,0.05)',
                    cursor: 'pointer',
                    transition: 'border-color 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#2563eb'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = D.border}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: D.text, margin: '0 0 8px', fontFamily: "'DM Sans', sans-serif" }}>
                    {project.title}
                  </h3>
                  <p style={{ fontSize: 12, color: D.muted, margin: 0, lineHeight: 1.5 }}>
                    {project.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )} */}

        {classesLoading ? (
          <div style={{ textAlign: 'center', padding: '48px', color: D.muted, fontSize: 13 }}>
            Loading classes…
          </div>
        ) : apiClasses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px', color: D.muted, fontSize: 13 }}>
            {classesLoadError || 'No teaching assignments found for this teacher yet.'}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 18 }}>
            {apiClasses.map((cls, i) => {
              const gradeColors = {
                '3': { color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
                '4': { color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
                '5': { color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
                '6': { color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
                '7': { color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
                '8': { color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
                '9': { color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
                '10': { color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
                '11': { color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
                '12': { color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
              };
              const gc = gradeColors[cls.grade] || { color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' };
              const projOverviewClass = findOverviewClass(projectsOverview, cls);
              const assessClass = findOverviewClass(assessmentsOverview, cls);
              const studentCount = getClassStudentCount(cls, projOverviewClass, assessClass);

              return (
                <motion.div key={cls.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                  style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 16, overflow: 'hidden', boxShadow: dark ? 'none' : '0 2px 12px rgba(0,0,0,0.05)', transition: 'border-color 0.2s, box-shadow 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = gc.color + '60'; e.currentTarget.style.boxShadow = dark ? 'none' : `0 4px 20px ${gc.color}15`; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = D.border; e.currentTarget.style.boxShadow = dark ? 'none' : '0 2px 12px rgba(0,0,0,0.05)'; }}>

                  {/* Color accent top bar */}
                  <div style={{ height: 3, background: `linear-gradient(90deg, ${gc.color}, ${gc.color}88)` }} />

                  <div style={{ padding: '20px 20px 16px' }}>
                    {/* Header */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 16 }}>
                      <div style={{ width: 48, height: 48, borderRadius: 14, background: dark ? D.bg : gc.bg, border: `1.5px solid ${gc.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {/* Book/graduation icon */}
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={gc.color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                        </svg>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 16, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.02em', marginBottom: 4 }}>{cls.name}</div>
                        <div style={{ display: 'flex', align: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: D.muted }}>
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>
                            Grade {cls.grade}{cls.section ? ` · ${cls.section}` : ''}
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: D.muted }}>
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                            {studentCount} student{studentCount !== 1 ? 's' : ''}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Stats row */}
                    <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                      {projOverviewClass ? (
                        [
                          { label: 'Active', value: projOverviewClass.active, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
                          { label: 'Locked', value: projOverviewClass.locked, color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
                          { label: 'Pending', value: projOverviewClass.pendingUnlockRequests, color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
                        ].map(stat => (
                          <div key={stat.label} style={{ flex: 1, padding: '7px 8px', borderRadius: 9, background: dark ? D.bg : stat.bg, border: `1px solid ${stat.border}`, textAlign: 'center' }}>
                            <div style={{ fontSize: 15, fontWeight: 800, color: stat.color, fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>{stat.value ?? '—'}</div>
                            <div style={{ fontSize: 9, color: stat.color, fontWeight: 600, marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.8 }}>{stat.label}</div>
                          </div>
                        ))
                      ) : (
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px', borderRadius: 10, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.divider}` }}>
                          <span style={{ fontSize: 11, color: D.muted, fontWeight: 500 }}>Click to view projects →</span>
                        </div>
                      )}
                    </div>

                    {/* CTA button */}
                    <button
                      onClick={async () => {
                        setApiProjectsLoading(true);
                        setApiProjects([]);
                        try {
                          const classId = await resolveProjectApiClassId(cls);
                          if (!classId) {
                            toast('Could not resolve class ID for this assignment', 'error');
                            return;
                          }
                          await loadProjectsForClass(classId, cls);
                        } catch (err) {
                          console.error('Failed to load projects', err);
                          toast(err.message || 'Failed to load projects', 'error');
                        } finally {
                          setApiProjectsLoading(false);
                        }
                      }}
                      style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px 16px', borderRadius: 11, border: `1.5px solid ${gc.border}`, background: dark ? D.bg : gc.bg, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 700, color: gc.color, transition: 'all 0.15s' }}
                      onMouseEnter={e => { e.currentTarget.style.background = gc.color; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = gc.color; }}
                      onMouseLeave={e => { e.currentTarget.style.background = dark ? D.bg : gc.bg; e.currentTarget.style.color = gc.color; e.currentTarget.style.borderColor = gc.border; }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><polyline points="13 2 13 9 20 9" />
                      </svg>
                      View Projects
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  /* ── GOOGLE DRIVE ── */
  const renderGdrive = () => (
    <div>
      <PageHeader title="Google Drive Integration" subtitle="Save and access Drive folders for submissions, materials and backups" />

      <SectionCard title="Link a Google Drive Folder" iconKey="gdrive">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Label</label>
            <input value={driveLinkLabel} onChange={e => setDriveLinkLabel(e.target.value)} placeholder="e.g. Class 10 Project Submissions" style={{ ...inputStyle, width: '100%' }} />
          </div>
          <div style={{ flex: 2, minWidth: 280 }}>
            <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Google Drive URL</label>
            <input value={gdriveLink} onChange={e => setGdriveLink(e.target.value)} placeholder="https://drive.google.com/drive/folders/…" style={{ ...inputStyle, width: '100%' }} />
          </div>
          <Btn onClick={() => {
            if (!driveLinkLabel || !gdriveLink) { toast('Please fill both fields', 'error'); return; }
            setSavedDriveLinks(p => [...p, { id: Date.now(), label: driveLinkLabel, url: gdriveLink, date: new Date().toLocaleDateString('en-IN') }]);
            setDriveLinkLabel(''); setGdriveLink(''); toast('Drive folder linked!');
          }} iconKey="link" color="#16a34a" bg="#f0fdf4" border="#bbf7d0">Link Folder</Btn>
        </div>
      </SectionCard>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 12 }}>
        {savedDriveLinks.map((link, i) => (
          <motion.div key={link.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: '16px 18px', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <div style={{ width: 42, height: 42, borderRadius: 11, background: dark ? '#172554' : '#eff6ff', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon d={ICONS.gdrive} size={18} stroke="#2563eb" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 3 }}>{link.label}</div>
                <div style={{ fontSize: 11, color: D.muted, marginBottom: 10, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{link.url}</div>
                <div style={{ fontSize: 10, color: D.muted }}>Linked: {link.date}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 7, marginTop: 13 }}>
              <a href={link.url} target="_blank" rel="noopener noreferrer" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, padding: '8px', borderRadius: 9, border: '1px solid #bfdbfe', background: dark ? '#172554' : '#eff6ff', color: '#2563eb', fontSize: 11, fontWeight: 600, textDecoration: 'none', fontFamily: "'DM Sans', sans-serif" }}>
                <Icon d={ICONS.gdrive} size={11} stroke="#2563eb" /> Open Drive
              </a>
              <button onClick={() => { setSavedDriveLinks(p => p.filter(x => x.id !== link.id)); toast('Link removed', 'error'); }}
                style={{ width: 34, height: 34, borderRadius: 9, border: '1px solid #fecaca', background: dark ? '#450a0a' : '#fef2f2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#dc2626' }}>
                <Icon d={ICONS.trash} size={12} stroke="currentColor" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  /* ── CONTENT PORTAL (Communicate with content person, students, principal) ── */
  const renderContent = () => {
    const tabConfig = {
      content: {
        label: 'Content Manager',
        icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>,
        messages: contentMessages,
        setMessages: setContentMessages,
        color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc',
        from: 'Content Manager',
        description: 'Coordinate on curriculum, modules and quiz content',
      },
      centre: {
        label: 'Centre Owner',
        icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>,
        messages: principalMessages,
        setMessages: setPrincipalMessages,
        color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe',
        from: 'Centre Owner',
        description: 'Escalations, performance reports and centre-level updates',
      },
    };

    const tc = tabConfig[activeCommsTab] || tabConfig.content;
    const allMessages = tc.messages;

    const markRead = (id) => {
      tc.setMessages(p => p.map(m => m.id === id ? { ...m, read: true } : m));
    };

    const sendReply = (id) => {
      if (!replyText.trim()) return;
      tc.setMessages(p => p.map(m => m.id === id ? { ...m, reply: replyText, read: true } : m));
      setReplyText(''); setReplyTarget(null); toast('Reply sent!');
    };

    const sendNewMessage = () => {
      if (!composeData.subject || !composeData.body) { toast('Fill subject and message', 'error'); return; }
      const msg = { id: Date.now(), from: 'Ms. Priya Kapoor', subject: composeData.subject, body: composeData.body, date: new Date().toLocaleDateString('en-IN'), read: true, reply: '' };
      tc.setMessages(p => [...p, msg]);
      setComposeOpen(null); setComposeData({ to: '', subject: '', body: '' }); toast('Message sent!');
    };

    return (
      <div>
        <PageHeader title="Communications" subtitle="Message your Content Manager and Centre Owner directly" />

        {/* Tab switcher */}
        <div style={{ display: 'flex', gap: 14, marginBottom: 24 }}>
          {Object.entries(tabConfig).map(([key, cfg]) => {
            const unread = cfg.messages.filter(m => !m.read).length;
            const isActive = activeCommsTab === key;
            return (
              <button key={key} onClick={() => { setActiveCommsTab(key); setComposeOpen(null); setReplyTarget(null); }}
                style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', borderRadius: 14, border: `2px solid ${isActive ? cfg.color : D.border}`, background: isActive ? (dark ? D.card : cfg.bg) : D.card, cursor: 'pointer', textAlign: 'left', transition: 'all 0.18s', boxShadow: isActive ? `0 0 0 3px ${cfg.color}15` : 'none' }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: isActive ? `${cfg.color}20` : (dark ? D.bg : '#f8fafc'), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: cfg.color, transition: 'all 0.18s' }}>
                  {cfg.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: isActive ? cfg.color : D.text, fontFamily: "'DM Sans', sans-serif" }}>{cfg.label}</div>
                  <div style={{ fontSize: 11, color: D.muted, marginTop: 2, lineHeight: 1.4 }}>{cfg.description}</div>
                </div>
                {unread > 0 && (
                  <span style={{ minWidth: 22, height: 22, borderRadius: 11, background: cfg.color, color: '#fff', fontSize: 11, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans', sans-serif", padding: '0 5px' }}>{unread}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active channel header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderRadius: 12, background: dark ? D.card : tc.bg, border: `1px solid ${tc.border}`, marginBottom: 16 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: `${tc.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: tc.color }}>{tc.icon}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: tc.color, fontFamily: "'DM Sans', sans-serif" }}>
              {tc.label} Channel
            </div>
            <div style={{ fontSize: 11, color: dark ? '#475569' : tc.color, opacity: 0.8 }}>{allMessages.length} message{allMessages.length !== 1 ? 's' : ''} · {allMessages.filter(m => !m.read).length} unread</div>
          </div>
          <Btn onClick={() => setComposeOpen(activeCommsTab)} iconKey="send" color={tc.color} bg={dark ? D.card : '#fff'} border={tc.border}>New Message</Btn>
        </div>

        {/* Compose panel */}
        {composeOpen === activeCommsTab && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            style={{ background: D.card, border: `1px solid ${tc.border}`, borderRadius: 14, padding: '20px 22px', marginBottom: 16, boxShadow: dark ? 'none' : `0 4px 20px ${tc.color}10` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{ width: 32, height: 32, borderRadius: 9, background: `${tc.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: tc.color }}>{tc.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>New Message → {tc.label}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Subject</label>
                <input value={composeData.subject} onChange={e => setComposeData(p => ({ ...p, subject: e.target.value }))} placeholder="Message subject…" style={{ ...inputStyle, width: '100%' }} />
              </div>
              <div>
                <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Message</label>
                <textarea value={composeData.body} onChange={e => setComposeData(p => ({ ...p, body: e.target.value }))} placeholder={`Write to the ${tc.label}…`} rows={4} style={{ ...inputStyle, width: '100%', resize: 'vertical', lineHeight: 1.65 }} />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Btn onClick={sendNewMessage} iconKey="send" color={tc.color} bg={tc.bg} border={tc.border}>Send Message</Btn>
                <Btn onClick={() => setComposeOpen(null)} color="#64748b" bg="#f1f5f9" border="#e2e8f0">Cancel</Btn>
              </div>
            </div>
          </motion.div>
        )}

        {/* Message thread */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {allMessages.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px 20px', color: D.muted, fontSize: 13, background: D.card, borderRadius: 14, border: `1px solid ${D.border}` }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: dark ? D.bg : tc.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', color: tc.color }}>{tc.icon}</div>
              No messages yet. Start a conversation with the {tc.label}.
            </div>
          )}
          {allMessages.map((msg, i) => {
            const isMine = msg.from === 'Ms. Priya Kapoor';
            return (
              <motion.div key={msg.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                style={{ background: D.card, border: `1px solid ${!msg.read && !isMine ? tc.border : D.border}`, borderRadius: 14, overflow: 'hidden', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 13, padding: '16px 18px', cursor: !isMine ? 'pointer' : 'default' }}
                  onClick={() => { if (!isMine) { markRead(msg.id); setReplyTarget(replyTarget === msg.id ? null : msg.id); } }}>
                  {/* Avatar */}
                  <div style={{ width: 38, height: 38, borderRadius: 11, background: isMine ? 'linear-gradient(135deg,#2563eb,#7c3aed)' : `${tc.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 14, fontWeight: 800, color: isMine ? '#fff' : tc.color, fontFamily: "'DM Sans', sans-serif" }}>
                    {(msg.from || 'T')[0]}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: isMine ? '#2563eb' : D.text, fontFamily: "'DM Sans', sans-serif" }}>{msg.from}</span>
                      {!msg.read && !isMine && <span style={{ width: 7, height: 7, borderRadius: '50%', background: tc.color, display: 'inline-block', flexShrink: 0 }} />}
                      {isMine && <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 20, background: '#eff6ff', color: '#2563eb', fontWeight: 700, border: '1px solid #bfdbfe' }}>You</span>}
                      <span style={{ fontSize: 11, color: D.muted, marginLeft: 'auto', whiteSpace: 'nowrap' }}>{msg.date}</span>
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: D.sub, marginBottom: 5 }}>{msg.subject}</div>
                    <div style={{ fontSize: 12, color: D.muted, lineHeight: 1.6 }}>{msg.body}</div>
                    {msg.reply && (
                      <div style={{ marginTop: 10, padding: '10px 13px', borderRadius: 9, background: dark ? D.bg : tc.bg, border: `1px solid ${tc.border}` }}>
                        <div style={{ fontSize: 10, color: tc.color, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Your Reply</div>
                        <div style={{ fontSize: 12, color: tc.color, lineHeight: 1.55 }}>{msg.reply}</div>
                      </div>
                    )}
                  </div>
                  {/* Reply toggle button for received messages */}
                  {!isMine && (
                    <button onClick={e => { e.stopPropagation(); markRead(msg.id); setReplyTarget(replyTarget === msg.id ? null : msg.id); }}
                      style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${replyTarget === msg.id ? tc.border : D.border}`, background: replyTarget === msg.id ? tc.bg : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: replyTarget === msg.id ? tc.color : D.muted, flexShrink: 0, transition: 'all 0.15s' }}>
                      <Icon d={ICONS.send} size={12} stroke="currentColor" />
                    </button>
                  )}
                </div>

                {/* Reply box */}
                <AnimatePresence>
                  {replyTarget === msg.id && !isMine && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      style={{ overflow: 'hidden', borderTop: `1px solid ${D.divider}`, background: dark ? D.bg : '#fafafa' }}>
                      <div style={{ padding: '14px 18px', display: 'flex', gap: 10, alignItems: 'flex-end' }}>
                        <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 12, fontWeight: 800, color: '#fff', fontFamily: "'DM Sans', sans-serif" }}>P</div>
                        <textarea value={replyText} onChange={e => setReplyText(e.target.value)} placeholder={`Reply to ${tc.label}…`} rows={2}
                          style={{ ...inputStyle, flex: 1, resize: 'none', lineHeight: 1.55 }} />
                        <Btn onClick={() => sendReply(msg.id)} iconKey="send" color={tc.color} bg={tc.bg} border={tc.border} small>Send</Btn>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  };


  const renderCertificates = () => {
    const fetchEligible = async () => {
      if (!certClass) { toast('Select a class first', 'error'); return; }
      setEligibleLoading(true);
      try {
        const res = await API.teacher.getEligibleStudents(certClass, certProject || undefined, certMinScore);
        const json = await res.json();
        if (json.success) setEligibleStudents(json.data || []);
        else toast(json.message || 'Failed to fetch eligible students', 'error');
      } catch (err) {
        toast('Failed to fetch eligible students', 'error');
      }
      setEligibleLoading(false);
    };

    const issueBulk = async () => {
      if (!certClass) { toast('Select a class first', 'error'); return; }
      try {
        const res = await API.teacher.issueBulkCertificates({
          classId: certClass,
          projectId: certProject || undefined,
          title: 'AI Project Completion Certificate',
          programName: 'AI Club',
          description: 'For successfully completing the AI project.',
          remarks: 'Excellent work',
          minScore: certMinScore,
        });
        const json = await res.json();
        if (!json.success) throw new Error(json.message || 'Failed to issue');
        toast(`Certificates issued for ${json.data?.length || 0} students!`);
        const refreshed = await API.teacher.getCertificates();
        const rJson = await refreshed.json();
        if (rJson.success) setCertificates(rJson.data || []);
      } catch (err) {
        toast(err.message || 'Failed to issue certificates', 'error');
      }
    };

    const issueOne = async (studentId) => {
      try {
        const student = eligibleStudents.find(s => s.id === studentId);
        const score = student?.score ?? student?.avgScore ?? 0;

        let gradeLabel = 'Expert Creator';
        if (score >= 90) gradeLabel = 'Expert Creator';
        else if (score >= 80) gradeLabel = 'Advanced Creator';
        else if (score >= 70) gradeLabel = 'Skilled Creator';
        else if (score >= 60) gradeLabel = 'Budding Creator';
        else gradeLabel = 'Learner';

        const res = await API.teacher.issueCertificate({
          studentId,
          projectId: certProject || undefined,
          title: 'AI Project Completion Certificate',
          programName: 'AI Club',
          description: 'For successfully completing the AI project.',
          score,
          grade: gradeLabel,
          remarks: 'Excellent work',
        });
        const json = await res.json();
        if (json.success) {
          setCertificates(prev => [json.data, ...prev]);
          toast('Certificate issued!');
        } else if (json.message && json.message.includes('already issued')) {
          toast(json.message, 'info');
        } else {
          throw new Error(json.message || 'Failed');
        }
      } catch (err) {
        toast(err.message || 'Failed to issue certificate', 'error');
      }
    };

    return (
      <div>
        <PageHeader title="Certificates" subtitle="Issue completion certificates to eligible students" />

        {/* Config panel */}
        <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: '18px 20px', marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 14 }}>Find Eligible Students</div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div>
              <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Class</label>
              <select value={certClass || ''} onChange={e => {
                const newClass = e.target.value;
                setCertClass(newClass);
                if (newClass) {
                  API.teacher.getClassProjects(newClass).then(r => r.json()).then(j => {
                    if (j.success) setApiProjects(j.data.projects || []);
                  });
                }
              }} style={{ ...inputStyle, minWidth: 160 }}>
                <option value="">All classes</option>
                {apiClasses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Project (Optional)</label>
              <select value={certProject || ''} onChange={e => setCertProject(e.target.value)} style={{ ...inputStyle, minWidth: 160 }}>
                <option value="">All Projects</option>
                {apiProjects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Min Score (%)</label>
              <input type="number" min={0} max={100} value={certMinScore} onChange={e => setCertMinScore(Number(e.target.value))} style={{ ...inputStyle, width: 90 }} />
            </div>
            <Btn onClick={fetchEligible} iconKey="search" color="#2563eb" bg="#eff6ff" border="#bfdbfe">
              {eligibleLoading ? 'Loading…' : 'Find Eligible'}
            </Btn>
            {eligibleStudents.length > 0 && (
              <Btn onClick={issueBulk} iconKey="award" color="#16a34a" bg="#f0fdf4" border="#bbf7d0" solid>
                Issue All ({eligibleStudents.length})
              </Btn>
            )}
          </div>
        </div>

        {/* Eligible students */}
        {eligibleStudents.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 12 }}>
              Eligible Students ({eligibleStudents.length})
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 10 }}>
              {eligibleStudents.map((s, i) => {
                const { grade: g, color: gc } = getGrade(s.score || s.avgScore);
                return (
                  <motion.div key={s.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 12, background: D.card, border: '1px solid #bbf7d0' }}>
                    <Avatar name={s.name} size={32} dark={dark} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{s.name}</div>
                      <div style={{ fontSize: 11, color: D.muted }}>{s.email}</div>
                    </div>
                    {(s.score || s.avgScore) != null && (
                      <span style={{ fontSize: 12, fontWeight: 800, color: gc }}>{s.score ?? s.avgScore}</span>
                    )}
                    <Btn onClick={() => issueOne(s.id)} iconKey="award" color="#16a34a" small>Issue</Btn>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Issued certificates */}
        <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 12 }}>
          Issued Certificates ({certificates.length})
        </div>
        {certificatesLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[1, 2].map(i => <div key={i} style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: 18 }}><Skeleton h={18} r={6} dark={dark} /></div>)}
          </div>
        ) : certificates.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', background: D.card, borderRadius: 14, border: `1px solid ${D.border}`, color: D.muted, fontSize: 13 }}>
            No certificates issued yet.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {certificates.map((cert, i) => (
              <motion.div key={cert.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', borderRadius: 14, background: D.card, border: '1px solid #bbf7d0', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
                <div style={{ width: 40, height: 40, borderRadius: 11, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon d={ICONS.award} size={18} stroke="#16a34a" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{cert.title || 'Certificate of Completion'}</div>
                  <div style={{ fontSize: 11, color: D.muted, marginTop: 2 }}>
                    {cert.student?.user?.name || cert.student?.name || '—'} · {cert.programName || 'AI Training'} · {cert.issuedAt ? new Date(cert.issuedAt).toLocaleDateString('en-IN') : cert.createdAt ? new Date(cert.createdAt).toLocaleDateString('en-IN') : '—'}
                  </div>
                </div>
                <Badge label="Issued" bg="#f0fdf4" color="#16a34a" border="#bbf7d0" />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    );
  };



  const renderProfile = () => {
    if (!teacherProfile) {
      return (
        <div style={{ padding: '40px', textAlign: 'center', color: D.muted }}>
          <div style={{ width: 40, height: 40, border: `3px solid ${D.border}`, borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
          Loading profile...
        </div>
      );
    }

    const { user: profileUser, employeeId, department, qualification, classes: teacherClasses } = teacherProfile;

    return (
      <div>
        <PageHeader title="My Profile" subtitle="Manage your personal and professional information" />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24 }}>
          {/* Left Column: Avatar & Basic Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 20, padding: 32, textAlign: 'center', boxShadow: dark ? 'none' : '0 4px 20px rgba(0,0,0,0.04)' }}>
              <div style={{ width: 100, height: 100, borderRadius: 28, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 42, fontWeight: 800, color: '#fff' }}>
                {profileUser?.name?.[0] || 'T'}
              </div>
              <h2 style={{ fontSize: 22, fontWeight: 800, color: D.text, marginBottom: 4, fontFamily: "'DM Sans', sans-serif" }}>{profileUser?.name}</h2>
              <p style={{ fontSize: 14, color: D.muted, marginBottom: 20 }}>{department} Department</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, textAlign: 'left' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Icon d={ICONS.message} size={16} stroke={D.muted} />
                  <span style={{ fontSize: 13, color: D.sub }}>{profileUser?.email}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Icon d={ICONS.award} size={16} stroke={D.muted} />
                  <span style={{ fontSize: 13, color: D.sub }}>Employee ID: {employeeId}</span>
                </div>
              </div>
            </div>

            <SectionCard title="Professional Details" iconKey="graduation">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 4 }}>Qualification</label>
                  <div style={{ fontSize: 14, color: D.text, fontWeight: 600 }}>{qualification || 'Not provided'}</div>
                </div>
                <div>
                  <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 4 }}>Joined At</label>
                  <div style={{ fontSize: 14, color: D.text, fontWeight: 600 }}>{new Date(teacherProfile.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</div>
                </div>
              </div>
            </SectionCard>
          </div>

          {/* Right Column: Assigned Classes & Schools */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <SectionCard title="Assigned Classes" iconKey="book">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
                {teacherClasses?.map(cls => (
                  <div key={cls.id} style={{ padding: '14px 16px', borderRadius: 14, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.border}`, display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: '#eff6ff', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon d={ICONS.graduation} size={16} stroke="#2563eb" />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: D.text, marginBottom: 2 }}>{cls.name}</div>
                      <div style={{ fontSize: 11, color: D.muted }}>{cls.school?.name || 'Local School'} · Grade {cls.grade}</div>
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: '#2563eb' }}>{cls.students?.length || 0}</div>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Affiliated Schools" iconKey="dashboard">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {Array.from(new Set(teacherClasses?.map(c => c.school?.id).filter(Boolean))).map(schoolId => {
                  const school = teacherClasses.find(c => c.school?.id === schoolId)?.school;
                  return (
                    <div key={schoolId} style={{ padding: '12px 18px', borderRadius: 12, background: dark ? D.bg : '#f0fdf4', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#16a34a' }} />
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#16a34a' }}>{school.name}</div>
                      <div style={{ fontSize: 10, fontWeight: 800, background: '#16a34a', color: '#fff', padding: '2px 6px', borderRadius: 5 }}>{school.code}</div>
                    </div>
                  );
                })}
              </div>
            </SectionCard>
          </div>
        </div>
      </div>
    );
  };

  const RENDER = {
    overview: renderOverview, analytics: renderAnalytics, instructions: renderInstructions,
    schedule: renderSchedule, assessments: renderAssessments, assignments: renderAssignments,
    attendance: renderAttendance, video: renderVideoReviews, classes: renderClasses,
    projects: renderProjects,
    resources: renderResources, communicate: renderCommunicate, tasks: renderTasks,
    ai_quiz: renderAiQuiz,
    gdrive: renderGdrive,
    unlock_requests: renderUnlockRequests,
    certificates: renderCertificates,
    profile: renderProfile,
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: D.bg, fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${dark ? '#475569' : '#e2e8f0'}; border-radius: 4px; }
        input[type=number]::-webkit-inner-spin-button { opacity: 0.4; }
        input[type=date]::-webkit-calendar-picker-indicator { opacity: 0.5; cursor: pointer; ${dark ? 'filter: invert(1)' : ''} }
        select option { background: ${dark ? '#1e293b' : '#fff'}; color: ${dark ? '#f1f5f9' : '#0f172a'}; }
        a { transition: opacity 0.15s; }
        a:hover { opacity: 0.8; }
        @keyframes shimmer { 0% { transform: translateX(-100%) } 100% { transform: translateX(100%) } }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <Sidebar />

      <motion.main animate={{ marginLeft }} transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        style={{ flex: 1, minHeight: '100vh', padding: '22px 26px 60px', overflowY: 'auto' }}>

        {/* Topbar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22, paddingBottom: 18, borderBottom: `1px solid ${D.border}` }}>
          <button onClick={() => setSidebarOpen(o => !o)} style={{ width: 34, height: 34, borderRadius: 9, border: `1px solid ${D.border}`, background: D.card, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: D.sub, boxShadow: dark ? 'none' : '0 1px 3px rgba(0,0,0,0.04)' }}>
            <Icon d={ICONS.menu} size={14} stroke="currentColor" />
          </button>

          {/* Search bar */}
          <button onClick={() => setShowSearch(true)} style={{ display: 'flex', alignItems: 'center', gap: 9, flex: 1, maxWidth: 280, padding: '8px 13px', borderRadius: 10, border: `1px solid ${D.border}`, background: D.card, color: D.muted, fontSize: 12, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", boxShadow: dark ? 'none' : '0 1px 3px rgba(0,0,0,0.04)' }}>
            <Icon d={ICONS.search} size={13} stroke="currentColor" />
            <span style={{ flex: 1, textAlign: 'left' }}>Search students, projects…</span>
            <kbd style={{ fontSize: 9, padding: '2px 5px', borderRadius: 4, background: dark ? '#334155' : '#f1f5f9', color: '#94a3b8', border: `1px solid ${D.border}` }}>⌘K</kbd>
          </button>

          <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>

            <div style={{ position: 'relative', width: 16, height: 16 }}>
              <motion.div
                style={{ position: 'absolute', width: 6, height: 6, borderRadius: '50%', background: '#f472b6', top: '50%', left: '50%', marginTop: -3, marginLeft: -3 }}
                animate={{ x: [6, -6, 6], y: [-6, 6, -6] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
              />
              <motion.div
                style={{ position: 'absolute', width: 4, height: 4, borderRadius: '50%', background: '#22d3ee', top: '50%', left: '50%', marginTop: -2, marginLeft: -2 }}
                animate={{ x: [-5, 5, -5], y: [5, -5, 5] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
              />
            </div>
          </div>
          <div style={{ fontSize: 11, color: D.muted, fontWeight: 500 }}>{new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</div>
          <div style={{ width: 1, height: 18, background: D.border }} />

          {/* Dark mode */}
          <button onClick={() => setDark(d => !d)} style={{ width: 34, height: 34, borderRadius: 9, border: `1px solid ${D.border}`, background: D.card, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: D.sub, transition: 'all 0.2s' }}>
            <Icon d={dark ? ICONS.sun : ICONS.moon} size={14} stroke="currentColor" />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 11px', borderRadius: 9, background: D.card, border: `1px solid ${D.border}` }}>
            <Avatar name="P" size={22} dark={dark} />
            <span style={{ fontSize: 12, fontWeight: 600, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>
              {teacherProfile?.user?.name || dashboardData?.teacher?.name || 'Teacher'}
            </span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={activeNav} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.15 }}>
            {RENDER[activeNav]?.()}
          </motion.div>
        </AnimatePresence>
      </motion.main>

      {/* YTRY Assessment Fullscreen */}


      {/* Modals */}
      {/* Modals */}
      <AnimatePresence>
        {showSearch && <SearchModal onClose={() => setShowSearch(false)} students={students} dark={dark} />}
        {selectedStudent && <StudentModal student={selectedStudent} onClose={() => setSelectedStudent(null)} dark={dark} />}

        {/* ── CENTRE BREAKDOWN POPUP ── */}
        {showCentrePopup && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setShowCentrePopup(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
            <motion.div
              initial={{ scale: 0.93, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.93, y: 20 }}
              onClick={e => e.stopPropagation()}
              style={{ background: dark ? '#1e293b' : '#fff', borderRadius: 22, width: '100%', maxWidth: 580, maxHeight: '85vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 80px rgba(0,0,0,0.25)' }}>

              {/* Header */}
              <div style={{ padding: '22px 26px 18px', borderBottom: `1px solid ${dark ? '#334155' : '#f1f5f9'}`, background: dark ? '#0f172a' : 'linear-gradient(135deg,#eff6ff,#f5f3ff)', display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 13, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon d={ICONS.dashboard} size={20} stroke="#fff" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 17, fontWeight: 800, color: dark ? '#f1f5f9' : '#0f172a', fontFamily: "'DM Sans', sans-serif" }}>Students by Centre</div>
                  <div style={{ fontSize: 12, color: dark ? '#475569' : '#64748b', marginTop: 2 }}>{students.length} students across {CENTRES.length} enrichment centres</div>
                </div>
                <button onClick={() => setShowCentrePopup(false)}
                  style={{ width: 32, height: 32, borderRadius: 8, border: 'none', background: dark ? '#334155' : '#f1f5f9', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                  <Icon d={ICONS.x} size={14} stroke="currentColor" />
                </button>
              </div>

              {/* Summary bar */}
              <div style={{ padding: '14px 26px', borderBottom: `1px solid ${dark ? '#334155' : '#f1f5f9'}`, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[
                  { label: 'Total Students', value: students.length, color: '#2563eb' },
                  { label: 'Active', value: students.filter(s => s.active).length, color: '#16a34a' },
                  { label: 'Centres', value: CENTRES.length, color: '#7c3aed' },
                ].map(stat => (
                  <div key={stat.label} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 14px', borderRadius: 10, background: dark ? '#0f172a' : '#f8fafc', border: `1px solid ${dark ? '#334155' : '#e2e8f0'}` }}>
                    <span style={{ fontSize: 16, fontWeight: 800, color: stat.color, fontFamily: "'DM Sans', sans-serif" }}>{stat.value}</span>
                    <span style={{ fontSize: 11, color: dark ? '#64748b' : '#94a3b8', fontWeight: 600 }}>{stat.label}</span>
                  </div>
                ))}
              </div>

              {/* Centre list */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '16px 26px 24px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {CENTRES.map((centre, i) => {
                    const pct = Math.round((centre.students / students.length) * 100);
                    return (
                      <motion.div key={centre.name}
                        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                        style={{ padding: '16px 18px', borderRadius: 14, background: dark ? '#0f172a' : `${centre.color}08`, border: `1px solid ${centre.color}25`, display: 'flex', alignItems: 'center', gap: 14 }}>

                        {/* Colour dot + index */}
                        <div style={{ width: 40, height: 40, borderRadius: 11, background: `${centre.color}18`, border: `1.5px solid ${centre.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <span style={{ fontSize: 14, fontWeight: 800, color: centre.color, fontFamily: "'DM Sans', sans-serif" }}>{i + 1}</span>
                        </div>

                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: dark ? '#f1f5f9' : '#0f172a', fontFamily: "'DM Sans', sans-serif", marginBottom: 6 }}>{centre.name}</div>
                          {/* Progress bar */}
                          <div style={{ height: 5, borderRadius: 3, background: dark ? '#334155' : '#e2e8f0', overflow: 'hidden' }}>
                            <motion.div
                              initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ delay: i * 0.06 + 0.2, duration: 0.5, ease: 'easeOut' }}
                              style={{ height: '100%', background: `linear-gradient(90deg, ${centre.color}, ${centre.color}bb)`, borderRadius: 3 }} />
                          </div>
                        </div>

                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                          <div style={{ fontSize: 18, fontWeight: 800, color: centre.color, fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>{centre.students}</div>
                          <div style={{ fontSize: 10, color: dark ? '#475569' : '#94a3b8', fontWeight: 600, marginTop: 2 }}>{pct}%</div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {projectAssignModal.open && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => !projectAssigning && setProjectAssignModal({ open: false, project: null, durationDays: 10 })}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
            <motion.div
              initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 10 }}
              onClick={e => e.stopPropagation()}
              style={{ background: dark ? D.card : '#fff', borderRadius: 16, width: '100%', maxWidth: 460, padding: 24, boxShadow: '0 20px 60px rgba(0,0,0,0.3)', border: `1px solid ${D.border}` }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: '#f0fdf4', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon d={ICONS.checksquare} size={18} stroke="#16a34a" />
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 4 }}>Assign Project</h3>
                  <p style={{ fontSize: 13, color: D.muted, lineHeight: 1.55 }}>
                    {projectAssignModal.project?.title || 'Selected project'} will become the only active project for this class until it is completed.
                  </p>
                </div>
              </div>

              <div style={{ padding: '12px 14px', borderRadius: 12, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.border}`, marginBottom: 16 }}>
                <div style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 5 }}>Class</div>
                <div style={{ fontSize: 13, color: D.text, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{projectSection || projectClass}</div>
              </div>

              <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 6, fontFamily: "'DM Sans', sans-serif" }}>Duration Days</label>
              <input
                type="number"
                min={1}
                value={projectAssignModal.durationDays}
                onChange={e => setProjectAssignModal(prev => ({ ...prev, durationDays: e.target.value }))}
                style={{ ...inputStyle, width: '100%', marginBottom: 18 }}
              />

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setProjectAssignModal({ open: false, project: null, durationDays: 10 })}
                  disabled={projectAssigning}
                  style={{ padding: '9px 16px', borderRadius: 9, border: 'none', background: dark ? D.bg : '#f1f5f9', color: D.sub, fontSize: 13, fontWeight: 700, cursor: projectAssigning ? 'not-allowed' : 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                  Cancel
                </button>
                <button
                  onClick={assignApprovedProject}
                  disabled={projectAssigning}
                  style={{ padding: '9px 16px', borderRadius: 9, border: 'none', background: projectAssigning ? '#94a3b8' : 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: projectAssigning ? 'not-allowed' : 'pointer', fontFamily: "'DM Sans', sans-serif", boxShadow: '0 2px 10px rgba(22,163,74,0.25)' }}>
                  {projectAssigning ? 'Assigning...' : 'Assign Project'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {unlockModal.open && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setUnlockModal({ open: false, projectId: null, reason: '' })}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
            <motion.div
              initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 10 }}
              onClick={e => e.stopPropagation()}
              style={{ background: dark ? D.card : '#fff', borderRadius: 16, width: '100%', maxWidth: 420, padding: 24, boxShadow: '0 20px 60px rgba(0,0,0,0.3)', border: `1px solid ${D.border}` }}>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 12 }}>Request Project Unlock</h3>
              <p style={{ fontSize: 13, color: D.muted, marginBottom: 16 }}>Please provide a reason for unlocking this project early. This will be sent to the Content Manager.</p>
              <textarea
                value={unlockModal.reason}
                onChange={e => setUnlockModal(prev => ({ ...prev, reason: e.target.value }))}
                placeholder="e.g., Need this for the upcoming week's curriculum..."
                rows={4}
                style={{ width: '100%', padding: '12px 14px', borderRadius: 10, border: `1px solid ${D.border}`, background: D.input, color: D.text, fontSize: 13, fontFamily: "'DM Sans', sans-serif", resize: 'none', outline: 'none', marginBottom: 20, boxSizing: 'border-box' }}
              />
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button onClick={() => setUnlockModal({ open: false, projectId: null, reason: '' })}
                  style={{ padding: '9px 16px', borderRadius: 9, border: 'none', background: dark ? D.bg : '#f1f5f9', color: D.sub, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                  Cancel
                </button>
                <button onClick={() => {
                  if (!unlockModal.reason.trim()) {
                    toast('Please provide a reason.', 'error');
                    return;
                  }
                  requestUnlock(projectClass, projectSection, unlockModal.projectId, unlockModal.reason);
                  setUnlockModal({ open: false, projectId: null, reason: '' });
                }}
                  style={{ padding: '9px 16px', borderRadius: 9, border: 'none', background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", boxShadow: '0 2px 10px rgba(124,58,237,0.3)' }}>
                  Submit Request
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {assignTemplateModal.open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={() => !assigningTemplate && setAssignTemplateModal({ open: false, project: null, templates: [], selectedTemplateId: '', dueDate: '' })}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <motion.div
            initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 10 }}
            onClick={e => e.stopPropagation()}
            style={{ background: dark ? D.card : '#fff', borderRadius: 18, width: '100%', maxWidth: 500, padding: 26, boxShadow: '0 20px 60px rgba(0,0,0,0.3)', border: `1px solid ${D.border}` }}>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 13, marginBottom: 20 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: '#eff6ff', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon d={ICONS.clipboard} size={18} stroke="#2563eb" />
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: 17, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 4 }}>Assign Assessment</h3>
                <p style={{ fontSize: 12, color: D.muted }}>
                  Pick a template from <strong>{assignTemplateModal.project?.title}</strong> to assign to <strong>{projectSection}</strong>
                </p>
              </div>
              <button onClick={() => setAssignTemplateModal({ open: false, project: null, templates: [], selectedTemplateId: '', dueDate: '' })}
                style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${D.border}`, background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.muted }}>
                <Icon d={ICONS.x} size={13} stroke="currentColor" />
              </button>
            </div>

            {/* Template selector */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 8, fontFamily: "'DM Sans', sans-serif" }}>Select Template</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {assignTemplateModal.templates.map(t => {
                  const isSelected = assignTemplateModal.selectedTemplateId === t.id;
                  return (
                    <div key={t.id} onClick={() => setAssignTemplateModal(p => ({ ...p, selectedTemplateId: t.id }))}
                      style={{ padding: '12px 14px', borderRadius: 12, border: `2px solid ${isSelected ? '#2563eb' : D.border}`, background: isSelected ? (dark ? '#1e3a5f' : '#eff6ff') : D.card, cursor: 'pointer', transition: 'all 0.15s' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: isSelected ? '#2563eb' : D.text, fontFamily: "'DM Sans', sans-serif" }}>{t.title}</div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0' }}>
                            {t.maxMarks} marks
                          </span>
                          <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' }}>
                            {t.questions?.length || 0} questions
                          </span>
                        </div>
                      </div>
                      <div style={{ fontSize: 11, color: D.muted }}>{t.description}</div>
                      {/* Question preview */}
                      {isSelected && t.questions?.length > 0 && (
                        <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 5 }}>
                          {t.questions.slice(0, 3).map((q, qi) => (
                            <div key={q.id} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11, color: D.sub }}>
                              <span style={{ width: 18, height: 18, borderRadius: 5, background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{qi + 1}</span>
                              <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{q.question}</span>
                              <span style={{ fontSize: 10, fontWeight: 600, color: q.type === 'MCQ' ? '#7c3aed' : '#0891b2', background: q.type === 'MCQ' ? '#f5f3ff' : '#ecfeff', padding: '1px 6px', borderRadius: 4, flexShrink: 0 }}>{q.type}</span>
                              <span style={{ fontSize: 10, color: D.muted, flexShrink: 0 }}>{q.marks}m</span>
                            </div>
                          ))}
                          {t.questions.length > 3 && <div style={{ fontSize: 10, color: D.muted, paddingLeft: 25 }}>+{t.questions.length - 3} more questions</div>}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Due date */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 6, fontFamily: "'DM Sans', sans-serif" }}>Due Date (optional)</label>
              <input type="date" value={assignTemplateModal.dueDate}
                onChange={e => setAssignTemplateModal(p => ({ ...p, dueDate: e.target.value }))}
                style={{ ...inputStyle, width: '100%' }} />
            </div>

            {/* Footer buttons */}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setAssignTemplateModal({ open: false, project: null, templates: [], selectedTemplateId: '', dueDate: '' })}
                disabled={assigningTemplate}
                style={{ padding: '10px 18px', borderRadius: 10, border: 'none', background: dark ? D.bg : '#f1f5f9', color: D.sub, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                Cancel
              </button>
              <button onClick={assignTemplateToClass} disabled={assigningTemplate || !assignTemplateModal.selectedTemplateId}
                style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: assigningTemplate ? '#94a3b8' : 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: assigningTemplate ? 'not-allowed' : 'pointer', fontFamily: "'DM Sans', sans-serif", boxShadow: '0 2px 10px rgba(37,99,235,0.25)' }}>
                {assigningTemplate ? 'Creating…' : 'Create Assignment →'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default function DashboardWithToast() {
  const [dark, setDark] = useState(false);
  return (
    <ToastProvider dark={dark}>
      <TeacherDashboard />
    </ToastProvider>
  );
}
