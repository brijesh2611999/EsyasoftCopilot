import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { LoadingOverlay, Box } from "@mantine/core";
import { useEffect } from "react";
import CopilotLayout from "@/layouts/CopilotLayout";
import LoginPage from "@/pages/LoginPage";
import CoPilotPage from "@/pages/CoPilotPage";
import TheftDetectionPage from "@/pages/TheftDetectionPage";
import LoadForecastingPage from "@/pages/LoadForecastingPage";
import AssetHealthPage from "@/pages/AssetHealthPage";
import DefaulterAnalysisPage from "@/pages/DefaulterAnalysisPage";
import ConsumerIndexationPage from "@/pages/ConsumerIndexationPage";
import { ProtectedRoute } from "@/components/auth";
import { useAppSelector } from "@/store/hooks";

export default function AppRoutes() {
  const { user, isInitialLoading } = useAppSelector((s) => s.auth);
  const location = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [location.pathname]);

  if (isInitialLoading) {
    return (
      <Box h="100vh" pos="relative">
        <LoadingOverlay visible={true} />
      </Box>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to={user ? "/chat" : "/login"} replace />}
      />

      <Route path="/login" element={<LoginPage />} />

      <Route element={<CopilotLayout />}>
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <CoPilotPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat/:conversationId"
          element={
            <ProtectedRoute>
              <CoPilotPage />
            </ProtectedRoute>
          }
        />
        
        {/* Dashboard Routes */}
        <Route
          path="/theft-detection"
          element={
            <ProtectedRoute>
              <TheftDetectionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/load-forecasting"
          element={
            <ProtectedRoute>
              <LoadForecastingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/defaulter-analysis"
          element={
            <ProtectedRoute>
              <DefaulterAnalysisPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/asset-health"
          element={
            <ProtectedRoute>
              <AssetHealthPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/consumer-indexation"
          element={
            <ProtectedRoute>
              <ConsumerIndexationPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
