import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AppShell } from './components/layout/app-shell';
import { AuditLogsPage } from './features/auth/audit-logs-page';
import { AuthProvider } from './features/auth/auth-context';
import { LoginPage } from './features/auth/login-page';
import { ParentPortalPreviewPage } from './features/auth/parent-portal-preview-page';
import { ProtectedRoute } from './features/auth/protected-route';
import { TeacherHomePage } from './features/auth/teacher-home-page';
import { BookDetailPage } from './features/curriculum/pages/book-detail-page';
import { CurriculumPage } from './features/curriculum/pages/curriculum-page';
import { BranchDetailPage } from './features/organization/pages/branch-detail-page';
import { BranchesPage } from './features/organization/pages/branches-page';
import { OverviewPage } from './features/organization/pages/overview-page';
import { UsersPage } from './features/organization/pages/users-page';
import { ParentDetailPage } from './features/students/pages/parent-detail-page';
import { ParentsPage } from './features/students/pages/parents-page';
import { StudentDetailPage } from './features/students/pages/student-detail-page';
import { StudentSyncPage } from './features/students/pages/student-sync-page';
import { StudentsPage } from './features/students/pages/students-page';
import { RealtimeProvider } from './features/realtime/realtime-context';
import { WhatsappPage } from './features/whatsapp/pages/whatsapp-page';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 15_000,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <RealtimeProvider>
            <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route
              element={
                <ProtectedRoute>
                  <AppShell />
                </ProtectedRoute>
              }
            >
              <Route
                path="/"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN']}>
                    <OverviewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/branches"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN']}>
                    <BranchesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/branches/:id"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN']}>
                    <BranchDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/users"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN']}>
                    <UsersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/parents"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER']}>
                    <ParentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/parents/:id"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER']}>
                    <ParentDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/students"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER']}>
                    <StudentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/students/sync"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN']}>
                    <StudentSyncPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/students/:id"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER']}>
                    <StudentDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/curriculum"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER']}>
                    <CurriculumPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/curriculum/books/:id"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER']}>
                    <BookDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/whatsapp"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN']}>
                    <WhatsappPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/whatsapp/*"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN']}>
                    <WhatsappPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/audit"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN']} disallowImpersonation>
                    <AuditLogsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher"
                element={
                  <ProtectedRoute allowedRoles={['TEACHER']}>
                    <TeacherHomePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/parent-portal"
                element={
                  <ProtectedRoute allowedRoles={['PARENT']}>
                    <ParentPortalPreviewPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
            </Routes>
          </RealtimeProvider>
        </BrowserRouter>
      </AuthProvider>
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}
