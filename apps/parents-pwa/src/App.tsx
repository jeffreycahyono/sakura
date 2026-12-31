import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { MobileShell } from './components/mobile-shell';
import { AuthProvider } from './features/auth/auth-context';
import { LoginPage } from './features/auth/login-page';
import { MagicCallbackPage } from './features/auth/magic-callback-page';
import { ProtectedRoute } from './features/auth/protected-route';
import { HomePage } from './features/home/home-page';
import { NotificationsPage } from './features/notifications/notifications-page';
import { ProfilePage } from './features/profile/profile-page';
import { LanguageProvider } from './lib/i18n';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/auth/magic" element={<MagicCallbackPage />} />
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <MobileShell>
                      <HomePage />
                    </MobileShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/notifications"
                element={
                  <ProtectedRoute>
                    <MobileShell>
                      <NotificationsPage />
                    </MobileShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <MobileShell>
                      <ProfilePage />
                    </MobileShell>
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
          <Toaster richColors position="top-center" />
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
