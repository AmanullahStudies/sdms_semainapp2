import type { AppProps } from "next/app";
import { useRouter } from "next/router";
import { AuthProvider, useAuth } from "@/core/lib/auth";
import Sidebar from "@/core/components/layout/Sidebar";
import TopBar from "@/core/components/layout/TopBar";
import PublicNavbar from "@/core/components/layout/PublicNavbar";
import MobileDrawer from "@/core/components/layout/MobileDrawer";
import BottomTabBar from "@/core/components/layout/BottomTabBar";
import { useState } from "react";
import "@/styles/globals.css";

// Routes that show the public navbar (no auth required)
const PUBLIC_NAV_ROUTES = ["/", "/about"];

function AppShell({ Component, pageProps }: any) {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Routes that skip the dashboard layout entirely
  const isPublicRoute = router.pathname === "/login" || router.pathname === "/_error";
  // Routes that show the public navbar instead of the dashboard
  const isPublicNavRoute = PUBLIC_NAV_ROUTES.includes(router.pathname);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500">Loading SDMS...</div>;
  }

  // Login page — renders itself, no wrapper
  if (isPublicRoute) {
    return <Component {...pageProps} />;
  }

  // Public pages (home, about) — show PublicNavbar, no auth required
  if (isPublicNavRoute && !user) {
    return (
      <>
        <PublicNavbar />
        <Component {...pageProps} />
      </>
    );
  }

  // Not logged in on a protected route — just render (each page handles its own guard)
  if (!user) {
    return <Component {...pageProps} />;
  }

  // ── Authenticated Dashboard Layout ──
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans text-gray-900">
      <Sidebar />
      <MobileDrawer isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      
      <div className="flex flex-col flex-1 overflow-hidden w-full relative">
        <TopBar onMenuClick={() => setMobileMenuOpen(true)} />
        <main className="flex-1 overflow-y-auto pb-6">
          <Component {...pageProps} />
        </main>
        {user.role === "SALESMAN" && <BottomTabBar />}
      </div>
    </div>
  );
}

export default function App({ Component, pageProps }: AppProps) {
  return (
    <AuthProvider>
      <AppShell Component={Component} pageProps={pageProps} />
    </AuthProvider>
  );
}
