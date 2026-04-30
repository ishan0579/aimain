import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { STATIC_ASSESSMENTS } from '../lib/staticData';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, LineChart, Line, AreaChart, Area, ComposedChart, Cell
} from 'recharts';
import {
  Users, GraduationCap, BookOpen, Trophy, BarChart3,
  LogOut, Plus, Edit2, Trash2, UserCheck, UserX,
  Sun, Moon, Sparkles, TrendingUp, TrendingDown, Clock, Shield,
  Target, Award, Brain, Star, ChevronRight, ChevronLeft, Info,
  Zap, Calendar, CheckCircle2, XCircle, Timer, MapPin,
  FileText, FileSpreadsheet, AlertCircle, Minus, Menu, X,
  Activity, ArrowUpRight, ArrowDownRight, Bell, Search,
  LayoutDashboard, Settings, ChevronDown, BarChart2, PieChart,
  TrendingUp as Growth, Layers, Eye, Filter, Download,
  MessageSquare, ThumbsUp, ThumbsDown, Quote, Clipboard, PlayCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import logo from "../assets/Logo.png";

// ─── TEACHER DATA ────────────────────────────────────────────────────────────
const TEACHER_DATA = [
  {
    id: 't1', name: 'Ms. Priya Sharma', email: 'priya.sharma@school.com',
    subject: 'Computer Science', grades: ['Grade 8', 'Grade 9', 'Grade 10'],
    sections: ['8A', '8B', '9A', '10A'], avatar: 'PS',
    color: 'from-violet-500 to-purple-600', status: 'active', joinedYear: 2021,
    lessonsDelivered: 84, totalLessons: 90,
    aiToolsUsed: ['ChatGPT', 'Gemini', 'Canva AI', 'Khanmigo'], aiToolUsageHours: 38,
    assessmentsCreated: 12, assessmentsGraded: 11, avgScoreGiven: 78,
    pdHoursCompleted: 24, pdHoursTarget: 30,
    pdCourses: [
      { name: 'AI in Education Foundations', status: 'completed', hours: 8 },
      { name: 'Prompt Engineering for Teachers', status: 'completed', hours: 6 },
      { name: 'Responsible AI Pedagogy', status: 'in-progress', hours: 10 },
    ],
    radarScores: { 'AI Tool Fluency': 82, 'Pedagogy Integration': 74, 'Assessment Quality': 80, 'Student Engagement': 77, 'PD Commitment': 72, 'Collaboration': 68 },
    monthlyActivity: [
      { month: 'Oct', lessons: 14, aiUsage: 5 }, { month: 'Nov', lessons: 16, aiUsage: 7 },
      { month: 'Dec', lessons: 10, aiUsage: 4 }, { month: 'Jan', lessons: 18, aiUsage: 8 },
      { month: 'Feb', lessons: 14, aiUsage: 7 }, { month: 'Mar', lessons: 12, aiUsage: 7 },
    ],
    insight: 'Top AI adopter. Slightly behind on PD hours — recommend enrolling in the April batch.',
    performanceTier: 'excellent',
  },
  {
    id: 't2', name: 'Mr. Arjun Mehta', email: 'arjun.mehta@school.com',
    subject: 'Mathematics', grades: ['Grade 6', 'Grade 7', 'Grade 8'],
    sections: ['6A', '6B', '7A', '8C'], avatar: 'AM',
    color: 'from-blue-500 to-cyan-600', status: 'active', joinedYear: 2019,
    lessonsDelivered: 76, totalLessons: 90,
    aiToolsUsed: ['ChatGPT', 'Desmos AI', 'Photomath'], aiToolUsageHours: 22,
    assessmentsCreated: 10, assessmentsGraded: 10, avgScoreGiven: 74,
    pdHoursCompleted: 18, pdHoursTarget: 30,
    pdCourses: [
      { name: 'AI in Education Foundations', status: 'completed', hours: 8 },
      { name: 'Data Literacy for Educators', status: 'in-progress', hours: 10 },
    ],
    radarScores: { 'AI Tool Fluency': 62, 'Pedagogy Integration': 70, 'Assessment Quality': 75, 'Student Engagement': 72, 'PD Commitment': 55, 'Collaboration': 74 },
    monthlyActivity: [
      { month: 'Oct', lessons: 12, aiUsage: 3 }, { month: 'Nov', lessons: 14, aiUsage: 4 },
      { month: 'Dec', lessons: 8, aiUsage: 2 }, { month: 'Jan', lessons: 15, aiUsage: 4 },
      { month: 'Feb', lessons: 14, aiUsage: 5 }, { month: 'Mar', lessons: 13, aiUsage: 4 },
    ],
    insight: 'Solid classroom delivery. AI tool adoption is moderate — could benefit from peer coaching with Ms. Sharma.',
    performanceTier: 'good',
  },
  {
    id: 't3', name: 'Ms. Kavitha Nair', email: 'kavitha.nair@school.com',
    subject: 'English & Humanities', grades: ['Grade 9', 'Grade 10', 'Grade 11'],
    sections: ['9B', '9C', '10B', '11A'], avatar: 'KN',
    color: 'from-rose-500 to-pink-600', status: 'active', joinedYear: 2020,
    lessonsDelivered: 88, totalLessons: 90,
    aiToolsUsed: ['ChatGPT', 'Grammarly AI', 'Curipod', 'NotebookLM'], aiToolUsageHours: 45,
    assessmentsCreated: 14, assessmentsGraded: 14, avgScoreGiven: 81,
    pdHoursCompleted: 30, pdHoursTarget: 30,
    pdCourses: [
      { name: 'AI in Education Foundations', status: 'completed', hours: 8 },
      { name: 'Prompt Engineering for Teachers', status: 'completed', hours: 6 },
      { name: 'Responsible AI Pedagogy', status: 'completed', hours: 10 },
      { name: 'Creative Writing with AI', status: 'completed', hours: 6 },
    ],
    radarScores: { 'AI Tool Fluency': 88, 'Pedagogy Integration': 90, 'Assessment Quality': 85, 'Student Engagement': 92, 'PD Commitment': 100, 'Collaboration': 86 },
    monthlyActivity: [
      { month: 'Oct', lessons: 16, aiUsage: 8 }, { month: 'Nov', lessons: 18, aiUsage: 9 },
      { month: 'Dec', lessons: 12, aiUsage: 7 }, { month: 'Jan', lessons: 16, aiUsage: 8 },
      { month: 'Feb', lessons: 14, aiUsage: 7 }, { month: 'Mar', lessons: 12, aiUsage: 6 },
    ],
    insight: 'Exemplary performance — completed all PD targets. Ideal candidate to lead peer AI training workshops.',
    performanceTier: 'excellent',
  },
  {
    id: 't4', name: 'Mr. Ravi Bose', email: 'ravi.bose@school.com',
    subject: 'Science', grades: ['Grade 6', 'Grade 7'],
    sections: ['6C', '6D', '7B', '7C'], avatar: 'RB',
    color: 'from-emerald-500 to-teal-600', status: 'active', joinedYear: 2022,
    lessonsDelivered: 60, totalLessons: 90,
    aiToolsUsed: ['ChatGPT'], aiToolUsageHours: 8,
    assessmentsCreated: 6, assessmentsGraded: 5, avgScoreGiven: 69,
    pdHoursCompleted: 8, pdHoursTarget: 30,
    pdCourses: [{ name: 'AI in Education Foundations', status: 'completed', hours: 8 }],
    radarScores: { 'AI Tool Fluency': 38, 'Pedagogy Integration': 42, 'Assessment Quality': 55, 'Student Engagement': 60, 'PD Commitment': 28, 'Collaboration': 50 },
    monthlyActivity: [
      { month: 'Oct', lessons: 10, aiUsage: 1 }, { month: 'Nov', lessons: 12, aiUsage: 1 },
      { month: 'Dec', lessons: 6, aiUsage: 1 }, { month: 'Jan', lessons: 12, aiUsage: 2 },
      { month: 'Feb', lessons: 10, aiUsage: 2 }, { month: 'Mar', lessons: 10, aiUsage: 1 },
    ],
    insight: 'Needs support. Low lesson completion and minimal AI engagement. Recommend mentorship programme.',
    performanceTier: 'needs-support',
  },
  {
    id: 't5', name: 'Ms. Divya Rao', email: 'divya.rao@school.com',
    subject: 'Social Studies', grades: ['Grade 9', 'Grade 10', 'Grade 12'],
    sections: ['9D', '10C', '12A', '12B'], avatar: 'DR',
    color: 'from-amber-500 to-orange-600', status: 'active', joinedYear: 2018,
    lessonsDelivered: 82, totalLessons: 90,
    aiToolsUsed: ['ChatGPT', 'Gemini', 'Perplexity'], aiToolUsageHours: 28,
    assessmentsCreated: 11, assessmentsGraded: 11, avgScoreGiven: 76,
    pdHoursCompleted: 22, pdHoursTarget: 30,
    pdCourses: [
      { name: 'AI in Education Foundations', status: 'completed', hours: 8 },
      { name: 'Responsible AI Pedagogy', status: 'completed', hours: 10 },
      { name: 'AI for Research Skills', status: 'in-progress', hours: 4 },
    ],
    radarScores: { 'AI Tool Fluency': 70, 'Pedagogy Integration': 72, 'Assessment Quality': 74, 'Student Engagement': 78, 'PD Commitment': 68, 'Collaboration': 80 },
    monthlyActivity: [
      { month: 'Oct', lessons: 13, aiUsage: 4 }, { month: 'Nov', lessons: 15, aiUsage: 5 },
      { month: 'Dec', lessons: 10, aiUsage: 4 }, { month: 'Jan', lessons: 14, aiUsage: 5 },
      { month: 'Feb', lessons: 16, aiUsage: 5 }, { month: 'Mar', lessons: 14, aiUsage: 5 },
    ],
    insight: 'Consistent and reliable. Strong collaboration scores. Encourage completion of AI for Research Skills course.',
    performanceTier: 'good',
  },
];

// ─── GRADE SECTIONS (students 25–26) ────────────────────────────────────────
const GRADE_SECTIONS = {
  3: { sections: ['A', 'B', 'C', 'D', 'E'], teacherId: null },
  4: { sections: ['A', 'B', 'C', 'D'], teacherId: null },
  5: { sections: ['A', 'B', 'C', 'D', 'E'], teacherId: null },
  6: { sections: ['A', 'B', 'C', 'D'], teacherId: 't4' },
  7: { sections: ['A', 'B', 'C', 'D'], teacherId: 't4' },
  8: { sections: ['A', 'B', 'C'], teacherId: 't1' },
  9: { sections: ['A', 'B', 'C', 'D'], teacherId: 't3' },
  10: { sections: ['A', 'B', 'C'], teacherId: 't1' },
  11: { sections: ['A', 'B'], teacherId: 't3' },
  12: { sections: ['A', 'B'], teacherId: 't5' },
};

const generateSectionData = (grade, section) => {
  const seed = grade * 31 + section.charCodeAt(0);
  // Students between 25–26
  const students = 25 + (seed % 2);
  const avgScore = 62 + (seed % 25);
  const completion = 48 + (seed % 40);
  const teacherMap = { 3: null, 4: null, 5: null, 6: 't4', 7: 't4', 8: 't1', 9: 't3', 10: 't1', 11: 't3', 12: 't5' };
  const teacherId = teacherMap[grade];
  const teacher = TEACHER_DATA.find(t => t.id === teacherId);
  return {
    grade, section, label: `Grade ${grade}${section}`,
    students, avgScore, completion,
    teacher: teacher ? teacher.name : 'Unassigned', teacherId,
    attendance: 82 + (seed % 14),
    projectsSubmitted: Math.round(students * completion / 100),
    rubric: {
      Creativity: 55 + (seed % 35),
      'Technical Execution': 50 + ((seed * 2) % 38),
      'Critical Thinking': 58 + ((seed * 3) % 30),
      Collaboration: 60 + ((seed * 4) % 28),
      Presentation: 52 + ((seed * 5) % 36),
    },
    trend: avgScore >= 78 ? 'up' : avgScore <= 65 ? 'down' : 'stable',
    insight: avgScore >= 78
      ? `${grade}${section} is performing above grade average. Strong across all rubric areas.`
      : avgScore <= 65
        ? `${grade}${section} needs targeted support. Consider additional project checkpoints.`
        : `${grade}${section} is tracking on grade average with room to grow in technical areas.`,
  };
};

// ─── TESTIMONIALS / FEEDBACK DATA ────────────────────────────────────────────
const FEEDBACK_DATA = [
  {
    id: 'f1', studentName: 'Ananya S.', grade: 'Grade 8', section: '8A',
    assessment: 'Prompt Engineering Challenge — Grade 8',
    rating: 5, sentiment: 'positive',
    comment: 'This was the most fun assessment I have ever done! Writing prompts and seeing how the AI responds was amazing. I finally understand how to communicate with AI tools effectively.',
    date: '2026-03-20', helpful: 14, category: 'Engagement',
  },
  {
    id: 'f2', studentName: 'Rohan M.', grade: 'Grade 7', section: '7B',
    assessment: 'Data Literacy & Visualisation — Grade 7',
    rating: 4, sentiment: 'positive',
    comment: 'I liked making charts with AI tools. The questions were a bit hard at first but the examples helped. I wish we had more time for the creative part.',
    date: '2026-03-02', helpful: 8, category: 'Content',
  },
  {
    id: 'f3', studentName: 'Priya K.', grade: 'Grade 6', section: '6C',
    assessment: 'AI Fundamentals Quiz — Grade 6 & 7',
    rating: 4, sentiment: 'positive',
    comment: 'The quiz was interesting! I learned what machine learning means and how AI is different from regular programs. Would love to try building a simple AI model next time.',
    date: '2026-03-12', helpful: 11, category: 'Learning Outcome',
  },
  {
    id: 'f4', studentName: 'Arjun T.', grade: 'Grade 9', section: '9A',
    assessment: 'AI Ethics & Bias Assessment — Grade 9 & 10',
    rating: 5, sentiment: 'positive',
    comment: 'The case studies on AI bias were eye-opening. I never thought about how data used to train AI can reflect unfair patterns in society. Very thought-provoking.',
    date: '2026-04-03', helpful: 19, category: 'Critical Thinking',
  },
  {
    id: 'f5', studentName: 'Sneha L.', grade: 'Grade 8', section: '8B',
    assessment: 'Prompt Engineering Challenge — Grade 8',
    rating: 3, sentiment: 'neutral',
    comment: 'It was okay. Some prompts were confusing and I was not sure what the AI expected. More examples before the test would have helped a lot.',
    date: '2026-03-19', helpful: 5, category: 'Clarity',
  },
  {
    id: 'f6', studentName: 'Dev P.', grade: 'Grade 10', section: '10A',
    assessment: 'AI Ethics & Bias Assessment — Grade 9 & 10',
    rating: 5, sentiment: 'positive',
    comment: 'Best assessment of the year. The real-world examples made it relevant. I felt like I was solving actual problems, not just answering textbook questions.',
    date: '2026-04-04', helpful: 22, category: 'Relevance',
  },
  {
    id: 'f7', studentName: 'Meera R.', grade: 'Grade 6', section: '6A',
    assessment: 'AI Fundamentals Quiz — Grade 6 & 7',
    rating: 2, sentiment: 'negative',
    comment: 'Some questions were too difficult for our level. I think we needed more preparation before taking the quiz. The teacher could explain more about neural networks.',
    date: '2026-03-11', helpful: 3, category: 'Difficulty',
  },
  {
    id: 'f8', studentName: 'Karan V.', grade: 'Grade 7', section: '7A',
    assessment: 'Data Literacy & Visualisation — Grade 7',
    rating: 4, sentiment: 'positive',
    comment: 'Creating visualisations using AI was super cool! I showed my parents the chart I made and they were impressed. I want to do more of these projects.',
    date: '2026-03-01', helpful: 9, category: 'Engagement',
  },
];

// ─── STAFF AI QUIZ QUESTIONS ──────────────────────────────────────────────────
const STAFF_QUIZ_QUESTIONS = [
  {
    id: 'sq1', question: 'What does "LLM" stand for in the context of modern AI tools?',
    options: ['Large Language Model', 'Linear Learning Module', 'Layered Logic Machine', 'Language Learning Mechanism'],
    correct: 'Large Language Model', explanation: 'LLMs like GPT-4 and Gemini are trained on vast text datasets to understand and generate human language.',
  },
  {
    id: 'sq2', question: 'Which of the following is the best example of "prompt engineering"?',
    options: [
      'Typing a question quickly into ChatGPT',
      'Writing a detailed, structured instruction to guide an AI\'s response',
      'Uploading a PDF to an AI tool',
      'Asking the AI to summarise a Wikipedia article',
    ],
    correct: 'Writing a detailed, structured instruction to guide an AI\'s response',
    explanation: 'Prompt engineering involves crafting precise, well-structured prompts to get the most accurate and relevant responses from an AI.',
  },
  {
    id: 'sq3', question: 'What is "AI hallucination" in the context of generative AI?',
    options: [
      'When AI generates visual art',
      'When AI creates music from text',
      'When AI confidently produces incorrect or fabricated information',
      'When AI processes images too slowly',
    ],
    correct: 'When AI confidently produces incorrect or fabricated information',
    explanation: 'Hallucination refers to AI generating plausible-sounding but factually incorrect content — a key risk educators must teach students about.',
  },
  {
    id: 'sq4', question: 'Which approach best describes "responsible AI use" in a classroom?',
    options: [
      'Banning all AI tools to prevent cheating',
      'Letting students use AI freely without guidance',
      'Teaching students to use AI critically, verify outputs, and cite AI assistance',
      'Only allowing AI for homework, not classwork',
    ],
    correct: 'Teaching students to use AI critically, verify outputs, and cite AI assistance',
    explanation: 'Responsible AI pedagogy means teaching ethical, critical engagement — not avoidance or unrestricted use.',
  },
  {
    id: 'sq5', question: 'What is "machine learning" most accurately described as?',
    options: [
      'A robot that learns to walk',
      'Programming a computer with every possible rule',
      'A system that improves its performance by learning from data without being explicitly programmed for each task',
      'An AI that only works on math problems',
    ],
    correct: 'A system that improves its performance by learning from data without being explicitly programmed for each task',
    explanation: 'Machine learning models improve through exposure to data, finding patterns rather than following hand-coded rules.',
  },
  {
    id: 'sq6', question: 'Which of the following is an example of "AI bias"?',
    options: [
      'An AI model that takes too long to respond',
      'A facial recognition system that works less accurately for darker skin tones due to underrepresentation in training data',
      'An AI tool that autocorrects spelling mistakes',
      'A chatbot that uses formal language',
    ],
    correct: 'A facial recognition system that works less accurately for darker skin tones due to underrepresentation in training data',
    explanation: 'AI bias occurs when training data reflects societal inequalities, causing the model to perform unfairly across different groups.',
  },
  {
    id: 'sq7', question: 'What is the primary purpose of using Khanmigo in education?',
    options: [
      'To generate AI artwork for class projects',
      'To serve as an AI-powered tutor and teaching assistant on Khan Academy',
      'To grade student essays automatically',
      'To manage school timetables',
    ],
    correct: 'To serve as an AI-powered tutor and teaching assistant on Khan Academy',
    explanation: 'Khanmigo is Khan Academy\'s AI assistant designed to guide students through learning rather than simply giving answers.',
  },
  {
    id: 'sq8', question: 'In the context of AI, what does "training data" refer to?',
    options: [
      'Instructions given to students before an AI class',
      'The dataset used to teach an AI model to recognise patterns and make predictions',
      'The practice exercises in an AI textbook',
      'Teacher notes about AI tools',
    ],
    correct: 'The dataset used to teach an AI model to recognise patterns and make predictions',
    explanation: 'Training data is the foundation of any AI model — it\'s what the model learns from. Poor quality data leads to poor model performance.',
  },
];

// ─── EXPORT UTILITIES ────────────────────────────────────────────────────────
const exportDashboardPDF = async (aimiData, gradeData, hackathonEvents, aiAssessmentEvents) => {
  try {
    const { default: jsPDF } = await import('jspdf');
    const { default: autoTable } = await import('jspdf-autotable');
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
    let y = 15;

    const addSection = (title) => {
      if (y > 250) { doc.addPage(); y = 15; }
      doc.setFillColor(99, 102, 241);
      doc.rect(10, y, pageW - 20, 8, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10); doc.setFont(undefined, 'bold');
      doc.text(title, 14, y + 5.5);
      doc.setTextColor(30, 30, 30); doc.setFont(undefined, 'normal');
      y += 12;
    };

    doc.setFillColor(30, 27, 75);
    doc.rect(0, 0, pageW, 60, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18); doc.setFont(undefined, 'bold');
    doc.text('School AI Programme — Principal Report', pageW / 2, 28, { align: 'center' });
    doc.setFontSize(11); doc.setFont(undefined, 'normal');
    doc.text(`Generated: ${today}`, pageW / 2, 40, { align: 'center' });
    doc.text('Academic Year 2025–26', pageW / 2, 48, { align: 'center' });
    doc.setTextColor(30, 30, 30); y = 70;

    addSection('1. AI Maturity Index (AIMI)');
    autoTable(doc, {
      startY: y,
      head: [['Dimension', 'Before', 'Current', 'Growth']],
      body: aimiData.radarData.map(d => [d.dimension, d.before, d.current, `+${d.current - d.before}`]),
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [99, 102, 241] },
      alternateRowStyles: { fillColor: [245, 245, 255] },
      margin: { left: 10, right: 10 },
    });
    y = doc.lastAutoTable.finalY + 10;

    addSection('2. Student Progress by Grade');
    autoTable(doc, {
      startY: y,
      head: [['Grade', 'Students', 'Avg Score', 'P1', 'P2', 'P3', 'Insight']],
      body: gradeData.map(g => [
        `Grade ${g.grade}`, g.students, `${g.avgScore}%`,
        `${g.projectCompletion[0].completed}%`, `${g.projectCompletion[1].completed}%`, `${g.projectCompletion[2].completed}%`,
        g.insight,
      ]),
      styles: { fontSize: 7, cellPadding: 2 },
      headStyles: { fillColor: [99, 102, 241] },
      columnStyles: { 6: { cellWidth: 55 } },
      alternateRowStyles: { fillColor: [245, 245, 255] },
      margin: { left: 10, right: 10 },
    });
    y = doc.lastAutoTable.finalY + 10;

    addSection('3. Teacher Progress Summary');
    autoTable(doc, {
      startY: y,
      head: [['Teacher', 'Subject', 'Lessons', 'AI Hrs', 'PD Hrs', 'Avg Score', 'Tier']],
      body: TEACHER_DATA.map(t => [
        t.name, t.subject, `${t.lessonsDelivered}/${t.totalLessons}`,
        `${t.aiToolUsageHours}h`, `${t.pdHoursCompleted}/${t.pdHoursTarget}h`,
        `${t.avgScoreGiven}%`, t.performanceTier,
      ]),
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [99, 102, 241] },
      alternateRowStyles: { fillColor: [245, 245, 255] },
      margin: { left: 10, right: 10 },
    });

    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8); doc.setTextColor(150);
      doc.text(`Principal Report — ${today} · Page ${i} of ${pageCount}`, pageW / 2, 290, { align: 'center' });
    }
    doc.save(`Principal_Report_${today.replace(/ /g, '_')}.pdf`);
    toast.success('PDF downloaded!');
  } catch (e) {
    toast.error('PDF export failed. Run: npm install jspdf jspdf-autotable');
  }
};

const exportDashboardExcel = async (gradeData, aiAssessmentEvents, hackathonEvents) => {
  try {
    const XLSX = await import('xlsx');
    const wb = XLSX.utils.book_new();
    const studentRows = gradeData.map(g => ({
      'Grade': `Grade ${g.grade}`, 'Students': g.students, 'Avg Score (%)': g.avgScore,
      'P1 Completion (%)': g.projectCompletion[0]?.completed ?? '',
      'P2 Completion (%)': g.projectCompletion[1]?.completed ?? '',
      'Insight': g.insight,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(studentRows), 'Student Progress');
    const teacherRows = TEACHER_DATA.map(t => ({
      'Name': t.name, 'Subject': t.subject, 'Lessons Delivered': t.lessonsDelivered,
      'AI Hours': t.aiToolUsageHours, 'PD Hours': t.pdHoursCompleted,
      'Performance Tier': t.performanceTier,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(teacherRows), 'Teacher Progress');
    const today = new Date().toLocaleDateString('en-IN').replace(/\//g, '-');
    XLSX.writeFile(wb, `Principal_Dashboard_${today}.xlsx`);
    toast.success('Excel downloaded!');
  } catch (e) {
    toast.error('Excel export failed. Run: npm install xlsx');
  }
};

// ─── GROWTH COMPARISON DATA ──────────────────────────────────────────────────
const MONTHLY_GROWTH_DATA = [
  { month: 'Oct', avgScore: 66, teacherAvg: 71, projects: 38, aiHours: 28, pdHours: 12, attendance: 83, submissions: 142 },
  { month: 'Nov', avgScore: 68, teacherAvg: 73, projects: 44, aiHours: 34, pdHours: 16, attendance: 85, submissions: 158 },
  { month: 'Dec', avgScore: 65, teacherAvg: 70, projects: 29, aiHours: 22, pdHours: 10, attendance: 80, submissions: 98 },
  { month: 'Jan', avgScore: 72, teacherAvg: 75, projects: 51, aiHours: 40, pdHours: 22, attendance: 87, submissions: 178 },
  { month: 'Feb', avgScore: 75, teacherAvg: 77, projects: 58, aiHours: 46, pdHours: 26, attendance: 88, submissions: 194 },
  { month: 'Mar', avgScore: 78, teacherAvg: 79, projects: 63, aiHours: 52, pdHours: 30, attendance: 90, submissions: 210 },
];

const STUDENT_GROWTH_BY_GRADE = {
  3: [58, 60, 57, 62, 65, 66],
  4: [60, 62, 59, 65, 67, 68],
  5: [63, 65, 62, 68, 71, 72],
  6: [62, 64, 61, 67, 70, 71],
  7: [68, 70, 67, 73, 75, 76],
  8: [74, 76, 73, 79, 81, 82],
  9: [66, 68, 65, 71, 73, 74],
  10: [70, 72, 69, 76, 78, 79],
  11: [69, 71, 68, 74, 76, 77],
  12: [72, 74, 71, 77, 79, 81],
};

const MONTHS = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
const GRADE_COLORS = {
  3: '#14b8a6', 4: '#84cc16', 5: '#f97316',
  6: '#6366f1', 7: '#8b5cf6', 8: '#06b6d4', 9: '#10b981',
  10: '#f59e0b', 11: '#ef4444', 12: '#ec4899',
};

// ─── CUSTOM TOOLTIP ───────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label, unit = '', description = '' }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: '#1a1d2e', border: '1px solid #334155', borderRadius: 12, padding: '10px 14px', fontSize: 14 }}>
        <p style={{ color: '#94a3b8', marginBottom: 4 }}>{label}{description ? ` — ${description}` : ''}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color || '#6366f1', fontWeight: 600 }}>{p.name}: {p.value}{unit}</p>
        ))}
      </div>
    );
  }
  return null;
};
// ─── RUBRIC SCORE ANALYSIS COMPONENT ─────────────────────────────────────────
const RubricScoreAnalysis = ({ gradeData, isDark, text, muted, colorMap, CustomTooltipStyle }) => {
  const CRITERIA = ['Creativity', 'Technical Execution', 'Critical Thinking', 'Collaboration', 'Presentation'];

  const criteriaConfig = [
    {
      criterion: 'Creativity', icon: '🎨', color: 'indigo',
      what: "Measures students' ability to apply AI tools to generate novel ideas, solutions, and original content.",
      tip: 'Encourage open-ended AI prompting tasks and creative project briefs to boost this score.',
    },
    {
      criterion: 'Technical Execution', icon: '⚙️', color: 'rose',
      what: 'Assesses hands-on proficiency with AI tools — prompt quality, tool selection, and output refinement.',
      tip: 'This is the weakest school-wide criterion. Structured tool labs and prompt templates can help.',
    },
    {
      criterion: 'Critical Thinking', icon: '🧠', color: 'purple',
      what: 'Evaluates whether students question AI outputs, identify bias, and verify information independently.',
      tip: 'Case study discussions and AI hallucination exercises directly strengthen this skill.',
    },
    {
      criterion: 'Collaboration', icon: '🤝', color: 'blue',
      what: 'Tracks how effectively students work in teams using AI tools — co-prompting, sharing outputs, and peer review.',
      tip: 'Team-based AI projects with shared workspaces and peer-graded rubrics improve this score.',
    },
    {
      criterion: 'Presentation', icon: '🎤', color: 'amber',
      what: 'Assesses how well students communicate their AI-assisted work — clarity, structure, and visual storytelling.',
      tip: 'AI-generated slide decks, infographics, and pitch competitions build this competency quickly.',
    },
  ];

  const getSchoolAvg = (criterion) =>
    Math.round(gradeData.reduce((s, g) => s + (g.rubricScores.find(r => r.criterion === criterion)?.score ?? 0), 0) / gradeData.length);

  const CustomTooltipStyleLocal = CustomTooltipStyle;

  return (
    <div className={`rounded-2xl border transition-all p-6 ${isDark ? 'bg-[#1a1d2e] border-slate-800/60' : 'bg-white border-slate-200'}`}>
      <div className="flex items-center gap-2 mb-1">
        <Brain className={`w-4 h-4 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
        <h3 className={`text-base font-semibold ${text}`}>Rubric Score Analysis — What the Data Tells Us</h3>
      </div>
      <p className={`text-xs ${muted} mb-5`}>
        Each rubric criterion measures a different dimension of AI learning. Use this section to identify school-wide patterns, celebrate strengths, and prioritise intervention areas.
      </p>

      {/* Criterion cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {criteriaConfig.map(({ criterion, icon, color, what, tip }) => {
          const cm = colorMap(color);
          const schoolAvg = getSchoolAvg(criterion);
          const isStrong = schoolAvg >= 80;
          const isWeak = schoolAvg < 65;
          return (
            <div key={criterion} className={`rounded-xl border p-4 ${isDark ? 'bg-slate-800/40 border-slate-700/60' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{icon}</span>
                  <span className={`text-sm font-semibold ${text}`}>{criterion}</span>
                </div>
                <div className="text-right">
                  <div className={`text-xl font-bold ${isStrong ? 'text-emerald-500' : isWeak ? 'text-rose-500' : isDark ? 'text-amber-400' : 'text-amber-600'}`}>{schoolAvg}%</div>
                  <div className={`text-xs ${muted}`}>school avg</div>
                </div>
              </div>
              <div className={`h-1.5 rounded-full overflow-hidden mb-3 ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
                <div
                  className={`h-full rounded-full ${isStrong ? 'bg-emerald-500' : isWeak ? 'bg-rose-500' : 'bg-amber-500'}`}
                  style={{ width: `${schoolAvg}%` }}
                />
              </div>
              <p className={`text-xs ${muted} mb-2 leading-relaxed`}>
                <span className="font-semibold">What it measures:</span> {what}
              </p>
              <div className={`flex items-start gap-1.5 px-2.5 py-2 rounded-lg text-xs ${isWeak
                ? isDark ? 'bg-rose-500/10 text-rose-400' : 'bg-rose-50 text-rose-700'
                : isDark ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-700'
                }`}>
                <span className="flex-shrink-0 mt-0.5">{isWeak ? '⚠️' : '💡'}</span>
                <span>{tip}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* School-wide bar chart */}
      <div className={`rounded-xl border p-4 ${isDark ? 'bg-slate-800/30 border-slate-700/50' : 'bg-white border-slate-200'}`}>
        <h4 className={`text-sm font-semibold mb-1 ${text}`}>School-Wide Average per Criterion</h4>
        <p className={`text-xs ${muted} mb-4`}>
          X-axis: Rubric criteria · Y-axis: Average score % across all grades (3–12) · Colour = performance tier
        </p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart
            data={CRITERIA.map(criterion => ({
              name: criterion.split(' ')[0],
              fullName: criterion,
              score: getSchoolAvg(criterion),
            }))}
            margin={{ top: 5, right: 20, bottom: 10, left: 10 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#f1f5f9'} />
            <XAxis dataKey="name" tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 13 }} />
            <YAxis tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }} domain={[0, 100]} unit="%" />
            <Tooltip
              contentStyle={CustomTooltipStyleLocal}
              formatter={(v, _n, props) => [`${v}% — ${props.payload.fullName}`, 'School Avg']}
            />
            <Bar dataKey="score" radius={[8, 8, 0, 0]} maxBarSize={64}>
              {CRITERIA.map((criterion, i) => {
                const avg = getSchoolAvg(criterion);
                return (
                  <Cell
                    key={`cell-${i}`}
                    fill={avg >= 80 ? '#10b981' : avg >= 70 ? '#6366f1' : avg >= 60 ? '#f59e0b' : '#ef4444'}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className="flex items-center gap-4 mt-2 text-xs flex-wrap">
          <span className={muted}>Colour key:</span>
          {[
            { label: '≥80% Strong', c: 'bg-emerald-500' },
            { label: '70–79% Good', c: 'bg-indigo-500' },
            { label: '60–69% Average', c: 'bg-amber-500' },
            { label: '<60% Critical', c: 'bg-rose-500' },
          ].map(x => (
            <span key={x.label} className="flex items-center gap-1.5">
              <span className={`w-3 h-3 rounded-sm ${x.c}`} />{x.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};



// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const isDark = theme === 'dark';

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedGrade, setSelectedGrade] = useState('all');
  const [showQuestionDialog, setShowQuestionDialog] = useState(false);
  const [showUserDialog, setShowUserDialog] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [confirmDialog, setConfirmDialog] = useState({ open: false, message: '', onConfirm: null });
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [selectedSectionGrade, setSelectedSectionGrade] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null);
  const [growthMetric, setGrowthMetric] = useState('avgScore');
  const [selectedGrades, setSelectedGrades] = useState([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  const [alertBell, setAlertBell] = useState(false);

  // ── Staff Quiz State ───────────────────────────────────────────────────────
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState([]);
  const [quizScore, setQuizScore] = useState(0);
  const [feedbackFilter, setFeedbackFilter] = useState('all');
  const [feedbackSort, setFeedbackSort] = useState('recent');

  // ── ADD THESE 3 NEW LINES ──────────────────────────────────────────────────
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [bulkSelected, setBulkSelected] = useState([]);
  // ── BULK SELECT ALL USERS ──
  const toggleAllBulk = () => {
    if (bulkSelected.length === filteredUsers.length) {
      setBulkSelected([]); // unselect all
    } else {
      setBulkSelected(filteredUsers.map(u => u.id)); // select all
    }
  };
  const toggleSingleUser = (id) => {
    if (bulkSelected.includes(id)) {
      setBulkSelected(bulkSelected.filter(i => i !== id));
    } else {
      setBulkSelected([...bulkSelected, id]);
    }
  };

  // ── AIMI Data ─────────────────────────────────────────────────────────────
  const aimiData = {
    overallLevel: 'AI Maturity — Developing Stage',
    overallScore: 58,
    totalProjectsYear: 423,
    studentsActive: 156,
    teachersActive: 12,
    teacherAIProjects: 28,
    studentAIProjects: 395,
    radarData: [
      { dimension: 'Faculty Fluency (Tools)', before: 18, current: 58 },
      { dimension: 'Faculty Fluency (Pedagogy)', before: 14, current: 50 },
      { dimension: 'Student Capability (Literacy)', before: 22, current: 63 },
      { dimension: 'Student Capability (Projects)', before: 20, current: 56 },
      { dimension: 'Operational Efficiency (Admin)', before: 16, current: 48 },
      { dimension: 'Operational Efficiency (Curriculum)', before: 12, current: 45 },
      { dimension: 'Infrastructure & Culture', before: 24, current: 70 },
    ],
    levelDescriptions: [
      { level: 1, label: 'Foundational', range: '0–25' },
      { level: 2, label: 'Development', range: '26–50' },
      { level: 3, label: 'Proficient', range: '51–75' },
      { level: 4, label: 'Advanced', range: '76–100' },
    ]
  };

  // Grade data with 3–12
  const gradeData = [
    {
      grade: 3, students: 25, avgScore: 68,
      projectCompletion: [{ project: 'Project 1', completed: 78 }, { project: 'Project 2', completed: 60 }, { project: 'Project 3', completed: 42 }, { project: 'Project 4', completed: 28 }, { project: 'Project 5', completed: 14 }],
      rubricScores: [{ criterion: 'Creativity', score: 80 }, { criterion: 'Technical Execution', score: 52 }, { criterion: 'Critical Thinking', score: 65 }, { criterion: 'Collaboration', score: 74 }, { criterion: 'Presentation', score: 62 }],
      insight: 'Grade 3 shows great Creativity. Technical Execution needs foundational support.',
    },
    {
      grade: 4, students: 26, avgScore: 70,
      projectCompletion: [{ project: 'Project 1', completed: 80 }, { project: 'Project 2', completed: 64 }, { project: 'Project 3', completed: 48 }, { project: 'Project 4', completed: 32 }, { project: 'Project 5', completed: 18 }],
      rubricScores: [{ criterion: 'Creativity', score: 76 }, { criterion: 'Technical Execution', score: 55 }, { criterion: 'Critical Thinking', score: 68 }, { criterion: 'Collaboration', score: 78 }, { criterion: 'Presentation', score: 66 }],
      insight: 'Grade 4 excels in Collaboration. Technical skills need continued reinforcement.',
    },
    {
      grade: 5, students: 25, avgScore: 73,
      projectCompletion: [{ project: 'Project 1', completed: 82 }, { project: 'Project 2', completed: 68 }, { project: 'Project 3', completed: 52 }, { project: 'Project 4', completed: 36 }, { project: 'Project 5', completed: 22 }],
      rubricScores: [{ criterion: 'Creativity', score: 79 }, { criterion: 'Technical Execution', score: 60 }, { criterion: 'Critical Thinking', score: 72 }, { criterion: 'Collaboration', score: 75 }, { criterion: 'Presentation', score: 70 }],
      insight: 'Grade 5 is progressing well. Strong Creativity and Collaboration scores.',
    },
    {
      grade: 6, students: 26, avgScore: 71,
      projectCompletion: [{ project: 'Project 1', completed: 85 }, { project: 'Project 2', completed: 70 }, { project: 'Project 3', completed: 55 }, { project: 'Project 4', completed: 38 }, { project: 'Project 5', completed: 20 }],
      rubricScores: [{ criterion: 'Creativity', score: 82 }, { criterion: 'Technical Execution', score: 58 }, { criterion: 'Critical Thinking', score: 71 }, { criterion: 'Collaboration', score: 76 }, { criterion: 'Presentation', score: 69 }],
      insight: 'Grade 6 is excelling in Creativity but needs support in Technical Execution.',
    },
    {
      grade: 7, students: 25, avgScore: 76,
      projectCompletion: [{ project: 'Project 1', completed: 90 }, { project: 'Project 2', completed: 78 }, { project: 'Project 3', completed: 62 }, { project: 'Project 4', completed: 45 }, { project: 'Project 5', completed: 30 }],
      rubricScores: [{ criterion: 'Creativity', score: 75 }, { criterion: 'Technical Execution', score: 72 }, { criterion: 'Critical Thinking', score: 80 }, { criterion: 'Collaboration', score: 68 }, { criterion: 'Presentation', score: 74 }],
      insight: 'Grade 7 shows strong Critical Thinking. Collaboration needs more group activities.',
    },
    {
      grade: 8, students: 26, avgScore: 82,
      projectCompletion: [{ project: 'Project 1', completed: 95 }, { project: 'Project 2', completed: 88 }, { project: 'Project 3', completed: 75 }, { project: 'Project 4', completed: 60 }, { project: 'Project 5', completed: 48 }],
      rubricScores: [{ criterion: 'Creativity', score: 88 }, { criterion: 'Technical Execution', score: 84 }, { criterion: 'Critical Thinking', score: 85 }, { criterion: 'Collaboration', score: 79 }, { criterion: 'Presentation', score: 83 }],
      insight: 'Grade 8 is the top-performing cohort across all criteria.',
    },
    {
      grade: 9, students: 25, avgScore: 74,
      projectCompletion: [{ project: 'Project 1', completed: 88 }, { project: 'Project 2', completed: 74 }, { project: 'Project 3', completed: 58 }, { project: 'Project 4', completed: 40 }, { project: 'Project 5', completed: 22 }],
      rubricScores: [{ criterion: 'Creativity', score: 70 }, { criterion: 'Technical Execution', score: 76 }, { criterion: 'Critical Thinking', score: 74 }, { criterion: 'Collaboration', score: 65 }, { criterion: 'Presentation', score: 72 }],
      insight: 'Grade 9 has solid Technical Execution. Collaboration and Creativity have room to grow.',
    },
    {
      grade: 10, students: 26, avgScore: 79,
      projectCompletion: [{ project: 'Project 1', completed: 92 }, { project: 'Project 2', completed: 80 }, { project: 'Project 3', completed: 68 }, { project: 'Project 4', completed: 52 }, { project: 'Project 5', completed: 35 }],
      rubricScores: [{ criterion: 'Creativity', score: 78 }, { criterion: 'Technical Execution', score: 80 }, { criterion: 'Critical Thinking', score: 82 }, { criterion: 'Collaboration', score: 74 }, { criterion: 'Presentation', score: 79 }],
      insight: 'Grade 10 excels in Critical Thinking. Consistent performance across all rubric areas.',
    },
    {
      grade: 11, students: 25, avgScore: 77,
      projectCompletion: [{ project: 'Project 1', completed: 90 }, { project: 'Project 2', completed: 76 }, { project: 'Project 3', completed: 62 }, { project: 'Project 4', completed: 48 }, { project: 'Project 5', completed: 30 }],
      rubricScores: [{ criterion: 'Creativity', score: 74 }, { criterion: 'Technical Execution', score: 78 }, { criterion: 'Critical Thinking', score: 80 }, { criterion: 'Collaboration', score: 72 }, { criterion: 'Presentation', score: 76 }],
      insight: 'Grade 11 is performing consistently. Strong Critical Thinking prepares them well for Grade 12.',
    },
    {
      grade: 12, students: 26, avgScore: 81,
      projectCompletion: [{ project: 'Project 1', completed: 94 }, { project: 'Project 2', completed: 84 }, { project: 'Project 3', completed: 72 }, { project: 'Project 4', completed: 58 }, { project: 'Project 5', completed: 44 }],
      rubricScores: [{ criterion: 'Creativity', score: 80 }, { criterion: 'Technical Execution', score: 82 }, { criterion: 'Critical Thinking', score: 86 }, { criterion: 'Collaboration', score: 78 }, { criterion: 'Presentation', score: 84 }],
      insight: 'Grade 12 shows excellent maturity across all criteria. Strong candidates for AI competitions.',
    },
  ];

  const classData = [
    { grade: 3, students: 25, completed: 42, avgScore: 68, performance: 'good' },
    { grade: 4, students: 26, completed: 52, avgScore: 70, performance: 'good' },
    { grade: 5, students: 25, completed: 62, avgScore: 73, performance: 'good' },
    { grade: 6, students: 26, completed: 52, avgScore: 71, performance: 'good' },
    { grade: 7, students: 25, completed: 61, avgScore: 76, performance: 'good' },
    { grade: 8, students: 26, completed: 85, avgScore: 82, performance: 'excellent' },
    { grade: 9, students: 25, completed: 68, avgScore: 74, performance: 'good' },
    { grade: 10, students: 26, completed: 55, avgScore: 79, performance: 'excellent' },
    { grade: 11, students: 25, completed: 48, avgScore: 77, performance: 'good' },
    { grade: 12, students: 26, completed: 52, avgScore: 81, performance: 'excellent' },
  ];

  const [authorizedUsers, setAuthorizedUsers] = useState([
    { id: 1, email: 'student1@school.com', role: 'student', class: 'Grade 8', status: 'active' },
    { id: 2, email: 'student2@school.com', role: 'student', class: 'Grade 9', status: 'active' },
    { id: 3, email: 'teacher1@school.com', role: 'teacher', class: 'Grade 8-10', status: 'active' },
    { id: 4, email: 'student3@school.com', role: 'student', class: 'Grade 7', status: 'pending' },
  ]);

  // ── USER FILTER LOGIC ──
  const filteredUsers = authorizedUsers.filter(u => {
    const matchSearch =
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.class.toLowerCase().includes(userSearch.toLowerCase());

    const matchRole =
      userRoleFilter === 'all' || u.role === userRoleFilter;

    const matchStatus =
      userStatusFilter === 'all' || u.status === userStatusFilter;

    return matchSearch && matchRole && matchStatus;
  });

  const [newUser, setNewUser] = useState({ email: '', role: 'student', class: 'Grade 8' });
  const [questionForm, setQuestionForm] = useState({ question: '', options: ['', '', '', ''], correct_answer: '', assessment_id: '' });

  useEffect(() => {
    setAssessments(STATIC_ASSESSMENTS);
    const allQ = STATIC_ASSESSMENTS.flatMap(a => a.questions.map(q => ({ ...q, assessmentTitle: a.title, assessmentId: a.id })));
    setQuestions(allQ);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };

  const handleSaveQuestion = () => {
    if (!questionForm.question || questionForm.options.some(o => !o) || !questionForm.correct_answer) {
      toast.error('Please fill all fields'); return;
    }
    if (editingQuestion) {
      setQuestions(questions.map(q => q.id === editingQuestion.id ? { ...q, ...questionForm } : q));
      toast.success('Question updated');
    } else {
      setQuestions([...questions, { id: `q${Date.now()}`, ...questionForm, assessmentTitle: assessments.find(a => a.id === questionForm.assessment_id)?.title }]);
      toast.success('Question added');
    }
    setShowQuestionDialog(false);
  };

  const handleDeleteQuestion = (qId) => {
    setConfirmDialog({
      open: true, message: 'Delete this question?',
      onConfirm: () => { setQuestions(questions.filter(q => q.id !== qId)); toast.success('Deleted'); setConfirmDialog({ open: false, message: '', onConfirm: null }); },
    });
  };

  const handleAuthorizeUser = () => {
    if (!newUser.email) { toast.error('Please enter an email'); return; }
    setAuthorizedUsers([...authorizedUsers, { id: Date.now(), ...newUser, status: 'active' }]);
    setNewUser({ email: '', role: 'student', class: 'Grade 8' });
    setShowUserDialog(false);
    toast.success('User authorized');
  };

  const handleRemoveUser = (id) => {
    setConfirmDialog({
      open: true, message: 'Remove this user?',
      onConfirm: () => { setAuthorizedUsers(authorizedUsers.filter(u => u.id !== id)); toast.success('Removed'); setConfirmDialog({ open: false, message: '', onConfirm: null }); },
    });
  };

  // ── Quiz handlers ──────────────────────────────────────────────────────────
  const handleStartQuiz = () => {
    setQuizStarted(true);
    setQuizFinished(false);
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setQuizAnswers([]);
    setQuizScore(0);
  };

  const handleSelectAnswer = (option) => {
    if (showExplanation) return;
    setSelectedAnswer(option);
    setShowExplanation(true);
    const correct = option === STAFF_QUIZ_QUESTIONS[currentQuestion].correct;
    if (correct) setQuizScore(s => s + 1);
    setQuizAnswers(prev => [...prev, { questionId: STAFF_QUIZ_QUESTIONS[currentQuestion].id, selected: option, correct }]);
  };

  const handleNextQuestion = () => {
    if (currentQuestion < STAFF_QUIZ_QUESTIONS.length - 1) {
      setCurrentQuestion(q => q + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      setQuizFinished(true);
    }
  };

  const getQuizTier = (score, total) => {
    const pct = (score / total) * 100;
    if (pct >= 87) return { label: 'AI Champion', color: 'emerald', icon: '🏆', desc: 'Outstanding! You have exceptional AI literacy.' };
    if (pct >= 62) return { label: 'AI Proficient', color: 'blue', icon: '🎯', desc: 'Well done! A few areas to strengthen further.' };
    if (pct >= 37) return { label: 'AI Developing', color: 'amber', icon: '📚', desc: 'Good start! PD modules will help bridge gaps.' };
    return { label: 'AI Foundational', color: 'rose', icon: '🌱', desc: 'Building up! Enrol in AI Foundations course.' };
  };

  // ── Style helpers ──────────────────────────────────────────────────────────
  const bg = isDark ? 'bg-[#0f1117]' : 'bg-slate-50';
  const sidebar = isDark ? 'bg-[#13151e] border-slate-800/60' : 'bg-white border-slate-200';
  const card = `rounded-2xl border transition-all ${isDark ? 'bg-[#1a1d2e] border-slate-800/60' : 'bg-white border-slate-200'}`;
  const text = isDark ? 'text-white' : 'text-slate-900';
  const muted = isDark ? 'text-slate-400' : 'text-slate-500';
  const subCard = `rounded-xl p-3 ${isDark ? 'bg-slate-800/50' : 'bg-slate-50'}`;
  const inputCls = `w-full px-3 py-2 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all ${isDark ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-500' : 'bg-white border-slate-200 text-slate-900'}`;

  const aiAssessmentEvents = [
    { id: 'a1', title: 'AI Fundamentals Quiz — Grade 6 & 7', status: 'completed', date: '2026-03-10', duration: '45 min', participants: 30, avgScore: 74, topScore: 96, category: 'Foundational', grade: 'Grade 6–7', description: 'Tests basic understanding of AI concepts, machine learning, and responsible AI use.' },
    { id: 'a2', title: 'Prompt Engineering Challenge — Grade 8', status: 'completed', date: '2026-03-18', duration: '60 min', participants: 20, avgScore: 81, topScore: 100, category: 'Intermediate', grade: 'Grade 8', description: 'Students craft effective prompts to solve real-world problems using LLMs.' },
    { id: 'a3', title: 'AI Ethics & Bias Assessment — Grade 9 & 10', status: 'ongoing', date: '2026-04-02', duration: '50 min', participants: 33, avgScore: null, topScore: null, category: 'Advanced', grade: 'Grade 9–10', description: 'Case-study based assessment on AI bias, fairness, and societal impact.' },
    { id: 'a4', title: 'Machine Learning Concepts Test — Grade 10', status: 'upcoming', date: '2026-04-20', duration: '60 min', participants: null, avgScore: null, topScore: null, category: 'Advanced', grade: 'Grade 10', description: 'Covers supervised/unsupervised learning, neural networks basics, and model evaluation.' },
    { id: 'a5', title: 'AI Tools Proficiency — All Staff', status: 'upcoming', date: '2026-05-05', duration: '30 min', participants: null, avgScore: null, topScore: null, category: 'Faculty', grade: 'All Teachers', description: 'Assesses teacher fluency across key AI productivity and pedagogical tools.' },
    { id: 'a6', title: 'Data Literacy & Visualisation — Grade 7', status: 'completed', date: '2026-02-28', duration: '40 min', participants: 16, avgScore: 69, topScore: 91, category: 'Intermediate', grade: 'Grade 7', description: 'Evaluates ability to read, interpret, and create data visualisations using AI tools.' },
  ];

  const hackathonEvents = [
    { id: 'h1', title: 'AI for Good — School Hackathon', status: 'completed', date: '2026-03-01', endDate: '2026-03-02', location: 'School Auditorium', teams: 12, participants: 48, theme: 'Sustainability & Environment', winner: 'Team AquaBot (Grade 9)', prize: 'Raspberry Pi Kit + Certificates', description: 'Students built AI-powered solutions to local environmental challenges in a 24-hour sprint.', tags: ['Environment', 'ML', 'Teamwork'] },
    { id: 'h2', title: 'HealthTech AI Hackathon', status: 'completed', date: '2026-02-15', endDate: '2026-02-15', location: 'Computer Lab A & B', teams: 8, participants: 32, theme: 'Healthcare Innovation', winner: 'Team MedBot (Grade 10)', prize: 'Google AI Vouchers + Trophies', description: 'Design AI tools to solve health-related problems in our community.', tags: ['Healthcare', 'NLP', 'Data'] },
    { id: 'h3', title: 'Inter-School AI Challenge', status: 'ongoing', date: '2026-04-05', endDate: '2026-04-06', location: 'Innovation Hub — Delhi', teams: 6, participants: 24, theme: 'Smart Cities', winner: null, prize: 'Trophy + INR 10,000 Prize Pool', description: 'Our school is competing against 8 regional schools. Current standing: 2nd place.', tags: ['Smart City', 'IoT', 'CV'] },
    { id: 'h4', title: 'Generative AI Creative Sprint', status: 'upcoming', date: '2026-04-25', endDate: '2026-04-25', location: 'School Design Lab', teams: null, participants: null, theme: 'AI & The Arts', winner: null, prize: 'Certificates + Feature in School Newsletter', description: 'Students use generative AI tools to create original art, music, or storytelling projects.', tags: ['GenAI', 'Creative', 'Art'] },
    { id: 'h5', title: 'National AI Olympiad — Qualifier Round', status: 'upcoming', date: '2026-05-12', endDate: '2026-05-12', location: 'Online (Proctored)', teams: null, participants: null, theme: 'AI Problem Solving', winner: null, prize: 'Top 3 qualify for National Finals', description: 'Individual qualifier test for the National AI Olympiad. Open to Grade 8–12 students.', tags: ['Olympiad', 'Individual', 'Competitive'] },
  ];

  const statusConfig = {
    completed: { label: 'Completed', color: 'emerald' },
    ongoing: { label: 'Ongoing', color: 'blue' },
    upcoming: { label: 'Upcoming', color: 'amber' },
  };

  const navGroups = [
    {
      label: 'Overview',
      items: [
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'aimi', label: 'AI Maturity Index', icon: Sparkles },
      ],
    },
    {
      label: 'Growth & Analytics',
      items: [
        { id: 'growth', label: 'School Growth', icon: TrendingUp },
        { id: 'student-growth', label: 'Student Progress', icon: Users },
        { id: 'classes', label: 'Class Performance', icon: BarChart3 },
      ],
    },

    {
      label: 'Academic',
      items: [
        { id: 'students', label: 'Grade Explorer', icon: GraduationCap },
        { id: 'sections', label: 'Sections', icon: Layers },
        { id: 'hackathons', label: 'Hackathons', icon: Zap },
      ],
    },

    {
      label: 'Staff',
      items: [
        { id: 'teachers', label: 'Teacher Progress', icon: Brain },
      ],
    },
    {
      label: 'Administration',
      items: [
        { id: 'feedback', label: 'Feedback & Reviews', icon: MessageSquare },

        { id: 'users', label: 'User Authorization', icon: UserCheck },
      ],
    },
  ];

  const tierConfig = {
    excellent: { label: 'Excellent', bg: isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-700', icon: Star },
    good: { label: 'Good', bg: isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-700', icon: TrendingUp },
    'needs-support': { label: 'Needs Support', bg: isDark ? 'bg-rose-500/20 text-rose-400' : 'bg-rose-100 text-rose-700', icon: AlertCircle },
  };

  const pdStatusIcon = (status) =>
    status === 'completed' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> :
      status === 'in-progress' ? <Clock className="w-3.5 h-3.5 text-amber-500" /> :
        <Minus className="w-3.5 h-3.5 text-slate-400" />;

  const ALL_GRADES = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const TrendIcon = ({ trend }) =>
    trend === 'up' ? <TrendingUp className="w-4 h-4 text-emerald-500" /> :
      trend === 'down' ? <TrendingDown className="w-4 h-4 text-rose-500" /> :
        <Minus className="w-4 h-4 text-slate-400" />;

  const growthMetrics = [
    { key: 'avgScore', label: 'Avg Score', unit: '%', color: '#6366f1' },
    { key: 'projects', label: 'AI Projects', unit: '', color: '#10b981' },
    { key: 'aiHours', label: 'AI Hours', unit: 'h', color: '#f59e0b' },
    { key: 'pdHours', label: 'PD Hours', unit: 'h', color: '#8b5cf6' },
    { key: 'attendance', label: 'Attendance', unit: '%', color: '#06b6d4' },
    { key: 'submissions', label: 'Submissions', unit: '', color: '#ef4444' },
  ];

  const prevMonth = MONTHLY_GROWTH_DATA[MONTHLY_GROWTH_DATA.length - 2];
  const currMonth = MONTHLY_GROWTH_DATA[MONTHLY_GROWTH_DATA.length - 1];

  const studentGrowthChartData = MONTHS.map((month, i) => {
    const row = { month };
    selectedGrades.forEach(g => {
      if (STUDENT_GROWTH_BY_GRADE[g]) row[`Grade ${g}`] = STUDENT_GROWTH_BY_GRADE[g][i];
    });
    return row;
  });

  const toggleGrade = (g) => {
    setSelectedGrades(prev => prev.includes(g) ? (prev.length > 1 ? prev.filter(x => x !== g) : prev) : [...prev, g]);
  };

  const kpis = [
    { label: 'AIMI Score', value: `${aimiData.overallScore}`, sub: 'Level 2 — Developing', icon: Sparkles, color: 'indigo', delta: '+8 this month' },
    { label: 'Active Students', value: aimiData.studentsActive, sub: 'Enrolled in AI programme', icon: Users, color: 'blue', delta: '+12 this month' },
    { label: 'Avg Score (School)', value: `${currMonth.avgScore}%`, sub: 'Across all grades', icon: BarChart2, color: 'emerald', delta: `+${currMonth.avgScore - prevMonth.avgScore}% vs last month` },
    { label: 'AI Tool Hours', value: `${currMonth.aiHours}h`, sub: 'Teacher usage this month', icon: Brain, color: 'purple', delta: `+${currMonth.aiHours - prevMonth.aiHours}h vs last month` },
    { label: 'Projects Submitted', value: currMonth.submissions, sub: 'School-wide this month', icon: FileText, color: 'amber', delta: `+${currMonth.submissions - prevMonth.submissions} vs last month` },
    { label: 'PD Completion', value: `${Math.round((TEACHER_DATA.reduce((s, t) => s + t.pdHoursCompleted, 0) / TEACHER_DATA.reduce((s, t) => s + t.pdHoursTarget, 0)) * 100)}%`, sub: 'Faculty target progress', icon: Trophy, color: 'rose', delta: '30h total logged' },
  ];

  const alerts = [
    // Attendance
    { type: 'warning', category: 'Attendance', msg: 'Grade 7B attendance dropped to 76% this week — below the 80% threshold.' },
    { type: 'warning', category: 'Attendance', msg: 'Mr. Ravi Bose lessons attendance at 67% — lowest among all teachers.' },
    // Submissions
    { type: 'warning', category: 'Submissions', msg: 'Grade 6 — only 38% project submission rate. 15 students yet to submit Project 2.' },
    { type: 'success', category: 'Submissions', msg: 'Grade 8 — 95% submission rate on Project 1. Highest in school. 🏆' },
    // Scores
    { type: 'warning', category: 'Scores', msg: 'Grade 6 Technical Execution score at 58% — lowest rubric score school-wide.' },
    { type: 'success', category: 'Scores', msg: 'Grade 8 avg score 82% — highest performing cohort this term.' },
    // Assessments
    { type: 'info', category: 'Assessments', msg: 'AI Ethics & Bias Assessment (Grade 9–10) is ongoing — 33 participants active.' },
    { type: 'info', category: 'Assessments', msg: 'Machine Learning Concepts Test (Grade 10) scheduled for Apr 20 — preparation recommended.' },
    // Hackathons
    { type: 'info', category: 'Hackathons', msg: 'Inter-School AI Challenge ongoing — Grade 9 team currently in 2nd place.' },
    { type: 'info', category: 'Hackathons', msg: 'Generative AI Creative Sprint scheduled Apr 25 — registrations open.' },
    // Teachers
    { type: 'warning', category: 'Teachers', msg: 'Mr. Ravi Bose — only 27% PD hours complete. Immediate intervention needed.' },
    { type: 'success', category: 'Teachers', msg: 'Ms. Kavitha Nair completed all 4 PD courses — top performer. 🎉' },
    // Projects
    { type: 'warning', category: 'Projects', msg: 'Grades 3–5 project completion below 50% — foundational support required.' },
    { type: 'success', category: 'Projects', msg: 'Grade 8 project completion at 85% — on track for all 5 projects this year.' },
  ];

  const colorMap = (color) => ({
    indigo: { bg: isDark ? 'bg-indigo-500/15' : 'bg-indigo-50', text: isDark ? 'text-indigo-400' : 'text-indigo-600', border: isDark ? 'border-indigo-500/30' : 'border-indigo-200' },
    blue: { bg: isDark ? 'bg-blue-500/15' : 'bg-blue-50', text: isDark ? 'text-blue-400' : 'text-blue-600', border: isDark ? 'border-blue-500/30' : 'border-blue-200' },
    emerald: { bg: isDark ? 'bg-emerald-500/15' : 'bg-emerald-50', text: isDark ? 'text-emerald-400' : 'text-emerald-600', border: isDark ? 'border-emerald-500/30' : 'border-emerald-200' },
    purple: { bg: isDark ? 'bg-purple-500/15' : 'bg-purple-50', text: isDark ? 'text-purple-400' : 'text-purple-600', border: isDark ? 'border-purple-500/30' : 'border-purple-200' },
    amber: { bg: isDark ? 'bg-amber-500/15' : 'bg-amber-50', text: isDark ? 'text-amber-400' : 'text-amber-600', border: isDark ? 'border-amber-500/30' : 'border-amber-200' },
    rose: { bg: isDark ? 'bg-rose-500/15' : 'bg-rose-50', text: isDark ? 'text-rose-400' : 'text-rose-600', border: isDark ? 'border-rose-500/30' : 'border-rose-200' },
  })[color] || {};

  const CustomTooltipStyle = { background: isDark ? '#1a1d2e' : '#fff', border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`, borderRadius: 12, fontSize: 14 };

  // ── Feedback helpers ───────────────────────────────────────────────────────
  const filteredFeedback = FEEDBACK_DATA.filter(f => {
    if (feedbackFilter === 'all') return true;
    if (feedbackFilter === 'positive') return f.sentiment === 'positive';
    if (feedbackFilter === 'neutral') return f.sentiment === 'neutral';
    if (feedbackFilter === 'negative') return f.sentiment === 'negative';
    return true;
  }).sort((a, b) => {
    if (feedbackSort === 'recent') return new Date(b.date) - new Date(a.date);
    if (feedbackSort === 'helpful') return b.helpful - a.helpful;
    if (feedbackSort === 'rating') return b.rating - a.rating;
    return 0;
  });

  const avgRating = (FEEDBACK_DATA.reduce((s, f) => s + f.rating, 0) / FEEDBACK_DATA.length).toFixed(1);
  const posCount = FEEDBACK_DATA.filter(f => f.sentiment === 'positive').length;
  const StarRating = ({ rating }) => (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} className={`text-sm ${i <= rating ? 'text-amber-400' : isDark ? 'text-slate-700' : 'text-slate-200'}`}>★</span>
      ))}
    </div>
  );

  return (
    <div className={`flex h-screen overflow-hidden ${bg} font-sans`}>

      {/* ── SIDEBAR ──────────────────────────────────────────────────────────── */}
      <aside className={`flex-shrink-0 border-r flex flex-col transition-all duration-300 ${sidebar} ${sidebarOpen ? 'w-64' : 'w-16'} overflow-hidden`}>
        <div className={`flex items-center gap-3 px-4 py-5 border-b ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
          <div className="flex items-center justify-center flex-shrink-0">
            <img src={logo} alt="Logo" className={`${sidebarOpen ? 'h-10 w-auto' : 'h-8 w-8'} object-contain`} />
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
          {navGroups.map(group => (
            <div key={group.label} className="mb-2">
              {sidebarOpen && (
                <p className={`text-[10px] font-semibold uppercase tracking-widest px-3 py-1.5 ${muted}`}>{group.label}</p>
              )}
              {group.items.map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button key={id} onClick={() => setActiveTab(id)}
                    title={!sidebarOpen ? label : undefined}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all mb-0.5 ${active
                      ? isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-50 text-indigo-700'
                      : isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800/70' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}>
                    <Icon className={`w-4 h-4 flex-shrink-0 ${active ? (isDark ? 'text-indigo-400' : 'text-indigo-600') : ''}`} />
                    {sidebarOpen && <span className="truncate">{label}</span>}
                    {active && sidebarOpen && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0" />}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className={`border-t p-3 ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
              {user?.name?.charAt(0) || 'P'}
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold truncate ${text}`}>{user?.name || 'Principal'}</p>
                <p className={`text-xs ${muted}`}>Administrator</p>
              </div>
            )}
            <div className="flex items-center gap-1 flex-shrink-0">
              <button onClick={toggleTheme} className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}>
                {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
              <button onClick={handleLogout} className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-rose-500/20 text-rose-400' : 'hover:bg-rose-50 text-rose-500'}`}>
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* ── MAIN CONTENT ─────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        <header className={`flex-shrink-0 border-b px-6 py-3.5 flex items-center justify-between ${isDark ? 'bg-[#13151e] border-slate-800/60' : 'bg-white border-slate-200'}`}>
  <div>
    <h1 className={`text-lg font-bold ${text}`}>
      {navGroups.flatMap(g => g.items).find(i => i.id === activeTab)?.label || 'Dashboard'}
    </h1>
    <p className={`text-xs ${muted}`}>Academic Year 2025–26 · Last updated: Today</p>
  </div>

  {/* ── CENTER BRANDING ── */}
  <div className="flex items-center gap-2 absolute left-1/2 -translate-x-1/2">
    <div className="relative w-4 h-4">
      <motion.div
        className="absolute w-1.5 h-1.5 rounded-full bg-pink-400"
        style={{ top: '50%', left: '50%', marginTop: -3, marginLeft: -3 }}
        animate={{ x: [6, -6, 6], y: [-6, 6, -6] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
      />
      <motion.div
        className="absolute w-1 h-1 rounded-full bg-cyan-400"
        style={{ top: '50%', left: '50%', marginTop: -2, marginLeft: -2 }}
        animate={{ x: [-5, 5, -5], y: [5, -5, 5] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
      />
    </div>
    <motion.span
      className="text-xl font-semibold tracking-tight select-none"
      style={{
        background: 'linear-gradient(90deg, #6366f1 0%, #a855f7 30%, #ec4899 55%, #6366f1 100%)',
        backgroundSize: '200% auto',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
      }}
      animate={{ backgroundPosition: ['0% center', '200% center'] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
    >
      FunwitAI
    </motion.span>
  </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => exportDashboardPDF(aimiData, gradeData, hackathonEvents, aiAssessmentEvents)}
              title="Download PDF"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all border ${isDark ? 'bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 border-rose-500/20' : 'bg-rose-50 text-rose-600 hover:bg-rose-100 border-rose-200'}`}>
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden md:inline">PDF</span>
            </button>
            <button
              onClick={() => exportDashboardExcel(gradeData, aiAssessmentEvents, hackathonEvents)}
              title="Download Excel"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all border ${isDark ? 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 border-emerald-500/20' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border-emerald-200'}`}>
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Excel</span>
            </button>
            <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm ${isDark ? 'bg-slate-800/50 border-slate-700 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'}`}>
              <Search className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Quick search…</span>
            </div>
            <button onClick={() => setAlertBell(p => !p)} className={`relative p-2 rounded-xl ${isDark ? 'bg-slate-800/50 hover:bg-slate-800 text-slate-300' : 'bg-slate-50 hover:bg-slate-100 text-slate-600'}`}>
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full" />
            </button>
          </div>
        </header>

        <AnimatePresence>
          {alertBell && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className={`border-b px-6 py-4 overflow-hidden ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className="flex flex-wrap gap-2 mb-3">
                {['Attendance', 'Submissions', 'Scores', 'Assessments', 'Hackathons', 'Teachers', 'Projects'].map(cat => (
                  <span key={cat} className={`text-xs font-semibold px-2.5 py-1 rounded-full ${isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600'}`}>{cat}</span>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {alerts.map((a, i) => (
                  <div key={i} className={`flex items-start gap-2 text-sm px-3 py-2 rounded-xl ${a.type === 'warning' ? isDark ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-50 text-amber-700'
                    : a.type === 'success' ? isDark ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-700'
                      : isDark ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-50 text-blue-700'
                    }`}>
                    {a.type === 'warning' ? <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" /> : a.type === 'success' ? <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" /> : <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />}
                    <span><span className="font-semibold">[{a.category}]</span> {a.msg}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="flex-1 overflow-y-auto px-6 py-6">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="space-y-6">

              {/* ── OVERVIEW ─────────────────────────────────────────────────── */}
              {activeTab === 'overview' && (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
                    {kpis.map(({ label, value, sub, icon: Icon, color, delta }) => {
                      const cm = colorMap(color);
                      return (
                        <div key={label} className={`${card} p-4 group hover:shadow-lg`}>
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${cm.bg}`}>
                            <Icon className={`w-4 h-4 ${cm.text}`} />
                          </div>
                          <div className={`text-2xl font-bold ${text}`}>{value}</div>
                          <div className={`text-xs font-medium mt-0.5 ${muted}`}>{label}</div>
                          <div className={`text-xs mt-1.5 ${cm.text} opacity-80`}>{delta}</div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className={`${card} p-5 col-span-2`}>
                      <h3 className={`text-sm font-semibold mb-1 ${text}`}>School Score Trend — Students & Teachers (Oct 2025 – Mar 2026)</h3>
                      <p className={`text-xs ${muted} mb-4`}>Blue line = student average score across all grades. Amber line = teacher average score given in assessments. Both trending upward indicates healthy programme growth.</p>
                      <ResponsiveContainer width="100%" height={200}>
                        <AreaChart data={MONTHLY_GROWTH_DATA} margin={{ top: 5, right: 10, bottom: 15, left: 10 }}>
                          <defs>
                            <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#f1f5f9'} />
                          <XAxis dataKey="month" tick={{ fill: isDark ? '#64748b' : '#94a3b8', fontSize: 13 }} />
                          <YAxis tick={{ fill: isDark ? '#64748b' : '#94a3b8', fontSize: 13 }} domain={[60, 85]} />
                          <Tooltip
                            contentStyle={CustomTooltipStyle}
                            formatter={(value, name) => [`${value}%`, name]}
                          />
                          <Area type="monotone" dataKey="avgScore" name="Student Avg Score" stroke="#6366f1" fill="url(#scoreGrad)" strokeWidth={2.5} dot={{ r: 4, fill: '#6366f1' }} />
                          <Line type="monotone" dataKey="teacherAvg" name="Teacher Avg Score" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4, fill: '#f59e0b' }} strokeDasharray="5 3" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                    <div className={`${card} p-5`}>
                      <h3 className={`text-sm font-semibold mb-3 ${text}`}>Attention Needed</h3>
                      <div className="space-y-3">
                        {[
                          { name: 'Mr. Ravi Bose', issue: 'PD hours: 27%', level: 'critical' },
                          { name: 'Grade 6 — Tech Exec', issue: 'Score: 58%', level: 'warn' },
                          { name: 'Grade 9 — Collaboration', issue: 'Score: 65%', level: 'warn' },
                        ].map((item, i) => (
                          <div key={i} className={`flex items-start gap-3 p-3 rounded-xl ${isDark ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
                            <span className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${item.level === 'critical' ? 'bg-rose-500' : 'bg-amber-500'}`} />
                            <div>
                              <p className={`text-sm font-medium ${text}`}>{item.name}</p>
                              <p className={`text-xs ${muted}`}>{item.issue}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className={`${card} p-5`}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className={`text-sm font-semibold ${text}`}>Teacher Performance at a Glance</h3>
                      <button onClick={() => setActiveTab('teachers')} className={`text-xs font-medium flex items-center gap-1 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>View all <ChevronRight className="w-3 h-3" /></button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className={`border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                            {['Teacher', 'Subject', 'Lessons', 'AI Hours', 'PD Hours', 'Tier'].map(h => (
                              <th key={h} className={`text-left pb-2 pr-4 text-xs font-semibold uppercase tracking-wide ${muted}`}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {TEACHER_DATA.map(t => {
                            const tier = tierConfig[t.performanceTier];
                            const TIcon = tier.icon;
                            return (
                              <tr key={t.id} className={`border-b cursor-pointer ${isDark ? 'border-slate-800/50 hover:bg-slate-800/30' : 'border-slate-50 hover:bg-slate-50'}`}
                                onClick={() => { setSelectedTeacher(t); setActiveTab('teachers'); }}>
                                <td className="py-3 pr-4">
                                  <div className="flex items-center gap-2">
                                    <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${t.color} text-white text-xs flex items-center justify-center font-bold`}>{t.avatar}</div>
                                    <span className={`font-medium ${text}`}>{t.name.split(' ').slice(0, 2).join(' ')}</span>
                                  </div>
                                </td>
                                <td className={`pr-4 ${muted}`}>{t.subject}</td>
                                <td className="pr-4">
                                  <div className="flex items-center gap-2">
                                    <div className={`h-1.5 w-16 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                                      <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${Math.round(t.lessonsDelivered / t.totalLessons * 100)}%` }} />
                                    </div>
                                    <span className={`text-xs ${muted}`}>{Math.round(t.lessonsDelivered / t.totalLessons * 100)}%</span>
                                  </div>
                                </td>
                                <td className={`pr-4 ${text}`}>{t.aiToolUsageHours}h</td>
                                <td className="pr-4">
                                  <div className="flex items-center gap-2">
                                    <div className={`h-1.5 w-16 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                                      <div className={`h-full rounded-full ${t.pdHoursCompleted / t.pdHoursTarget >= 0.8 ? 'bg-emerald-500' : t.pdHoursCompleted / t.pdHoursTarget >= 0.5 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${Math.round(t.pdHoursCompleted / t.pdHoursTarget * 100)}%` }} />
                                    </div>
                                    <span className={`text-xs ${muted}`}>{t.pdHoursCompleted}h</span>
                                  </div>
                                </td>
                                <td><span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${tier.bg}`}><TIcon className="w-3 h-3" />{tier.label}</span></td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className={`${card} p-5`}>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className={`text-sm font-semibold ${text}`}>Class Performance at a Glance</h3>
                        <p className={`text-xs mt-0.5 ${muted}`}>Avg score, project completion & rubric highlights per grade</p>
                      </div>
                      <button onClick={() => setActiveTab('classes')} className={`text-xs font-medium flex items-center gap-1 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                        View all <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className={`border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                            {['Grade', 'Students', 'Avg Score', 'P1 Done', 'Top Rubric', 'Weakest Rubric', 'Status'].map(h => (
                              <th key={h} className={`text-left pb-2 pr-4 text-xs font-semibold uppercase tracking-wide ${muted}`}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {gradeData.map(g => {
                            const sorted = [...g.rubricScores].sort((a, b) => b.score - a.score);
                            const top = sorted[0];
                            const weak = sorted[sorted.length - 1];
                            const p1 = g.projectCompletion[0]?.completed ?? 0;
                            const isExcellent = g.avgScore >= 80;
                            const isGood = g.avgScore >= 70;

                            return (
                              <tr
                                key={g.grade}
                                className={`border-b cursor-pointer ${isDark ? 'border-slate-800/50 hover:bg-slate-800/30' : 'border-slate-50 hover:bg-slate-50'}`}
                                onClick={() => { setSelectedGrade(String(g.grade)); setActiveTab('students'); }}
                              >
                                {/* Grade */}
                                <td className="py-3 pr-4">
                                  <div className="flex items-center gap-2">
                                    <div
                                      className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                                      style={{ background: GRADE_COLORS[g.grade] }}
                                    >
                                      {g.grade}
                                    </div>
                                    <span className={`font-medium ${text}`}>Grade {g.grade}</span>
                                  </div>
                                </td>

                                {/* Students */}
                                <td className={`pr-4 ${muted}`}>{g.students}</td>

                                {/* Avg Score with bar */}
                                <td className="pr-4">
                                  <div className="flex items-center gap-2">
                                    <div className={`h-1.5 w-16 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                                      <div
                                        className="h-full rounded-full"
                                        style={{
                                          width: `${g.avgScore}%`,
                                          background: isExcellent ? '#10b981' : isGood ? '#6366f1' : '#f59e0b'
                                        }}
                                      />
                                    </div>
                                    <span className={`text-xs font-semibold ${isExcellent ? 'text-emerald-500' : isGood ? (isDark ? 'text-indigo-400' : 'text-indigo-600') : 'text-amber-500'}`}>
                                      {g.avgScore}%
                                    </span>
                                  </div>
                                </td>

                                {/* P1 Completion */}
                                <td className="pr-4">
                                  <div className="flex items-center gap-2">
                                    <div className={`h-1.5 w-12 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                                      <div
                                        className={`h-full rounded-full ${p1 >= 85 ? 'bg-emerald-500' : p1 >= 70 ? 'bg-blue-500' : 'bg-amber-500'}`}
                                        style={{ width: `${p1}%` }}
                                      />
                                    </div>
                                    <span className={`text-xs ${muted}`}>{p1}%</span>
                                  </div>
                                </td>

                                {/* Top Rubric */}
                                <td className="pr-4">
                                  <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-100 text-emerald-700'}`}>
                                    ↑ {top?.criterion?.split(' ')[0]} {top?.score}%
                                  </span>
                                </td>

                                {/* Weakest Rubric */}
                                <td className="pr-4">
                                  <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${isDark ? 'bg-rose-500/15 text-rose-400' : 'bg-rose-100 text-rose-700'}`}>
                                    ↓ {weak?.criterion?.split(' ')[0]} {weak?.score}%
                                  </span>
                                </td>

                                {/* Status badge */}
                                <td>
                                  <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full ${isExcellent
                                    ? isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-700'
                                    : isGood
                                      ? isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-700'
                                      : isDark ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-700'
                                    }`}>
                                    {isExcellent ? '🏆 Excellent' : isGood ? '✅ Good' : '⚠️ Review'}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}

              {/* ── AIMI ─────────────────────────────────────────────────────── */}
              {activeTab === 'aimi' && (
                <>
                  <div className={`rounded-2xl border p-6 bg-gradient-to-br ${isDark ? 'from-indigo-900/40 to-purple-900/30 border-indigo-800/50' : 'from-indigo-50 to-purple-50 border-indigo-200'}`}>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles className={`w-5 h-5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
                          <span className={`text-sm font-semibold uppercase tracking-wider ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>School AI Maturity Index (AIMI)</span>
                        </div>
                        <h2 className={`text-4xl font-bold mb-1 ${text}`}>{aimiData.overallLevel}</h2>
                        <p className={`text-sm ${muted}`}>As of today · Academic Year 2025–26</p>
                        <div className="flex items-center gap-2 mt-4 flex-wrap">
                          {['Foundational (0–25)', 'Developing (26–50)', 'Proficient (51–75)', 'Advanced (76–100)'].map((label, i) => {
                            const isCurrent = i === 1;
                            return (
                              <div key={label} className={`px-3 py-1 rounded-full text-xs font-medium border ${isCurrent ? isDark ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300' : 'bg-indigo-100 border-indigo-300 text-indigo-700' : isDark ? 'bg-slate-800 border-slate-700 text-slate-500' : 'bg-white border-slate-200 text-slate-400'}`}>
                                {label}{isCurrent ? ' ← Current' : ''}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="relative w-32 h-32">
                          <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                            <circle cx="60" cy="60" r="50" fill="none" stroke={isDark ? '#1e293b' : '#e2e8f0'} strokeWidth="12" />
                            <circle cx="60" cy="60" r="50" fill="none" stroke="url(#sGrad)" strokeWidth="12" strokeLinecap="round"
                              strokeDasharray={`${(aimiData.overallScore / 100) * 314} 314`} />
                            <defs><linearGradient id="sGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#6366f1" /><stop offset="100%" stopColor="#a855f7" />
                            </linearGradient></defs>
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className={`text-3xl font-bold ${text}`}>{aimiData.overallScore}</span>
                            <span className={`text-xs ${muted}`}>/ 100</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className={`${card} p-6`}>
                    <h3 className={`text-base font-semibold mb-1 ${text}`}>AIMI — Before vs. Current vs. Leading Schools</h3>
                    <p className={`text-sm ${muted} mb-2`}>An initial assessment of your school's AI readiness across key dimensions, benchmarked against global averages and leading institutions.</p>
                    <p className={`text-xs ${isDark ? 'text-indigo-400' : 'text-indigo-600'} mb-6`}>X-axis: Maturity Level (1 = Foundational → 5 = Advanced). Each row = one AIMI dimension. Lines connect each school's maturity level per dimension.</p>

                    {(() => {
                      const dimensions = aimiData.radarData.map(d => d.dimension);
                      const datasets = [
                        { label: 'Your School (Before Ytry)', color: '#3b82f6', values: aimiData.radarData.map(d => Math.round(d.before / 20)) },
                        { label: 'Global Average', color: '#22c55e', values: [3, 2, 3, 2, 3, 2, 3] },
                        { label: 'Leading Schools', color: '#ef4444', values: [5, 4, 4, 4, 4, 4, 5] },
                      ];
                      const W = 520, H = 380, PAD_LEFT = 180, PAD_RIGHT = 60, PAD_TOP = 40, PAD_BOTTOM = 50;
                      const chartW = W - PAD_LEFT - PAD_RIGHT;
                      const chartH = H - PAD_TOP - PAD_BOTTOM;
                      const levels = [1, 2, 3, 4, 5];
                      const xPos = (val) => PAD_LEFT + ((val - 1) / 4) * chartW;
                      const yPos = (i) => PAD_TOP + (i / (dimensions.length - 1)) * chartH;
                      const pointsStr = (values) => values.map((v, i) => `${xPos(v)},${yPos(i)}`).join(' ');

                      return (
                        <div className="overflow-x-auto">
                          <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxWidth: W, fontFamily: 'inherit' }}>
                            {dimensions.map((_, i) => (
                              <line key={i} x1={PAD_LEFT} y1={yPos(i)} x2={W - PAD_RIGHT} y2={yPos(i)}
                                stroke={isDark ? '#334155' : '#e2e8f0'} strokeWidth="1" strokeDasharray="4 3" />
                            ))}
                            {levels.map(l => (
                              <line key={l} x1={xPos(l)} y1={PAD_TOP - 10} x2={xPos(l)} y2={H - PAD_BOTTOM}
                                stroke={isDark ? '#1e293b' : '#f1f5f9'} strokeWidth="1" />
                            ))}
                            {/* Level labels with context */}
                            {levels.map(l => (
                              <g key={l}>
                                <text x={xPos(l)} y={H - PAD_BOTTOM + 18} textAnchor="middle" fontSize="12" fill={isDark ? '#64748b' : '#94a3b8'} fontWeight="600">{l}</text>
                                <text x={xPos(l)} y={H - PAD_BOTTOM + 30} textAnchor="middle" fontSize="9" fill={isDark ? '#475569' : '#cbd5e1'}>
                                  {l === 1 ? 'Found.' : l === 2 ? 'Devel.' : l === 3 ? 'Profic.' : l === 4 ? 'Adv.' : 'Expert'}
                                </text>
                              </g>
                            ))}
                            <text x={PAD_LEFT} y={H - 8} textAnchor="middle" fontSize="11" fill={isDark ? '#475569' : '#94a3b8'} fontWeight="700">Low</text>
                            <text x={W - PAD_RIGHT} y={H - 8} textAnchor="end" fontSize="11" fill={isDark ? '#475569' : '#94a3b8'} fontWeight="700">High</text>
                            <text x={W - PAD_RIGHT} y={PAD_TOP - 16} textAnchor="end" fontSize="11" fill={isDark ? '#475569' : '#94a3b8'} fontWeight="700">High</text>
                            {dimensions.map((dim, i) => (
                              <text key={i} x={PAD_LEFT - 10} y={yPos(i) + 4} textAnchor="end" fontSize="11" fill={isDark ? '#94a3b8' : '#64748b'} fontWeight="500">
                                {dim.length > 22 ? (
                                  <>
                                    <tspan x={PAD_LEFT - 10} dy="-6">{dim.split('(')[0].trim()}</tspan>
                                    {dim.includes('(') && <tspan x={PAD_LEFT - 10} dy="14">({dim.split('(')[1]}</tspan>}
                                  </>
                                ) : dim}
                              </text>
                            ))}
                            {datasets.map(ds => (
                              <polyline key={ds.label} points={pointsStr(ds.values)}
                                fill="none" stroke={ds.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" opacity="0.9" />
                            ))}
                            {datasets.map(ds =>
                              ds.values.map((v, i) => (
                                <circle key={`${ds.label}-${i}`} cx={xPos(v)} cy={yPos(i)} r="5"
                                  fill={ds.color} stroke={isDark ? '#1a1d2e' : '#fff'} strokeWidth="2" />
                              ))
                            )}
                          </svg>
                          <div className="flex flex-wrap items-center gap-6 mt-4 pl-2">
                            {datasets.map(ds => (
                              <div key={ds.label} className="flex items-center gap-2">
                                <div className="w-8 h-0.5 rounded-full" style={{ background: ds.color }} />
                                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: ds.color }} />
                                <span className={`text-xs font-medium ${muted}`}>{ds.label}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()}

                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mt-6">
                      {aimiData.radarData.map(({ dimension, before, current }) => (
                        <div key={dimension} className={subCard}>
                          <p className={`text-xs font-semibold mb-2 ${text}`}>{dimension}</p>
                          <div className="flex items-end gap-1">
                            <span className={`text-xl font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>{current}</span>
                            <span className={`text-xs ${muted} mb-0.5`}>/ 100</span>
                          </div>
                          <div className="text-xs mt-1 text-emerald-500">↑ +{current - before}</div>
                          <div className={`mt-2 h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
                            <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${current}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}


              {/* ── SCHOOL GROWTH ─────────────────────────────────────────────── */}
              {activeTab === 'growth' && (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className={`text-xl font-bold ${text}`}>School Growth Analysis</h2>
                      <p className={`text-sm mt-0.5 ${muted}`}>Month-over-month and quarter-over-quarter comparison — Students, Teachers, AI Projects & PD Hours</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
                    {growthMetrics.map(({ key, label, unit, color }) => {
                      const prev = prevMonth[key];
                      const curr = currMonth[key];
                      const delta = curr - prev;
                      const pct = Math.round((delta / prev) * 100);
                      const up = delta >= 0;
                      return (
                        <div key={key} className={`${card} p-4 cursor-pointer border-2 transition-all ${growthMetric === key ? (isDark ? 'border-indigo-500/50' : 'border-indigo-400') : isDark ? 'border-slate-800/60' : 'border-slate-200'}`}
                          onClick={() => setGrowthMetric(key)}>
                          <p className={`text-xs font-semibold uppercase tracking-wide mb-2 ${muted}`}>{label}</p>
                          <p className={`text-2xl font-bold ${text}`}>{curr}{unit}</p>
                          <div className={`flex items-center gap-1 mt-1 text-xs font-medium ${up ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                            {up ? '+' : ''}{delta}{unit} ({up ? '+' : ''}{pct}%)
                          </div>
                          <p className={`text-xs mt-0.5 ${muted}`}>prev: {prev}{unit}</p>
                        </div>
                      );
                    })}
                  </div>

                  <div className={`${card} p-6`}>
                    <div className="flex items-center justify-between mb-1">
                      <div>
                        <h3 className={`text-base font-semibold ${text}`}>{growthMetrics.find(m => m.key === growthMetric)?.label} — 6-Month Trend</h3>
                        <p className={`text-xs ${muted}`}>Monthly data Oct 2025 – Mar 2026</p>
                      </div>
                      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm ${isDark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                        <span className={muted}>Showing:</span>
                        <span className={`font-semibold ${text}`}>{growthMetrics.find(m => m.key === growthMetric)?.label}</span>
                      </div>
                    </div>
                    <p className={`text-xs ${isDark ? 'text-indigo-400' : 'text-indigo-600'} mb-4`}>
                      X-axis: Month · Y-axis: {growthMetrics.find(m => m.key === growthMetric)?.label}{growthMetrics.find(m => m.key === growthMetric)?.unit ? ` (${growthMetrics.find(m => m.key === growthMetric)?.unit})` : ''} · Shaded area shows cumulative trend from baseline
                    </p>
                    <ResponsiveContainer width="100%" height={360}>
                      <ComposedChart data={MONTHLY_GROWTH_DATA} margin={{ top: 5, right: 20, bottom: 50, left: 10 }}>
                        <defs>
                          <linearGradient id="metricGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={growthMetrics.find(m => m.key === growthMetric)?.color} stopOpacity={0.25} />
                            <stop offset="95%" stopColor={growthMetrics.find(m => m.key === growthMetric)?.color} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#f1f5f9'} />
                        <XAxis dataKey="month" tick={{ fill: isDark ? '#64748b' : '#94a3b8', fontSize: 13 }} />
                        <YAxis tick={{ fill: isDark ? '#64748b' : '#94a3b8', fontSize: 13 }} />
                        <Tooltip contentStyle={CustomTooltipStyle} formatter={(v) => [`${v}${growthMetrics.find(m => m.key === growthMetric)?.unit || ''}`, growthMetrics.find(m => m.key === growthMetric)?.label]} />
                        <Area type="monotone" dataKey={growthMetric} name={growthMetrics.find(m => m.key === growthMetric)?.label} stroke={growthMetrics.find(m => m.key === growthMetric)?.color}
                          fill="url(#metricGrad)" strokeWidth={2.5} dot={{ r: 5 }} activeDot={{ r: 7 }} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>

                  <div className={`${card} p-6`}>
                    <h3 className={`text-base font-semibold mb-1 ${text}`}>Previous Month (Feb 2026) vs Current Month (Mar 2026)</h3>
                    <p className={`text-xs ${muted} mb-4`}>Side-by-side comparison of all key metrics. Blue bars = Feb values, Indigo bars = Mar values.</p>
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={growthMetrics.map(({ key, label, unit }) => ({
                        name: label, Previous: prevMonth[key], Current: currMonth[key],
                      }))} margin={{ top: 5, right: 20, bottom: 55, left: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#f1f5f9'} />
                        <XAxis dataKey="name" tick={{ fill: isDark ? '#64748b' : '#94a3b8', fontSize: 12, angle: -30, textAnchor: 'end', dy: 6 }} interval={0} height={55} />
                        <YAxis tick={{ fill: isDark ? '#64748b' : '#94a3b8', fontSize: 13 }} />
                        <Tooltip contentStyle={CustomTooltipStyle} />
                        <Legend wrapperStyle={{ paddingTop: 16, fontSize: 13 }} />
                        <Bar dataKey="Previous" name="Feb 2026 (Previous)" fill={isDark ? '#334155' : '#e2e8f0'} radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Current" name="Mar 2026 (Current)" fill="#6366f1" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className={`${card} p-6`}>
                    <h3 className={`text-base font-semibold mb-1 ${text}`}>Full Quarter Breakdown — Students & Teachers</h3>
                    <p className={`text-xs ${muted} mb-4`}>Q1 = Oct–Dec 2025 · Q2 = Jan–Mar 2026. Avg Score shown for both students (school-wide) and teachers (assessment scores given). AI Hours = teacher AI tool usage. PD Hours = professional development logged.</p>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className={`border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                            <th className={`text-left pb-3 pr-6 text-xs font-semibold uppercase tracking-wide ${muted}`}>Month / Quarter</th>
                            {growthMetrics.map(m => <th key={m.key} className={`text-right pb-3 pr-6 text-xs font-semibold uppercase tracking-wide ${muted}`}>{m.label}</th>)}
                          </tr>
                        </thead>
                        <tbody>
                          {MONTHLY_GROWTH_DATA.map((row, i) => {
                            const prevRow = i > 0 ? MONTHLY_GROWTH_DATA[i - 1] : null;
                            return (
                              <tr key={row.month} className={`border-b ${isDark ? 'border-slate-800/50' : 'border-slate-50'} ${i === MONTHLY_GROWTH_DATA.length - 1 ? isDark ? 'bg-indigo-500/5' : 'bg-indigo-50/50' : ''}`}>
                                <td className={`py-3 pr-6 font-medium ${text}`}>
                                  {row.month}
                                  {i === 2 && <span className={`ml-2 text-xs px-1.5 py-0.5 rounded ${isDark ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>Q1 end</span>}
                                  {i === 5 && <span className={`ml-2 text-xs px-1.5 py-0.5 rounded ${isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600'}`}>Q2 end ← Current</span>}
                                </td>
                                {growthMetrics.map(({ key, unit }) => {
                                  const val = row[key];
                                  const diff = prevRow ? val - prevRow[key] : null;
                                  return (
                                    <td key={key} className={`py-3 pr-6 text-right`}>
                                      <span className={`font-semibold ${text}`}>{val}{unit}</span>
                                      {diff !== null && (
                                        <span className={`ml-2 text-xs ${diff > 0 ? 'text-emerald-500' : diff < 0 ? 'text-rose-500' : muted}`}>
                                          {diff > 0 ? '+' : ''}{diff}{unit}
                                        </span>
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}

              {/* ── STUDENT GROWTH ────────────────────────────────────────────── */}
              {activeTab === 'student-growth' && (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <h2 className={`text-xl font-bold ${text}`}>Student Progress — All Grades Simultaneously</h2>
                      <p className={`text-sm mt-0.5 ${muted}`}>Cohort-level anonymised scores. Toggle grades to compare growth trajectories.</p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {Object.keys(STUDENT_GROWTH_BY_GRADE).map(g => {
                        const gn = parseInt(g);
                        const on = selectedGrades.includes(gn);
                        return (
                          <button key={g} onClick={() => toggleGrade(gn)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border-2 transition-all ${on ? 'text-white border-transparent' : isDark ? 'border-slate-700 text-slate-400 bg-transparent' : 'border-slate-200 text-slate-500 bg-transparent'}`}
                            style={on ? { background: GRADE_COLORS[gn], borderColor: GRADE_COLORS[gn] } : {}}>
                            G{g}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className={`${card} p-6`}>
                    <h3 className={`text-base font-semibold mb-1 ${text}`}>Average Score by Grade — Oct 2025 to Mar 2026</h3>
                    <p className={`text-xs ${muted} mb-1`}>All selected grades on one view for instant comparison</p>
                    <p className={`text-xs ${isDark ? 'text-indigo-400' : 'text-indigo-600'} mb-5`}>X-axis: Month (academic year Oct–Mar) · Y-axis: Average score % per grade · Each coloured line = one grade cohort</p>
                    <ResponsiveContainer width="100%" height={320}>
                      <LineChart data={studentGrowthChartData} margin={{ top: 5, right: 20, bottom: 50, left: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#f1f5f9'} />
                        <XAxis dataKey="month" tick={{ fill: isDark ? '#64748b' : '#94a3b8', fontSize: 13 }} />
                        <YAxis tick={{ fill: isDark ? '#64748b' : '#94a3b8', fontSize: 13 }} unit="%" domain={[50, 90]} />
                        <Tooltip contentStyle={CustomTooltipStyle} formatter={(v, name) => [`${v}%`, name]} />
                        <Legend wrapperStyle={{ paddingTop: 16, fontSize: 13 }} />
                        {selectedGrades.map(g => (
                          <Line key={g} type="monotone" dataKey={`Grade ${g}`} stroke={GRADE_COLORS[g]} strokeWidth={2.5}
                            dot={{ r: 4, fill: GRADE_COLORS[g] }} activeDot={{ r: 7 }} />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  <div>
                    <h3 className={`text-sm font-semibold mb-3 ${muted}`}>Growth (Oct 2025 → Mar 2026) by Grade</h3>
                    <div className="grid grid-cols-2 md:grid-cols-5 lg:grid-cols-10 gap-2">
                      {Object.entries(STUDENT_GROWTH_BY_GRADE).map(([g, scores]) => {
                        const start = scores[0]; const end = scores[scores.length - 1];
                        const delta = end - start;
                        const color = GRADE_COLORS[parseInt(g)];
                        return (
                          <div key={g} className={`${card} p-4 text-center`}>
                            <div className="text-xs font-semibold mb-2 px-2 py-0.5 rounded-full inline-block text-white" style={{ background: color }}>Grade {g}</div>
                            <div className={`text-2xl font-bold mt-2 ${text}`}>{end}%</div>
                            <div className="text-xs mt-1 text-emerald-500 font-medium">↑ +{delta}% growth</div>
                            <div className={`text-xs mt-0.5 ${muted}`}>from {start}%</div>
                            <div className={`mt-3 h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                              <div className="h-full rounded-full" style={{ width: `${end}%`, background: color }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className={`${card} p-6`}>
                    <h3 className={`text-base font-semibold mb-1 ${text}`}>March Snapshot — Grade-wise Avg Score</h3>
                    <p className={`text-xs ${muted} mb-4`}>X-axis: Grade groups (G3–G12) · Y-axis: Average score % in March 2026 · Each bar = one grade cohort's current performance</p>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart
                        data={Object.entries(STUDENT_GROWTH_BY_GRADE).map(([g, s]) => ({ name: `G${g}`, score: s[s.length - 1], fill: GRADE_COLORS[parseInt(g)] }))}
                        margin={{ top: 5, right: 20, bottom: 40, left: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#f1f5f9'} />
                        <XAxis dataKey="name" tick={{ fill: isDark ? '#64748b' : '#94a3b8', fontSize: 13 }} />
                        <YAxis tick={{ fill: isDark ? '#64748b' : '#94a3b8', fontSize: 13 }} unit="%" domain={[50, 90]} />
                        <Tooltip contentStyle={CustomTooltipStyle} formatter={v => [`${v}%`, 'March Avg Score']} />
                        <Bar dataKey="score" radius={[6, 6, 0, 0]} name="March Avg Score">
                          {Object.entries(STUDENT_GROWTH_BY_GRADE).map(([g], i) => (
                            <rect key={i} fill={GRADE_COLORS[parseInt(g)]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className={`${card} p-6`}>
                    <h3 className={`text-base font-semibold mb-4 ${text}`}>Rubric Heatmap — All Grades</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className={`border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                            <th className={`text-left pb-3 pr-6 text-xs font-semibold uppercase tracking-wide ${muted}`}>Grade</th>
                            {['Creativity', 'Technical Execution', 'Critical Thinking', 'Collaboration', 'Presentation', 'Avg Score'].map(h => (
                              <th key={h} className={`text-center pb-3 px-2 text-xs font-semibold uppercase tracking-wide ${muted}`}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {gradeData.map(g => {
                            const rubricMap = Object.fromEntries(g.rubricScores.map(r => [r.criterion, r.score]));
                            const criteria = ['Creativity', 'Technical Execution', 'Critical Thinking', 'Collaboration', 'Presentation'];
                            const getHeat = (v) => v >= 80 ? 'bg-emerald-500' : v >= 70 ? 'bg-blue-500' : v >= 60 ? 'bg-amber-500' : 'bg-rose-500';
                            return (
                              <tr key={g.grade} className={`border-b ${isDark ? 'border-slate-800/50' : 'border-slate-50'}`}>
                                <td className={`py-3 pr-6 font-semibold ${text}`}>Grade {g.grade}</td>
                                {criteria.map(c => (
                                  <td key={c} className="py-3 px-2 text-center">
                                    <span className={`inline-block px-2 py-0.5 rounded-lg text-xs font-bold text-white ${getHeat(rubricMap[c] || 0)}`}>
                                      {rubricMap[c] || '—'}%
                                    </span>
                                  </td>
                                ))}
                                <td className="py-3 px-2 text-center">
                                  <span className={`text-base font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>{g.avgScore}%</span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <div className="flex items-center gap-4 mt-3 text-xs">
                      <span className={muted}>Score key:</span>
                      {[{ label: '≥80% Strong', c: 'bg-emerald-500' }, { label: '70–79% Good', c: 'bg-blue-500' }, { label: '60–69% Average', c: 'bg-amber-500' }, { label: '<60% Needs Help', c: 'bg-rose-500' }].map(x => (
                        <span key={x.label} className="flex items-center gap-1"><span className={`w-3 h-3 rounded ${x.c}`} />{x.label}</span>
                      ))}
                    </div>
                  </div>

                  {/* ── RUBRIC SCORE DISCUSSION ── */}
                  <div className={`${card} p-6`}>
                    <div className="flex items-center gap-2 mb-1">
                      <Brain className={`w-4 h-4 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
                      <h3 className={`text-base font-semibold ${text}`}>Rubric Score Analysis — What the Data Tells Us</h3>
                    </div>
                    <p className={`text-xs ${muted} mb-5`}>
                      Each rubric criterion measures a different dimension of AI learning. Use this section to identify school-wide patterns, celebrate strengths, and prioritise intervention areas.
                    </p>

                    {/* Criterion explanations */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                      {[
                        {
                          criterion: 'Creativity',
                          icon: '🎨',
                          color: 'indigo',
                          schoolAvg: Math.round(gradeData.reduce((s, g) => s + (g.rubricScores.find(r => r.criterion === 'Creativity')?.score ?? 0), 0) / gradeData.length),
                          what: 'Measures students\' ability to apply AI tools to generate novel ideas, solutions, and original content.',
                          tip: 'Encourage open-ended AI prompting tasks and creative project briefs to boost this score.',
                        },
                        {
                          criterion: 'Technical Execution',
                          icon: '⚙️',
                          color: 'rose',
                          schoolAvg: Math.round(gradeData.reduce((s, g) => s + (g.rubricScores.find(r => r.criterion === 'Technical Execution')?.score ?? 0), 0) / gradeData.length),
                          what: 'Assesses hands-on proficiency with AI tools — prompt quality, tool selection, and output refinement.',
                          tip: 'This is the weakest school-wide criterion. Structured tool labs and prompt templates can help.',
                        },
                        {
                          criterion: 'Critical Thinking',
                          icon: '🧠',
                          color: 'purple',
                          schoolAvg: Math.round(gradeData.reduce((s, g) => s + (g.rubricScores.find(r => r.criterion === 'Critical Thinking')?.score ?? 0), 0) / gradeData.length),
                          what: 'Evaluates whether students question AI outputs, identify bias, and verify information independently.',
                          tip: 'Case study discussions and AI hallucination exercises directly strengthen this skill.',
                        },
                        {
                          criterion: 'Collaboration',
                          icon: '🤝',
                          color: 'blue',
                          schoolAvg: Math.round(gradeData.reduce((s, g) => s + (g.rubricScores.find(r => r.criterion === 'Collaboration')?.score ?? 0), 0) / gradeData.length),
                          what: 'Tracks how effectively students work in teams using AI tools — co-prompting, sharing outputs, and peer review.',
                          tip: 'Team-based AI projects with shared workspaces and peer-graded rubrics improve this score.',
                        },
                        {
                          criterion: 'Presentation',
                          icon: '🎤',
                          color: 'amber',
                          schoolAvg: Math.round(gradeData.reduce((s, g) => s + (g.rubricScores.find(r => r.criterion === 'Presentation')?.score ?? 0), 0) / gradeData.length),
                          what: 'Assesses how well students communicate their AI-assisted work — clarity, structure, and visual storytelling.',
                          tip: 'AI-generated slide decks, infographics, and pitch competitions build this competency quickly.',
                        },
                      ].map(({ criterion, icon, color, schoolAvg, what, tip }) => {
                        const cm = colorMap(color);
                        const isStrong = schoolAvg >= 80;
                        const isWeak = schoolAvg < 65;
                        return (
                          <div key={criterion} className={`rounded-xl border p-4 ${isDark ? 'bg-slate-800/40 border-slate-700/60' : 'bg-slate-50 border-slate-200'}`}>
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <span className="text-xl">{icon}</span>
                                <span className={`text-sm font-semibold ${text}`}>{criterion}</span>
                              </div>
                              <div className="text-right">
                                <div className={`text-xl font-bold ${isStrong ? 'text-emerald-500' : isWeak ? 'text-rose-500' : isDark ? 'text-amber-400' : 'text-amber-600'}`}>{schoolAvg}%</div>
                                <div className={`text-xs ${muted}`}>school avg</div>
                              </div>
                            </div>
                            <div className={`h-1.5 rounded-full overflow-hidden mb-3 ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
                              <div
                                className={`h-full rounded-full ${isStrong ? 'bg-emerald-500' : isWeak ? 'bg-rose-500' : 'bg-amber-500'}`}
                                style={{ width: `${schoolAvg}%` }}
                              />
                            </div>
                            <p className={`text-xs ${muted} mb-2 leading-relaxed`}><span className="font-semibold">What it measures:</span> {what}</p>
                            <div className={`flex items-start gap-1.5 px-2.5 py-2 rounded-lg text-xs ${isWeak ? isDark ? 'bg-rose-500/10 text-rose-400' : 'bg-rose-50 text-rose-700' : isDark ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-700'}`}>
                              <span className="flex-shrink-0 mt-0.5">{isWeak ? '⚠️' : '💡'}</span>
                              <span>{tip}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* School-wide rubric bar comparison */}
                    <div className={`rounded-xl border p-4 ${isDark ? 'bg-slate-800/30 border-slate-700/50' : 'bg-white border-slate-200'}`}>
                      <h4 className={`text-sm font-semibold mb-1 ${text}`}>School-Wide Average per Criterion</h4>
                      <p className={`text-xs ${muted} mb-4`}>X-axis: Rubric criteria · Y-axis: Average score % across all grades (3–12) · Use this to instantly see which criterion needs the most school-level attention.</p>
                      <ResponsiveContainer width="100%" height={220}>
                        <BarChart
                          data={['Creativity', 'Technical Execution', 'Critical Thinking', 'Collaboration', 'Presentation'].map(criterion => ({
                            name: criterion.split(' ')[0],
                            fullName: criterion,
                            score: Math.round(gradeData.reduce((s, g) => s + (g.rubricScores.find(r => r.criterion === criterion)?.score ?? 0), 0) / gradeData.length),
                          }))}
                          margin={{ top: 5, right: 20, bottom: 10, left: 10 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#f1f5f9'} />
                          <XAxis dataKey="name" tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 13 }} />
                          <YAxis tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }} domain={[0, 100]} unit="%" />
                          <Tooltip
                            contentStyle={CustomTooltipStyle}
                            formatter={(v, _n, props) => [`${v}% — ${props.payload.fullName}`, 'School Avg']}
                          />
                          <Bar dataKey="score" radius={[8, 8, 0, 0]} maxBarSize={64}>
                            {['Creativity', 'Technical Execution', 'Critical Thinking', 'Collaboration', 'Presentation'].map((criterion, i) => {
                              const avg = Math.round(gradeData.reduce((s, g) => s + (g.rubricScores.find(r => r.criterion === criterion)?.score ?? 0), 0) / gradeData.length);
                              return (
                                <Cell
                                  key={`cell-${i}`}
                                  fill={avg >= 80 ? '#10b981' : avg >= 70 ? '#6366f1' : avg >= 60 ? '#f59e0b' : '#ef4444'}
                                />
                              );
                            })}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                      <div className="flex items-center gap-4 mt-2 text-xs flex-wrap">
                        <span className={muted}>Colour key:</span>
                        {[{ label: '≥80% Strong', c: 'bg-emerald-500' }, { label: '70–79% Good', c: 'bg-indigo-500' }, { label: '60–69% Average', c: 'bg-amber-500' }, { label: '<60% Critical', c: 'bg-rose-500' }].map(x => (
                          <span key={x.label} className="flex items-center gap-1.5"><span className={`w-3 h-3 rounded-sm ${x.c}`} />{x.label}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ── GRADE EXPLORER (Grade 3–12) ───────────────────────────────── */}
              {activeTab === 'students' && (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className={`text-xl font-bold ${text}`}>Grade Explorer</h2>
                      <p className={`text-sm mt-0.5 ${muted}`}>Anonymised cohort data for Grade 3 to 12 — individual names are not shown</p>
                    </div>
                    <select value={selectedGrade} onChange={e => setSelectedGrade(e.target.value)}
                      className={`px-4 py-2 rounded-xl border text-sm font-medium outline-none ${isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
                      <option value="all">All Grades (3–12)</option>
                      {gradeData.map(g => <option key={g.grade} value={g.grade}>Grade {g.grade}</option>)}
                    </select>
                  </div>

                  {selectedGrade === 'all' ? (
                    <>
                      <div className={`${card} p-5`}>
                        <h3 className={`text-base font-semibold mb-1 ${text}`}>Project Completion Rate by Grade</h3>
                        <p className={`text-xs ${muted} mb-5`}>X-axis: Grade groups (3–12) · Y-axis: Completion rate (%) · P1/P2/P3 = first three projects of the academic year</p>
                        <ResponsiveContainer width="100%" height={260}>
                          <BarChart data={gradeData.map(g => ({ name: `G${g.grade}`, 'P1': g.projectCompletion[0].completed, 'P2': g.projectCompletion[1].completed, 'P3': g.projectCompletion[2].completed }))} margin={{ top: 5, right: 20, bottom: 50, left: 10 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#f1f5f9'} />
                            <XAxis dataKey="name" tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 13 }} interval={0} />
                            <YAxis tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 13 }} unit="%" domain={[0, 100]} />
                            <Tooltip contentStyle={CustomTooltipStyle} formatter={(v) => [`${v}%`, '']} />
                            <Legend wrapperStyle={{ paddingTop: 16, fontSize: 13 }} />
                            <Bar dataKey="P1" name="Project 1" fill="#6366f1" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="P2" name="Project 2" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="P3" name="Project 3" fill="#a855f7" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {gradeData.map(g => (
                          <div key={g.grade} className={`${card} p-5 cursor-pointer hover:shadow-md`} onClick={() => setSelectedGrade(String(g.grade))}>
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm ${isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-700'}`}>G{g.grade}</div>
                                <div>
                                  <p className={`font-semibold text-sm ${text}`}>Grade {g.grade}</p>
                                  <p className={`text-xs ${muted}`}>{g.students} students · 25–26 per section</p>
                                </div>
                              </div>
                              <span className={`text-2xl font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>{g.avgScore}%</span>
                            </div>
                            <p className={`text-xs ${muted} italic mb-2`}>{g.insight}</p>
                            <div className={`flex items-center gap-1 text-xs font-medium ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>View detail <ChevronRight className="w-3 h-3" /></div>
                          </div>
                        ))}
                      </div>
                      <RubricScoreAnalysis
                        gradeData={gradeData}
                        isDark={isDark}
                        text={text}
                        muted={muted}
                        colorMap={colorMap}
                        CustomTooltipStyle={CustomTooltipStyle}
                      />
                    </>
                  ) : (() => {
                    const sg = gradeData.find(g => g.grade === parseInt(selectedGrade));
                    if (!sg) return <div className={card + ' p-5'}><p className={muted}>Grade not found.</p></div>;
                    return (
                      <>
                        <div className={`${card} p-5 flex items-center gap-4`}>
                          <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-xl font-bold ${isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-700'}`}>G{sg.grade}</div>
                          <div className="flex-1">
                            <h3 className={`text-lg font-bold ${text}`}>Grade {sg.grade} — Cohort Overview</h3>
                            <p className={`text-sm ${muted}`}>{sg.students} students · 25–26 per section</p>
                          </div>
                          <div className="text-right">
                            <div className={`text-3xl font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>{sg.avgScore}%</div>
                            <div className={`text-xs ${muted}`}>Average Score</div>
                          </div>
                        </div>
                        <div className={`flex items-start gap-3 px-4 py-4 rounded-xl border ${isDark ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-200'}`}>
                          <Award className={`w-5 h-5 mt-0.5 ${isDark ? 'text-amber-400' : 'text-amber-600'}`} />
                          <p className={`text-sm ${isDark ? 'text-amber-200' : 'text-amber-700'}`}>{sg.insight}</p>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div className={`${card} p-5`}>
                            <h3 className={`text-base font-semibold mb-1 ${text}`}>Project Completion</h3>
                            <p className={`text-xs ${muted} mb-4`}>Percentage of students who submitted each project. Later projects typically have lower completion as they are still in progress.</p>
                            <div className="space-y-3">
                              {sg.projectCompletion.map(({ project, completed }) => (
                                <div key={project}>
                                  <div className="flex justify-between text-sm mb-1">
                                    <span className={muted}>{project}</span>
                                    <span className={`font-semibold ${text}`}>{completed}%</span>
                                  </div>
                                  <div className={`h-2.5 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                                    <motion.div initial={{ width: 0 }} animate={{ width: `${completed}%` }} transition={{ duration: 0.6, ease: 'easeOut' }}
                                      className="h-full rounded-full" style={{ background: `hsl(${240 - completed * 1.2}, 70%, 60%)` }} />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className={`${card} p-5`}>
                            <h3 className={`text-base font-semibold mb-1 ${text}`}>Rubric Scores</h3>
                            <p className={`text-xs ${muted} mb-2`}>Radar shows average score per rubric criterion (0–100). Larger shaded area = stronger overall performance. <span className={isDark ? 'text-indigo-400' : 'text-indigo-600'}>Creativity & Collaboration</span> reflect project-based learning quality. <span className={isDark ? 'text-amber-400' : 'text-amber-600'}>Technical Execution</span> measures hands-on AI tool proficiency. <span className={isDark ? 'text-emerald-400' : 'text-emerald-600'}>Critical Thinking & Presentation</span> assess depth of understanding and communication.</p>
                            <ResponsiveContainer width="100%" height={240}>
                              <RadarChart data={sg.rubricScores}>
                                <PolarGrid stroke={isDark ? '#334155' : '#e2e8f0'} />
                                <PolarAngleAxis dataKey="criterion" tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 13 }} />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: isDark ? '#475569' : '#94a3b8', fontSize: 11 }} tickCount={4} />
                                <Radar name="Avg Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} strokeWidth={2} dot={{ r: 4 }} />
                                <Tooltip contentStyle={CustomTooltipStyle} formatter={(v) => [`${v}%`, 'Score']} />
                                <Legend wrapperStyle={{ paddingTop: 16, fontSize: 13 }} />
                              </RadarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>

                        {/* ── RUBRIC SCORE DISCUSSION ── */}
                        <RubricScoreAnalysis gradeData={gradeData} isDark={isDark} text={text} muted={muted} colorMap={colorMap} CustomTooltipStyle={CustomTooltipStyle} />
                      </>
                    );
                  })()}
                </>
              )}

              {/* ── TEACHERS ─────────────────────────────────────────────────── */}
              {activeTab === 'teachers' && (
                <>
                  {!selectedTeacher ? (
                    <>
                      <div>
                        <h2 className={`text-xl font-bold ${text}`}>Teacher Progress</h2>
                        <p className={`text-sm mt-0.5 ${muted}`}>AI adoption, lesson delivery, PD completion and assessment analytics</p>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {[
                          { label: 'Active Teachers', value: TEACHER_DATA.length, icon: GraduationCap, color: 'indigo' },
                          { label: 'Avg Lesson Completion', value: `${Math.round(TEACHER_DATA.reduce((s, t) => s + (t.lessonsDelivered / t.totalLessons) * 100, 0) / TEACHER_DATA.length)}%`, icon: BookOpen, color: 'emerald' },
                          { label: 'Total AI Tool Hours', value: TEACHER_DATA.reduce((s, t) => s + t.aiToolUsageHours, 0), icon: Brain, color: 'purple' },
                          { label: 'PD Hours Logged', value: `${TEACHER_DATA.reduce((s, t) => s + t.pdHoursCompleted, 0)}h`, icon: Trophy, color: 'amber' },
                        ].map(({ label, value, icon: Icon, color }) => {
                          const cm = colorMap(color);
                          return (
                            <div key={label} className={`${card} p-4`}>
                              <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${cm.bg}`}><Icon className={`w-4 h-4 ${cm.text}`} /></div>
                              <div className={`text-2xl font-bold ${text}`}>{value}</div>
                              <div className={`text-xs mt-0.5 ${muted}`}>{label}</div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {TEACHER_DATA.map(t => {
                          const tier = tierConfig[t.performanceTier];
                          const TierIcon = tier.icon;
                          const lessonPct = Math.round((t.lessonsDelivered / t.totalLessons) * 100);
                          const pdPct = Math.round((t.pdHoursCompleted / t.pdHoursTarget) * 100);
                          return (
                            <div key={t.id} className={`${card} p-5 cursor-pointer hover:shadow-md`} onClick={() => setSelectedTeacher(t)}>
                              <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${t.color} flex items-center justify-center text-white font-bold`}>{t.avatar}</div>
                                  <div>
                                    <p className={`font-semibold ${text}`}>{t.name}</p>
                                    <p className={`text-xs ${muted}`}>{t.subject} · {t.grades.join(', ')}</p>
                                  </div>
                                </div>
                                <span className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${tier.bg}`}><TierIcon className="w-3 h-3" />{tier.label}</span>
                              </div>
                              <div className="space-y-2">
                                {[{ label: `Lessons (${t.lessonsDelivered}/${t.totalLessons})`, pct: lessonPct, bar: 'bg-indigo-500' }, { label: `PD (${t.pdHoursCompleted}/${t.pdHoursTarget}h)`, pct: pdPct, bar: pdPct >= 80 ? 'bg-emerald-500' : pdPct >= 50 ? 'bg-amber-500' : 'bg-rose-500' }].map(({ label, pct, bar }) => (
                                  <div key={label}>
                                    <div className="flex justify-between text-xs mb-1"><span className={muted}>{label}</span><span className={`font-medium ${text}`}>{pct}%</span></div>
                                    <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                                      <div className={`h-full rounded-full ${bar}`} style={{ width: `${pct}%` }} />
                                    </div>
                                  </div>
                                ))}
                              </div>
                              <p className={`text-xs italic mt-3 ${muted}`}>{t.insight}</p>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (() => {
                    const t = selectedTeacher;
                    const tier = tierConfig[t.performanceTier];
                    const TierIcon = tier.icon;
                    const radarData = Object.entries(t.radarScores).map(([dimension, score]) => ({ dimension, score }));
                    return (
                      <>
                        <div className="flex items-center gap-3">
                          <button onClick={() => setSelectedTeacher(null)} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}>
                            <ChevronLeft className="w-4 h-4" />Back
                          </button>
                          <h2 className={`text-xl font-bold ${text}`}>{t.name} — Full Profile</h2>
                        </div>
                        <div className={`${card} p-5`}>
                          <div className="flex flex-col md:flex-row gap-6">
                            <div className="flex items-start gap-4">
                              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${t.color} flex items-center justify-center text-white font-bold text-xl`}>{t.avatar}</div>
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className={`text-2xl font-bold ${text}`}>{t.name}</h3>
                                  <span className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${tier.bg}`}><TierIcon className="w-3 h-3" />{tier.label}</span>
                                </div>
                                <p className={`text-sm ${muted}`}>{t.subject} · {t.grades.join(', ')} · Joined {t.joinedYear}</p>
                                <div className="flex flex-wrap gap-2 mt-3">
                                  {t.aiToolsUsed.map(tool => (
                                    <span key={tool} className={`text-xs px-2.5 py-1 rounded-full font-medium ${isDark ? 'bg-indigo-500/20 text-indigo-300' : 'bg-indigo-100 text-indigo-700'}`}>{tool}</span>
                                  ))}
                                </div>
                              </div>
                            </div>
                            <div className="md:ml-auto grid grid-cols-2 gap-3">
                              {[{ label: 'Lessons', value: `${t.lessonsDelivered}/${t.totalLessons}` }, { label: 'AI Hours', value: `${t.aiToolUsageHours}h` }, { label: 'Assessments', value: `${t.assessmentsGraded}/${t.assessmentsCreated}` }, { label: 'Avg Score', value: `${t.avgScoreGiven}%` }].map(({ label, value }) => (
                                <div key={label} className={`${subCard} text-center`}>
                                  <div className={`text-xl font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>{value}</div>
                                  <div className={`text-xs ${muted}`}>{label}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className={`mt-4 px-4 py-3 rounded-xl border ${isDark ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-200'}`}>
                            <p className={`text-sm ${isDark ? 'text-amber-200' : 'text-amber-800'}`}><span className="font-semibold">Principal's note: </span>{t.insight}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div className={`${card} p-5`}>
                            <h3 className={`text-base font-semibold mb-1 ${text}`}>Performance Radar</h3>
                            <p className={`text-xs ${muted} mb-4`}>Each axis = one performance dimension (0–100). Larger shaded area = stronger overall performance.</p>
                            <ResponsiveContainer width="100%" height={260}>
                              <RadarChart data={radarData}>
                                <PolarGrid stroke={isDark ? '#334155' : '#e2e8f0'} />
                                <PolarAngleAxis dataKey="dimension" tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 13 }} />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: isDark ? '#475569' : '#94a3b8', fontSize: 11 }} tickCount={4} />
                                <Radar name="Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} strokeWidth={2} dot={{ r: 4 }} />
                                <Tooltip contentStyle={CustomTooltipStyle} formatter={(v) => [`${v}/100`, 'Score']} />
                                <Legend wrapperStyle={{ paddingTop: 16, fontSize: 13 }} />
                              </RadarChart>
                            </ResponsiveContainer>
                          </div>
                          <div className={`${card} p-5`}>
                            <h3 className={`text-base font-semibold mb-1 ${text}`}>Monthly Activity</h3>
                            <p className={`text-xs ${muted} mb-4`}>X-axis: Month · Y-axis: Count · Blue bars = lessons delivered, Amber bars = AI tool usage hours</p>
                            <ResponsiveContainer width="100%" height={260}>
                              <BarChart data={t.monthlyActivity} margin={{ top: 5, right: 10, bottom: 50, left: 10 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#f1f5f9'} />
                                <XAxis dataKey="month" tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 13 }} />
                                <YAxis tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 13 }} />
                                <Tooltip contentStyle={CustomTooltipStyle} />
                                <Legend wrapperStyle={{ paddingTop: 16, fontSize: 13 }} />
                                <Bar dataKey="lessons" name="Lessons Delivered" fill="#6366f1" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="aiUsage" name="AI Tool Hours" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                        <div className={`${card} p-5`}>
                          <div className="flex items-center justify-between mb-4">
                            <h3 className={`text-base font-semibold ${text}`}>Professional Development</h3>
                            <span className={`text-sm font-medium ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>{t.pdHoursCompleted}/{t.pdHoursTarget}h</span>
                          </div>
                          <div className={`h-2 rounded-full overflow-hidden mb-4 ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                            <div className="h-full bg-amber-500 rounded-full" style={{ width: `${Math.round((t.pdHoursCompleted / t.pdHoursTarget) * 100)}%` }} />
                          </div>
                          <div className="space-y-3">
                            {t.pdCourses.map((course, i) => (
                              <div key={i} className={`flex items-center justify-between px-3 py-2.5 rounded-xl ${subCard}`}>
                                <div className="flex items-center gap-2">{pdStatusIcon(course.status)}<span className={`text-sm ${text}`}>{course.name}</span></div>
                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${course.status === 'completed' ? isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-700' : isDark ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-700'}`}>{course.status}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </>
              )}

              {/* ── SECTIONS ─────────────────────────────────────────────────── */}
              {activeTab === 'sections' && (
                <>
                  {!selectedSectionGrade ? (
                    <>
                      <div>
                        <h2 className={`text-xl font-bold ${text}`}>Class Sections</h2>
                        <p className={`text-sm mt-0.5 ${muted}`}>Select a grade to view section-level data · All sections have 25–26 students</p>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                        {ALL_GRADES.map(grade => {
                          const info = GRADE_SECTIONS[grade];
                          const sections = info?.sections ?? [];
                          const avg = Math.round(sections.reduce((s, sec) => s + generateSectionData(grade, sec).avgScore, 0) / sections.length);
                          const teacher = TEACHER_DATA.find(t => t.id === info?.teacherId);
                          return (
                            <button key={grade} onClick={() => setSelectedSectionGrade(grade)} className={`${card} p-4 text-left hover:shadow-md cursor-pointer w-full`}>
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold mb-3 ${isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-700'}`}>{grade}</div>
                              <div className={`text-sm font-semibold ${text}`}>Grade {grade}</div>
                              <div className={`text-xs ${muted} mt-0.5`}>{sections.length} sections · 25–26 students each</div>
                              <div className={`text-xs mt-1 font-semibold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>{avg}% avg</div>
                              {teacher && <div className={`text-xs mt-1 truncate ${muted}`}>{teacher.name.split(' ')[0]}</div>}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  ) : !selectedSection ? (() => {
                    const info = GRADE_SECTIONS[selectedSectionGrade];
                    const secs = info?.sections ?? [];
                    const secList = secs.map(sec => generateSectionData(selectedSectionGrade, sec));
                    const teacher = TEACHER_DATA.find(t => t.id === info?.teacherId);
                    return (
                      <>
                        <div className="flex items-center gap-3">
                          <button onClick={() => setSelectedSectionGrade(null)} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}><ChevronLeft className="w-4 h-4" />All Grades</button>
                          <h2 className={`text-xl font-bold ${text}`}>Grade {selectedSectionGrade} — Sections</h2>
                        </div>
                        {teacher && (
                          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${isDark ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-indigo-50 border-indigo-200'}`}>
                            <UserCheck className={`w-4 h-4 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
                            <p className={`text-sm ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}><span className="font-semibold">Lead teacher:</span> {teacher.name} ({teacher.subject})</p>
                          </div>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {secList.map(sec => (
                            <div key={sec.section} className={`${card} p-5 cursor-pointer hover:shadow-md`} onClick={() => setSelectedSection(sec)}>
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg font-bold ${isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-700'}`}>{sec.section}</div>
                                  <div><p className={`font-semibold ${text}`}>{sec.label}</p><p className={`text-xs ${muted}`}>{sec.students} students</p></div>
                                </div>
                                <TrendIcon trend={sec.trend} />
                              </div>
                              <div className="grid grid-cols-3 gap-2 mb-3">
                                {[{ label: 'Score', value: `${sec.avgScore}%` }, { label: 'Completion', value: `${sec.completion}%` }, { label: 'Attendance', value: `${sec.attendance}%` }].map(({ label, value }) => (
                                  <div key={label} className={`${subCard} text-center`}>
                                    <div className={`text-sm font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>{value}</div>
                                    <div className={`text-xs ${muted}`}>{label}</div>
                                  </div>
                                ))}
                              </div>
                              <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                                <div className={`h-full rounded-full ${sec.avgScore >= 78 ? 'bg-emerald-500' : sec.avgScore <= 65 ? 'bg-rose-500' : 'bg-amber-500'}`} style={{ width: `${sec.avgScore}%` }} />
                              </div>
                            </div>
                          ))}
                        </div>
                        <RubricScoreAnalysis
                          gradeData={gradeData}
                          isDark={isDark}
                          text={text}
                          muted={muted}
                          colorMap={colorMap}
                          CustomTooltipStyle={CustomTooltipStyle}
                        />
                      </>
                    );
                  })() : (() => {
                    const sec = selectedSection;
                    const radarData = Object.entries(sec.rubric).map(([criterion, score]) => ({ criterion, score }));
                    return (
                      <>
                        <div className="flex items-center gap-2">
                          <button onClick={() => setSelectedSection(null)} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}><ChevronLeft className="w-4 h-4" />Grade {selectedSectionGrade}</button>
                          <h2 className={`text-xl font-bold ${text}`}>{sec.label} — Section Report</h2>
                        </div>
                        <div className={`${card} p-5 flex flex-col md:flex-row gap-5`}>
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold ${isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-700'}`}>{sec.section}</div>
                          <div className="flex-1">
                            <h3 className={`text-xl font-bold ${text}`}>{sec.label}</h3>
                            <p className={`text-sm ${muted}`}>{sec.students} students · Teacher: {sec.teacher}</p>
                            <div className={`mt-3 px-4 py-3 rounded-xl border ${isDark ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-200'}`}>
                              <p className={`text-sm ${isDark ? 'text-amber-200' : 'text-amber-800'}`}>{sec.insight}</p>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            {[{ label: 'Avg Score', v: `${sec.avgScore}%` }, { label: 'Completion', v: `${sec.completion}%` }, { label: 'Attendance', v: `${sec.attendance}%` }, { label: 'Projects In', v: sec.projectsSubmitted }].map(({ label, v }) => (
                              <div key={label} className={`${subCard} text-center`}>
                                <div className={`text-xl font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>{v}</div>
                                <div className={`text-xs ${muted}`}>{label}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div className={`${card} p-5`}>
                            <h3 className={`text-base font-semibold mb-1 ${text}`}>Rubric Radar</h3>
                            <p className={`text-xs ${muted} mb-2`}>Each axis = rubric criterion (0–100). Outer edge = 100%, centre = 0%. <span className={isDark ? 'text-indigo-400' : 'text-indigo-600'}>Scores above 75%</span> are strong, <span className={isDark ? 'text-amber-400' : 'text-amber-600'}>60–74%</span> are developing, <span className={isDark ? 'text-rose-400' : 'text-rose-600'}>below 60%</span> need targeted support. Use this to identify which criterion needs classroom focus.</p>
                            <ResponsiveContainer width="100%" height={240}>
                              <RadarChart data={radarData}>
                                <PolarGrid stroke={isDark ? '#334155' : '#e2e8f0'} />
                                <PolarAngleAxis dataKey="criterion" tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 13 }} />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: isDark ? '#475569' : '#94a3b8', fontSize: 11 }} tickCount={4} />
                                <Radar name="Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} strokeWidth={2} dot={{ r: 4 }} />
                                <Tooltip contentStyle={CustomTooltipStyle} formatter={(v) => [`${v}%`, 'Score']} />
                              </RadarChart>
                            </ResponsiveContainer>
                          </div>
                          <div className={`${card} p-5`}>
                            <h3 className={`text-base font-semibold mb-4 ${text}`}>Rubric Breakdown</h3>
                            <div className="space-y-3">
                              {Object.entries(sec.rubric).map(([criterion, score]) => {
                                const isStrong = score >= 75; const isWeak = score < 60;
                                return (
                                  <div key={criterion}>
                                    <div className="flex justify-between text-sm mb-1">
                                      <span className={muted}>{criterion}</span>
                                      <span className={`font-semibold ${isStrong ? 'text-emerald-500' : isWeak ? 'text-rose-500' : isDark ? 'text-amber-400' : 'text-amber-600'}`}>{score}%</span>
                                    </div>
                                    <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                                      <motion.div initial={{ width: 0 }} animate={{ width: `${score}%` }} transition={{ duration: 0.5 }}
                                        className={`h-full rounded-full ${isStrong ? 'bg-emerald-500' : isWeak ? 'bg-rose-500' : 'bg-amber-500'}`} />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                        {/* ── RUBRIC SCORE DISCUSSION ── */}
                        <RubricScoreAnalysis gradeData={gradeData} isDark={isDark} text={text} muted={muted} colorMap={colorMap} CustomTooltipStyle={CustomTooltipStyle} />
                      </>
                    );
                  })()}
                </>
              )}

              {/* ── CLASS PERFORMANCE ─────────────────────────────────────────── */}
              {activeTab === 'classes' && (
                <>
                  <h2 className={`text-xl font-bold ${text}`}>Class Performance Overview</h2>
                  <p className={`text-sm ${muted} -mt-4`}>Avg Score = the average percentage scored by students across all submitted projects and assessments in that grade. Emerald = Excellent (≥80%), Indigo = Good (70–79%).</p>
                  <div className={`${card} p-5`}>
                    <h3 className={`text-base font-semibold mb-1 ${text}`}>Projects Completed — Grade 3 to 12</h3>
                    <p className={`text-xs ${muted} mb-4`}>X-axis: Grade cohorts (3–12) · Y-axis: Number of projects submitted and completed by students · Bar height represents volume of work completed · Emerald bars = Excellent tier (avg score ≥80%), Indigo bars = Good tier (70–79%)</p>
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart
                        data={classData.map(cls => ({
                          name: `G${cls.grade}`,
                          Completed: cls.completed,
                          avgScore: cls.avgScore,
                          performance: cls.performance,
                        }))}
                        margin={{ top: 20, right: 20, bottom: 10, left: 10 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#f1f5f9'} />
                        <XAxis dataKey="name" tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 13 }} />
                        <YAxis
                          tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }}
                          label={{ value: 'Projects', angle: -90, position: 'insideLeft', fill: isDark ? '#64748b' : '#94a3b8', fontSize: 11, dy: 30 }}
                        />
                        <Tooltip
                          contentStyle={CustomTooltipStyle}
                          formatter={(value, name, props) => [
                            `${value} projects · Avg Score: ${props.payload.avgScore}%`,
                            'Completed'
                          ]}
                        />
                        <Bar dataKey="Completed" radius={[8, 8, 0, 0]} maxBarSize={52}>
                          {classData.map((cls, i) => (
                            <Cell
                              key={`cell-${i}`}
                              fill={cls.performance === 'excellent' ? '#10b981' : '#6366f1'}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {classData.map(cls => (
                      <div key={cls.grade} className={`${card} p-5`}>
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${cls.performance === 'excellent' ? isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600' : isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600'} font-bold text-lg`}>{cls.grade}</div>
                            <div>
                              <h3 className={`font-semibold ${text}`}>Grade {cls.grade}</h3>
                              <span className={`text-xs font-medium ${cls.performance === 'excellent' ? 'text-emerald-500' : 'text-blue-500'}`}>{cls.performance.charAt(0).toUpperCase() + cls.performance.slice(1)}</span>
                            </div>
                          </div>
                          <div className="text-right"><div className={`text-2xl font-bold ${text}`}>{cls.avgScore}%</div><div className={`text-xs ${muted}`}>Avg Score</div></div>
                        </div>
                        <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}>
                          <motion.div initial={{ width: 0 }} animate={{ width: `${cls.avgScore}%` }} transition={{ duration: 0.5 }}
                            className={`h-full ${cls.performance === 'excellent' ? 'bg-gradient-to-r from-emerald-500 to-emerald-400' : 'bg-gradient-to-r from-indigo-500 to-indigo-400'}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}



              {/* ── HACKATHONS ────────────────────────────────────────────────── */}
              {activeTab === 'hackathons' && (
                <>
                  <div className="flex items-center justify-between">
                    <div><h2 className={`text-xl font-bold ${text}`}>Hackathons & AI Events</h2><p className={`text-sm mt-0.5 ${muted}`}>All AI competitions and inter-school challenges</p></div>
                    <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium"><Plus className="w-4 h-4" />Add Event</button>
                  </div>
                  <div className="space-y-4">
                    {hackathonEvents.map(ev => {
                      const sc = statusConfig[ev.status];
                      const cm = colorMap(sc.color);
                      return (
                        <div key={ev.id} className={`${card} p-5 relative overflow-hidden`}>
                          <div className={`absolute left-0 top-0 bottom-0 w-1 ${ev.status === 'completed' ? 'bg-emerald-500' : ev.status === 'ongoing' ? 'bg-blue-500' : 'bg-amber-500'}`} />
                          <div className="pl-4">
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${cm.bg} ${cm.text}`}>{sc.label}</span>
                              {ev.tags.map(tag => <span key={tag} className={`text-xs px-2 py-0.5 rounded-lg ${isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600'}`}>{tag}</span>)}
                            </div>
                            <h3 className={`font-semibold text-base mb-1 ${text}`}>{ev.title}</h3>
                            <p className={`text-sm mb-1 font-medium ${isDark ? 'text-purple-400' : 'text-purple-700'}`}>Theme: {ev.theme}</p>
                            <p className={`text-sm ${muted} mb-3`}>{ev.description}</p>
                            <div className="flex flex-wrap gap-4 text-xs">
                              <span className={`flex items-center gap-1 ${muted}`}><Calendar className="w-3.5 h-3.5" />{ev.date}{ev.endDate !== ev.date ? ` – ${ev.endDate}` : ''}</span>
                              <span className={`flex items-center gap-1 ${muted}`}><MapPin className="w-3.5 h-3.5" />{ev.location}</span>
                              {ev.teams && <span className={`flex items-center gap-1 ${muted}`}><Users className="w-3.5 h-3.5" />{ev.teams} teams · {ev.participants} participants</span>}
                              <span className={`flex items-center gap-1 ${isDark ? 'text-amber-400' : 'text-amber-600'}`}><Trophy className="w-3.5 h-3.5" />{ev.prize}</span>
                            </div>
                            {ev.winner && (
                              <div className={`mt-3 inline-flex items-center gap-2 px-3 py-2 rounded-xl ${isDark ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : 'bg-emerald-50 border border-emerald-200 text-emerald-700'} text-sm font-medium`}>
                                🏆 {ev.winner}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* ── FEEDBACK & REVIEWS ────────────────────────────────────────── */}
              {activeTab === 'feedback' && (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className={`text-xl font-bold ${text}`}>Student Feedback & Reviews</h2>
                      <p className={`text-sm mt-0.5 ${muted}`}>Anonymised student reviews on AI assessments and learning experiences — including written feedback and video testimonials</p>
                    </div>
                    <button
                      onClick={() => toast.success('Message sent to trainer! They will respond within 24 hours.')}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-indigo-500/20">
                      <MessageSquare className="w-4 h-4" />
                      Communicate to Trainer
                    </button>
                  </div>

                  {/* Video Testimonials */}
                  <div className={`${card} p-6`}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDark ? 'bg-rose-500/20' : 'bg-rose-50'}`}>
                          <PlayCircle className={`w-4 h-4 ${isDark ? 'text-rose-400' : 'text-rose-600'}`} />
                        </div>
                        <div>
                          <h3 className={`text-sm font-semibold ${text}`}>Student Video Testimonials</h3>
                        </div>
                      </div>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${isDark ? 'bg-rose-500/15 text-rose-400' : 'bg-rose-50 text-rose-600'}`}>
                        3 videos
                      </span>
                    </div>
                    <p className={`text-xs ${muted} mb-5 ml-10`}>Authentic video reviews recorded by students reflecting on their AI learning journey this academic year.</p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      {[
                        {
                          name: 'Ananya S.',
                          grade: 'Grade 8',
                          section: '8A',
                          title: 'How AI Changed My Thinking',
                          duration: '1:24',
                          views: 38,
                          assessment: 'Prompt Engineering Challenge',
                          sentiment: 'positive',
                          rating: 5,
                          tag: 'Critical Thinking',
                          gradient: 'from-violet-600 via-indigo-600 to-blue-700',
                          icon: '🧠',
                          highlight: 'I now question every AI output I see.',
                        },
                        {
                          name: 'Dev P.',
                          grade: 'Grade 10',
                          section: '10A',
                          title: 'My Favourite Assessment Ever',
                          duration: '0:58',
                          views: 54,
                          assessment: 'AI Ethics & Bias Assessment',
                          sentiment: 'positive',
                          rating: 5,
                          tag: 'Engagement',
                          gradient: 'from-emerald-600 via-teal-600 to-cyan-700',
                          icon: '🏆',
                          highlight: 'Real problems, not just textbook questions.',
                        },
                        {
                          name: 'Karan V.',
                          grade: 'Grade 7',
                          section: '7A',
                          title: 'Creating Charts with AI Tools',
                          duration: '1:10',
                          views: 29,
                          assessment: 'Data Literacy & Visualisation',
                          sentiment: 'positive',
                          rating: 4,
                          tag: 'Creativity',
                          gradient: 'from-amber-500 via-orange-600 to-rose-600',
                          icon: '📊',
                          highlight: 'I showed my parents and they were impressed!',
                        },
                      ].map((v, i) => (
                        <div key={i}
                          className={`group rounded-2xl border overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 cursor-pointer ${isDark ? 'bg-slate-800/40 border-slate-700/60 hover:border-slate-600' : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-slate-200/60'}`}
                          onClick={() => toast.info(`▶ Playing: "${v.title}" — ${v.name}, ${v.grade}`)}>

                          {/* Thumbnail */}
                          <div className={`relative h-40 bg-gradient-to-br ${v.gradient} overflow-hidden`}>
                            {/* Background pattern */}
                            <div className="absolute inset-0 opacity-10">
                              <div className="absolute top-2 right-3 text-6xl font-black text-white/30 select-none">{v.icon}</div>
                              <div className="absolute -bottom-2 -left-2 w-24 h-24 rounded-full bg-white/10" />
                              <div className="absolute top-4 left-8 w-12 h-12 rounded-full bg-white/10" />
                            </div>

                            {/* Duration badge */}
                            <div className="absolute top-3 left-3 flex items-center gap-1 bg-black/50 backdrop-blur-sm text-white text-xs font-bold px-2 py-1 rounded-lg">
                              <Timer className="w-3 h-3" />
                              {v.duration}
                            </div>

                            {/* Views badge */}
                            <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/50 backdrop-blur-sm text-white text-xs font-medium px-2 py-1 rounded-lg">
                              <Eye className="w-3 h-3" />
                              {v.views}
                            </div>

                            {/* Play button — centre */}
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="relative">
                                {/* Pulse ring */}
                                <div className="absolute inset-0 rounded-full bg-white/20 animate-ping scale-150 group-hover:scale-125 transition-all" />
                                <div className="relative w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/60 flex items-center justify-center group-hover:bg-white/30 transition-all shadow-xl">
                                  <div className="w-0 h-0 border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent border-l-[14px] border-l-white ml-1" />
                                </div>
                              </div>
                            </div>

                            {/* Student avatar bottom-left */}
                            <div className="absolute bottom-3 left-3 flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-white/25 backdrop-blur-sm border border-white/40 flex items-center justify-center text-white text-xs font-bold">
                                {v.name.charAt(0)}
                              </div>
                              <div>
                                <p className="text-white text-xs font-semibold leading-none">{v.name}</p>
                                <p className="text-white/70 text-[10px] mt-0.5">{v.grade} · {v.section}</p>
                              </div>
                            </div>

                            {/* Tag bottom-right */}
                            <div className="absolute bottom-3 right-3 bg-black/40 backdrop-blur-sm text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
                              {v.tag}
                            </div>
                          </div>

                          {/* Card body */}
                          <div className="p-4">
                            <h4 className={`text-sm font-bold mb-1 leading-snug group-hover:text-indigo-500 transition-colors ${text}`}>{v.title}</h4>

                            {/* Star rating */}
                            <div className="flex items-center gap-1.5 mb-2">
                              <div className="flex gap-0.5">
                                {[1, 2, 3, 4, 5].map(s => (
                                  <span key={s} className={`text-xs ${s <= v.rating ? 'text-amber-400' : isDark ? 'text-slate-700' : 'text-slate-200'}`}>★</span>
                                ))}
                              </div>
                              <span className={`text-xs ${muted}`}>{v.rating}.0</span>
                            </div>

                            {/* Quote highlight */}
                            <div className={`flex items-start gap-1.5 px-2.5 py-2 rounded-lg mb-3 ${isDark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                              <Quote className={`w-3 h-3 mt-0.5 flex-shrink-0 ${isDark ? 'text-indigo-400' : 'text-indigo-400'}`} />
                              <p className={`text-xs italic leading-relaxed ${muted}`}>{v.highlight}</p>
                            </div>

                            {/* Assessment pill */}
                            <div className="flex items-center gap-1.5">
                              <Clipboard className={`w-3 h-3 flex-shrink-0 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                              <span className={`text-[10px] font-medium truncate ${muted}`}>{v.assessment}</span>
                            </div>
                          </div>

                          {/* Footer */}
                          <div className={`px-4 py-2.5 border-t flex items-center justify-between ${isDark ? 'border-slate-700/60 bg-slate-800/30' : 'border-slate-100 bg-slate-50/50'}`}>
                            <div className="flex items-center gap-1.5">
                              <div className={`w-1.5 h-1.5 rounded-full bg-emerald-500`} />
                              <span className={`text-[10px] font-semibold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>Verified student</span>
                            </div>
                            <div className={`flex items-center gap-1 text-[10px] font-medium ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                              <PlayCircle className="w-3 h-3" />
                              Watch now
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Bottom summary bar */}
                    <div className={`mt-5 flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl border ${isDark ? 'bg-slate-800/30 border-slate-700/50' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="flex items-center gap-4 text-xs">
                        <span className={`flex items-center gap-1.5 font-medium ${muted}`}>
                          <Eye className="w-3.5 h-3.5" />
                          <span className={`font-bold ${text}`}>121</span> total views
                        </span>
                        <span className={`flex items-center gap-1.5 font-medium ${muted}`}>
                          <Star className="w-3.5 h-3.5 text-amber-400" />
                          <span className={`font-bold ${text}`}>4.7</span> avg rating
                        </span>
                        <span className={`flex items-center gap-1.5 font-medium ${muted}`}>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          <span className={`font-bold ${text}`}>100%</span> positive sentiment
                        </span>
                      </div>
                      <button
                        onClick={() => toast.info('Requesting more testimonials from students...')}
                        className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${isDark ? 'bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30' : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'}`}>
                        <Plus className="w-3.5 h-3.5" />
                        Request more
                      </button>
                    </div>
                  </div>

                  {/* Summary cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { label: 'Total Reviews', value: FEEDBACK_DATA.length, icon: MessageSquare, color: 'indigo' },
                      { label: 'Avg Rating', value: `${avgRating} / 5`, icon: Star, color: 'amber' },
                      { label: 'Positive Reviews', value: posCount, icon: ThumbsUp, color: 'emerald' },
                      { label: 'Need Attention', value: FEEDBACK_DATA.filter(f => f.sentiment === 'negative').length, icon: AlertCircle, color: 'rose' },
                    ].map(({ label, value, icon: Icon, color }) => {
                      const cm = colorMap(color);
                      return (
                        <div key={label} className={`${card} p-4`}>
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${cm.bg}`}><Icon className={`w-5 h-5 ${cm.text}`} /></div>
                            <div><div className={`text-2xl font-bold ${text}`}>{value}</div><div className={`text-xs ${muted}`}>{label}</div></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Rating distribution */}
                  <div className={`${card} p-5`}>
                    <h3 className={`text-sm font-semibold mb-4 ${text}`}>Rating Distribution</h3>
                    <div className="space-y-2">
                      {[5, 4, 3, 2, 1].map(r => {
                        const count = FEEDBACK_DATA.filter(f => f.rating === r).length;
                        const pct = Math.round((count / FEEDBACK_DATA.length) * 100);
                        return (
                          <div key={r} className="flex items-center gap-3">
                            <span className={`text-sm font-medium w-4 text-right ${text}`}>{r}</span>
                            <span className="text-amber-400 text-sm">★</span>
                            <div className={`flex-1 h-2.5 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                              <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.5 }}
                                className="h-full bg-amber-400 rounded-full" />
                            </div>
                            <span className={`text-xs w-8 ${muted}`}>{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Filter & sort bar */}
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-semibold ${muted}`}>Filter:</span>
                      {['all', 'positive', 'neutral', 'negative'].map(f => (
                        <button key={f} onClick={() => setFeedbackFilter(f)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all capitalize ${feedbackFilter === f ? isDark ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-400' : 'bg-indigo-100 border-indigo-300 text-indigo-700' : isDark ? 'border-slate-700 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                          {f === 'all' ? 'All' : f}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 ml-auto">
                      <span className={`text-xs font-semibold ${muted}`}>Sort:</span>
                      {[{ key: 'recent', label: 'Most Recent' }, { key: 'helpful', label: 'Most Helpful' }, { key: 'rating', label: 'Highest Rating' }].map(s => (
                        <button key={s.key} onClick={() => setFeedbackSort(s.key)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${feedbackSort === s.key ? isDark ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-400' : 'bg-indigo-100 border-indigo-300 text-indigo-700' : isDark ? 'border-slate-700 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Review cards */}
                  <div className="space-y-4">
                    {filteredFeedback.map(f => (
                      <div key={f.id} className={`${card} p-5 relative`}>
                        <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl ${f.sentiment === 'positive' ? 'bg-emerald-500' : f.sentiment === 'negative' ? 'bg-rose-500' : 'bg-amber-400'}`} />
                        <div className="pl-4">
                          <div className="flex items-start justify-between gap-4 mb-3">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold ${isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-700'}`}>
                                {f.studentName.charAt(0)}
                              </div>
                              <div>
                                <p className={`font-semibold text-sm ${text}`}>{f.studentName}</p>
                                <p className={`text-xs ${muted}`}>{f.grade} · Section {f.section}</p>
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-1">
                              <StarRating rating={f.rating} />
                              <span className={`text-xs ${muted}`}>{f.date}</span>
                            </div>
                          </div>

                          {/* Assessment tag */}
                          <div className="flex flex-wrap items-center gap-2 mb-3">
                            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${isDark ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-700'}`}>
                              {f.assessment}
                            </span>
                            <span className={`text-xs px-2 py-0.5 rounded-lg font-medium ${isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600'}`}>
                              {f.category}
                            </span>
                          </div>

                          {/* Quote */}
                          <div className={`relative px-4 py-3 rounded-xl ${isDark ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
                            <Quote className={`absolute top-2 left-2 w-4 h-4 ${isDark ? 'text-indigo-500/40' : 'text-indigo-300'}`} />
                            <p className={`text-sm pl-4 ${text} leading-relaxed`}>{f.comment}</p>
                          </div>

                          {/* Footer */}
                          <div className={`flex items-center gap-4 mt-3 text-xs ${muted}`}>
                            <span className="flex items-center gap-1">
                              <ThumbsUp className="w-3 h-3" />
                              {f.helpful} found helpful
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${f.sentiment === 'positive' ? isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-700' : f.sentiment === 'negative' ? isDark ? 'bg-rose-500/20 text-rose-400' : 'bg-rose-100 text-rose-700' : isDark ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-700'}`}>
                              {f.sentiment}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* ── STAFF AI QUIZ ─────────────────────────────────────────────── */}


              {/* ── QUESTION BANK ─────────────────────────────────────────────── */}





              {activeTab === 'users' && (
                <>
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className={`text-xl font-bold ${text}`}>User Authorization</h2>
                      <p className={`text-xs mt-0.5 ${muted}`}>Manage who can access the platform — students, teachers, and administrators</p>
                    </div>
                    <button
                      onClick={() => setShowUserDialog(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-indigo-500/20">
                      <Plus className="w-4 h-4" />Authorize User
                    </button>
                  </div>

                  {/* KPI Summary Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
                    {[
                      { label: 'Total Users', value: authorizedUsers.length, icon: Users, color: 'indigo' },
                      { label: 'Students', value: authorizedUsers.filter(u => u.role === 'student').length, icon: GraduationCap, color: 'blue' },
                      { label: 'Teachers', value: authorizedUsers.filter(u => u.role === 'teacher').length, icon: Brain, color: 'purple' },
                      { label: 'Active', value: authorizedUsers.filter(u => u.status === 'active').length, icon: CheckCircle2, color: 'emerald' },
                      { label: 'Pending', value: authorizedUsers.filter(u => u.status === 'pending').length, icon: Clock, color: 'amber' },
                      { label: 'Inactive', value: authorizedUsers.filter(u => u.status === 'inactive').length, icon: XCircle, color: 'rose' },
                    ].map(({ label, value, icon: Icon, color }) => {
                      const cm = colorMap(color);


                      const filteredUsers = authorizedUsers.filter(u => {
                        const matchSearch = u.email.toLowerCase().includes(userSearch.toLowerCase()) || u.class.toLowerCase().includes(userSearch.toLowerCase());
                        const matchRole = userRoleFilter === 'all' || u.role === userRoleFilter;
                        const matchStatus = userStatusFilter === 'all' || u.status === userStatusFilter;
                        return matchSearch && matchRole && matchStatus;
                      });

                      const toggleBulk = (id) => setBulkSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
                      const toggleAllBulk = () => setBulkSelected(prev => prev.length === filteredUsers.length ? [] : filteredUsers.map(u => u.id));

                      const handleBulkAction = (action) => {
                        if (bulkSelected.length === 0) { toast.error('No users selected'); return; }
                        if (action === 'activate') {
                          setAuthorizedUsers(prev => prev.map(u => bulkSelected.includes(u.id) ? { ...u, status: 'active' } : u));
                          toast.success(`${bulkSelected.length} user(s) activated`);
                        } else if (action === 'deactivate') {
                          setAuthorizedUsers(prev => prev.map(u => bulkSelected.includes(u.id) ? { ...u, status: 'inactive' } : u));
                          toast.success(`${bulkSelected.length} user(s) deactivated`);
                        } else if (action === 'remove') {
                          setConfirmDialog({
                            open: true,
                            message: `Remove ${bulkSelected.length} selected user(s)?`,
                            onConfirm: () => {
                              setAuthorizedUsers(prev => prev.filter(u => !bulkSelected.includes(u.id)));
                              setBulkSelected([]);
                              toast.success(`${bulkSelected.length} user(s) removed`);
                              setConfirmDialog({ open: false, message: '', onConfirm: null });
                            }
                          });
                        }
                        if (action !== 'remove') setBulkSelected([]);
                      };

                      const openEdit = (u) => { setEditingUser(u.id); setEditForm({ email: u.email, role: u.role, class: u.class, status: u.status }); };
                      const saveEdit = () => {
                        if (!editForm.email || !editForm.email.includes('@')) { toast.error('Please enter a valid email'); return; }
                        setAuthorizedUsers(prev => prev.map(u => u.id === editingUser ? { ...u, ...editForm } : u));
                        setEditingUser(null);
                        toast.success('User updated successfully');
                      };
                      return (
                        <div key={label} className={`${card} p-4`}>
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${cm.bg}`}>
                            <Icon className={`w-4 h-4 ${cm.text}`} />
                          </div>
                          <div className={`text-2xl font-bold ${text}`}>{value}</div>
                          <div className={`text-xs ${muted} mt-0.5`}>{label}</div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Search + Filter + Bulk Actions Bar */}
                  <div className={`${card} p-4`}>
                    <div className="flex flex-wrap items-center gap-3">
                      <div className={`flex items-center gap-2 flex-1 min-w-48 px-3 py-2 rounded-xl border text-sm ${isDark ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-white border-slate-200 text-slate-600'}`}>
                        <Search className="w-3.5 h-3.5 flex-shrink-0" />
                        <input
                          value={userSearch}
                          onChange={e => setUserSearch(e.target.value)}
                          placeholder="Search by email or class…"
                          className="bg-transparent outline-none flex-1 text-sm placeholder-slate-400"
                        />
                        {userSearch && (
                          <button onClick={() => setUserSearch('')} className="text-slate-400 hover:text-slate-600">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {['all', 'student', 'teacher'].map(r => (
                          <button key={r} onClick={() => setUserRoleFilter(r)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all border ${userRoleFilter === r ? isDark ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-400' : 'bg-indigo-100 border-indigo-300 text-indigo-700' : isDark ? 'border-slate-700 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                            {r === 'all' ? 'All Roles' : r}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {['all', 'active', 'pending', 'inactive'].map(s => (
                          <button key={s} onClick={() => setUserStatusFilter(s)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all border ${userStatusFilter === s ? isDark ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-400' : 'bg-indigo-100 border-indigo-300 text-indigo-700' : isDark ? 'border-slate-700 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                            {s === 'all' ? 'All Status' : s}
                          </button>
                        ))}
                      </div>

                      <span className={`text-xs ml-auto ${muted}`}>
                        {filteredUsers.length} of {authorizedUsers.length} users
                      </span>
                    </div>

                    {bulkSelected.length > 0 && (
                      <div className={`mt-3 flex items-center gap-3 px-3 py-2.5 rounded-xl border ${isDark ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-indigo-50 border-indigo-200'}`}>
                        <span className={`text-xs font-semibold ${isDark ? 'text-indigo-400' : 'text-indigo-700'}`}>
                          {bulkSelected.length} selected
                        </span>
                        <div className="flex items-center gap-2 ml-2">
                          <button onClick={() => handleBulkAction('activate')}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${isDark ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}>
                            <CheckCircle2 className="w-3 h-3" /> Activate
                          </button>
                          <button onClick={() => handleBulkAction('deactivate')}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${isDark ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30' : 'bg-amber-100 text-amber-700 hover:bg-amber-200'}`}>
                            <Minus className="w-3 h-3" /> Deactivate
                          </button>
                          <button onClick={() => handleBulkAction('remove')}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${isDark ? 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30' : 'bg-rose-100 text-rose-700 hover:bg-rose-200'}`}>
                            <Trash2 className="w-3 h-3" /> Remove
                          </button>
                        </div>
                        <button onClick={() => setBulkSelected([])} className={`ml-auto text-xs ${muted} hover:underline`}>
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  {/* User Table */}
                  <div className={`rounded-2xl border overflow-hidden ${isDark ? 'bg-[#1a1d2e] border-slate-800/60' : 'bg-white border-slate-200'}`}>
                    <table className="w-full">
                      <thead className={isDark ? 'bg-slate-800/60' : 'bg-slate-50'}>
                        <tr className={`border-b ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                          <th className="px-4 py-3 text-left w-10">
                            <input
                              type="checkbox"
                              checked={bulkSelected.length === filteredUsers.length && filteredUsers.length > 0}
                              onChange={toggleAllBulk}
                              className="rounded accent-indigo-600 cursor-pointer"
                            />
                          </th>
                          {['User', 'Role', 'Class / Grades', 'Status', 'Actions'].map(h => (
                            <th key={h} className={`text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide ${muted}`}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-4 py-12 text-center">
                              <div className="flex flex-col items-center gap-3">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                                  <Search className={`w-6 h-6 ${muted}`} />
                                </div>
                                <p className={`text-sm font-medium ${text}`}>No users found</p>
                                <p className={`text-xs ${muted}`}>Try adjusting your search or filters</p>
                                <button onClick={() => { setUserSearch(''); setUserRoleFilter('all'); setUserStatusFilter('all'); }}
                                  className={`text-xs font-semibold px-3 py-1.5 rounded-lg ${isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-700'}`}>
                                  Clear all filters
                                </button>
                              </div>
                            </td>
                          </tr>
                        ) : filteredUsers.map(u => {
                          const isEditing = editingUser === u.id;
                          const statusStyles = {
                            active: isDark ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-emerald-100 text-emerald-700 border-emerald-200',
                            pending: isDark ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-amber-100 text-amber-700 border-amber-200',
                            inactive: isDark ? 'bg-slate-700/50 text-slate-400 border-slate-700' : 'bg-slate-100 text-slate-500 border-slate-200',
                          };
                          const roleStyles = {
                            student: isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-700',
                            teacher: isDark ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-700',
                            admin: isDark ? 'bg-rose-500/20 text-rose-400' : 'bg-rose-100 text-rose-700',
                          };

                          return (
                            <tr key={u.id} className={`border-t transition-all ${isDark ? 'border-slate-800/60' : 'border-slate-100'} ${bulkSelected.includes(u.id) ? isDark ? 'bg-indigo-500/5' : 'bg-indigo-50/60' : isDark ? 'hover:bg-slate-800/30' : 'hover:bg-slate-50/80'}`}>
                              <td className="px-4 py-3">
                                <input type="checkbox" checked={bulkSelected.includes(u.id)} onChange={() => toggleBulk(u.id)}
                                  className="rounded accent-indigo-600 cursor-pointer" />
                              </td>
                              <td className="px-4 py-3">
                                {isEditing ? (
                                  <input value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                                    className={`${inputCls} text-xs py-1.5`} />
                                ) : (
                                  <div className="flex items-center gap-2.5">
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${u.role === 'teacher' ? isDark ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-700' : isDark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-700'}`}>
                                      {u.email.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                      <p className={`text-sm font-medium ${text}`}>{u.email}</p>
                                      <p className={`text-[10px] ${muted}`}>ID #{u.id}</p>
                                    </div>
                                  </div>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                {isEditing ? (
                                  <select value={editForm.role} onChange={e => setEditForm({ ...editForm, role: e.target.value })}
                                    className={`${inputCls} text-xs py-1.5`}>
                                    <option value="student">Student</option>
                                    <option value="teacher">Teacher</option>
                                  </select>
                                ) : (
                                  <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-lg ${roleStyles[u.role] || roleStyles.student}`}>
                                    {u.role === 'teacher' ? <Brain className="w-3 h-3" /> : <GraduationCap className="w-3 h-3" />}
                                    {u.role}
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                {isEditing ? (
                                  <select value={editForm.class} onChange={e => setEditForm({ ...editForm, class: e.target.value })}
                                    className={`${inputCls} text-xs py-1.5`}>
                                    {[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(g => <option key={g} value={`Grade ${g}`}>Grade {g}</option>)}
                                    <option value="All Classes">All Classes</option>
                                  </select>
                                ) : (
                                  <span className={`text-sm ${text}`}>{u.class}</span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                {isEditing ? (
                                  <select value={editForm.status} onChange={e => setEditForm({ ...editForm, status: e.target.value })}
                                    className={`${inputCls} text-xs py-1.5`}>
                                    <option value="active">Active</option>
                                    <option value="pending">Pending</option>
                                    <option value="inactive">Inactive</option>
                                  </select>
                                ) : (
                                  <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border ${statusStyles[u.status] || statusStyles.inactive}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${u.status === 'active' ? 'bg-emerald-500' : u.status === 'pending' ? 'bg-amber-500' : 'bg-slate-400'}`} />
                                    {u.status}
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-1.5">
                                  {isEditing ? (
                                    <>
                                      <button onClick={saveEdit}
                                        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold ${isDark ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}>
                                        <CheckCircle2 className="w-3.5 h-3.5" /> Save
                                      </button>
                                      <button onClick={() => setEditingUser(null)}
                                        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold ${isDark ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                                        <X className="w-3.5 h-3.5" /> Cancel
                                      </button>
                                    </>
                                  ) : (
                                    <>
                                      <button onClick={() => openEdit(u)} title="Edit user"
                                        className={`p-1.5 rounded-lg transition-all ${isDark ? 'hover:bg-indigo-500/20 text-indigo-400' : 'hover:bg-indigo-100 text-indigo-600'}`}>
                                        <Edit2 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => {
                                          setAuthorizedUsers(prev => prev.map(x => x.id === u.id ? { ...x, status: x.status === 'active' ? 'inactive' : 'active' } : x));
                                          toast.success(`${u.email} ${u.status === 'active' ? 'deactivated' : 'activated'}`);
                                        }}
                                        title={u.status === 'active' ? 'Deactivate' : 'Activate'}
                                        className={`p-1.5 rounded-lg transition-all ${u.status === 'active' ? isDark ? 'hover:bg-amber-500/20 text-amber-400' : 'hover:bg-amber-100 text-amber-600' : isDark ? 'hover:bg-emerald-500/20 text-emerald-400' : 'hover:bg-emerald-100 text-emerald-600'}`}>
                                        {u.status === 'active' ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                                      </button>
                                      <button onClick={() => handleRemoveUser(u.id)} title="Remove user"
                                        className={`p-1.5 rounded-lg transition-all ${isDark ? 'hover:bg-rose-500/20 text-rose-400' : 'hover:bg-rose-100 text-rose-600'}`}>
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>

                    {filteredUsers.length > 0 && (
                      <div className={`px-4 py-3 border-t flex items-center justify-between ${isDark ? 'border-slate-800 bg-slate-800/30' : 'border-slate-100 bg-slate-50/50'}`}>
                        <span className={`text-xs ${muted}`}>Showing {filteredUsers.length} of {authorizedUsers.length} users</span>
                        <div className="flex items-center gap-2">
                          <span className={`flex items-center gap-1 text-xs ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />{authorizedUsers.filter(u => u.status === 'active').length} active
                          </span>
                          <span className={`flex items-center gap-1 text-xs ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />{authorizedUsers.filter(u => u.status === 'pending').length} pending
                          </span>
                          <span className={`flex items-center gap-1 text-xs ${muted}`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />{authorizedUsers.filter(u => u.status === 'inactive').length} inactive
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* ── DIALOGS ──────────────────────────────────────────────────────────── */}
              <Dialog open={showQuestionDialog} onOpenChange={setShowQuestionDialog}>
                <DialogContent className={`max-w-xl ${isDark ? 'bg-[#1a1d2e] border-slate-800' : 'bg-white'}`}>
                  <DialogHeader><DialogTitle className={isDark ? 'text-white' : 'text-slate-900'}>{editingQuestion ? 'Edit Question' : 'Add New Question'}</DialogTitle></DialogHeader>
                  <div className="space-y-4 mt-4">
                    <div>
                      <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Assessment</label>
                      <select value={questionForm.assessment_id} onChange={e => setQuestionForm({ ...questionForm, assessment_id: e.target.value })} className={inputCls}>
                        {assessments.map(a => <option key={a.id} value={a.id}>{a.title}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Question</label>
                      <textarea value={questionForm.question} onChange={e => setQuestionForm({ ...questionForm, question: e.target.value })} rows={3} className={inputCls} />
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Options</label>
                      <div className="space-y-2">
                        {questionForm.options.map((opt, i) => (
                          <input key={i} value={opt} placeholder={`Option ${i + 1}`}
                            onChange={e => { const o = [...questionForm.options]; o[i] = e.target.value; setQuestionForm({ ...questionForm, options: o }); }}
                            className={inputCls} />
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Correct Answer</label>
                      <select value={questionForm.correct_answer} onChange={e => setQuestionForm({ ...questionForm, correct_answer: e.target.value })} className={inputCls}>
                        <option value="">Select correct answer</option>
                        {questionForm.options.filter(Boolean).map((opt, i) => <option key={i} value={opt}>{opt}</option>)}
                      </select>
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button onClick={() => setShowQuestionDialog(false)} className={`flex-1 px-4 py-2 rounded-xl text-sm font-medium ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-900'}`}>Cancel</button>
                      <button onClick={handleSaveQuestion} className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium">{editingQuestion ? 'Update' : 'Add'} Question</button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={showUserDialog} onOpenChange={setShowUserDialog}>
                <DialogContent className={`max-w-md ${isDark ? 'bg-[#1a1d2e] border-slate-800' : 'bg-white'}`}>
                  <DialogHeader><DialogTitle className={isDark ? 'text-white' : 'text-slate-900'}>Authorize New User</DialogTitle></DialogHeader>
                  <div className="space-y-4 mt-4">
                    <div>
                      <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Email Address</label>
                      <input type="email" value={newUser.email} placeholder="user@school.com" onChange={e => setNewUser({ ...newUser, email: e.target.value })} className={inputCls} />
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Role</label>
                      <select value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })} className={inputCls}>
                        <option value="student">Student</option><option value="teacher">Teacher</option>
                      </select>
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Class</label>
                      <select value={newUser.class} onChange={e => setNewUser({ ...newUser, class: e.target.value })} className={inputCls}>
                        {[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(g => <option key={g} value={`Grade ${g}`}>Grade {g}</option>)}
                        <option value="All Classes">All Classes</option>
                      </select>
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button onClick={() => setShowUserDialog(false)} className={`flex-1 px-4 py-2 rounded-xl text-sm font-medium ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-900'}`}>Cancel</button>
                      <button onClick={handleAuthorizeUser} className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium">Authorize</button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={confirmDialog.open} onOpenChange={(open) => !open && setConfirmDialog({ open: false, message: '', onConfirm: null })}>
                <DialogContent className={`max-w-sm ${isDark ? 'bg-[#1a1d2e] border-slate-800' : 'bg-white'}`}>
                  <DialogHeader><DialogTitle className={isDark ? 'text-white' : 'text-slate-900'}>Confirm Action</DialogTitle></DialogHeader>
                  <p className={`text-sm mt-2 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{confirmDialog.message}</p>
                  <div className="flex gap-3 mt-4">
                    <button onClick={() => setConfirmDialog({ open: false, message: '', onConfirm: null })} className={`flex-1 px-4 py-2 rounded-xl text-sm font-medium ${isDark ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-900'}`}>Cancel</button>
                    <button onClick={confirmDialog.onConfirm} className="flex-1 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-medium">Confirm</button>
                  </div>
                </DialogContent>
              </Dialog>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;