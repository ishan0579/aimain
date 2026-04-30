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
  announce: ['M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5', 'M17.586 3.586a2 2 0 1 1 2.828 2.828L12 15l-4 1 1-4 8.586-8.414z'],
  flag: ['M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z', 'M4 22v-7'],
  filter: ['M22 3H2l8 9.46V19l4 2v-8.54L22 3z'],
  percent: ['M19 5L5 19', 'M6.5 6.5h.01', 'M17.5 17.5h.01'],
  info: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'M12 8h.01', 'M12 12v4'],
  chevron_down: 'M6 9l6 6 6-6',
  chevron_up: 'M18 15l-6-6-6 6',
  user: ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2', 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
  more: ['M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z', 'M19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z', 'M5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z'],
  ai_quiz: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M12 8v4l3 3'],
  gdrive: ['M12 2L2 19h20L12 2z', 'M12 2l5 17H7L12 2z'],
  brain: ['M9.5 2a4.5 4.5 0 0 1 4.5 4.5', 'M14 6.5A4.5 4.5 0 0 1 18.5 11', 'M18.5 11a4.5 4.5 0 0 1-4.5 4.5', 'M14 15.5A4.5 4.5 0 0 1 9.5 20', 'M9.5 20A4.5 4.5 0 0 1 5 15.5', 'M5 15.5A4.5 4.5 0 0 1 5 11', 'M5 11A4.5 4.5 0 0 1 9.5 6.5'],
  person_add: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M19 8v6', 'M22 11h-6'],
  attendance: ['M9 11l3 3L22 4', 'M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11'],
  resource: ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z', 'M14 2v6h6', 'M16 13H8', 'M16 17H8', 'M10 9H8'],

  close_circle: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'M15 9l-6 6', 'M9 9l6 6'],
};



/* ── Data ── */
const DUMMY_STUDENTS = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  name: ['Aarav Sharma', 'Priya Patel', 'Rohan Mehta', 'Sneha Gupta', 'Karan Singh', 'Ananya Nair', 'Vikram Joshi', 'Divya Rao', 'Arjun Kapoor', 'Meera Iyer', 'Siddharth Das', 'Pooja Verma', 'Rahul Reddy', 'Kavya Krishnan', 'Aditya Kumar', 'Riya Malhotra', 'Nikhil Bose', 'Tanvi Shah', 'Amit Tiwari', 'Shreya Mishra'][i],
  email: `student${i + 1}@ytry.edu`,
  password: `Pass@${1000 + i}`,
  active: i % 5 !== 3,
  marks: [88, 92, 74, null, 95, 61, 83, null, 78, 90, 55, 88, null, 76, 91, 69, null, 85, 72, 93][i],
  grade: ['A', 'A+', 'B', '', 'A+', 'C', 'A', '', 'B+', 'A', 'D', 'A', '', 'B', 'A+', 'C+', '', 'A', 'B+', 'A+'][i],
  feedback: ['Great analysis!', 'Outstanding work.', 'Needs improvement.', '', 'Excellent!', 'Average performance.', 'Good effort.', '', 'Solid work.', 'Very thorough.', 'Needs more effort.', 'Well structured.', '', 'Good job.', 'Exceptional!', 'Decent work.', '', 'Impressive!', 'Good logic.', 'Top performer.'][i],
  project: ['AI Chatbot', 'Image Classifier', 'Data Dashboard', 'Smart Alarm', 'Recommender System', 'NLP Analyzer', 'Vision Model', 'Stock Predictor', 'Sentiment AI', 'Object Detector', 'Music Generator', 'Text Summarizer', 'Face Recognition', 'Fraud Detector', 'Pose Estimator', 'Voice Assistant', 'Route Optimizer', 'Review Analyzer', 'Crop Disease AI', 'Traffic Counter'][i],
  submittedAt: i % 4 !== 2 ? `2025-03-${String(10 + (i % 18)).padStart(2, '0')}` : null,
  videoSubmitted: i % 3 !== 2,
  videoUrl: i % 3 !== 2 ? `https://drive.google.com/file/d/student${i + 1}_presentation` : null,
  videoMarks: [85, null, null, null, 92, 58, null, null, 80, 88, null, 90, null, null, 95, null, null, 82, null, 91][i],
  videoGrade: ['A', '', '', '', 'A+', 'D', '', '', 'B+', 'A', '', 'A', '', '', 'A+', '', '', 'A', '', 'A+'][i],
  videoFeedback: ['Clear explanation, well paced.', '', '', '', 'Exceptional delivery!', 'Needs more confidence.', '', '', 'Good demonstration.', 'Very articulate.', '', 'Professional quality.', '', '', 'Outstanding!', '', '', 'Well structured.', '', 'Top notch.'][i],
  attendance: Array.from({ length: 20 }, (_, d) => ({ date: `2025-03-${String(d + 1).padStart(2, '0')}`, present: Math.random() > 0.15 })),
  scoreHistory: [72, 78, 74, 80, [88, 92, 74, null, 95, 61, 83, null, 78, 90, 55, 88, null, 76, 91, 69, null, 85, 72, 93][i]].filter(Boolean),
}));

const SCHEDULE = [
  { id: 1, day: 'Mon', time: '09:00–10:30', subject: 'AI Fundamentals', class: 'Class 10-A', type: 'Lecture' },
  { id: 2, day: 'Mon', time: '12:00–13:00', subject: 'Lunch Break', class: 'Staff Cafeteria', type: 'Lunch' },
  { id: 3, day: 'Mon', time: '15:00–16:00', subject: 'Weekly Team Sync', class: 'Conference Room A', type: 'Meeting' },
  { id: 4, day: 'Tue', time: '09:30–11:00', subject: 'Machine Learning', class: 'Class 11 — Medical', type: 'Lecture' },
  { id: 5, day: 'Tue', time: '11:30–12:30', subject: 'Python Quiz — Module 3', class: 'Class 10-B', type: 'Quiz' },
  { id: 6, day: 'Tue', time: '12:00–13:00', subject: 'Lunch Break', class: 'Staff Cafeteria', type: 'Lunch' },
  { id: 7, day: 'Wed', time: '10:00–11:30', subject: 'Project Review', class: 'Class 12 — Commerce', type: 'Review' },
  { id: 8, day: 'Wed', time: '12:00–13:00', subject: 'Lunch Break', class: 'Staff Cafeteria', type: 'Lunch' },
  { id: 9, day: 'Wed', time: '14:00–15:00', subject: 'Staff Meeting', class: 'Conference Room B', type: 'Meeting' },
  { id: 10, day: 'Thu', time: '09:00–10:30', subject: 'Python & Data Structures', class: 'Class 10-B', type: 'Lecture' },
  { id: 11, day: 'Thu', time: '11:00–13:00', subject: 'AI Hackathon — Day 1', class: 'Innovation Lab', type: 'Hackathon' },
  { id: 12, day: 'Thu', time: '14:00–15:30', subject: 'Team Building Activity', class: 'Activity Hall', type: 'Team Building' },
  { id: 13, day: 'Fri', time: '09:00–10:00', subject: 'ML Quiz — Final Round', class: 'Class 11 — Arts', type: 'Quiz' },
  { id: 14, day: 'Fri', time: '10:30–12:30', subject: 'AI Hackathon — Day 2', class: 'Innovation Lab', type: 'Hackathon' },
  { id: 15, day: 'Fri', time: '12:00–13:00', subject: 'Lunch Break', class: 'Staff Cafeteria', type: 'Lunch' },
];

const TASKS_INIT = [
  { id: 1, task: 'Evaluate AI Project submissions for Class 10', due: '2025-03-28', done: false, priority: 'high' },
  { id: 2, task: 'Submit weekly progress report to Principal', due: '2025-03-29', done: true, priority: 'medium' },
  { id: 3, task: 'Conduct Viva Voce for Class 12 — Arts', due: '2025-03-30', done: false, priority: 'high' },
  { id: 4, task: 'Upload study material for ML module', due: '2025-04-01', done: false, priority: 'low' },
  { id: 5, task: 'Review and approve student project proposals', due: '2025-04-02', done: true, priority: 'medium' },
];

const CLASSES = {
  'Class 10': { sections: ['Punggol Enrichment Centre', 'Jurong East Enrichment Centre', 'Novena Enrichment Centre'], color: '#2563eb', light: '#eff6ff', students: 20 },
  'Class 11': { sections: ['Punggol Enrichment Centre', 'Jurong East Enrichment Centre', 'Bukit Timah Enrichment Centre', 'Katong Enrichment Centre'], color: '#7c3aed', light: '#f5f3ff', students: 15 },
  'Class 12': { sections: ['Punggol Enrichment Centre', 'Bukit Timah Enrichment Centre', 'Katong Enrichment Centre', 'Thomson Enrichment Centre'], color: '#0891b2', light: '#ecfeff', students: 18 },
};

const PRINCIPAL_INSTRUCTIONS = [
  { id: 1, date: '2025-03-25', title: 'Mid-Term Examination Preparation', priority: 'high', from: 'Dr. Rajesh Sharma, Principal', body: 'All trainers are to ensure that mid-term examination syllabi are completed by March 31st. Students must be given at least two revision sessions before the examination commences on April 7th. Kindly submit the syllabus completion report to the academic office by April 1st.' },
  { id: 2, date: '2025-03-22', title: 'AI Lab Usage Policy Update', priority: 'medium', from: 'Dr. Rajesh Sharma, Principal', body: 'Effective immediately, all AI lab sessions must be pre-booked via the online portal at least 48 hours in advance. Students found using lab resources without prior booking will have their access suspended for one week.' },
  { id: 3, date: '2025-03-18', title: 'Annual Tech Fest — Project Submission Deadline', priority: 'medium', from: 'Dr. Rajesh Sharma, Principal', body: 'Nominations for the Annual Tech Fest must be submitted by April 5th. Each class is expected to nominate at minimum two student projects. Final presentations will be held on April 15th–16th.' },
  { id: 4, date: '2025-03-10', title: 'Attendance & Punctuality Compliance', priority: 'low', from: 'Dr. Rajesh Sharma, Principal', body: 'As a reminder, attendance records must be updated in the portal within 15 minutes of each session commencement. Any trainer with a pending attendance submission older than 3 days will be issued a formal notice.' },
];

const RESOURCES_INIT = [
  { id: 1, title: 'Introduction to Neural Networks', class: 'Class 10', type: 'PDF', size: '2.4 MB', date: '2025-03-20', url: '#', tags: ['AI', 'Basics'] },
  { id: 2, title: 'Python Data Structures Cheatsheet', class: 'Class 10', type: 'PDF', size: '890 KB', date: '2025-03-18', url: '#', tags: ['Python'] },
  { id: 3, title: 'Machine Learning Lab Guide', class: 'Class 11', type: 'PDF', size: '5.1 MB', date: '2025-03-15', url: '#', tags: ['ML', 'Lab'] },
  { id: 4, title: 'Project Proposal Template', class: 'Class 12', type: 'DOCX', size: '340 KB', date: '2025-03-10', url: '#', tags: ['Template'] },
  { id: 5, title: 'Deep Learning Video Series', class: 'Class 11', type: 'Link', size: '—', date: '2025-03-08', url: '#', tags: ['DL', 'Video'] },
];

const ANNOUNCEMENTS_INIT = [
  { id: 1, title: 'Mid-Term Viva Voce Schedule Released', body: 'Viva voce for Class 12 Arts will be held on March 30th, 11 AM–1 PM.', class: 'Class 12', date: '2025-03-25', pinned: true },
  { id: 2, title: 'Assignment Submission Reminder', body: 'Please submit your AI project reports by March 28th before 11:59 PM.', class: 'All Classes', date: '2025-03-22', pinned: false },
  { id: 3, title: 'Lab Session Cancelled — March 27', body: 'Due to maintenance, the computer lab session on March 27th is cancelled. Make-up session will be scheduled soon.', class: 'Class 10', date: '2025-03-21', pinned: false },
];

const PROJECTS_DATA = {
  'Class 10': {
    'Punggol Enrichment Centre': {
      active: [
        { id: 'p1', title: 'AI Chatbot Assistant', description: 'Build a conversational AI chatbot using NLP techniques and Python. Students will implement intent recognition and response generation.', priority: 'high', dueDate: '2025-04-15', studentsAssigned: 8, completedBy: 3, tags: ['NLP', 'Python', 'AI'], difficulty: 'Intermediate', estimatedHours: 20 },
        { id: 'p2', title: 'Image Classifier with CNN', description: 'Create a convolutional neural network to classify images from the CIFAR-10 dataset with at least 80% accuracy.', priority: 'medium', dueDate: '2025-04-20', studentsAssigned: 8, completedBy: 1, tags: ['CNN', 'Deep Learning', 'TensorFlow'], difficulty: 'Advanced', estimatedHours: 25 },
      ],
      completed: [
        { id: 'p3', title: 'Data Visualization Dashboard', description: 'Built an interactive dashboard using Matplotlib and Seaborn to visualize real-world datasets with filters and charts.', priority: 'medium', completedDate: '2025-03-10', studentsAssigned: 8, completedBy: 8, tags: ['Data Science', 'Visualization', 'Python'], difficulty: 'Beginner', estimatedHours: 12, avgScore: 84 },
        { id: 'p4', title: 'Linear Regression Model', description: 'Implemented a linear regression model from scratch to predict housing prices using the Boston dataset.', priority: 'low', completedDate: '2025-02-28', studentsAssigned: 8, completedBy: 7, tags: ['ML', 'Statistics', 'Python'], difficulty: 'Beginner', estimatedHours: 10, avgScore: 78 },
      ],
      locked: [
        { id: 'p5', title: 'Reinforcement Learning Game Agent', description: 'Train an AI agent to play a classic game using Q-learning and OpenAI Gym. Requires strong Python and ML foundations.', priority: 'high', tags: ['RL', 'OpenAI Gym', 'Advanced AI'], difficulty: 'Expert', estimatedHours: 40, unlockStatus: null, prerequisite: 'AI Chatbot Assistant' },
        { id: 'p6', title: 'Generative Adversarial Network', description: 'Build a GAN to generate realistic synthetic images. Students explore generator-discriminator architecture.', priority: 'high', tags: ['GAN', 'Deep Learning', 'Computer Vision'], difficulty: 'Expert', estimatedHours: 35, unlockStatus: null, prerequisite: 'Image Classifier with CNN' },
        { id: 'p7', title: 'Natural Language Generation', description: 'Fine-tune a language model to generate coherent paragraphs on given topics using HuggingFace transformers.', priority: 'medium', tags: ['NLP', 'Transformers', 'HuggingFace'], difficulty: 'Advanced', estimatedHours: 28, unlockStatus: 'pending', prerequisite: null },
        { id: 'p8', title: 'Autonomous Robot Simulation', description: 'Simulate an autonomous robot navigating a 2D grid environment using pathfinding algorithms and sensor data.', priority: 'low', tags: ['Robotics', 'Algorithms', 'Simulation'], difficulty: 'Advanced', estimatedHours: 30, unlockStatus: null, prerequisite: null },
      ],
    },
    'Jurong East Enrichment Centre': {
      active: [
        { id: 'p9', title: 'Sentiment Analysis Tool', description: 'Build a sentiment analysis model trained on Twitter data to classify tweets as positive, negative, or neutral.', priority: 'high', dueDate: '2025-04-18', studentsAssigned: 6, completedBy: 2, tags: ['NLP', 'Classification', 'Twitter API'], difficulty: 'Intermediate', estimatedHours: 18 },
      ],
      completed: [
        { id: 'p10', title: 'K-Means Clustering Project', description: 'Applied K-Means clustering on customer data to identify purchasing patterns and segment audiences.', priority: 'medium', completedDate: '2025-03-05', studentsAssigned: 6, completedBy: 6, tags: ['Clustering', 'Unsupervised ML', 'Python'], difficulty: 'Beginner', estimatedHours: 10, avgScore: 81 },
      ],
      locked: [
        { id: 'p11', title: 'Speech Recognition System', description: 'Build a basic speech-to-text system using Python and the SpeechRecognition library with noise filtering.', priority: 'high', tags: ['Audio AI', 'Speech', 'Python'], difficulty: 'Advanced', estimatedHours: 32, unlockStatus: null, prerequisite: null },
        { id: 'p12', title: 'Fraud Detection Model', description: 'Train a binary classifier on imbalanced financial transaction data to detect fraudulent activity.', priority: 'medium', tags: ['Classification', 'Finance', 'Imbalanced Data'], difficulty: 'Intermediate', estimatedHours: 20, unlockStatus: 'approved', prerequisite: null },
      ],
    },
    'Novena Enrichment Centre': {
      active: [],
      completed: [],
      locked: [
        { id: 'p13', title: 'Face Recognition System', description: 'Implement a face recognition pipeline using OpenCV and deep learning embeddings.', priority: 'high', tags: ['Computer Vision', 'OpenCV', 'Deep Learning'], difficulty: 'Advanced', estimatedHours: 30, unlockStatus: null, prerequisite: null },
      ],
    },
  },
  'Class 11': {
    'Punggol Enrichment Centre': {
      active: [
        { id: 'p14', title: 'Disease Prediction Model', description: 'Build a machine learning model to predict diabetes likelihood from patient health metrics using clinical datasets.', priority: 'high', dueDate: '2025-04-22', studentsAssigned: 5, completedBy: 1, tags: ['Healthcare AI', 'ML', 'Classification'], difficulty: 'Intermediate', estimatedHours: 22 },
      ],
      completed: [],
      locked: [
        { id: 'p15', title: 'Medical Image Segmentation', description: 'Use U-Net architecture to segment tumor regions from MRI scan images with pixel-level accuracy.', priority: 'high', tags: ['Medical Imaging', 'U-Net', 'Segmentation'], difficulty: 'Expert', estimatedHours: 45, unlockStatus: null, prerequisite: 'Disease Prediction Model' },
      ],
    },
    'Jurong East Enrichment Centre': { active: [], completed: [], locked: [] },
    'Bukit Timah Enrichment Centre': { active: [], completed: [], locked: [] },
    'Katong Enrichment Centre': { active: [], completed: [], locked: [] },
  },
  'Class 12': {
    'Punggol Enrichment Centre': { active: [], completed: [], locked: [] },
    'Bukit Timah Enrichment Centre': { active: [], completed: [], locked: [] },
    'Katong Enrichment Centre': { active: [], completed: [], locked: [] },
    'Thomson Enrichment Centre': { active: [], completed: [], locked: [] },
  },
};

const ASSIGNMENTS_INIT = [
  { id: 1, title: 'AI Project Report Submission', class: 'Class 10', dueDate: '2025-03-28', totalMarks: 100, submissions: 15, status: 'active', rubric: [{ criterion: 'Concept', max: 25 }, { criterion: 'Implementation', max: 35 }, { criterion: 'Presentation', max: 25 }, { criterion: 'Innovation', max: 15 }] },
  { id: 2, title: 'Python Quiz — Data Structures', class: 'Class 10', dueDate: '2025-03-30', totalMarks: 50, submissions: 8, status: 'active', rubric: [] },
  { id: 3, title: 'ML Model Performance Analysis', class: 'Class 11', dueDate: '2025-04-05', totalMarks: 100, submissions: 0, status: 'draft', rubric: [{ criterion: 'Accuracy', max: 30 }, { criterion: 'Analysis', max: 40 }, { criterion: 'Report', max: 30 }] },
];

const TYPE_COLORS = {
  Lecture: { bg: '#eff6ff', color: '#2563eb', border: '#bfdbfe' },
  Lunch: { bg: '#fff7ed', color: '#ea580c', border: '#fed7aa' },
  'Team Building': { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0' },
  Review: { bg: '#fdf4ff', color: '#9333ea', border: '#e9d5ff' },
  Meeting: { bg: '#f5f3ff', color: '#7c3aed', border: '#ddd6fe' },
  Quiz: { bg: '#ecfeff', color: '#0891b2', border: '#a5f3fc' },
  Hackathon: { bg: '#fef2f2', color: '#dc2626', border: '#fecaca' },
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
  { id: 'assessments', label: 'Assessments', iconKey: 'clipboard' },
  { id: 'projects', label: 'Projects', iconKey: 'brain' },
  // { id: 'assignments', label: 'Assignments', iconKey: 'file' },
  // { id: 'attendance', label: 'Attendance', iconKey: 'attendance' },
  { id: 'video', label: 'Video Reviews', iconKey: 'video' },
  { id: 'classes', label: 'My Classes', iconKey: 'book' },

  // { id: 'resources', label: 'Resources', iconKey: 'resource' },
  { id: 'communicate', label: 'Communicate', iconKey: 'message' },
  // { id: 'tasks', label: 'Tasks', iconKey: 'checksquare' },
  // { id: 'ai_quiz', label: 'AI Quiz Bank', iconKey: 'ai_quiz' },
  // { id: 'gdrive', label: 'Google Drive', iconKey: 'gdrive' },
  // { id: 'content', label: 'Content Portal', iconKey: 'person_add' },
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


const TeacherDashboard = () => {
  const [rubricScores, setRubricScores] = useState({});
  const [videoRubricScores, setVideoRubricScores] = useState({});
  const [assessmentClass, setAssessmentClass] = useState(null);
  const [assessmentSection, setAssessmentSection] = useState(null);
  const [activeAssessment, setActiveAssessment] = useState(null);
  const [completedAssessments, setCompletedAssessments] = useState([]);
  const [activeNav, setActiveNav] = useState('overview');
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null);
  const [students, setStudents] = useState(DUMMY_STUDENTS);
  const [tasks, setTasks] = useState(TASKS_INIT);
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
  const [dark, setDark] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [resources, setResources] = useState(RESOURCES_INIT);
  const [announcements, setAnnouncements] = useState(ANNOUNCEMENTS_INIT);
  const [assignments, setAssignments] = useState(ASSIGNMENTS_INIT);
  const [loading, setLoading] = useState(true);
  const [bulkSelected, setBulkSelected] = useState([]);
  const [bulkGrade, setBulkGrade] = useState('A');
  const [newTask, setNewTask] = useState('');
  const [newTaskDue, setNewTaskDue] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('medium');
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddResource, setShowAddResource] = useState(false);
  const [newResource, setNewResource] = useState({ title: '', class: 'Class 10', type: 'PDF', url: '' });
  const [scheduleItems, setScheduleItems] = useState(SCHEDULE);
  const [showAddSession, setShowAddSession] = useState(false);
  const [newSession, setNewSession] = useState({ day: 'Mon', time: '', subject: '', class: '', type: 'Lecture' });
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
  const [apiProjects, setApiProjects] = useState([]);
  const [apiProjectsLoading, setApiProjectsLoading] = useState(false);
  const [projectTab, setProjectTab] = useState('active');
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectClass, setProjectClass] = useState(null);
  const [projectSection, setProjectSection] = useState(null);
  const [projectsData, setProjectsData] = useState(PROJECTS_DATA);
  const [unlockRequests, setUnlockRequests] = useState({});
  const [gdriveLink, setGdriveLink] = useState('');
  const [savedDriveLinks, setSavedDriveLinks] = useState([
    { id: 1, label: 'Class 10 — Project Submissions', url: 'https://drive.google.com/drive/folders/class10', date: '2025-03-20' },
    { id: 2, label: 'Class 11 — Study Materials', url: 'https://drive.google.com/drive/folders/class11', date: '2025-03-18' },
  ]);
  const [driveLinkLabel, setDriveLinkLabel] = useState('');
  const [contentMessages, setContentMessages] = useState([
    { id: 1, from: 'Content Team', role: 'content', subject: 'New ML Module Ready', body: 'The updated Machine Learning module with 3 new chapters has been uploaded to the resource library.', date: '2025-03-26', read: false },
    { id: 2, from: 'Content Team', role: 'content', subject: 'Quiz Bank Updated', body: 'Python quiz bank has been refreshed with 40 new questions across difficulty levels.', date: '2025-03-24', read: true },
  ]);
  const [studentMessages, setStudentMessages] = useState([
    { id: 1, from: 'Aarav Sharma', studentId: 1, subject: 'Doubt in Neural Networks', body: 'Ma\'am, I am confused about backpropagation. Can you please explain it once more?', date: '2025-03-27', read: false, reply: '' },
    { id: 2, from: 'Priya Patel', studentId: 2, subject: 'Project submission query', body: 'Can I submit my project in a Colab notebook format instead of PDF?', date: '2025-03-26', read: true, reply: 'Yes, Colab notebooks are accepted. Please share the link with edit access.' },
  ]);


  const [centreOwnerMessages, setCentreOwnerMessages] = useState([
    { id: 1, from: 'Mr. Arjun Mehta', role: 'centre_owner', subject: 'Monthly Performance Review', body: 'Kindly share the monthly performance summary for all batches. We need it before the board meeting on April 5th.', date: '2025-03-26', read: false, reply: '' },
    { id: 2, from: 'Mr. Arjun Mehta', role: 'centre_owner', subject: 'New Batch Starting April 10', body: 'A new batch of 12 students will be joining from April 10th. Please prepare the onboarding materials and schedule.', date: '2025-03-22', read: true, reply: 'Noted! I will have everything ready before April 8th.' },
  ]);

  const [principalMessages, setPrincipalMessages] = useState(PRINCIPAL_INSTRUCTIONS.map(i => ({
    id: i.id,
    from: i.from,
    subject: i.title,
    body: i.body,
    date: i.date,
    read: false,
    reply: '',
  })));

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


  const { logout, user } = useAuth();
  const toast = useToast();


  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 900);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await API.teacher.getClasses();
        const json = await res.json();
        if (json.success) setApiClasses(json.data);
      } catch {
        console.error('Failed to load classes');
      }
    };
    fetchClasses();
  }, []);

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') { setShowSearch(false); setSelectedStudent(null); } if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setShowSearch(true); } };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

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

  const unreadInstructions = PRINCIPAL_INSTRUCTIONS.filter(i => i.priority === 'high').length;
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
  const addSession = () => { if (!newSession.subject) return; setScheduleItems(prev => [...prev, { id: Date.now(), ...newSession }]); setShowAddSession(false); setNewSession({ day: 'Mon', time: '', subject: '', class: '', type: 'Lecture' }); toast('Session added to schedule!'); };
  const exportCSV = () => {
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
          const hasAlert = id === 'instructions' && unreadInstructions > 0;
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
              {sidebarOpen && hasAlert && <span style={{ width: 17, height: 17, borderRadius: '50%', background: '#dc2626', color: '#fff', fontSize: 9, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{unreadInstructions}</span>}
            </button>
          );
        })}
      </nav>
      <div style={{ padding: '12px 8px', borderTop: `1px solid ${D.divider}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 12px', marginBottom: 5 }}>
          <Avatar name="Trainer" size={30} dark={dark} />
          <AnimatePresence>{sidebarOpen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Ms. Priya Kapoor</div>
              <div style={{ fontSize: 10, color: D.muted, fontWeight: 500 }}>Senior Trainer · AI Dept.</div>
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
  const PageHeader = ({ title, subtitle, actions }) => (
    <div style={{ marginBottom: 24, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: D.text, margin: 0, letterSpacing: '-0.025em', fontFamily: "'DM Sans', sans-serif", lineHeight: 1.2 }}>{title}</h1>
        {subtitle && <p style={{ fontSize: 12.5, color: D.muted, margin: '5px 0 0', fontWeight: 400 }}>{subtitle}</p>}
      </div>
      {actions && <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{actions}</div>}
    </div>
  );

  const SectionCard = ({ title, iconKey, children, action }) => (
    <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: 20, marginBottom: 16, boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, paddingBottom: 12, borderBottom: `1px solid ${D.divider}` }}>
        <Icon d={ICONS[iconKey]} size={14} stroke="#2563eb" />
        <span style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", flex: 1 }}>{title}</span>
        {action}
      </div>
      {children}
    </div>
  );

  const Btn = ({ children, onClick, color = '#2563eb', bg, border, iconKey, small }) => (
    <button onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: small ? '6px 12px' : '8px 16px', borderRadius: 9, border: `1px solid ${border || color + '40'}`, background: bg || color + '15', color, fontSize: small ? 11 : 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", transition: 'all 0.15s', whiteSpace: 'nowrap' }}
      onMouseEnter={e => e.currentTarget.style.background = color + '25'}
      onMouseLeave={e => e.currentTarget.style.background = bg || color + '15'}>
      {iconKey && <Icon d={ICONS[iconKey]} size={small ? 11 : 13} stroke="currentColor" />}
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
  const renderOverview = () => (
    <div>
      <PageHeader title="Good Morning, Ms. Kapoor 👋" subtitle={`Friday, 28 March 2025  ·  AI Department  ·  YTRY Labs`}
        actions={<Btn onClick={exportCSV} iconKey="download" color="#16a34a" bg="#f0fdf4" border="#bbf7d0">Export Report</Btn>} />
      {loading ? <SkeletonCards /> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(190px,1fr))', gap: 14, marginBottom: 28 }}>

          {/* ── TOTAL STUDENTS CARD (clickable) ── */}
          <motion.div
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}
            onClick={() => setShowStudentBreakdown(v => !v)}
            style={{ background: D.card, border: `1px solid ${showStudentBreakdown ? '#2563eb' : '#bfdbfe'}`, borderRadius: 14, padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)', cursor: 'pointer', transition: 'border-color 0.2s', gridColumn: showStudentBreakdown ? '1 / -1' : 'auto' }}>
            <div style={{ width: 40, height: 40, borderRadius: 11, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon d={ICONS.users} size={18} stroke="#2563eb" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.03em', lineHeight: 1 }}>{students.length}</div>
              <div style={{ fontSize: 10, color: D.muted, fontWeight: 600, marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Total Students</div>
              <div style={{ fontSize: 10, color: '#2563eb', marginTop: 2, fontWeight: 600 }}>{students.filter(s => s.active).length} active · Click to expand</div>
            </div>
            <div style={{ color: D.muted, transform: showStudentBreakdown ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }}>
              <Icon d={ICONS.chevron} size={15} stroke="currentColor" />
            </div>
          </motion.div>

          {/* ── BREAKDOWN PANEL ── */}
          {showStudentBreakdown && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              style={{ gridColumn: '1 / -1', background: D.card, border: '1px solid #bfdbfe', borderRadius: 14, padding: '20px 24px', boxShadow: dark ? 'none' : '0 2px 12px rgba(37,99,235,0.08)' }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon d={ICONS.graduation} size={15} stroke="#2563eb" /> Student Breakdown
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 12 }}>

                {/* By Grade */}
                {[
                  { label: 'Grade 10', value: Math.ceil(students.length * 0.4), color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', iconKey: 'book' },
                  { label: 'Grade 11', value: Math.ceil(students.length * 0.3), color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', iconKey: 'book' },
                  { label: 'Grade 12', value: students.length - Math.ceil(students.length * 0.4) - Math.ceil(students.length * 0.3), color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc', iconKey: 'book' },
                ].map((g, i) => (
                  <div key={g.label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 16px', borderRadius: 12, background: dark ? D.bg : g.bg, border: `1px solid ${g.border}` }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: `${g.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon d={ICONS[g.iconKey]} size={16} stroke={g.color} />
                    </div>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: g.color, fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>{g.value}</div>
                      <div style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 3 }}>{g.label}</div>
                    </div>
                    <div style={{ marginLeft: 'auto' }}>
                      <div style={{ height: 36, width: 4, borderRadius: 2, background: `${g.color}30`, overflow: 'hidden' }}>
                        <div style={{ height: `${Math.round(g.value / students.length * 100)}%`, background: g.color, borderRadius: 2, marginTop: 'auto' }} />
                      </div>
                    </div>
                  </div>
                ))}

                {/* By Centre — clickable to open popup */}
                <div
                  onClick={() => setShowCentrePopup(true)}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 16px', borderRadius: 12, background: dark ? D.bg : '#eff6ff', border: '1px solid #bfdbfe', cursor: 'pointer', gridColumn: 'span 2' }}
                  onMouseEnter={e => e.currentTarget.style.background = dark ? '#1e3a5f' : '#dbeafe'}
                  onMouseLeave={e => e.currentTarget.style.background = dark ? D.bg : '#eff6ff'}>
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

              {/* Active vs Inactive bar */}
              <div style={{ marginTop: 16, padding: '13px 16px', borderRadius: 12, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.divider}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>Active vs Inactive</span>
                  <span style={{ fontSize: 11, color: D.muted }}>{students.filter(s => s.active).length} active · {students.filter(s => !s.active).length} inactive</span>
                </div>
                <div style={{ height: 8, borderRadius: 4, background: dark ? '#334155' : '#e2e8f0', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.round(students.filter(s => s.active).length / students.length * 100)}%`, background: 'linear-gradient(90deg,#2563eb,#16a34a)', borderRadius: 4 }} />
                </div>
              </div>
            </motion.div>
          )}

          {/* ── REMAINING 5 STAT CARDS ── */}
          {[
            { label: 'AI Training Hours', value: `${students.filter(s => s.active).length * 12}h`, iconKey: 'clock', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', sub: `${students.filter(s => s.active).length} active learners` },
            { label: 'AI Project Submissions', value: submittedStudents.length, iconKey: 'clipboard', color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc', sub: `${students.length - submittedStudents.length} pending` },
            { label: 'Video Submissions', value: videoSubmitted.length, iconKey: 'video', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', sub: `${students.length - videoSubmitted.length} not submitted` },
            { label: 'PDF Submissions', value: submittedStudents.length, iconKey: 'file', color: '#d97706', bg: '#fffbeb', border: '#fde68a', sub: `${students.length - submittedStudents.length} pending` },
            { label: 'Avg Score & Feedback', value: `${avgScore}%`, iconKey: 'award', color: '#dc2626', bg: '#fef2f2', border: '#fecaca', sub: `${Math.round(students.filter(s => s.feedback && (s.feedback.toLowerCase().includes('great') || s.feedback.toLowerCase().includes('excellent') || s.feedback.toLowerCase().includes('outstanding'))).length / Math.max(students.filter(s => s.feedback).length, 1) * 100)}% positive feedback` },
          ].map(({ label, value, iconKey, color, bg, border, sub: subVal }, i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (i + 1) * 0.07 }}
              style={{ background: D.card, border: `1px solid ${border}`, borderRadius: 14, padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
              <div style={{ width: 40, height: 40, borderRadius: 11, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon d={ICONS[iconKey]} size={18} stroke={color} />
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.03em', lineHeight: 1 }}>{value}</div>
                <div style={{ fontSize: 10, color: D.muted, fontWeight: 600, marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
                <div style={{ fontSize: 10, color, marginTop: 2, fontWeight: 600 }}>{subVal}</div>
              </div>
            </motion.div>
          ))}

        </div>
      )}
      {PRINCIPAL_INSTRUCTIONS.filter(i => i.priority === 'high').length > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ background: dark ? '#450a0a' : '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: '14px 18px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }} onClick={() => setActiveNav('instructions')}>
          <Icon d={ICONS.alert} size={18} stroke="#dc2626" />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#991b1b', fontFamily: "'DM Sans', sans-serif" }}>New Instructions from Principal</div>
            <div style={{ fontSize: 12, color: '#b91c1c', marginTop: 2 }}>You have {unreadInstructions} high-priority instruction(s). Click to view.</div>
          </div>
          <Icon d={ICONS.chevron} size={14} stroke="#dc2626" />
        </motion.div>
      )}
      {/* Quick stats strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 16 }}>
        {[
          { label: 'Classes Today', value: SCHEDULE.filter(s => s.day === 'Mon').length, color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', iconKey: 'book' },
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

      {/* ── OVERVIEW ANALYTICS SUMMARY ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 16 }}>

        {/* By Grade Level */}
        {[
          { label: 'Grade 10', slice: [0, 8], color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
          { label: 'Grade 11', slice: [8, 14], color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
          { label: 'Grade 12', slice: [14, 20], color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
        ].map(grp => {
          const grpStudents = students.slice(...grp.slice);
          const graded = grpStudents.filter(s => s.marks);
          const avg = graded.length ? Math.round(graded.reduce((a, s) => a + s.marks, 0) / graded.length) : 0;
          const submitted = grpStudents.filter(s => s.submittedAt).length;
          const passRate = graded.length ? Math.round(graded.filter(s => s.marks >= 50).length / graded.length * 100) : 0;
          const { grade: avgGrade, color: gc } = getGrade(avg);
          return (
            <div key={grp.label} style={{ background: D.card, border: `1px solid ${grp.border}`, borderRadius: 14, padding: '16px 18px', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 12 }}>
                <div style={{ width: 32, height: 32, borderRadius: 9, background: dark ? D.bg : grp.bg, border: `1px solid ${grp.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon d={ICONS.graduation} size={14} stroke={grp.color} />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{grp.label}</div>
                  <div style={{ fontSize: 10, color: D.muted }}>{grpStudents.length} students</div>
                </div>
                <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 6, background: `${gc}15`, color: gc }}>{avgGrade}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {[
                  { label: 'Avg Score', value: `${avg}%`, color: gc },
                  { label: 'Submissions', value: `${submitted}/${grpStudents.length}`, color: grp.color },
                  { label: 'Pass Rate', value: `${passRate}%`, color: passRate >= 70 ? '#16a34a' : '#dc2626' },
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

      {/* ── CENTRE PERFORMANCE STRIP ── */}
      <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: '16px 20px', marginBottom: 16, boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, paddingBottom: 10, borderBottom: `1px solid ${D.divider}` }}>
          <Icon d={ICONS.dashboard} size={14} stroke="#2563eb" />
          <span style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", flex: 1 }}>Performance by Centre</span>
          <button onClick={() => setActiveNav('analytics')} style={{ fontSize: 11, color: '#2563eb', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>View Full Analytics →</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {CENTRES.slice(0, 6).map((centre, i) => {
            const centreStudents = students.slice(
              i * Math.ceil(students.length / CENTRES.length),
              (i + 1) * Math.ceil(students.length / CENTRES.length)
            );
            const graded = centreStudents.filter(s => s.marks);
            const avg = graded.length ? Math.round(graded.reduce((a, s) => a + s.marks, 0) / graded.length) : 0;
            const attAvg = centreStudents.length ? Math.round(
              centreStudents.reduce((a, s) => a + s.attendance.filter(x => x.present).length / s.attendance.length * 100, 0) / centreStudents.length
            ) : 0;
            return (
              <div key={centre.name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 11, background: dark ? D.bg : `${centre.color}06`, border: `1px solid ${centre.color}20` }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: centre.color, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{centre.name.replace(' Enrichment Centre', '')}</div>
                  <div style={{ height: 3, borderRadius: 2, background: dark ? '#334155' : '#e2e8f0', overflow: 'hidden', marginTop: 4 }}>
                    <div style={{ height: '100%', width: `${avg}%`, background: centre.color, borderRadius: 2 }} />
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: centre.color, fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>{avg}%</div>
                  <div style={{ fontSize: 9, color: attAvg >= 75 ? '#16a34a' : '#dc2626', fontWeight: 600, marginTop: 1 }}>{attAvg}% att</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── TOP STUDENTS STRIP ── */}
      <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: '16px 20px', marginBottom: 16, boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, paddingBottom: 10, borderBottom: `1px solid ${D.divider}` }}>
          <Icon d={ICONS.award} size={14} stroke="#2563eb" />
          <span style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", flex: 1 }}>Top Performers & At-Risk Students</span>
          <button onClick={() => setActiveNav('analytics')} style={{ fontSize: 11, color: '#2563eb', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>View All →</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <div style={{ fontSize: 10, color: '#16a34a', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8, fontFamily: "'DM Sans', sans-serif" }}>🏆 Top 3</div>
            {students.filter(s => s.marks).sort((a, b) => b.marks - a.marks).slice(0, 3).map((s, i) => {
              const { grade: g, color: gc } = getGrade(s.marks);
              return (
                <div key={s.id} onClick={() => setSelectedStudent(s)} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '7px 10px', borderRadius: 9, background: dark ? D.bg : '#f0fdf4', border: '1px solid #bbf7d0', marginBottom: 6, cursor: 'pointer' }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: ['#b8860b', '#888', '#8b4513'][i], width: 16 }}>{i + 1}</span>
                  <Avatar name={s.name} size={24} dark={dark} />
                  <span style={{ flex: 1, fontSize: 12, fontWeight: 600, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{s.name}</span>
                  <span style={{ fontSize: 12, fontWeight: 800, color: gc }}>{s.marks}</span>
                </div>
              );
            })}
          </div>
          <div>
            <div style={{ fontSize: 10, color: '#dc2626', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8, fontFamily: "'DM Sans', sans-serif" }}>⚠ At Risk</div>
            {students.map(s => ({ ...s, att: Math.round(s.attendance.filter(a => a.present).length / s.attendance.length * 100) }))
              .filter(s => s.att < 75 || (s.marks && s.marks < 50))
              .slice(0, 3)
              .map(s => (
                <div key={s.id} onClick={() => setSelectedStudent(s)} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '7px 10px', borderRadius: 9, background: dark ? D.bg : '#fef2f2', border: '1px solid #fecaca', marginBottom: 6, cursor: 'pointer' }}>
                  <Avatar name={s.name} size={24} dark={dark} />
                  <span style={{ flex: 1, fontSize: 12, fontWeight: 600, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{s.name}</span>
                  <div style={{ display: 'flex', gap: 5 }}>
                    {s.att < 75 && <Badge label={`${s.att}% att`} bg="#fef2f2" color="#dc2626" border="#fecaca" />}
                    {s.marks && s.marks < 50 && <Badge label={`${s.marks}pts`} bg="#fffbeb" color="#d97706" border="#fde68a" />}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <SectionCard title="Today's Schedule" iconKey="calendar">
          {SCHEDULE.slice(0, 3).map((s, i) => {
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
          {tasks.filter(t => !t.done).slice(0, 4).map(t => {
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
            {[
              { label: 'Class 10', data: [68, 72, 74, 78, 82], color: '#2563eb' },
              { label: 'Class 11', data: [72, 71, 75, 79, 77], color: '#7c3aed' },
              { label: 'Class 12', data: [65, 68, 73, 76, 80], color: '#0891b2' },
            ].map(cls => (
              <div key={cls.label} style={{ padding: '14px', borderRadius: 12, background: dark ? D.bg : '#fafafa', border: `1px solid ${D.divider}` }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 8 }}>{cls.label}</div>
                <Sparkline data={cls.data} color={cls.color} height={40} />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                  <span style={{ fontSize: 10, color: D.muted }}>Wk 1</span>
                  <span style={{ fontSize: 12, fontWeight: 800, color: cls.color }}>{cls.data[cls.data.length - 1]}%</span>
                </div>
              </div>
            ))}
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
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
          {[
            { label: 'Grade 10', slice: [0, 8], color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
            { label: 'Grade 11', slice: [8, 14], color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
            { label: 'Grade 12', slice: [14, 20], color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
          ].map(grp => {
            const grpStudents = students.slice(...grp.slice);
            const graded = grpStudents.filter(s => s.marks);
            const avg = graded.length ? Math.round(graded.reduce((a, s) => a + s.marks, 0) / graded.length) : 0;
            const submitted = grpStudents.filter(s => s.submittedAt).length;
            const passRate = graded.length ? Math.round(graded.filter(s => s.marks >= 50).length / graded.length * 100) : 0;
            const { grade: avgGrade, color: gc } = getGrade(avg);
            return (
              <div key={grp.label} style={{ background: D.card, border: `1px solid ${grp.border}`, borderRadius: 14, padding: '18px', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 14 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: dark ? D.bg : grp.bg, border: `1px solid ${grp.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon d={ICONS.graduation} size={15} stroke={grp.color} />
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{grp.label}</div>
                    <div style={{ fontSize: 10, color: D.muted }}>{grpStudents.length} students</div>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                  {[
                    { label: 'Class Average', value: `${avg}%`, sub: avgGrade, color: gc },
                    { label: 'Submissions', value: `${submitted}/${grpStudents.length}`, sub: `${Math.round(submitted / grpStudents.length * 100)}%`, color: grp.color },
                    { label: 'Pass Rate', value: `${passRate}%`, sub: passRate >= 70 ? '✓ Good' : '⚠ Low', color: passRate >= 70 ? '#16a34a' : '#dc2626' },
                  ].map(stat => (
                    <div key={stat.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 10px', borderRadius: 9, background: dark ? D.bg : '#fafafa', border: `1px solid ${dark ? '#334155' : '#f1f5f9'}` }}>
                      <span style={{ fontSize: 11, color: D.muted, fontFamily: "'DM Sans', sans-serif", fontWeight: 500 }}>{stat.label}</span>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <span style={{ fontSize: 13, fontWeight: 800, color: stat.color, fontFamily: "'DM Sans', sans-serif" }}>{stat.value}</span>
                        <span style={{ fontSize: 9, color: stat.color, fontWeight: 700, padding: '2px 6px', borderRadius: 5, background: `${stat.color}15` }}>{stat.sub}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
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
        {PRINCIPAL_INSTRUCTIONS.map((inst, i) => {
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
    const today = 28;
    const eventDays = { 10: 'Meeting', 15: 'Quiz', 20: 'Review', 22: 'Hackathon', 28: 'Lecture', 30: 'Team Building' };

    const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const DAY_FULL = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday' };

    const TYPE_ICONS = {
      Lecture: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>,
      Lunch: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1" /><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" /><line x1="6" y1="1" x2="6" y2="4" /><line x1="10" y1="1" x2="10" y2="4" /><line x1="14" y1="1" x2="14" y2="4" /></svg>,
      'Team Building': <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
      Review: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>,
      Meeting: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>,
      Quiz: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>,
      Hackathon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>,
    };

    // Summary counts
    const typeCounts = {};
    scheduleItems.forEach(s => { typeCounts[s.type] = (typeCounts[s.type] || 0) + 1; });

    return (
      <div>
        <PageHeader title="Weekly Schedule" subtitle="Full week timetable — lectures, quizzes, hackathons, team activities and more"
          actions={<Btn onClick={() => setShowAddSession(true)} iconKey="plus" color="#2563eb">Add Session</Btn>} />

        {/* Add session form */}
        {showAddSession && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: '18px 20px', marginBottom: 18 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", marginBottom: 14 }}>Add New Session</div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              {[
                { label: 'Day', key: 'day', el: <select value={newSession.day} onChange={e => setNewSession(p => ({ ...p, day: e.target.value }))} style={{ ...inputStyle, width: 90 }}>{DAYS.map(d => <option key={d}>{d}</option>)}</select> },
                { label: 'Time', key: 'time', el: <input value={newSession.time} onChange={e => setNewSession(p => ({ ...p, time: e.target.value }))} placeholder="09:00–10:30" style={{ ...inputStyle, width: 130 }} /> },
                { label: 'Subject', key: 'subject', el: <input value={newSession.subject} onChange={e => setNewSession(p => ({ ...p, subject: e.target.value }))} placeholder="Session name" style={{ ...inputStyle, width: 180 }} /> },
                { label: 'Location', key: 'class', el: <input value={newSession.class} onChange={e => setNewSession(p => ({ ...p, class: e.target.value }))} placeholder="Class / Room" style={{ ...inputStyle, width: 150 }} /> },
                { label: 'Type', key: 'type', el: <select value={newSession.type} onChange={e => setNewSession(p => ({ ...p, type: e.target.value }))} style={{ ...inputStyle, width: 130 }}>{Object.keys(TYPE_COLORS).map(t => <option key={t}>{t}</option>)}</select> },
              ].map(f => (
                <div key={f.key}>
                  <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>{f.label}</label>
                  {f.el}
                </div>
              ))}
              <Btn onClick={addSession} color="#16a34a" bg="#f0fdf4" border="#bbf7d0" iconKey="check">Add</Btn>
              <Btn onClick={() => setShowAddSession(false)} color="#64748b" bg="#f1f5f9" border="#e2e8f0">Cancel</Btn>
            </div>
          </motion.div>
        )}

        {/* Summary strip */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          {Object.entries(TYPE_COLORS).map(([type, tc]) => {
            const count = typeCounts[type] || 0;
            if (!count) return null;
            return (
              <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '7px 13px', borderRadius: 10, background: dark ? D.card : tc.bg, border: `1px solid ${tc.border}` }}>
                <span style={{ color: tc.color }}>{TYPE_ICONS[type]}</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: tc.color, fontFamily: "'DM Sans', sans-serif" }}>{count}</span>
                <span style={{ fontSize: 11, color: tc.color, opacity: 0.8 }}>{type}</span>
              </div>
            );
          })}
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '7px 13px', borderRadius: 10, background: dark ? D.card : '#f8fafc', border: `1px solid ${D.border}`, marginLeft: 'auto' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={D.muted} strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
            <span style={{ fontSize: 12, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{scheduleItems.length}</span>
            <span style={{ fontSize: 11, color: D.muted }}>total sessions</span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16 }}>

          {/* ── WEEKLY TIMETABLE ── */}
          <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, overflow: 'hidden', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
            <div style={{ padding: '16px 20px', borderBottom: `1px solid ${D.divider}`, display: 'flex', alignItems: 'center', gap: 8 }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>Weekly Timetable</span>
            </div>

            <div style={{ padding: '16px 20px' }}>
              {DAYS.map(day => {
                const ds = scheduleItems.filter(s => s.day === day).sort((a, b) => a.time.localeCompare(b.time));
                if (!ds.length) return null;
                return (
                  <div key={day} style={{ marginBottom: 24 }}>
                    {/* Day header */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                      <div style={{ padding: '4px 14px', borderRadius: 20, background: dark ? '#1e3a5f' : '#eff6ff', border: '1px solid #bfdbfe' }}>
                        <span style={{ fontSize: 11, fontWeight: 800, color: '#2563eb', fontFamily: "'DM Sans', sans-serif", letterSpacing: '0.05em' }}>{DAY_FULL[day]}</span>
                      </div>
                      <div style={{ flex: 1, height: 1, background: D.divider }} />
                      <span style={{ fontSize: 10, color: D.muted, fontWeight: 600 }}>{ds.length} session{ds.length > 1 ? 's' : ''}</span>
                    </div>

                    {/* Sessions */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {ds.map((s, i) => {
                        const tc = TYPE_COLORS[s.type] || TYPE_COLORS.Lecture;
                        return (
                          <motion.div key={s.id} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                            style={{ display: 'flex', alignItems: 'center', gap: 0, borderRadius: 12, overflow: 'hidden', border: `1px solid ${dark ? D.border : tc.border}`, background: dark ? D.bg : '#fafafa' }}>
                            {/* Color bar */}
                            <div style={{ width: 4, alignSelf: 'stretch', background: tc.color, flexShrink: 0 }} />

                            {/* Type icon badge */}
                            <div style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, margin: '0 10px', color: tc.color }}>
                              {TYPE_ICONS[s.type]}
                            </div>

                            {/* Time */}
                            <div style={{ width: 110, flexShrink: 0 }}>
                              <div style={{ fontSize: 11, fontWeight: 700, color: tc.color, fontFamily: "'DM Sans', sans-serif" }}>{s.time}</div>
                            </div>

                            {/* Subject + location */}
                            <div style={{ flex: 1, minWidth: 0, padding: '11px 0' }}>
                              <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.3 }}>{s.subject}</div>
                              <div style={{ fontSize: 11, color: D.muted, marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                                {s.class}
                              </div>
                            </div>

                            {/* Badge + delete */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px', flexShrink: 0 }}>
                              <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: dark ? D.card : tc.bg, color: tc.color, border: `1px solid ${tc.border}`, whiteSpace: 'nowrap', fontFamily: "'DM Sans', sans-serif" }}>{s.type}</span>
                              <button onClick={() => { setScheduleItems(p => p.filter(x => x.id !== s.id)); toast('Session removed', 'info'); }}
                                style={{ width: 26, height: 26, borderRadius: 7, border: '1px solid #fecaca', background: dark ? '#450a0a' : '#fef2f2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#dc2626', flexShrink: 0 }}>
                                <Icon d={ICONS.trash} size={11} stroke="currentColor" />
                              </button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── RIGHT COLUMN: Calendar + Legend ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Interactive Calendar */}
            <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: 18, boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <button onClick={() => setCalendarDate(new Date(calYear, calMonth - 1, 1))}
                  style={{ width: 28, height: 28, borderRadius: 7, border: `1px solid ${D.border}`, background: 'transparent', cursor: 'pointer', color: D.sub, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon d="M15 18l-6-6 6-6" size={13} stroke="currentColor" />
                </button>
                <span style={{ flex: 1, textAlign: 'center', fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{monthName}</span>
                <button onClick={() => setCalendarDate(new Date(calYear, calMonth + 1, 1))}
                  style={{ width: 28, height: 28, borderRadius: 7, border: `1px solid ${D.border}`, background: 'transparent', cursor: 'pointer', color: D.sub, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon d={ICONS.chevron} size={13} stroke="currentColor" />
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2, marginBottom: 6 }}>
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                  <div key={i} style={{ textAlign: 'center', fontSize: 10, fontWeight: 700, color: D.muted, padding: '4px 0', fontFamily: "'DM Sans', sans-serif" }}>{d}</div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 3 }}>
                {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const d = i + 1;
                  const isToday = d === today;
                  const eventType = eventDays[d];
                  const tc = eventType ? TYPE_COLORS[eventType] : null;
                  return (
                    <div key={d} style={{ aspectRatio: '1', borderRadius: 7, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: isToday ? '#2563eb' : (tc ? tc.bg : 'transparent'), border: tc && !isToday ? `1px solid ${tc.border}` : (isToday ? 'none' : '1px solid transparent'), transition: 'all 0.15s' }}
                      onMouseEnter={e => { if (!isToday) e.currentTarget.style.background = dark ? '#334155' : '#f1f5f9'; }}
                      onMouseLeave={e => { if (!isToday) e.currentTarget.style.background = tc ? tc.bg : 'transparent'; }}>
                      <span style={{ fontSize: 11, fontWeight: isToday ? 800 : 500, color: isToday ? '#fff' : (tc ? tc.color : D.text), fontFamily: "'DM Sans', sans-serif" }}>{d}</span>
                      {tc && !isToday && <div style={{ width: 4, height: 4, borderRadius: '50%', background: tc.color, marginTop: 1 }} />}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Legend card */}
            <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: '16px 18px', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: D.muted, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12, fontFamily: "'DM Sans', sans-serif" }}>Session Types</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {Object.entries(TYPE_COLORS).map(([type, tc]) => (
                  <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 11px', borderRadius: 9, background: dark ? D.bg : tc.bg, border: `1px solid ${dark ? D.border : tc.border}` }}>
                    <div style={{ width: 28, height: 28, borderRadius: 8, background: `${tc.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: tc.color }}>
                      {TYPE_ICONS[type]}
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: tc.color, fontFamily: "'DM Sans', sans-serif", flex: 1 }}>{type}</span>
                    <span style={{ fontSize: 10, fontWeight: 700, color: tc.color, background: `${tc.color}15`, padding: '2px 7px', borderRadius: 5 }}>{typeCounts[type] || 0}</span>
                  </div>
                ))}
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
      const allSections = Object.entries(CLASSES).flatMap(([cls, info]) =>
        info.sections.map(sec => ({ cls, sec }))
      );
      const sectionIndex = allSections.findIndex(
        s => s.cls === assessmentClass && s.sec === assessmentSection
      );
      const perSection = Math.ceil(students.length / allSections.length);
      const sectionStudents = students.slice(
        sectionIndex * perSection,
        (sectionIndex + 1) * perSection
      );

      const pdfSubmitted = sectionStudents.filter(s => s.submittedAt);
      const pdfMissed = sectionStudents.filter(s => !s.submittedAt);
      const videoSubmittedList = sectionStudents.filter(s => s.videoSubmitted);
      const videoMissed = sectionStudents.filter(s => !s.videoSubmitted);

      return (
        <div>
          {/* Back button + header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <button
              onClick={() => { setAssessmentClass(null); setAssessmentSection(null); setAssessmentTab('pdf'); }}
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
                {projectSection}
              </h1>
              <p style={{ fontSize: 12, color: D.muted, margin: '3px 0 0' }}>{sectionStudents.length} students · Submissions & Grades</p>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              {bulkSelected.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 9, background: dark ? '#1e3a5f' : '#eff6ff', border: '1px solid #bfdbfe' }}>
                  <span style={{ fontSize: 12, color: '#2563eb', fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>{bulkSelected.length} selected</span>
                  <select value={bulkGrade} onChange={e => setBulkGrade(e.target.value)} style={{ border: 'none', background: 'transparent', color: '#2563eb', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                    {['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'].map(g => <option key={g}>{g}</option>)}
                  </select>
                  <Btn onClick={applyBulkGrade} color="#16a34a" bg="#f0fdf4" border="#bbf7d0" small iconKey="check">Apply</Btn>
                  <Btn onClick={() => setBulkSelected([])} color="#64748b" bg="#f1f5f9" border="#e2e8f0" small>Clear</Btn>
                </div>
              )}
              <Btn onClick={exportCSV} iconKey="download" color="#16a34a" bg="#f0fdf4" border="#bbf7d0">Export</Btn>
            </div>
          </div>

          {/* Stats strip */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 22 }}>
            {[
              { label: 'PDF Submitted', value: pdfSubmitted.length, total: sectionStudents.length, color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
              { label: 'PDF Missing', value: pdfMissed.length, total: sectionStudents.length, color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
              { label: 'Video Submitted', value: videoSubmittedList.length, total: sectionStudents.length, color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
              { label: 'Video Missing', value: videoMissed.length, total: sectionStudents.length, color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
            ].map(stat => (
              <div key={stat.label} style={{ background: D.card, border: `1px solid ${stat.border}`, borderRadius: 14, padding: '14px 16px', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: stat.color, fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>{stat.value}<span style={{ fontSize: 13, color: D.muted, fontWeight: 500 }}>/{stat.total}</span></div>
                <div style={{ fontSize: 10, color: D.muted, fontWeight: 700, marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{stat.label}</div>
                <div style={{ height: 4, borderRadius: 2, background: dark ? '#334155' : '#e2e8f0', overflow: 'hidden', marginTop: 8 }}>
                  <div style={{ height: '100%', width: `${Math.round(stat.value / stat.total * 100)}%`, background: stat.color, borderRadius: 2 }} />
                </div>
              </div>
            ))}
          </div>

          {/* Tab switcher */}
          <div style={{ display: 'flex', gap: 0, marginBottom: 20, background: dark ? D.bg : '#f1f5f9', borderRadius: 12, padding: 4, width: 'fit-content' }}>
            {[
              { id: 'pdf', label: 'PDF / Project', iconKey: 'clipboard', count: pdfSubmitted.length },
              { id: 'video', label: 'Video Presentations', iconKey: 'video', count: videoSubmittedList.length },
              { id: 'missed', label: 'Missed Submissions', iconKey: 'alert', count: pdfMissed.length + videoMissed.length },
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
          {assessmentTab === 'pdf' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {pdfSubmitted.map((s, i) => {
                const isEditing = editingId === s.id;
                const isSaved = saved === s.id;
                const { grade: gradeLabel, color: gradeColor } = getGrade(s.marks);
                const isSelected = bulkSelected.includes(s.id);
                const isFlagged = plagiarismFlags[s.id];
                return (
                  <motion.div key={s.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                    style={{ background: D.card, border: `1px solid ${isSelected ? '#bfdbfe' : D.border}`, borderRadius: 14, overflow: 'hidden', boxShadow: dark ? 'none' : '0 1px 3px rgba(0,0,0,0.04)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '13px 18px' }}>
                      <input type="checkbox" checked={isSelected} onChange={() => setBulkSelected(p => isSelected ? p.filter(x => x !== s.id) : [...p, s.id])} style={{ width: 15, height: 15, cursor: 'pointer', accentColor: '#2563eb' }} />
                      <Avatar name={s.name} size={36} dark={dark} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                          <span style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", cursor: 'pointer' }} onClick={() => setSelectedStudent(s)}>{s.name}</span>
                          {isFlagged && <Badge label="⚠ Plagiarism" bg="#fef2f2" color="#dc2626" border="#fecaca" />}
                        </div>
                        <div style={{ fontSize: 11, color: D.muted, marginTop: 2 }}>{s.project} · Submitted: {s.submittedAt}</div>
                      </div>
                      <Badge label="Submitted" bg="#f0fdf4" color="#16a34a" border="#bbf7d0" />
                      {s.marks !== null && !isEditing && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: 14, fontWeight: 800, color: gradeColor, fontFamily: "'DM Sans', sans-serif" }}>{s.marks}<span style={{ fontSize: 10, fontWeight: 400, color: D.muted }}>/100</span></span>
                          <span style={{ fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 6, background: `${gradeColor}15`, color: gradeColor }}>{gradeLabel}</span>
                        </div>
                      )}
                      {isSaved && <Icon d={ICONS.check} size={15} stroke="#16a34a" />}
                      <button onClick={() => { setPlagiarismFlags(p => ({ ...p, [s.id]: !p[s.id] })); toast(plagiarismFlags[s.id] ? 'Flag removed' : 'Flagged!', plagiarismFlags[s.id] ? 'info' : 'error'); }}
                        style={{ width: 28, height: 28, borderRadius: 7, border: `1px solid ${isFlagged ? '#fecaca' : D.border}`, background: isFlagged ? '#fef2f2' : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isFlagged ? '#dc2626' : D.muted }}>
                        <Icon d={ICONS.flag} size={12} stroke="currentColor" />
                      </button>
                      {!isEditing
                        ? <Btn onClick={() => startEdit(s)} iconKey="star" color="#2563eb" small>Grade</Btn>
                        : <div style={{ display: 'flex', gap: 6 }}>
                          <Btn onClick={() => saveEdit(s.id)} iconKey="check" color="#16a34a" bg="#f0fdf4" border="#bbf7d0" small>Save</Btn>
                          <button onClick={() => setEditingId(null)} style={{ padding: '6px 10px', borderRadius: 9, border: 'none', background: dark ? D.bg : '#f1f5f9', color: D.sub, cursor: 'pointer' }}>
                            <Icon d={ICONS.x} size={12} stroke="currentColor" />
                          </button>
                        </div>
                      }
                    </div>
                    <AnimatePresence>
                      {isEditing && (() => {
                        const PDF_RUBRIC = [
                          { criterion: 'Concept', max: 25, color: '#2563eb', desc: 'Understanding of AI concepts' },
                          { criterion: 'Implementation', max: 35, color: '#7c3aed', desc: 'Code quality & correctness' },
                          { criterion: 'Presentation', max: 25, color: '#0891b2', desc: 'Report clarity & structure' },
                          { criterion: 'Innovation', max: 15, color: '#16a34a', desc: 'Originality & creativity' },
                        ];
                        const scores = rubricScores[s.id] || {};
                        const total = PDF_RUBRIC.reduce((acc, r) => acc + Number(scores[r.criterion] || 0), 0);
                        const { grade: autoGrade, color: gradeColor } = getGrade(total);
                        return (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                            style={{ overflow: 'hidden', borderTop: `1px solid ${D.divider}`, background: dark ? '#0f172a' : '#f8fafc' }}>
                            <div style={{ padding: '18px 20px' }}>

                              {/* Live score display */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18, padding: '14px 18px', borderRadius: 12, background: dark ? '#1e293b' : '#fff', border: `1px solid ${gradeColor}30`, boxShadow: dark ? 'none' : `0 2px 12px ${gradeColor}10` }}>
                                <div style={{ textAlign: 'center', minWidth: 64 }}>
                                  <div style={{ fontSize: 32, fontWeight: 800, color: gradeColor, fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>{total}</div>
                                  <div style={{ fontSize: 10, color: D.muted, fontWeight: 600, marginTop: 2 }}>/ 100</div>
                                </div>
                                <div style={{ width: 1, height: 40, background: D.divider }} />
                                <div style={{ textAlign: 'center', minWidth: 48 }}>
                                  <div style={{ fontSize: 22, fontWeight: 800, color: gradeColor, fontFamily: "'DM Sans', sans-serif" }}>{autoGrade}</div>
                                  <div style={{ fontSize: 10, color: D.muted, fontWeight: 600 }}>Grade</div>
                                </div>
                                <div style={{ flex: 1 }}>
                                  <div style={{ height: 8, borderRadius: 4, background: dark ? '#334155' : '#e2e8f0', overflow: 'hidden' }}>
                                    <div style={{ height: '100%', width: `${total}%`, background: `linear-gradient(90deg, ${gradeColor}, ${gradeColor}cc)`, borderRadius: 4, transition: 'width 0.3s ease' }} />
                                  </div>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
                                    {PDF_RUBRIC.map(r => (
                                      <span key={r.criterion} style={{ fontSize: 9, color: r.color, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{r.criterion}</span>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {/* Rubric sliders */}
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                                {PDF_RUBRIC.map(r => {
                                  const val = Number(scores[r.criterion] || 0);
                                  const pct = Math.round((val / r.max) * 100);
                                  return (
                                    <div key={r.criterion} style={{ padding: '13px 15px', borderRadius: 11, background: dark ? '#1e293b' : '#fff', border: `1px solid ${r.color}20`, boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
                                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                                        <div>
                                          <div style={{ fontSize: 12, fontWeight: 700, color: r.color, fontFamily: "'DM Sans', sans-serif" }}>{r.criterion}</div>
                                          <div style={{ fontSize: 10, color: D.muted, marginTop: 1 }}>{r.desc}</div>
                                        </div>
                                        <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 8 }}>
                                          <span style={{ fontSize: 18, fontWeight: 800, color: r.color, fontFamily: "'DM Sans', sans-serif" }}>{val}</span>
                                          <span style={{ fontSize: 10, color: D.muted }}>/{r.max}</span>
                                        </div>
                                      </div>

                                      {/* Track + filled bar */}
                                      <div style={{ position: 'relative', height: 6, borderRadius: 3, background: dark ? '#334155' : '#e2e8f0', marginBottom: 6, overflow: 'hidden' }}>
                                        <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${pct}%`, background: `linear-gradient(90deg, ${r.color}, ${r.color}bb)`, borderRadius: 3, transition: 'width 0.15s ease' }} />
                                      </div>

                                      <input type="range" min={0} max={r.max} value={val}
                                        onChange={e => {
                                          const newVal = Number(e.target.value);
                                          setRubricScores(prev => ({
                                            ...prev,
                                            [s.id]: { ...prev[s.id], [r.criterion]: newVal }
                                          }));
                                        }}
                                        style={{ width: '100%', accentColor: r.color, cursor: 'pointer', margin: 0 }}
                                      />
                                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 3 }}>
                                        <span style={{ fontSize: 9, color: D.muted }}>0</span>
                                        <span style={{ fontSize: 9, color: pct >= 80 ? '#16a34a' : pct >= 50 ? r.color : '#dc2626', fontWeight: 700 }}>{pct}%</span>
                                        <span style={{ fontSize: 9, color: D.muted }}>{r.max}</span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>

                              {/* Feedback */}
                              <div style={{ marginBottom: 12 }}>
                                <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 6, fontFamily: "'DM Sans', sans-serif" }}>Feedback</label>
                                <textarea value={editData.feedback} onChange={e => setEditData(d => ({ ...d, feedback: e.target.value }))}
                                  placeholder="Write detailed feedback for the student…" rows={2}
                                  style={{ ...inputStyle, width: '100%', resize: 'none', lineHeight: 1.6 }} />
                              </div>

                              <div style={{ display: 'flex', gap: 8 }}>
                                <Btn onClick={() => saveEdit(s.id)} iconKey="check" color="#16a34a" bg="#f0fdf4" border="#bbf7d0">Save Grade ({total}/100 · {autoGrade})</Btn>
                                <Btn onClick={() => setEditingId(null)} color="#64748b" bg="#f1f5f9" border="#e2e8f0">Cancel</Btn>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })()}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
              {pdfSubmitted.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px', color: D.muted, fontSize: 13, background: D.card, borderRadius: 14, border: `1px solid ${D.border}` }}>No PDF submissions yet for this section.</div>
              )}
            </div>
          )}

          {/* ── VIDEO TAB ── */}
          {assessmentTab === 'video' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {videoSubmittedList.map((s, i) => {
                const isEditing = editingVideoId === s.id;
                const isSaved = savedVideo === s.id;
                const { grade: gradeLabel, color: gradeColor } = getGrade(s.videoMarks);
                return (
                  <motion.div key={s.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                    style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, overflow: 'hidden', boxShadow: dark ? 'none' : '0 1px 3px rgba(0,0,0,0.04)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '13px 18px' }}>
                      <Avatar name={s.name} size={36} gradient="linear-gradient(135deg,#0891b2,#2563eb)" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", cursor: 'pointer' }} onClick={() => setSelectedStudent(s)}>{s.name}</div>
                        <div style={{ fontSize: 11, color: D.muted, marginTop: 2 }}>{s.project}</div>
                      </div>
                      <Badge label="Video Submitted" bg="#ecfeff" color="#0891b2" border="#a5f3fc" />
                      {s.videoUrl && (
                        <a href={s.videoUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 11px', borderRadius: 8, border: '1px solid #a5f3fc', background: '#ecfeff', color: '#0891b2', fontSize: 11, fontWeight: 600, textDecoration: 'none', fontFamily: "'DM Sans', sans-serif" }}>
                          <Icon d={ICONS.play} size={10} fill="#0891b2" stroke="#0891b2" /> Watch
                        </a>
                      )}
                      {s.videoMarks !== null && !isEditing && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: 14, fontWeight: 800, color: gradeColor, fontFamily: "'DM Sans', sans-serif" }}>{s.videoMarks}<span style={{ fontSize: 10, fontWeight: 400, color: D.muted }}>/100</span></span>
                          <span style={{ fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 6, background: `${gradeColor}15`, color: gradeColor }}>{gradeLabel}</span>
                        </div>
                      )}
                      {isSaved && <Icon d={ICONS.check} size={15} stroke="#16a34a" />}
                      {!isEditing
                        ? <Btn onClick={() => startVideoEdit(s)} iconKey="star" color="#0891b2" bg="#ecfeff" border="#a5f3fc" small>Grade</Btn>
                        : <div style={{ display: 'flex', gap: 6 }}>
                          <Btn onClick={() => saveVideoEdit(s.id)} iconKey="check" color="#16a34a" bg="#f0fdf4" border="#bbf7d0" small>Save</Btn>
                          <button onClick={() => setEditingVideoId(null)} style={{ padding: '6px 10px', borderRadius: 9, border: 'none', background: dark ? D.bg : '#f1f5f9', color: D.sub, cursor: 'pointer' }}>
                            <Icon d={ICONS.x} size={12} stroke="currentColor" />
                          </button>
                        </div>
                      }
                    </div>
                    <AnimatePresence>
                      {isEditing && (() => {
                        const VIDEO_RUBRIC = [
                          { criterion: 'Clarity', max: 30, color: '#0891b2', desc: 'Clear explanation of concepts' },
                          { criterion: 'Content', max: 30, color: '#7c3aed', desc: 'Depth and accuracy of content' },
                          { criterion: 'Delivery', max: 25, color: '#2563eb', desc: 'Confidence & communication' },
                          { criterion: 'Engagement', max: 15, color: '#16a34a', desc: 'Audience engagement & pace' },
                        ];
                        const scores = videoRubricScores[s.id] || {};
                        const total = VIDEO_RUBRIC.reduce((acc, r) => acc + Number(scores[r.criterion] || 0), 0);
                        const { grade: autoGrade, color: gradeColor } = getGrade(total);
                        return (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                            style={{ overflow: 'hidden', borderTop: `1px solid ${D.divider}`, background: dark ? '#0f172a' : '#f8fafc' }}>
                            <div style={{ padding: '18px 20px' }}>

                              {/* Live score display */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18, padding: '14px 18px', borderRadius: 12, background: dark ? '#1e293b' : '#fff', border: `1px solid ${gradeColor}30`, boxShadow: dark ? 'none' : `0 2px 12px ${gradeColor}10` }}>
                                <div style={{ textAlign: 'center', minWidth: 64 }}>
                                  <div style={{ fontSize: 32, fontWeight: 800, color: gradeColor, fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>{total}</div>
                                  <div style={{ fontSize: 10, color: D.muted, fontWeight: 600, marginTop: 2 }}>/ 100</div>
                                </div>
                                <div style={{ width: 1, height: 40, background: D.divider }} />
                                <div style={{ textAlign: 'center', minWidth: 48 }}>
                                  <div style={{ fontSize: 22, fontWeight: 800, color: gradeColor, fontFamily: "'DM Sans', sans-serif" }}>{autoGrade}</div>
                                  <div style={{ fontSize: 10, color: D.muted, fontWeight: 600 }}>Grade</div>
                                </div>
                                <div style={{ flex: 1 }}>
                                  <div style={{ height: 8, borderRadius: 4, background: dark ? '#334155' : '#e2e8f0', overflow: 'hidden' }}>
                                    <div style={{ height: '100%', width: `${total}%`, background: `linear-gradient(90deg, ${gradeColor}, ${gradeColor}cc)`, borderRadius: 4, transition: 'width 0.3s ease' }} />
                                  </div>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
                                    {VIDEO_RUBRIC.map(r => (
                                      <span key={r.criterion} style={{ fontSize: 9, color: r.color, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{r.criterion}</span>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {/* Rubric sliders */}
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                                {VIDEO_RUBRIC.map(r => {
                                  const val = Number(scores[r.criterion] || 0);
                                  const pct = Math.round((val / r.max) * 100);
                                  return (
                                    <div key={r.criterion} style={{ padding: '13px 15px', borderRadius: 11, background: dark ? '#1e293b' : '#fff', border: `1px solid ${r.color}20`, boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
                                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                                        <div>
                                          <div style={{ fontSize: 12, fontWeight: 700, color: r.color, fontFamily: "'DM Sans', sans-serif" }}>{r.criterion}</div>
                                          <div style={{ fontSize: 10, color: D.muted, marginTop: 1 }}>{r.desc}</div>
                                        </div>
                                        <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 8 }}>
                                          <span style={{ fontSize: 18, fontWeight: 800, color: r.color, fontFamily: "'DM Sans', sans-serif" }}>{val}</span>
                                          <span style={{ fontSize: 10, color: D.muted }}>/{r.max}</span>
                                        </div>
                                      </div>

                                      <div style={{ position: 'relative', height: 6, borderRadius: 3, background: dark ? '#334155' : '#e2e8f0', marginBottom: 6, overflow: 'hidden' }}>
                                        <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${pct}%`, background: `linear-gradient(90deg, ${r.color}, ${r.color}bb)`, borderRadius: 3, transition: 'width 0.15s ease' }} />
                                      </div>

                                      <input type="range" min={0} max={r.max} value={val}
                                        onChange={e => {
                                          const newVal = Number(e.target.value);
                                          setVideoRubricScores(prev => ({
                                            ...prev,
                                            [s.id]: { ...prev[s.id], [r.criterion]: newVal }
                                          }));
                                        }}
                                        style={{ width: '100%', accentColor: r.color, cursor: 'pointer', margin: 0 }}
                                      />
                                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 3 }}>
                                        <span style={{ fontSize: 9, color: D.muted }}>0</span>
                                        <span style={{ fontSize: 9, color: pct >= 80 ? '#16a34a' : pct >= 50 ? r.color : '#dc2626', fontWeight: 700 }}>{pct}%</span>
                                        <span style={{ fontSize: 9, color: D.muted }}>{r.max}</span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>

                              {/* Feedback */}
                              <div style={{ marginBottom: 12 }}>
                                <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 6, fontFamily: "'DM Sans', sans-serif" }}>Feedback</label>
                                <textarea value={editVideoData.feedback} onChange={e => setEditVideoData(d => ({ ...d, feedback: e.target.value }))}
                                  placeholder="Comment on delivery, clarity, pacing…" rows={2}
                                  style={{ ...inputStyle, width: '100%', resize: 'none', lineHeight: 1.6 }} />
                              </div>

                              <div style={{ display: 'flex', gap: 8 }}>
                                <Btn onClick={() => saveVideoEdit(s.id)} iconKey="check" color="#16a34a" bg="#f0fdf4" border="#bbf7d0">Save Grade ({total}/100 · {autoGrade})</Btn>
                                <Btn onClick={() => setEditingVideoId(null)} color="#64748b" bg="#f1f5f9" border="#e2e8f0">Cancel</Btn>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })()}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
              {videoSubmittedList.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px', color: D.muted, fontSize: 13, background: D.card, borderRadius: 14, border: `1px solid ${D.border}` }}>No video submissions yet for this section.</div>
              )}
            </div>
          )}

          {/* ── MISSED TAB ── */}
          {assessmentTab === 'missed' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {/* PDF Missing */}
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10, fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Icon d={ICONS.alert} size={13} stroke="#dc2626" /> PDF Not Submitted ({pdfMissed.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {pdfMissed.map((s, i) => (
                    <motion.div key={s.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                      style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '12px 14px', borderRadius: 12, background: D.card, border: '1px solid #fecaca', cursor: 'pointer' }}
                      onClick={() => setSelectedStudent(s)}
                      onMouseEnter={e => e.currentTarget.style.background = dark ? '#450a0a' : '#fef2f2'}
                      onMouseLeave={e => e.currentTarget.style.background = D.card}>
                      <Avatar name={s.name} size={32} gradient="linear-gradient(135deg,#dc2626,#f87171)" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{s.name}</div>
                        <div style={{ fontSize: 11, color: D.muted, marginTop: 1 }}>{s.project}</div>
                      </div>
                      <Badge label="No PDF" bg="#fef2f2" color="#dc2626" border="#fecaca" />
                    </motion.div>
                  ))}
                  {pdfMissed.length === 0 && (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#16a34a', fontSize: 12, background: '#f0fdf4', borderRadius: 12, border: '1px solid #bbf7d0', fontWeight: 600 }}>
                      ✓ All students submitted PDF
                    </div>
                  )}
                </div>
              </div>

              {/* Video Missing */}
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#d97706', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10, fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Icon d={ICONS.video} size={13} stroke="#d97706" /> Video Not Submitted ({videoMissed.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {videoMissed.map((s, i) => (
                    <motion.div key={s.id} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                      style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '12px 14px', borderRadius: 12, background: D.card, border: '1px solid #fde68a', cursor: 'pointer' }}
                      onClick={() => setSelectedStudent(s)}
                      onMouseEnter={e => e.currentTarget.style.background = dark ? '#451a03' : '#fffbeb'}
                      onMouseLeave={e => e.currentTarget.style.background = D.card}>
                      <Avatar name={s.name} size={32} gradient="linear-gradient(135deg,#d97706,#fbbf24)" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{s.name}</div>
                        <div style={{ fontSize: 11, color: D.muted, marginTop: 1 }}>{s.project}</div>
                      </div>
                      <Badge label="No Video" bg="#fffbeb" color="#d97706" border="#fde68a" />
                    </motion.div>
                  ))}
                  {videoMissed.length === 0 && (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#16a34a', fontSize: 12, background: '#f0fdf4', borderRadius: 12, border: '1px solid #bbf7d0', fontWeight: 600 }}>
                      ✓ All students submitted Video
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    // ── CLASS/SECTION SELECTOR VIEW ──
    return (
      <div>
        <PageHeader title="Assessments" subtitle="Select a class and section to view submissions and grade students" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 18 }}>
          {Object.entries(CLASSES).map(([cls, info], i) => (
            <motion.div key={cls} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.09 }}
              style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 18, overflow: 'hidden', boxShadow: dark ? 'none' : '0 2px 12px rgba(0,0,0,0.06)' }}>
              <div style={{ padding: '18px 22px 14px', background: dark ? D.bg : `linear-gradient(135deg, ${info.color}10, ${info.color}05)`, borderBottom: `1px solid ${info.color}20` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 12, background: dark ? '#1e293b' : info.light, border: `1.5px solid ${info.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon d={ICONS.book} size={20} stroke={info.color} />
                  </div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{cls}</div>
                    <div style={{ fontSize: 11, color: D.muted, marginTop: 1 }}>{info.sections.length} sections · {info.students} students</div>
                  </div>
                </div>
              </div>
              <div style={{ padding: '14px 22px 18px' }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: D.muted, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10, fontFamily: "'DM Sans', sans-serif" }}>Select Section</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {info.sections.map(sec => {
                    const allSecs = Object.entries(CLASSES).flatMap(([c, inf]) => inf.sections.map(s => ({ cls: c, sec: s })));
                    const sIdx = allSecs.findIndex(s => s.cls === cls && s.sec === sec);
                    const perSec = Math.ceil(students.length / allSecs.length);
                    const secStudents = students.slice(sIdx * perSec, (sIdx + 1) * perSec);
                    const pdfDone = secStudents.filter(s => s.submittedAt).length;
                    const videoDone = secStudents.filter(s => s.videoSubmitted).length;
                    return (
                      <button key={sec}
                        onClick={() => { setAssessmentClass(cls); setAssessmentSection(sec); setAssessmentTab('pdf'); }}
                        style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '11px 14px', borderRadius: 11, border: `1px solid ${info.color}25`, background: dark ? D.bg : info.light + '80', cursor: 'pointer', width: '100%', textAlign: 'left', transition: 'all 0.15s' }}
                        onMouseEnter={e => { e.currentTarget.style.background = dark ? '#1e3a5f' : info.light; e.currentTarget.style.borderColor = info.color + '60'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = dark ? D.bg : info.light + '80'; e.currentTarget.style.borderColor = info.color + '25'; }}>
                        <div style={{ width: 30, height: 30, borderRadius: 8, background: `${info.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Icon d={ICONS.clipboard} size={14} stroke={info.color} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 12, fontWeight: 700, color: info.color, fontFamily: "'DM Sans', sans-serif" }}>
                            {sec.replace(' Enrichment Centre', '')}
                          </div>
                          <div style={{ fontSize: 10, color: D.muted, marginTop: 2, display: 'flex', gap: 8 }}>
                            <span>📄 {pdfDone}/{secStudents.length} PDF</span>
                            <span>🎬 {videoDone}/{secStudents.length} Video</span>
                          </div>
                        </div>
                        {(pdfDone < secStudents.length || videoDone < secStudents.length) && (
                          <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>
                            {secStudents.length - pdfDone + (secStudents.length - videoDone)} missing
                          </span>
                        )}
                        <Icon d={ICONS.chevron} size={13} stroke={info.color} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  };

  /* ── ASSIGNMENTS ── */
  const renderAssignments = () => (
    <div>
      <PageHeader title="Assignments" subtitle="Create and manage assignment submissions"
        actions={<Btn onClick={() => toast('Assignment creation coming soon!', 'info')} iconKey="plus" color="#2563eb">New Assignment</Btn>} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {assignments.map((a, i) => (
          <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: '18px 20px', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <div style={{ width: 42, height: 42, borderRadius: 11, background: a.status === 'active' ? '#eff6ff' : (dark ? D.bg : '#f1f5f9'), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon d={ICONS.file} size={18} stroke={a.status === 'active' ? '#2563eb' : '#94a3b8'} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{a.title}</div>
                  <Badge label={a.status === 'active' ? 'Active' : 'Draft'} bg={a.status === 'active' ? '#f0fdf4' : (dark ? D.bg : '#f1f5f9')} color={a.status === 'active' ? '#16a34a' : '#94a3b8'} border={a.status === 'active' ? '#bbf7d0' : D.border} />
                </div>
                <div style={{ fontSize: 12, color: D.muted, marginBottom: 10 }}>{a.class} · Due: {a.dueDate} · {a.totalMarks} marks</div>
                {/* Progress bar */}
                <div style={{ height: 6, borderRadius: 3, background: dark ? '#334155' : '#f1f5f9', overflow: 'hidden', marginBottom: 6 }}>
                  <div style={{ height: '100%', width: `${(a.submissions / students.length) * 100}%`, background: '#2563eb', borderRadius: 3 }} />
                </div>
                <div style={{ fontSize: 11, color: D.muted, fontFamily: "'DM Sans', sans-serif" }}>{a.submissions}/{students.length} submissions received</div>
                {a.rubric.length > 0 && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                    {a.rubric.map(r => (
                      <div key={r.criterion} style={{ padding: '4px 10px', borderRadius: 7, background: dark ? '#0f172a' : '#f8fafc', border: `1px solid ${D.divider}`, fontSize: 11, color: D.sub, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>{r.criterion} <span style={{ color: '#94a3b8' }}>/{r.max}</span></div>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Btn onClick={() => toast('Opening assignment editor…', 'info')} iconKey="edit" color="#7c3aed" small>Edit</Btn>
                <Btn onClick={() => { setActiveNav('assessments'); }} iconKey="clipboard" color="#2563eb" small>Grade</Btn>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  /* ── ATTENDANCE ── */
  const renderAttendance = () => {
    const todayAttendance = students.map(s => {
      const rec = s.attendance.find(a => a.date === attendanceDate);
      return { ...s, todayPresent: rec ? rec.present : null };
    });
    const presentCount = todayAttendance.filter(s => s.todayPresent === true).length;
    const absentCount = todayAttendance.filter(s => s.todayPresent === false).length;

    return (
      <div>
        <PageHeader title="Attendance Tracker" subtitle="Mark and review student attendance by session"
          actions={<Btn onClick={() => toast('Attendance saved!', 'success')} iconKey="check" color="#16a34a" bg="#f0fdf4" border="#bbf7d0">Save Attendance</Btn>} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
          <div>
            <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Date</label>
            <input type="date" value={attendanceDate} onChange={e => setAttendanceDate(e.target.value)} style={{ ...inputStyle, width: 160 }} />
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            {[
              { label: 'Present', value: presentCount, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
              { label: 'Absent', value: absentCount, color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
              { label: 'Not Marked', value: students.length - presentCount - absentCount, color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
            ].map(stat => (
              <div key={stat.label} style={{ padding: '8px 16px', borderRadius: 10, background: stat.bg, border: `1px solid ${stat.border}`, display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: 18, fontWeight: 800, color: stat.color, fontFamily: "'DM Sans', sans-serif" }}>{stat.value}</span>
                <span style={{ fontSize: 11, color: stat.color, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, overflow: 'hidden', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 0 }}>
            {todayAttendance.map((s, i) => {
              const overall = Math.round(s.attendance.filter(a => a.present).length / s.attendance.length * 100);
              return (
                <React.Fragment key={s.id}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px', borderBottom: `1px solid ${D.divider}` }}>
                    <Avatar name={s.name} size={32} dark={dark} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>{s.name}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                        <div style={{ height: 4, width: 80, borderRadius: 2, background: dark ? '#334155' : '#f1f5f9', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${overall}%`, background: overall >= 75 ? '#16a34a' : '#dc2626', borderRadius: 2 }} />
                        </div>
                        <span style={{ fontSize: 10, color: overall >= 75 ? '#16a34a' : '#dc2626', fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{overall}%</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {[true, false].map(present => (
                        <button key={String(present)} onClick={() => {
                          setStudents(prev => prev.map(st => st.id === s.id ? { ...st, attendance: st.attendance.map(a => a.date === attendanceDate ? { ...a, present } : a) } : st));
                        }} style={{ padding: '6px 14px', borderRadius: 8, border: `1px solid ${s.todayPresent === present ? (present ? '#bbf7d0' : '#fecaca') : D.border}`, background: s.todayPresent === present ? (present ? '#f0fdf4' : '#fef2f2') : 'transparent', color: s.todayPresent === present ? (present ? '#16a34a' : '#dc2626') : D.muted, fontSize: 11, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", transition: 'all 0.15s' }}>
                          {present ? 'P' : 'A'}
                        </button>
                      ))}
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  /* ── VIDEO REVIEWS ── */
  const renderVideoReviews = () => (
    <div>
      <PageHeader title="Video Presentations" subtitle="Student video submissions — watch, review and grade" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 14 }}>
        {students.filter(s => s.videoSubmitted).map((s, i) => {
          const { grade: gradeLabel, color: gradeColor } = getGrade(s.videoMarks);
          return (
            <motion.div key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, overflow: 'hidden', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
              <div style={{ background: dark ? '#0f172a' : 'linear-gradient(135deg,#ecfeff,#eff6ff)', height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', borderBottom: `1px solid ${D.divider}` }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#0891b2', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(8,145,178,0.3)' }}>
                  <Icon d={ICONS.play} size={16} fill="#fff" stroke="#fff" />
                </div>
                {s.videoMarks !== null && (
                  <div style={{ position: 'absolute', top: 10, right: 10 }}>
                    <span style={{ fontSize: 11, fontWeight: 800, padding: '3px 9px', borderRadius: 20, background: `${gradeColor}20`, color: gradeColor, border: `1px solid ${gradeColor}40` }}>{s.videoMarks}/100 · {gradeLabel}</span>
                  </div>
                )}
              </div>
              <div style={{ padding: '14px 16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 9 }}>
                  <Avatar name={s.name} size={30} gradient="linear-gradient(135deg,#0891b2,#2563eb)" />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif", cursor: 'pointer' }} onClick={() => setSelectedStudent(s)}>{s.name}</div>
                    <div style={{ fontSize: 11, color: D.muted }}>{s.project}</div>
                  </div>
                </div>
                {s.videoFeedback && <div style={{ fontSize: 12, color: D.sub, fontStyle: 'italic', padding: '7px 10px', background: dark ? D.bg : '#f8fafc', borderRadius: 8, marginBottom: 9, lineHeight: 1.5 }}>"{s.videoFeedback}"</div>}
                <div style={{ display: 'flex', gap: 7 }}>
                  <a href={s.videoUrl} target="_blank" rel="noopener noreferrer" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, padding: '7px', borderRadius: 9, border: '1px solid #a5f3fc', background: '#ecfeff', color: '#0891b2', fontSize: 11, fontWeight: 600, textDecoration: 'none', fontFamily: "'DM Sans', sans-serif" }}>
                    <Icon d={ICONS.play} size={11} fill="#0891b2" stroke="#0891b2" /> Watch
                  </a>
                  <button onClick={() => { setAssessmentTab('video'); setActiveNav('assessments'); }} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, padding: '7px', borderRadius: 9, border: '1px solid #bfdbfe', background: dark ? '#1e3a5f' : '#eff6ff', color: '#2563eb', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                    <Icon d={ICONS.star} size={11} stroke="#2563eb" /> Grade
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );

  /* ── CLASSES ── */
  const renderClasses = () => {
    // If a section is selected, show the student detail view
    if (selectedClass && selectedSection) {
      const classInfo = CLASSES[selectedClass];
      // Map sections to student slices
      const allSections = Object.entries(CLASSES).flatMap(([cls, info]) =>
        info.sections.map(sec => ({ cls, sec }))
      );
      const sectionIndex = allSections.findIndex(
        s => s.cls === selectedClass && s.sec === selectedSection
      );
      const perSection = Math.ceil(students.length / allSections.length);
      const sectionStudents = students.slice(
        sectionIndex * perSection,
        (sectionIndex + 1) * perSection
      );
      const avgScore = (() => {
        const sc = sectionStudents.filter(s => s.marks);
        return sc.length ? Math.round(sc.reduce((a, s) => a + s.marks, 0) / sc.length) : 0;
      })();
      const submittedCount = sectionStudents.filter(s => s.submittedAt).length;
      const avgAtt = sectionStudents.length
        ? Math.round(sectionStudents.reduce((a, s) =>
          a + s.attendance.filter(x => x.present).length / s.attendance.length * 100, 0
        ) / sectionStudents.length)
        : 0;

      return (
        <div>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <button
              onClick={() => { setSelectedClass(null); setSelectedSection(null); }}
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
                {selectedClass} — {selectedSection}
              </h1>
              <p style={{ fontSize: 12, color: D.muted, margin: '3px 0 0', fontWeight: 400 }}>
                {sectionStudents.length} students enrolled
              </p>
            </div>
            <div style={{ marginLeft: 'auto' }}>
              <Btn onClick={exportCSV} iconKey="download" color="#16a34a" bg="#f0fdf4" border="#bbf7d0">Export CSV</Btn>
            </div>
          </div>

          {/* Stats strip */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 22 }}>
            {[
              {
                label: 'Total Students', value: sectionStudents.length, icon: (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>), color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe'
              },
              {
                label: 'Avg Score', value: `${avgScore}%`, icon: (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>), color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe'
              },
              {
                label: 'Submissions', value: `${submittedCount}/${sectionStudents.length}`, icon: (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                    <rect x="9" y="3" width="6" height="4" rx="1" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>), color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc'
              },
              {
                label: 'Avg Attendance', value: `${avgAtt}%`, icon: (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={avgAtt >= 75 ? '#16a34a' : '#dc2626'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                    <path d="M9 16l2 2 4-4" />
                  </svg>), color: avgAtt >= 75 ? '#16a34a' : '#dc2626', bg: avgAtt >= 75 ? '#f0fdf4' : '#fef2f2', border: avgAtt >= 75 ? '#bbf7d0' : '#fecaca'
              },
            ].map(stat => (
              <div key={stat.label} style={{
                background: D.card, border: `1px solid ${stat.border}`, borderRadius: 14,
                padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 13,
                boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)'
              }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: dark ? D.bg : stat.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {stat.icon}
                </div>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: stat.color, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.03em', lineHeight: 1 }}>{stat.value}</div>
                  <div style={{ fontSize: 10, color: D.muted, fontWeight: 600, marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{stat.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Student Table */}
          <div style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, overflow: 'hidden', boxShadow: dark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
            <div style={{ padding: '16px 20px', borderBottom: `1px solid ${D.border}`, display: 'flex', alignItems: 'center', gap: 8 }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              <span style={{ fontSize: 13, fontWeight: 700, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>Student Roster</span>
              <span style={{ marginLeft: 4, fontSize: 11, padding: '2px 8px', borderRadius: 20, background: dark ? '#1e3a5f' : '#eff6ff', color: '#2563eb', fontWeight: 700 }}>{sectionStudents.length}</span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: "'DM Sans', sans-serif" }}>
                <thead>
                  <tr style={{ background: dark ? D.bg : '#f8fafc', borderBottom: `1px solid ${D.border}` }}>
                    {['#', 'Student', 'Email', 'Project', 'PDF Score', 'Video Score', 'Attendance', 'Status', ''].map(h => (
                      <th key={h} style={{ padding: '11px 16px', fontSize: 10, fontWeight: 700, color: D.muted, textAlign: 'left', letterSpacing: '0.07em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sectionStudents.map((s, i) => {
                    const { grade: g, color: gc } = getGrade(s.marks);
                    const { grade: vg, color: vgc } = getGrade(s.videoMarks);
                    const att = Math.round(s.attendance.filter(a => a.present).length / s.attendance.length * 100);
                    return (
                      <motion.tr key={s.id}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                        style={{ borderBottom: `1px solid ${D.divider}`, cursor: 'pointer', transition: 'background 0.12s', opacity: s.active ? 1 : 0.55 }}
                        onMouseEnter={e => e.currentTarget.style.background = D.hover}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <td style={{ padding: '12px 16px', fontSize: 12, color: D.muted, fontWeight: 600 }}>{i + 1}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <Avatar name={s.name} size={32} dark={dark} />
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 700, color: D.text, cursor: 'pointer' }}
                                onClick={() => setSelectedStudent(s)}>{s.name}</div>
                              <div style={{ fontSize: 10, color: D.muted, marginTop: 1 }}>{s.email}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: 11, color: D.sub }}>{s.email}</td>
                        <td style={{ padding: '12px 16px', fontSize: 11, color: D.sub, maxWidth: 140, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.project}</td>
                        <td style={{ padding: '12px 16px' }}>
                          {s.marks
                            ? <span style={{ fontSize: 13, fontWeight: 800, color: gc }}>{s.marks}<span style={{ fontSize: 10, color: D.muted, fontWeight: 400 }}>/100 · {g}</span></span>
                            : <span style={{ color: D.muted }}>—</span>}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          {s.videoMarks
                            ? <span style={{ fontSize: 13, fontWeight: 800, color: vgc }}>{s.videoMarks}<span style={{ fontSize: 10, color: D.muted, fontWeight: 400 }}>/100 · {vg}</span></span>
                            : <span style={{ color: D.muted }}>—</span>}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                            <div style={{ height: 5, width: 64, borderRadius: 3, background: dark ? '#334155' : '#e2e8f0', overflow: 'hidden' }}>
                              <div style={{ height: '100%', width: `${att}%`, background: att >= 75 ? '#16a34a' : '#dc2626', borderRadius: 3 }} />
                            </div>
                            <span style={{ fontSize: 11, fontWeight: 700, color: att >= 75 ? '#16a34a' : '#dc2626' }}>{att}%</span>
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{
                            fontSize: 10, fontWeight: 700, padding: '3px 9px', borderRadius: 20,
                            background: s.active ? '#f0fdf4' : '#fef2f2',
                            color: s.active ? '#16a34a' : '#dc2626',
                            border: `1px solid ${s.active ? '#bbf7d0' : '#fecaca'}`,
                            textTransform: 'uppercase', letterSpacing: '0.04em'
                          }}>{s.active ? 'Active' : 'Inactive'}</span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <button onClick={() => setSelectedStudent(s)}
                            style={{ width: 28, height: 28, borderRadius: 8, border: `1px solid ${D.border}`, background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.muted, transition: 'all 0.15s' }}
                            onMouseEnter={e => { e.currentTarget.style.background = dark ? '#1e3a5f' : '#eff6ff'; e.currentTarget.style.borderColor = '#bfdbfe'; e.currentTarget.style.color = '#2563eb'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = D.border; e.currentTarget.style.color = D.muted; }}>
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
                            </svg>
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
    }

    // ── CLASS CARDS VIEW ──
    return (
      <div>
        <PageHeader title="My Classes" subtitle="Assigned classes — click a section to view its students" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 18 }}>
          {Object.entries(CLASSES).map(([cls, info], i) => {
            const allSections = Object.entries(CLASSES).flatMap(([c, inf]) => inf.sections.map(s => ({ cls: c, sec: s })));
            const classStudents = students.slice(0, Math.ceil(students.length * (info.students / 53)));
            const graded = classStudents.filter(s => s.marks);
            const avg = graded.length ? Math.round(graded.reduce((a, s) => a + s.marks, 0) / graded.length) : 0;
            const { grade: avgG, color: avgGc } = getGrade(avg);

            return (
              <motion.div key={cls} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.09 }}
                style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 18, overflow: 'hidden', boxShadow: dark ? 'none' : '0 2px 12px rgba(0,0,0,0.06)' }}>

                {/* Card Header */}
                <div style={{ padding: '20px 22px 16px', background: dark ? D.bg : `linear-gradient(135deg, ${info.color}10, ${info.color}05)`, borderBottom: `1px solid ${info.color}20` }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 13 }}>
                    <div style={{ width: 46, height: 46, borderRadius: 13, background: dark ? '#1e293b' : info.light, border: `1.5px solid ${info.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={info.color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                      </svg>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 17, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.02em' }}>{cls}</div>
                      <div style={{ fontSize: 11, color: D.muted, marginTop: 2 }}>{info.students} students enrolled · {info.sections.length} sections</div>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 800, padding: '4px 10px', borderRadius: 8, background: `${avgGc}15`, color: avgGc, border: `1px solid ${avgGc}30` }}>{avgG}</span>
                  </div>

                  {/* Mini stats */}
                  <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                    {[
                      { label: 'Avg Score', value: `${avg}%`, color: avgGc },
                      { label: 'Submissions', value: `${classStudents.filter(s => s.submittedAt).length}`, color: info.color },
                      { label: 'Active', value: `${classStudents.filter(s => s.active).length}`, color: '#16a34a' },
                    ].map(stat => (
                      <div key={stat.label} style={{ flex: 1, padding: '8px 10px', borderRadius: 10, background: dark ? D.card : '#fff', border: `1px solid ${dark ? D.border : info.color + '20'}`, textAlign: 'center' }}>
                        <div style={{ fontSize: 14, fontWeight: 800, color: stat.color, fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>{stat.value}</div>
                        <div style={{ fontSize: 9, color: D.muted, fontWeight: 600, marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{stat.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sections */}
                <div style={{ padding: '16px 22px 20px' }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: D.muted, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10, fontFamily: "'DM Sans', sans-serif" }}>Sections</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {info.sections.map(sec => {
                      const allSecs = Object.entries(CLASSES).flatMap(([c, inf]) => inf.sections.map(s => ({ cls: c, sec: s })));
                      const sIdx = allSecs.findIndex(s => s.cls === cls && s.sec === sec);
                      const perSec = Math.ceil(students.length / allSecs.length);
                      const secStudents = students.slice(sIdx * perSec, (sIdx + 1) * perSec);
                      const secAtt = secStudents.length
                        ? Math.round(secStudents.reduce((a, s) => a + s.attendance.filter(x => x.present).length / s.attendance.length * 100, 0) / secStudents.length)
                        : 0;

                      return (
                        <button key={sec}
                          onClick={() => { setSelectedClass(cls); setSelectedSection(sec); }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px',
                            borderRadius: 11, border: `1px solid ${dark ? D.border : info.color + '25'}`,
                            background: dark ? D.bg : info.light + '80',
                            cursor: 'pointer', width: '100%', textAlign: 'left', transition: 'all 0.15s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = dark ? '#1e3a5f' : info.light; e.currentTarget.style.borderColor = info.color + '60'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = dark ? D.bg : info.light + '80'; e.currentTarget.style.borderColor = dark ? D.border : info.color + '25'; }}
                        >
                          {/* Section icon */}
                          <div style={{ width: 32, height: 32, borderRadius: 9, background: `${info.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={info.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                              <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                            </svg>
                          </div>

                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 700, color: info.color, fontFamily: "'DM Sans', sans-serif" }}>{sec}</div>
                            <div style={{ fontSize: 10, color: D.muted, marginTop: 1 }}>{secStudents.length} students · {secAtt}% avg attendance</div>
                          </div>

                          {/* Attendance pill */}
                          <span style={{
                            fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6,
                            background: secAtt >= 75 ? '#f0fdf4' : '#fef2f2',
                            color: secAtt >= 75 ? '#16a34a' : '#dc2626',
                            border: `1px solid ${secAtt >= 75 ? '#bbf7d0' : '#fecaca'}`
                          }}>{secAtt}%</span>

                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={info.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 18l6-6-6-6" />
                          </svg>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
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
  const renderTasks = () => (
    <div>
      <PageHeader title="Assigned Tasks" subtitle="Track your pending and completed responsibilities"
        actions={<Btn onClick={() => setShowAddTask(t => !t)} iconKey="plus" color="#2563eb">Add Task</Btn>} />

      {showAddTask && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} style={{ background: D.card, border: `1px solid ${D.border}`, borderRadius: 14, padding: '16px 18px', marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={{ flex: 1, minWidth: 220 }}>
              <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Task</label>
              <input value={newTask} onChange={e => setNewTask(e.target.value)} placeholder="Describe the task…" style={{ ...inputStyle, width: '100%' }} />
            </div>
            <div>
              <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Due Date</label>
              <input type="date" value={newTaskDue} onChange={e => setNewTaskDue(e.target.value)} style={{ ...inputStyle, width: 150 }} />
            </div>
            <div>
              <label style={{ fontSize: 10, color: D.muted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', display: 'block', marginBottom: 5, fontFamily: "'DM Sans', sans-serif" }}>Priority</label>
              <select value={newTaskPriority} onChange={e => setNewTaskPriority(e.target.value)} style={{ ...inputStyle, width: 110 }}>
                {['high', 'medium', 'low'].map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
            <Btn onClick={addTask} color="#16a34a" bg="#f0fdf4" border="#bbf7d0" iconKey="check">Add</Btn>
            <Btn onClick={() => setShowAddTask(false)} color="#64748b" bg="#f1f5f9" border="#e2e8f0">Cancel</Btn>
          </div>
        </motion.div>
      )}

      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        {[
          { label: 'Pending', value: tasks.filter(t => !t.done).length, color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
          { label: 'Completed', value: tasks.filter(t => t.done).length, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
        ].map(stat => (
          <div key={stat.label} style={{ padding: '10px 18px', borderRadius: 11, background: stat.bg, border: `1px solid ${stat.border}`, display: 'flex', alignItems: 'center', gap: 9 }}>
            <span style={{ fontSize: 20, fontWeight: 800, color: stat.color, fontFamily: "'DM Sans', sans-serif" }}>{stat.value}</span>
            <span style={{ fontSize: 12, color: stat.color, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>{stat.label}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {tasks.map((t, i) => {
          const pc = PRIORITY_COLORS[t.priority];
          return (
            <motion.div key={t.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '13px 17px', borderRadius: 12, background: D.card, border: `1px solid ${D.border}`, opacity: t.done ? 0.55 : 1, transition: 'opacity 0.2s', boxShadow: dark ? 'none' : '0 1px 3px rgba(0,0,0,0.04)' }}>
              <button onClick={() => toggleTask(t.id)} style={{ width: 21, height: 21, borderRadius: 6, border: `2px solid ${t.done ? '#16a34a' : D.border}`, background: t.done ? '#16a34a' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, transition: 'all 0.2s' }}>
                {t.done && <Icon d={ICONS.check} size={10} stroke="#fff" />}
              </button>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: t.done ? D.muted : D.text, textDecoration: t.done ? 'line-through' : 'none', fontFamily: "'DM Sans', sans-serif" }}>{t.task}</div>
                <div style={{ fontSize: 11, color: D.muted, marginTop: 3 }}>Due: {t.due}</div>
              </div>
              <Badge label={pc.label} {...pc} />
              <button onClick={() => { setTasks(p => p.filter(x => x.id !== t.id)); toast('Task deleted', 'error'); }} style={{ width: 26, height: 26, borderRadius: 7, border: '1px solid #fecaca', background: dark ? '#450a0a' : '#fef2f2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#dc2626' }}>
                <Icon d={ICONS.trash} size={11} stroke="currentColor" />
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

    const requestUnlock = async (cls, sec, projectId) => {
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
        const res = await API.teacher.requestUnlock(projectId, cls, "Need this project for current lesson")
        const json = await res.json();
        if (!json.success) throw new Error(json.message || 'Failed to send unlock request');

        // Save the request ID to the project state so we can reject it later via the Content Manager API
        setApiProjects(prev => prev.map(p => p.id === projectId ? { ...p, unlockRequestId: json.data?.id } : p));

        // Add to content manager messages (Mock UI local flow)
        const proj = apiProjects.find(p => p.id === projectId) || (projectsData[cls]?.[sec]?.locked.find(p => p.id === projectId));
        setContentMessages(prev => [{
          id: Date.now(),
          from: 'Ms. Priya Kapoor',
          role: 'trainer',
          subject: `Unlock Request: ${proj?.title || 'Project'}`,
          body: `I would like to request unlock of the project "${proj?.title || 'Project'}" for ${cls} — ${sec}. This project looks highly relevant and engaging for our current batch. Please review and approve.`,
          date: new Date().toLocaleDateString('en-IN'),
          read: true,
          reply: '',
          unlockMeta: { projectId, cls, sec, projectTitle: proj?.title },
        }, ...prev]);
        toast('Unlock request sent to Content Manager!', 'info');
      // AFTER
} catch (err) {
  const msg = err.message || '';
  if (msg.toLowerCase().includes('already unlocked')) {
    // Project is already approved on server — treat as approved locally
    setApiProjects(prev => prev.map(p => p.id === projectId 
      ? { ...p, unlockStatus: 'approved', status: 'ACTIVE', dueDate: '2025-05-01', studentsAssigned: 0, completedBy: 0 } 
      : p
    ));
    toast('Project already approved — moved to Active!', 'success');
  } else {
    toast(msg || 'Failed to send request', 'error');
    setApiProjects(prev => prev.map(p => p.id === projectId ? { ...p, unlockStatus: null } : p));
  }
}
  };

    const approveUnlock = async (projectId, cls, sec) => {
      setApiProjects(prev => prev.map(p => p.id === projectId ? { ...p, unlockStatus: 'approved', status: 'ACTIVE', dueDate: '2025-05-01', studentsAssigned: 0, completedBy: 0 } : p));
      setProjectsData(prev => {
        const updated = JSON.parse(JSON.stringify(prev));
        if (updated[cls]?.[sec]) {
          const lockedArr = updated[cls][sec].locked;
          const idx = lockedArr.findIndex(p => p.id === projectId);
          if (idx !== -1) {
            const [proj] = lockedArr.splice(idx, 1);
            proj.unlockStatus = 'approved';
            proj.dueDate = '2025-05-01';
            proj.studentsAssigned = 0;
            proj.completedBy = 0;
            updated[cls][sec].active.push(proj);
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
      // Map API projects to active/locked/completed buckets
      const sectionData = {
        active: apiProjects.filter(p => p.status === 'ACTIVE' || (p.isUnlocked && p.status !== 'LOCKED')),
        completed: apiProjects.filter(p => p.status === 'COMPLETED'),
        locked: apiProjects.filter(p => p.status === 'LOCKED'),
      };

      if (apiProjectsLoading) return (
        <div style={{ textAlign: 'center', padding: '48px', color: D.muted, fontSize: 13 }}>
          Loading projects…
        </div>
      );
      const tabs = [
        { id: 'active', label: 'Active', count: sectionData.active.length, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', icon: 'M5 3l14 9-14 9V3z' },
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
        const completionPct = type === 'active' && project.studentsAssigned > 0
          ? Math.round((project.completedBy / project.studentsAssigned) * 100) : 0;

        return (
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            style={{
              background: D.card,
              border: `1.5px solid ${type === 'active' ? '#bbf7d0' : type === 'completed' ? '#bfdbfe' : (dark ? D.border : '#e2e8f0')}`,
              borderRadius: 16, overflow: 'hidden',
              boxShadow: dark ? 'none' : `0 2px 12px rgba(0,0,0,0.05)`,
              opacity: type === 'locked' && !project.unlockStatus ? 0.92 : 1,
            }}>

            {/* Card top accent bar */}
            <div style={{ height: 4, background: type === 'active' ? 'linear-gradient(90deg,#16a34a,#22c55e)' : type === 'completed' ? 'linear-gradient(90deg,#2563eb,#7c3aed)' : 'linear-gradient(90deg,#7c3aed,#a855f7)' }} />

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
                  <div style={{ fontSize: 18, fontWeight: 800, color: D.text, fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>{project.estimatedHours || 0}</div>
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
                      <div style={{ fontSize: 12, fontWeight: 800, color: '#16a34a', fontFamily: "'DM Sans', sans-serif" }}>{project.completedBy || 0}/{project.studentsAssigned || 0}</div>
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
                      <div style={{ fontSize: 12, fontWeight: 800, color: '#16a34a', fontFamily: "'DM Sans', sans-serif" }}>{project.completedBy || 0}/{project.studentsAssigned || 0}</div>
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
              {type === 'active' && project.studentsAssigned > 0 && (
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
                    <button style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", boxShadow: '0 2px 10px rgba(22,163,74,0.25)' }}>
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
                {type === 'locked' && (
                  <>
                    {!project.unlockStatus && project.latestUnlockRequest?.status !== 'APPROVED' && (
                      <button
                        onClick={() => requestUnlock(projectClass, projectSection, project.id)}
                        style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '10px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", boxShadow: '0 2px 12px rgba(124,58,237,0.3)' }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 9.9-1" /></svg>
                        Request to Unlock
                      </button>
                    )}


                    {/* Add this new block after the !project.unlockStatus block */}
{!project.unlockStatus && project.latestUnlockRequest?.status === 'APPROVED' && (
  <button
    onClick={() => {
      // Move it to active locally since API already approved it
      setApiProjects(prev => prev.map(p => p.id === project.id 
        ? { ...p, unlockStatus: 'approved', status: 'ACTIVE', dueDate: '2025-05-01', studentsAssigned: 0, completedBy: 0 } 
        : p
      ));
      toast('Project is already approved! Activated.', 'success');
    }}
    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '10px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
    Activate (Already Approved)
  </button>
)}
                    {project.unlockStatus === 'pending' && (
                      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '10px', borderRadius: 10, border: '1px solid #fde68a', background: '#fffbeb', color: '#d97706', fontSize: 12, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                        Awaiting Approval
                      </div>
                    )}
                    {project.unlockStatus === 'approved' && (
                      <button onClick={() => { toast('Project activated for this section!', 'success'); }} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '10px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                        Activate Project
                      </button>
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
                {sectionData.active.length} active · {sectionData.completed.length} completed · {sectionData.locked.length} locked
              </p>
            </div>
          </div>

          {/* Tab switcher */}
          <div style={{ display: 'flex', gap: 0, marginBottom: 24, background: dark ? D.bg : '#f1f5f9', borderRadius: 14, padding: 5, width: 'fit-content' }}>
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setProjectTab(tab.id)}
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 10, border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 700, transition: 'all 0.18s', background: projectTab === tab.id ? D.card : 'transparent', color: projectTab === tab.id ? tab.color : D.muted, boxShadow: projectTab === tab.id ? '0 1px 6px rgba(0,0,0,0.1)' : 'none' }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d={tab.icon} />
                </svg>
                {tab.label}
                <span style={{ fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 20, background: projectTab === tab.id ? tab.bg : (dark ? '#334155' : '#e2e8f0'), color: projectTab === tab.id ? tab.color : D.muted, border: projectTab === tab.id ? `1px solid ${tab.border}` : 'none' }}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Content Manager approval banner — shows in locked tab */}
          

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
    // ── CLASS / SECTION SELECTOR ──
    return (
      <div>
        <PageHeader title="Projects" subtitle="Select a class to view its assigned projects" />
        {apiClasses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px', color: D.muted, fontSize: 13 }}>
            Loading classes…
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
              const studentCount = cls.students?.length ?? 0;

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
                      <div style={{ flex: 1, padding: '8px 10px', borderRadius: 10, background: dark ? D.bg : '#f8fafc', border: `1px solid ${D.divider}`, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 11, color: D.muted, fontWeight: 500 }}>Click to view projects →</span>
                      </div>
                    </div>

                    {/* CTA button */}
                    <button
                      onClick={async () => {
                        setProjectClass(cls.id);
                        setProjectSection(cls.name);
                        setApiProjectsLoading(true);
                        try {
                          const res = await API.teacher.getClassProjects(cls.id);
                          const json = await res.json();
                          if (json.success) setApiProjects(json.data.projects || []);
                        } catch { console.error('Failed to load projects'); }
                        finally { setApiProjectsLoading(false); }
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



  const RENDER = {
    overview: renderOverview, analytics: renderAnalytics, instructions: renderInstructions,
    schedule: renderSchedule, assessments: renderAssessments, assignments: renderAssignments,
    attendance: renderAttendance, video: renderVideoReviews, classes: renderClasses,
    projects: renderProjects,
    resources: renderResources, communicate: renderCommunicate, tasks: renderTasks,
    ai_quiz: renderAiQuiz,
    gdrive: renderGdrive,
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
                // style={{ top: '50%', left: '50%', marginTop: -3, marginLeft: -3 }}
                animate={{ x: [6, -6, 6], y: [-6, 6, -6] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
              />
              <motion.div
                style={{ position: 'absolute', width: 4, height: 4, borderRadius: '50%', background: '#22d3ee', top: '50%', left: '50%', marginTop: -2, marginLeft: -2 }}
                // style={{ top: '50%', left: '50%', marginTop: -2, marginLeft: -2 }}
                animate={{ x: [-5, 5, -5], y: [5, -5, 5] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
              />
            </div>

            {/* Shimmer text */}
            {/* <motion.span
              className="text-xl font-bold tracking-tight select-none"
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
            </motion.span> */}
          </div>
          <div style={{ fontSize: 11, color: D.muted, fontWeight: 500 }}>{new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</div>
          <div style={{ width: 1, height: 18, background: D.border }} />

          {/* Dark mode */}
          <button onClick={() => setDark(d => !d)} style={{ width: 34, height: 34, borderRadius: 9, border: `1px solid ${D.border}`, background: D.card, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: D.sub, transition: 'all 0.2s' }}>
            <Icon d={dark ? ICONS.sun : ICONS.moon} size={14} stroke="currentColor" />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 11px', borderRadius: 9, background: D.card, border: `1px solid ${D.border}` }}>
            <Avatar name="P" size={22} dark={dark} />
            <span style={{ fontSize: 12, fontWeight: 600, color: D.text, fontFamily: "'DM Sans', sans-serif" }}>Ms. Priya Kapoor</span>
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
      </AnimatePresence>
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
