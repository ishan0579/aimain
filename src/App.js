import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Toaster } from 'sonner';
import WelcomePage from './pages/WelcomePage';
import EnhancedStudentLayout from './components/EnhancedStudentLayout';
import AIJourneyPage from './pages/AIJourneyPage';
import MyProjectsPage from './pages/MyProjectsPage';
import CurrentProjectPage from './pages/CurrentProjectPage';
import ProgressPage from './pages/ProgressPage';
import AchievementsPage from './pages/AchievementsPage';
import NotificationsPage from './pages/NotificationsPage';
import SettingsPage from './pages/SettingsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import ProfilePage from './pages/ProfilePage';
import AssessmentsPage from './pages/AssessmentsPage';
import AdminDashboard from './pages/AdminDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentOnboarding from './components/StudentOnboarding';
import '@/App.css';
import VideosPage from './pages/VideosPage';
import UploadedPdfsPage from './pages/UploadedPdfsPage';
import FeedbackPage from './pages/FeedbackPage';
import TestAssessmentsPage from './pages/TestAssessmentsPage';


// document.addEventListener('contextmenu', (e) => e.preventDefault());

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-950">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role) && !allowedRoles.includes(user.role?.toLowerCase())) return <Navigate to="/" replace />;

  return children;
};

// Handles the onboarding gate for new students
const OnboardingRoute = () => {
  const { user, completeOnboarding, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-950">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Not logged in → back to welcome
  if (!user) return <Navigate to="/" replace />;

  // // Not a student or already done onboarding → go to dashboard
  // if (user.role !== 'student' || !user.isNewUser) {
  //   return <Navigate to="/student/dashboard" replace />;
  // }

  return (
    <StudentOnboarding
      onComplete={(profile) => {
        completeOnboarding(profile);
        // Force a page navigation so App re-evaluates user state
        window.location.href = '/aicockpit/student/dashboard';
      }}
    />
  );
};

function AppContent() {
  const { user } = useAuth();

  // Decide where to send a logged-in user hitting "/"
  const getDefaultRedirect = () => {
    if (!user) return <WelcomePage />;
    if (user.role === 'student' && user.isNewUser) return <Navigate to="/onboarding" replace />;
    return <Navigate to={`/${user.role}/dashboard`} replace />;
  };

  return (
    <div className="App">
      <Toaster position="top-right" richColors />
      <Routes>
        {/* Welcome / login page */}
        <Route path="/" element={getDefaultRedirect()} />

        {/* Onboarding — new students only */}
        <Route path="/onboarding" element={<OnboardingRoute />} />

        {/* Student Routes */}
        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <EnhancedStudentLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<AIJourneyPage />} />
          <Route path="projects" element={<MyProjectsPage />} />
          <Route path="current-project" element={<CurrentProjectPage />} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="achievements" element={<AchievementsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="assessments" element={<AssessmentsPage />} />
          <Route path="project/:projectId" element={<ProjectDetailPage />} />
          <Route path="videospage" element={<VideosPage />} />
          <Route path="uploadedpdfspage" element={<UploadedPdfsPage />} />
          <Route path="feedback" element={<FeedbackPage />} />
          <Route path="testassessments" element={<TestAssessmentsPage />} />
        </Route>

        {/* Teacher Routes */}
        <Route
          path="/teacher/dashboard"
          element={
            <ProtectedRoute allowedRoles={['teacher']}>
              <TeacherDashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter basename="/aicockpit">
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;