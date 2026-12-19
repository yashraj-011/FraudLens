import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AppShell from '../layouts/AppShell';
import ProtectedRoute from './ProtectedRoute';
import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import SignupPage from '../pages/SignupPage';
import ForgotPasswordPage from '../pages/ForgotPasswordPage';
import ResetPasswordPage from '../pages/ResetPasswordPage';
import OverviewPage from '../pages/OverviewPage';
import ReportPage from '../pages/ReportPage';
import MatchesPage from '../pages/MatchesPage';
import JourneyPage from '../pages/JourneyPage';
import PatternsPage from '../pages/PatternsPage';
import SafetyPage from '../pages/SafetyPage';
import TrendsPage from '../pages/TrendsPage';
import MyReportsPage from '../pages/MyReportsPage';
import SettingsPage from '../pages/SettingsPage';
import AdminPage from '../pages/AdminPage';
import ScamCheckerPage from '../pages/ScamCheckerPage';
import SensitizationPage from '../pages/SensitizationPage';
import LegalPage from '../pages/LegalPage';
import ScamRadarPage from '../pages/ScamRadarPage';
import ScamChallengePage from '../pages/ScamChallengePage';
import FamilyProtectionPage from '../pages/FamilyProtectionPage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Landing & Auth */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Workspace App Shell */}
      <Route element={<AppShell />}>
        <Route path="/overview" element={<OverviewPage />} />
        <Route
          path="/report"
          element={
            <ProtectedRoute>
              <ReportPage />
            </ProtectedRoute>
          }
        />
        <Route path="/matches" element={<MatchesPage />} />
        <Route path="/journey" element={<JourneyPage />} />
        <Route path="/patterns" element={<PatternsPage />} />
        <Route path="/safety" element={<SafetyPage />} />
        <Route path="/trends" element={<TrendsPage />} />
        <Route path="/radar" element={<ScamRadarPage />} />
        <Route path="/challenge" element={<ScamChallengePage />} />
        <Route path="/family" element={<FamilyProtectionPage />} />
        <Route path="/checker" element={<ScamCheckerPage />} />
        <Route path="/sensitization" element={<SensitizationPage />} />
        <Route path="/legal" element={<LegalPage />} />

        {/* Authenticated User Routes */}
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <MyReportsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <AdminPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

