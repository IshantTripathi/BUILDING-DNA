import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Auth Module
import { AuthProvider, ProtectedRoute } from './auth';

// Layout Shell
import { AppShell } from './components/layout/AppShell';

// Public & Auth Pages
import { LandingPage } from './pages/LandingPage';
import { PublicBuildingPage } from './pages/PublicBuildingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';

// Protected Operational Pages
import { DashboardPage } from './pages/DashboardPage';
import { BuildingsPage } from './pages/BuildingsPage';
import { BuildingDetailPage } from './pages/BuildingDetailPage';
import { AdminAddBuildingPage } from './pages/AdminAddBuildingPage';
import { NoticesPage } from './pages/NoticesPage';
import { InspectionsPage } from './pages/InspectionsPage';
import { InspectionDetailPage } from './pages/InspectionDetailPage';
import { MaintenancePage } from './pages/MaintenancePage';
import { DocumentsPage } from './pages/DocumentsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { UserProfilePage } from './pages/UserProfilePage';
import { AboutPage } from './pages/AboutPage';

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToTop />
        <Routes>
          {/* ================================================================= */}
          {/* PUBLIC ROUTES (No Authentication Required)                        */}
          {/* ================================================================= */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/p/:buildingId" element={<PublicBuildingPage />} />

          {/* Authentication Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* ================================================================= */}
          {/* PROTECTED OPERATIONAL ROUTES (Requires Authentication)             */}
          {/* ================================================================= */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AppShell>
                  <DashboardPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/buildings"
            element={
              <ProtectedRoute>
                <AppShell>
                  <BuildingsPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/buildings/new"
            element={
              <ProtectedRoute>
                <AppShell>
                  <AdminAddBuildingPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/building/:id"
            element={
              <ProtectedRoute>
                <AppShell>
                  <BuildingDetailPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/notices"
            element={
              <ProtectedRoute>
                <AppShell>
                  <NoticesPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/inspections"
            element={
              <ProtectedRoute>
                <AppShell>
                  <InspectionsPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/inspections/:id"
            element={
              <ProtectedRoute>
                <AppShell>
                  <InspectionDetailPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/maintenance"
            element={
              <ProtectedRoute>
                <AppShell>
                  <MaintenancePage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/documents"
            element={
              <ProtectedRoute>
                <AppShell>
                  <DocumentsPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute>
                <AppShell>
                  <ReportsPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <AppShell>
                  <SettingsPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <AppShell>
                  <UserProfilePage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/about"
            element={
              <ProtectedRoute>
                <AppShell>
                  <AboutPage />
                </AppShell>
              </ProtectedRoute>
            }
          />

          {/* Backward Compatibility / Aliases */}
          <Route path="/admin" element={<Navigate to="/dashboard" replace />} />
          <Route path="/admin/add-building" element={<Navigate to="/buildings/new" replace />} />
          <Route
            path="/admin/building/:id"
            element={
              <ProtectedRoute>
                <AppShell>
                  <BuildingDetailPage />
                </AppShell>
              </ProtectedRoute>
            }
          />

          {/* Fallback Catch-All */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
