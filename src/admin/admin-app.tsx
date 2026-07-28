import { Route, Routes } from 'react-router'
import { NotFoundPage } from '../pages/not-found-page'
import { AdminServiceBoundary } from './admin-service-boundary'
import { AdminShell } from './admin-shell'
import { AdminOverviewPage } from './pages/admin-overview-page'
import { AdminUsersPage } from './pages/admin-users-page'
import { AdminCoursesPage } from './pages/admin-courses-page'
import { AdminCourseDetailPage } from './pages/admin-course-detail-page'
import { AdminCoursePreviewPage } from './pages/admin-course-preview-page'
import { AdminEnrollmentsPage } from './pages/admin-enrollments-page'
import { AdminSubmissionsPage } from './pages/admin-submissions-page'

export default function AdminApp() {
  return (
    <AdminServiceBoundary>
      <AdminShell>
        <Routes>
          <Route index element={<AdminOverviewPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="courses" element={<AdminCoursesPage />} />
          <Route path="courses/:courseId/preview" element={<AdminCoursePreviewPage />} />
          <Route path="courses/:courseId/preview/:itemId" element={<AdminCoursePreviewPage />} />
          <Route path="courses/:courseId" element={<AdminCourseDetailPage />} />
          <Route path="enrollments" element={<AdminEnrollmentsPage />} />
          <Route path="submissions" element={<AdminSubmissionsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AdminShell>
    </AdminServiceBoundary>
  )
}
