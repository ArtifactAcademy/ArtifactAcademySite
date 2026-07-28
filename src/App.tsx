import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { LearningShell } from './components/layout/learning-shell'
import { LearningIndexPage } from './pages/learning-index-page'
import { LearningWorkspacePage } from './pages/learning-workspace-page'
import { NotFoundPage } from './pages/not-found-page'
import { PublicEntryPage } from './pages/public-entry-page'
import { AuthenticationLoading, LoginPage } from './pages/login-page'
import { RegisterPage } from './pages/register-page'
import { ForgotPasswordPage } from './pages/forgot-password-page'
import { ResetPasswordPage } from './pages/reset-password-page'
import { LegalPage } from './pages/legal-page'
import { ProtectedServiceBoundary } from './components/auth/protected-service-boundary'
import { AuthenticatedRoute } from './components/auth/authenticated-route'
import { AccountBoundary } from './components/auth/account-boundary'
import { OnboardingGuard } from './components/auth/onboarding-guard'
import { EnrollmentGuard } from './components/auth/enrollment-guard'
import { StudentAppShell } from './components/layout/student-app-shell'
import { StudentHomePage } from './pages/student-home-page'
import { StudentCoursePage } from './pages/student-course-page'
import { ProfilePage } from './pages/profile-page'
import type { ProtectedServices } from './lib/services/types'

const DevelopmentComponentGallery = import.meta.env.DEV
  ? lazy(() => import('./pages/component-gallery-page').then((module) => ({ default: module.ComponentGalleryPage })))
  : null

const AdminApplication = lazy(() => import('./admin/admin-app'))

function App({
  loadProtectedServices,
}: {
  loadProtectedServices: () => Promise<ProtectedServices>
}) {
  return (
    <Routes>
      <Route index element={<PublicEntryPage />} />
      <Route path="privacy" element={<LegalPage type="privacy" />} />
      <Route path="terms" element={<LegalPage type="terms" />} />
      <Route element={<ProtectedServiceBoundary loadServices={loadProtectedServices} />}>
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
        <Route element={<AuthenticatedRoute />}>
          <Route element={<AccountBoundary />}>
            <Route
              path="admin/*"
              element={(
                <Suspense fallback={<AuthenticationLoading label="Loading administration…" />}>
                  <AdminApplication />
                </Suspense>
              )}
            />
            <Route element={<StudentAppShell />} path="app">
              <Route path="profile" element={<ProfilePage />} />
              <Route element={<OnboardingGuard />}>
                <Route index element={<StudentHomePage />} />
                <Route path="courses/:courseId" element={<StudentCoursePage />} />
              </Route>
            </Route>
            <Route element={<OnboardingGuard />}>
              <Route path="learn" element={<Navigate replace to="/learn/ai-creator-bootcamp" />} />
              <Route element={<EnrollmentGuard />} path="learn/:courseId">
                <Route element={<LearningShell />}>
                  <Route index element={<LearningIndexPage />} />
                  <Route path=":itemId" element={<LearningWorkspacePage />} />
                </Route>
              </Route>
            </Route>
          </Route>
        </Route>
      </Route>
      {DevelopmentComponentGallery && (
        <Route
          path="components"
          element={<Suspense fallback={null}><DevelopmentComponentGallery /></Suspense>}
        />
      )}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
