import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import ToastContainer from './components/Toast/Toast';
import './App.css';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import CandidateLayout from './layouts/CandidateLayout';
import EmployerLayout from './layouts/EmployerLayout';
import AdminLayout from './layouts/AdminLayout';

// Public pages
import HomePage from './pages/public/HomePage';
import JobsPage from './pages/public/JobsPage';
import JobDetailPage from './pages/public/JobDetailPage';
import CompaniesPage from './pages/public/CompaniesPage';
import CompanyDetailPage from './pages/public/CompanyDetailPage';
import CareerResourcesPage from './pages/public/CareerResourcesPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';

// Auth pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Candidate pages
import CandidateDashboard from './pages/candidate/CandidateDashboard';
import ApplicationsPage from './pages/candidate/ApplicationsPage';
import SavedJobsPage from './pages/candidate/SavedJobsPage';
import ProfilePage from './pages/candidate/ProfilePage';
import ResumeBuilderPage from './pages/candidate/ResumeBuilderPage';
import NotificationsPage from './pages/candidate/NotificationsPage';

// Employer pages
import EmployerDashboard from './pages/employer/EmployerDashboard';
import EmployerJobsPage from './pages/employer/EmployerJobsPage';
import PostJobPage from './pages/employer/PostJobPage';
import ApplicantsPage from './pages/employer/ApplicantsPage';
import InterviewsPage from './pages/employer/InterviewsPage';
import EmployerProfilePage from './pages/employer/EmployerProfilePage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminJobsPage from './pages/admin/AdminJobsPage';
import AdminCompaniesPage from './pages/admin/AdminCompaniesPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminApplicationsPage from './pages/admin/AdminApplicationsPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import AdminEmployerApprovalsPage from './pages/admin/AdminEmployerApprovalsPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* ── Public ── */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/jobs/:id" element={<JobDetailPage />} />
            <Route path="/companies" element={<CompaniesPage />} />
            <Route path="/companies/:id" element={<CompanyDetailPage />} />
            <Route path="/career-resources" element={<CareerResourcesPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Route>

          {/* ── Auth ── */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* ── Candidate ── */}
          <Route element={<CandidateLayout />}>
            <Route path="/candidate/dashboard" element={<CandidateDashboard />} />
            <Route path="/candidate/applications" element={<ApplicationsPage />} />
            <Route path="/candidate/saved-jobs" element={<SavedJobsPage />} />
            <Route path="/candidate/profile" element={<ProfilePage />} />
            <Route path="/candidate/resume" element={<ResumeBuilderPage />} />
            <Route path="/candidate/notifications" element={<NotificationsPage />} />
          </Route>

          {/* ── Employer ── */}
          <Route element={<EmployerLayout />}>
            <Route path="/employer/dashboard" element={<EmployerDashboard />} />
            <Route path="/employer/jobs" element={<EmployerJobsPage />} />
            <Route path="/employer/jobs/create" element={<PostJobPage />} />
            <Route path="/employer/applicants" element={<ApplicantsPage />} />
            <Route path="/employer/interviews" element={<InterviewsPage />} />
            <Route path="/employer/profile" element={<EmployerProfilePage />} />
          </Route>

          {/* ── Admin ── */}
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/approvals" element={<AdminEmployerApprovalsPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/jobs" element={<AdminJobsPage />} />
            <Route path="/admin/companies" element={<AdminCompaniesPage />} />
            <Route path="/admin/categories" element={<AdminCategoriesPage />} />
            <Route path="/admin/applications" element={<AdminApplicationsPage />} />
            <Route path="/admin/reports" element={<AdminReportsPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
          </Route>

          {/* ── Fallback ── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
}
