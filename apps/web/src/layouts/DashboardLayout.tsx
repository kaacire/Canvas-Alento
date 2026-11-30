import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { AppShell } from "./AppShell";

/** Área logada: exige conta e mostra a casca do site. */
export function DashboardLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <p className="page">Carregando…</p>;
  if (!user) return <Navigate to="/entrar" replace state={{ from: location.pathname }} />;
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
