import React, { Suspense, lazy, useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { MaintenancePopup } from "./components/MaintenancePopup";
import { Home } from "./components/Home";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { SideAds } from "./components/SideAds";
import { ItemsProvider, useItemsContext } from "./contexts/ItemsContext";
import ClickSpark from "./Shared/ClickSpark";
import { OnlinePresenceProvider } from "./components/OnlinePresenceProvider";
import GoogleAnalytics from "./components/GoogleAnalytics";

/* Lazy-loaded pages */
const TradeCalculator = lazy(() =>
  import("./components/TradeCalculator").then(m => ({ default: m.TradeCalculator }))
);
const ValueListPage = lazy(() =>
  import("./components/ValueListPage").then(m => ({ default: m.ValueListPage }))
);
const ValueChangesPage = lazy(() =>
  import("./components/ValueChangesPage").then(m => ({ default: m.ValueChangesPage }))
);
const TradeAdsPage = lazy(() =>
  import("./components/TradeAdsPage").then(m => ({ default: m.TradeAdsPage }))
);
const AdminPage = lazy(() =>
  import("./components/AdminPage").then(m => ({ default: m.AdminPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import("./components/PrivacyPolicyPage").then(m => ({ default: m.PrivacyPolicyPage }))
);
const TermsOfServicePage = lazy(() =>
  import("./components/TermsOfServicePage").then(m => ({ default: m.TermsOfServicePage }))
);

/* Loading */
const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-[400px]">
    <div
      style={{
        fontFamily: "'Anton', 'Arial Narrow', sans-serif",
        fontSize: 18,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        color: "#100f12",
        background: "#ffe030",
        border: "3px solid #100f12",
        boxShadow: "5px 5px 0 #100f12",
        padding: "8px 20px",
        transform: "rotate(-2deg) skew(-5deg)",
      }}
    >
      Loading
    </div>
  </div>
);

/* ⭐ MAIN DEFAULT EXPORT */
export default function App() {
  return (
    <OnlinePresenceProvider>
      <ItemsProvider>
        <ClickSpark
          sparkColor="#fff"
          sparkSize={10}
          sparkRadius={15}
          sparkCount={8}
          duration={400}
        >
          <AppContent />
        </ClickSpark>
      </ItemsProvider>
    </OnlinePresenceProvider>
  );
};

export const AppContent: React.FC = () => {
  const { items } = useItemsContext();
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const saved = localStorage.getItem("maintenanceMode");
    if (saved) setMaintenanceMode(JSON.parse(saved));
  }, []);

  const toggleMaintenanceMode = (enabled: boolean) => {
    setMaintenanceMode(enabled);
    localStorage.setItem("maintenanceMode", JSON.stringify(enabled));
  };

  const isAdminPage = location.pathname === "/admin";
  const showSideAds = ['/', '/value-list', '/calculator', '/value-changes', '/trade-ads'].includes(location.pathname);

  return (
    <div className="min-h-screen flex flex-col relative aotr-background">
      <div className="relative z-10 flex flex-col min-h-screen">

        {!isAdminPage && <Header />}
        {!isAdminPage && <GoogleAnalytics />}
        {maintenanceMode && !isAdminPage && <MaintenancePopup />}
        {showSideAds && <SideAds />}

        <main className="flex-1">
          <div className="w-full">
              <Suspense fallback={<LoadingFallback />}>
                <Routes>
                  <Route path="/" element={<Home items={items} />} />
                  <Route path="/calculator" element={<TradeCalculator items={items} />} />
                  <Route path="/value-list" element={<ValueListPage items={items} />} />
                  <Route path="/value-changes" element={<ValueChangesPage />} />
                  <Route path="/trade-ads" element={<TradeAdsPage items={items} />} />
                  <Route path="/privacy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms" element={<TermsOfServicePage />} />

                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute>
                        <AdminPage
                          maintenanceMode={maintenanceMode}
                          onMaintenanceModeChange={toggleMaintenanceMode}
                        />
                      </ProtectedRoute>
                    }
                  />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
          </div>
        </main>

        {!isAdminPage && <Footer />}

      </div>
    </div>
  );
};