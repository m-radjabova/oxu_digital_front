import CalendarPage from './pages/CalendarPage'
import { Suspense, lazy, useEffect } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import AuthProvider from './components/providers/AuthProvider'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './components/layout/AppLayout'
import HomeRedirect from './components/HomeRedirect'
import PageLoader from './components/PageLoader'
import useToast from './hooks/useToast'
import { API_ERROR_EVENT, type ApiErrorNotification } from './lib/api'

const ScientificMentorshipPage = lazy(() => import('./pages/scientific/MentorshipPage'))
const ScientificOverviewPage = lazy(() => import('./pages/scientific/OverviewPage'))
const ScientificBonusesPage = lazy(() => import('./pages/scientific/BonusesPage'))
const StudentResourcesPage = lazy(() => import('./pages/student/ResourcesPage'))
const NbPage = lazy(() => import('./pages/NbPage'))
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'))
const MentorshipAdminPage = lazy(() => import('./pages/admin/MentorshipAdminPage'))
const MentorshipPage = lazy(() => import('./pages/teacher/MentorshipPage'))
const SocialSubmissionsPage = lazy(() => import('./pages/SocialSubmissionsPage'))
const SalaryPage = lazy(() => import('./pages/teacher/SalaryPage'))
const OpenLessonsPage = lazy(() => import('./pages/OpenLessonsPage'))
const LoginPage = lazy(() => import('./pages/auth/LoginPage'))
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'))
const StatusPage = lazy(() => import('./pages/StatusPage'))
const AdminOverviewPage = lazy(() => import('./pages/admin/OverviewPage'))
const AdminDashboardPage = lazy(() => import('./pages/admin/DashboardPage'))
const AccountsPage = lazy(() => import('./pages/admin/AccountsPage'))
const GroupsPage = lazy(() => import('./pages/admin/GroupsPage'))
const SubjectsPage = lazy(() => import('./pages/admin/SubjectsPage'))
const AcademicPositionsPage = lazy(() => import('./pages/admin/AcademicPositionsPage'))
const AcademicLoadPage = lazy(() => import('./pages/admin/AcademicLoadPage'))
const StructurePage = lazy(() => import('./pages/admin/StructurePage'))
const BuildingsPage = lazy(() => import('./pages/admin/BuildingsPage'))
const ResearchDocumentsPage = lazy(() => import('./pages/teacher/ResearchDocumentsPage'))
const ResearchRatingPage = lazy(() => import('./pages/teacher/ResearchRatingPage'))
const ResearchReviewPage = lazy(() => import('./pages/admin/ResearchReviewPage'))
const DocumentsPage = lazy(() => import('./pages/teacher/DocumentsPage'))
const DepartmentLimitsPage = lazy(() => import('./pages/department/DepartmentLimitsPage'))
const DepartmentStaffPage = lazy(() => import('./pages/department/DepartmentStaffPage'))
const DepartmentDashboard = lazy(() => import('./pages/department/DepartmentDashboard'))
const TeacherWorkloadPage = lazy(() => import('./pages/teacher/WorkloadPage'))
const TeacherOverviewPage = lazy(() => import('./pages/teacher/OverviewPage'))
const TeacherDashboardPage = lazy(() => import('./pages/teacher/DashboardPage'))
const StudentOverviewPage = lazy(() => import('./pages/student/OverviewPage'))
const StudentDashboardPage = lazy(() => import('./pages/student/DashboardPage'))
const StudentAttendancePage = lazy(() => import('./pages/student/AttendancePage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const AttendancePage = lazy(() => import('./pages/teacher/AttendancePage'))
const AvailabilityPage = lazy(() => import('./pages/teacher/AvailabilityPage'))

function ApiErrorHandler() {
  const navigate = useNavigate()
  const toast = useToast()

  useEffect(() => {
    const handleApiError = (event: Event) => {
      const { message, route } = (event as CustomEvent<ApiErrorNotification>).detail
      const title = route === '/401'
        ? 'Qayta kirish kerak'
        : route === '/403'
          ? 'Bu sahifa yopiq'
          : route === '/500'
            ? 'Hozircha bajarib bo‘lmadi'
            : 'Ma’lumotni tekshiring'
      toast.error(message, title)
      if (route) navigate(route, { replace: true })
    }

    window.addEventListener(API_ERROR_EVENT, handleApiError)
    return () => window.removeEventListener(API_ERROR_EVENT, handleApiError)
  }, [navigate, toast])

  return null
}

export default function App() {
  return (
    <AuthProvider>
      <ApiErrorHandler />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/401" element={<StatusPage status={401} />} />
          <Route path="/403" element={<StatusPage status={403} />} />
          <Route path="/500" element={<StatusPage status={500} />} />
          <Route path="/" element={<HomeRedirect />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<ProtectedRoute roles={['admin']} />}>
              <Route element={<AppLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<AdminOverviewPage />} />
                <Route path="calendar" element={<CalendarPage />} />
                <Route path="schedule" element={<Navigate to="groups" replace />} />
                <Route path="schedule/:view" element={<AdminDashboardPage />} />
                <Route path="nb" element={<NbPage />} />
                <Route path="accounts" element={<AccountsPage />} />
                <Route path="groups" element={<GroupsPage />} />
                <Route path="mentorship" element={<MentorshipAdminPage />} />
                <Route path="subjects" element={<SubjectsPage />} />
                <Route path="academic-load" element={<AcademicLoadPage />} />
                <Route path="academic-positions" element={<AcademicPositionsPage />} />
                <Route path="structure" element={<StructurePage />} />
                <Route path="buildings" element={<BuildingsPage />} />
                <Route path="rooms" element={<Navigate to="/admin/buildings" replace />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="profile" element={<ProfilePage />} />
              </Route>
            </Route>
            <Route path="/scientific_department" element={<ProtectedRoute roles={['scientific_department']} />}><Route element={<AppLayout />}><Route index element={<Navigate to="dashboard" replace />} /><Route path="dashboard" element={<ScientificOverviewPage />} /><Route path="bonuses" element={<ScientificBonusesPage view="dashboard" />} /><Route path="bonuses/table" element={<ScientificBonusesPage view="table" />} /><Route path="research" element={<ResearchReviewPage />} /><Route path="open-lessons" element={<OpenLessonsPage admin />} /><Route path="social-submissions" element={<SocialSubmissionsPage review />} /><Route path="mentorship" element={<ScientificMentorshipPage />} /><Route path="mentorship/assignments" element={<MentorshipAdminPage />} /><Route path="profile" element={<ProfilePage />} /><Route path="notifications" element={<NotificationsPage />} /></Route></Route>
            <Route path="/department_head" element={<ProtectedRoute roles={['department_head']} />}>
              <Route element={<AppLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<DepartmentDashboard />} />
                <Route path="limits" element={<DepartmentLimitsPage />} />
                <Route path="salary" element={<SalaryPage />} />
                <Route path="penalties" element={<SalaryPage view="penalties" />} />
                <Route path="nb" element={<NbPage />} />
                <Route path="staff" element={<DepartmentStaffPage />} />
                <Route path="calendar" element={<CalendarPage />} />
                <Route path="open-lessons" element={<OpenLessonsPage />} />
                <Route path="social-submissions" element={<SocialSubmissionsPage />} />
                <Route path="mentorship" element={<MentorshipPage />} />
                <Route path="my-teaching" element={<Navigate to="/teacher/dashboard" replace />} />
                <Route path="schedule" element={<Navigate to="/teacher/schedule" replace />} />
                <Route path="availability" element={<Navigate to="/teacher/availability" replace />} />
                <Route path="workload" element={<Navigate to="/teacher/workload" replace />} />
                <Route path="research-documents" element={<Navigate to="/teacher/research-documents" replace />} />
                <Route path="research-rating" element={<Navigate to="/department_head/dashboard" replace />} />
                <Route path="documents/*" element={<DocumentsPage />} />
                <Route path="attendance/:lessonId" element={<AttendancePage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="profile" element={<ProfilePage />} />
              </Route>
            </Route>
            <Route path="/teacher" element={<ProtectedRoute roles={['teacher', 'department_head']} />}>
              <Route element={<AppLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<TeacherOverviewPage />} />
                <Route path="calendar" element={<CalendarPage />} />
                <Route path="schedule" element={<TeacherDashboardPage />} />
                <Route path="availability" element={<AvailabilityPage />} />
                <Route path="nb" element={<NbPage />} />
                <Route path="open-lessons" element={<OpenLessonsPage />} />
                <Route path="social-submissions" element={<SocialSubmissionsPage />} />
                <Route path="workload" element={<TeacherWorkloadPage />} />
                <Route path="salary" element={<SalaryPage />} />
                <Route path="penalties" element={<SalaryPage view="penalties" />} />
                <Route path="mentorship" element={<MentorshipPage />} />
                <Route path="research-documents" element={<ResearchDocumentsPage />} />
                <Route path="research-rating" element={<ResearchRatingPage />} />
                <Route path="documents/*" element={<DocumentsPage />} />
                <Route path="attendance/:lessonId" element={<AttendancePage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="profile" element={<ProfilePage />} />
              </Route>
            </Route>
            <Route path="/student" element={<ProtectedRoute roles={['student']} />}>
              <Route element={<AppLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<StudentOverviewPage />} />
                <Route path="calendar" element={<CalendarPage />} />
                <Route path="schedule" element={<StudentDashboardPage />} />
                <Route path="attendance" element={<StudentAttendancePage />} />
                <Route path="resources" element={<StudentResourcesPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="profile" element={<ProfilePage />} />
              </Route>
            </Route>
          </Route>
          <Route path="*" element={<HomeRedirect />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  )
}
