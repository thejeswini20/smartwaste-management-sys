import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { Layout } from "./components/Layout";
import { LoginPage } from "./pages/Login";
import { DashboardPage } from "./pages/Dashboard";
import { BinsPage } from "./pages/Bins";
import { AlertsPage } from "./pages/Alerts";
import { RoutesPage } from "./pages/RoutesPage";
import { AnalyticsPage } from "./pages/Analytics";
import { NotificationsPage } from "./pages/NotificationsPage";

function RequireAuth() {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/bins" element={<BinsPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/routes" element={<RoutesPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
