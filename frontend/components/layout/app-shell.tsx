"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, ShieldCheck, X } from "lucide-react";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { apiClient } from "@/lib/api";
import { getMe, logout as logoutRequest, type AuthUser } from "@/lib/auth";
import { RealtimeMessage } from "@/lib/websocket";
import { useWebsocket } from "@/hooks/use-websocket";
import { useUiStore } from "@/store/ui-store";
import { isPublicLandingPath } from "@/lib/public-paths";

const DASHBOARD_LOADING_KEY = "medishift-dashboard-loading";
const DASHBOARD_MIN_VISIBLE_MS = 850;
const LOGOUT_REDIRECT_DELAY_MS = 650;
const STAFF_ALLOWED_PREFIXES = ["/dashboard", "/calendar", "/shift-market"];

const titleByPath: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": {
    title: "Admin Dashboard",
    subtitle: "Vardiya kapasitesi, uygunluk skoru ve ekip yoğunluğunu aynı klinik operasyon dilinde izleyin.",
  },
  "/approvals": {
    title: "Onay Masası",
    subtitle: "Personel taleplerini duruma göre inceleyin ve onaylayın.",
  },
  "/shifts": {
    title: "Vardiya Yönetimi",
    subtitle: "Filtreye uyan vardiya kayıtlarını inceleyin, toplu işlemleri yürütün ve yeni atama ekleyin.",
  },
  "/staff": {
    title: "Personel Yönetimi",
    subtitle: "Kadro, birim ve görev bilgilerini aynı operasyon masasında yönetin.",
  },
  "/auto-schedule": {
    title: "Otomatik Liste",
    subtitle: "Birim, tarih aralığı ve planlama kurallarına göre vardiya taslağı üretin.",
  },
  "/shift-market": {
    title: "Vardiya Pazarı",
    subtitle: "Devir, mesai ve takas ilanlarını aynı operasyon masasında yönetin.",
  },
  "/analytics": {
    title: "Analiz Paneli",
    subtitle: "Personel yükünü, nöbet yoğunluğunu ve fazla süreleri aynı operasyon dilinde izleyin.",
  },
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const setUnreadCount = useUiStore((state) => state.setUnreadCount);
  const topbarActions = useUiStore((state) => state.topbarActions);
  const topbarTitleAddon = useUiStore((state) => state.topbarTitleAddon);
  const [showDashboardLoading, setShowDashboardLoading] = useState(false);
  const [showLogoutLoading, setShowLogoutLoading] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [isAuthorizing, setIsAuthorizing] = useState(true);
  const isLogoutInFlight = useRef(false);
  const isLogin = pathname.startsWith("/login");
  const isSignup = pathname.startsWith("/signup");
  const isPublicLanding = isPublicLandingPath(pathname);
  const isShellDisabled = isLogin || isSignup || isPublicLanding;

  const pageInfo = useMemo(() => {
    return titleByPath[pathname] ?? null;
  }, [pathname]);

  const hasManagerAccess = Boolean(
    currentUser?.isSuperuser || currentUser?.canManageDepartment
  );
  const canViewPath = useMemo(() => {
    if (!currentUser) {
      return false;
    }
    if (hasManagerAccess) {
      return true;
    }
    return STAFF_ALLOWED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  }, [currentUser, hasManagerAccess, pathname]);

  useEffect(() => {
    if (isShellDisabled) {
      setIsAuthorizing(false);
      return;
    }

    let isCancelled = false;
    setIsAuthorizing(true);

    void (async () => {
      try {
        const response = await getMe();
        if (isCancelled) {
          return;
        }
        setCurrentUser(response.user);
      } catch {
        if (isCancelled) {
          return;
        }
        setCurrentUser(null);
        router.replace("/login");
      } finally {
        if (!isCancelled) {
          setIsAuthorizing(false);
        }
      }
    })();

    return () => {
      isCancelled = true;
    };
  }, [isShellDisabled, router]);

  useEffect(() => {
    if (isShellDisabled || isAuthorizing || !currentUser || hasManagerAccess) {
      return;
    }
    if (!canViewPath) {
      router.replace("/dashboard");
    }
  }, [canViewPath, currentUser, hasManagerAccess, isAuthorizing, isShellDisabled, router]);

  const refreshNotifications = useCallback(async () => {
    if (isShellDisabled) {
      return;
    }
    try {
      const data = await apiClient.get<{
        notifications: Array<{ isRead: boolean }>;
      }>("/notifications/");
      const unread = data.notifications.filter((item) => !item.isRead).length;
      setUnreadCount(unread);
    } catch {
      setUnreadCount(0);
    }
  }, [isShellDisabled, setUnreadCount]);

  useEffect(() => {
    if (isShellDisabled) {
      return;
    }
    void refreshNotifications();
  }, [isShellDisabled, refreshNotifications]);

  const onNotification = useCallback(
    (message: RealtimeMessage) => {
      if (message.type === "notification.read") {
        const unreadCount = message.payload.unreadCount;
        if (typeof unreadCount === "number") {
          setUnreadCount(unreadCount);
          return;
        }
      }
      void refreshNotifications();
    },
    [refreshNotifications, setUnreadCount]
  );

  useWebsocket({
    path: "/notifications/",
    onMessage: onNotification,
    enabled: !isShellDisabled,
  });

  useEffect(() => {
    if (isShellDisabled || !pathname.startsWith("/dashboard")) {
      setShowDashboardLoading(false);
      return;
    }

    const shouldShow = window.sessionStorage.getItem(DASHBOARD_LOADING_KEY) === "1";
    if (!shouldShow) {
      return;
    }

    let isCancelled = false;
    let timerId: number | undefined;
    const start = Date.now();
    const hideOverlay = () => {
      const elapsed = Date.now() - start;
      const remaining = Math.max(0, DASHBOARD_MIN_VISIBLE_MS - elapsed);
      timerId = window.setTimeout(() => {
        if (isCancelled) {
          return;
        }
        setShowDashboardLoading(false);
        window.sessionStorage.removeItem(DASHBOARD_LOADING_KEY);
      }, remaining);
    };

    setShowDashboardLoading(true);

    if (document.readyState === "complete") {
      hideOverlay();
    } else {
      window.addEventListener("load", hideOverlay, { once: true });
    }

    return () => {
      isCancelled = true;
      if (timerId) {
        window.clearTimeout(timerId);
      }
      window.removeEventListener("load", hideOverlay);
    };
  }, [isShellDisabled, pathname]);

  const handleLogout = useCallback(() => {
    if (isLogoutInFlight.current) {
      return;
    }

    isLogoutInFlight.current = true;
    setShowLogoutLoading(true);

    window.setTimeout(async () => {
      try {
        await logoutRequest();
      } catch {
        // Keep redirect behavior even if backend logout fails.
      } finally {
        document.cookie = "hwm_session=; Path=/; Max-Age=0; SameSite=Lax";
        setShowLogoutLoading(false);
        isLogoutInFlight.current = false;
        setShowLogoutConfirm(false);
        setCurrentUser(null);
        router.replace("/login");
        router.refresh();
      }
    }, LOGOUT_REDIRECT_DELAY_MS);
  }, [router]);

  if (isShellDisabled) {
    return <>{children}</>;
  }

  if (isAuthorizing || !currentUser || !canViewPath) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
          backgroundColor: "#f1f5f9",
          color: "#64748b",
          fontFamily: "'Inter', 'Segoe UI', sans-serif",
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        Yetkiler kontrol ediliyor...
      </div>
    );
  }

  const isDashboard = pathname.startsWith("/dashboard");
  const shouldShowTopbar =
    Boolean(pageInfo) &&
    !pathname.startsWith("/dashboard/chat") &&
    (hasManagerAccess || pathname.startsWith("/shift-market"));

  return (
    <div
      className="mediplan-app-shell"
      data-testid="mediplan-app-shell"
      style={{
        display: "flex",
        height: "100vh",
        overflow: "hidden",
        backgroundColor: "#f1f5f9",
      }}
    >
      {/* ── SIDEBAR ── */}
      <Sidebar
        onLogout={() => setShowLogoutConfirm(true)}
        isLoggingOut={showLogoutLoading}
        user={currentUser}
      />

      {/* ── MAIN CONTENT ── */}
      <div
        className="mediplan-main-frame"
        data-testid="mediplan-main-frame"
        style={{
          display: "flex",
          flex: 1,
          flexDirection: "column",
          minWidth: 0,
          minHeight: 0,
          overflow: "hidden",
          height: "calc(100vh - 24px)",
          margin: "12px 12px 12px 0",
        }}
      >
        {shouldShowTopbar && pageInfo && (
          <Topbar
            title={pageInfo.title}
            subtitle={pageInfo.subtitle}
            actions={topbarActions}
            titleAddon={topbarTitleAddon}
          />
        )}
        <div
          className="mediplan-content-viewport"
          data-testid="mediplan-content-viewport"
          style={{ flex: 1, minHeight: 0, overflow: "hidden" }}
        >
          {children}
        </div>
      </div>

      {isDashboard && (
        <div
          className={`dashboard-loading-overlay${showDashboardLoading ? " is-visible" : ""}`}
          aria-label="Dashboard yükleniyor"
          aria-hidden={!showDashboardLoading}
        >
          <div className="dashboard-loading-card">
            <div className="dashboard-loading-brand">
              <img src="/icons/medishift-brand.png" alt="MediPlan" />
              <span>MediPlan</span>
            </div>
            <div className="dashboard-loading-title">Yükleniyor...</div>
            <p className="dashboard-loading-copy">
              Vardiya özeti, ekip metrikleri ve takvim verileri güvenli biçimde yükleniyor
            </p>
            <div data-testid="dashboard-loading-progress" className="dashboard-loading-progress">
              <span />
            </div>
            <div className="dashboard-loading-meta">Operasyon verileri senkronize ediliyor</div>
          </div>
        </div>
      )}

      {showLogoutConfirm && (
        <div
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !showLogoutLoading) {
              setShowLogoutConfirm(false);
            }
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 95,
            display: "grid",
            placeItems: "center",
            padding: 20,
            background: "rgba(15,23,42,0.34)",
            backdropFilter: "blur(10px)",
          }}
        >
          <style jsx global>{`
            .logout-confirm-icon-button,
            .logout-confirm-secondary,
            .logout-confirm-primary {
              transition:
                background 160ms ease,
                border-color 160ms ease,
                color 160ms ease,
                box-shadow 160ms ease,
                transform 160ms ease;
            }

            .logout-confirm-icon-button:not(:disabled):hover {
              transform: translateY(-1px);
              border-color: #bfccdf !important;
              background: #f8fbff !important;
              color: #3b5bdb !important;
              box-shadow: 0 10px 20px rgba(15, 23, 42, 0.08);
            }

            .logout-confirm-secondary:not(:disabled):hover {
              transform: translateY(-1px);
              border-color: #bfccdf !important;
              background: #f8fbff !important;
              color: #334155 !important;
              box-shadow: 0 12px 24px rgba(15, 23, 42, 0.08);
            }

            .logout-confirm-primary:not(:disabled):hover {
              transform: translateY(-1px);
              background: #2f49c8 !important;
              box-shadow: 0 18px 34px rgba(59, 91, 219, 0.3) !important;
            }

            .logout-confirm-icon-button:not(:disabled):active,
            .logout-confirm-secondary:not(:disabled):active,
            .logout-confirm-primary:not(:disabled):active {
              transform: translateY(0) scale(0.985);
              box-shadow: 0 8px 16px rgba(15, 23, 42, 0.1) !important;
            }
          `}</style>
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-confirm-title"
            style={{
              width: "min(420px, 100%)",
              border: "1px solid rgba(219,229,246,0.96)",
              borderRadius: 24,
              background: "linear-gradient(180deg,#ffffff 0%,#f8fbff 100%)",
              boxShadow: "0 28px 70px rgba(15,23,42,0.24)",
              padding: 20,
              fontFamily: "'Inter', 'Segoe UI', sans-serif",
              color: "#0f172a",
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <span
                  style={{
                    display: "grid",
                    placeItems: "center",
                    width: 48,
                    height: 48,
                    borderRadius: 18,
                    background: "#eef4ff",
                    color: "#3B5BDB",
                    boxShadow: "inset 0 0 0 1px rgba(59,91,219,0.12)",
                  }}
                >
                  <ShieldCheck size={24} />
                </span>
                <div>
                  <h2 id="logout-confirm-title" style={{ margin: 0, fontSize: 19, fontWeight: 900, letterSpacing: "-0.01em" }}>
                    Çıkış yapmak istediğinize emin misiniz?
                  </h2>
                  <p style={{ margin: "6px 0 0", color: "#64748b", fontSize: 13, fontWeight: 700, lineHeight: 1.5 }}>
                    Oturumunuz güvenli şekilde sonlandırılacak ve giriş sayfasına yönlendirileceksiniz.
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="logout-confirm-icon-button"
                disabled={showLogoutLoading}
                onClick={() => setShowLogoutConfirm(false)}
                aria-label="Kapat"
                style={{
                  display: "grid",
                  placeItems: "center",
                  width: 34,
                  height: 34,
                  border: "1px solid #e2e8f0",
                  borderRadius: 12,
                  background: "#ffffff",
                  color: "#64748b",
                  cursor: showLogoutLoading ? "not-allowed" : "pointer",
                  transition: "background 160ms ease, transform 160ms ease",
                }}
              >
                <X size={17} />
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 22 }}>
              <button
                type="button"
                className="logout-confirm-secondary"
                disabled={showLogoutLoading}
                onClick={() => setShowLogoutConfirm(false)}
                style={{
                  minHeight: 44,
                  border: "1px solid #dbe5f6",
                  borderRadius: 14,
                  background: "#ffffff",
                  color: "#475569",
                  fontSize: 13,
                  fontWeight: 900,
                  cursor: showLogoutLoading ? "not-allowed" : "pointer",
                  transition: "background 160ms ease, transform 160ms ease, box-shadow 160ms ease",
                }}
              >
                Vazgeç
              </button>
              <button
                type="button"
                className="logout-confirm-primary"
                disabled={showLogoutLoading}
                onClick={handleLogout}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  minHeight: 44,
                  border: 0,
                  borderRadius: 14,
                  background: "#3B5BDB",
                  color: "#ffffff",
                  fontSize: 13,
                  fontWeight: 900,
                  cursor: showLogoutLoading ? "wait" : "pointer",
                  boxShadow: "0 14px 28px rgba(59,91,219,0.24)",
                  transition: "background 160ms ease, transform 160ms ease, box-shadow 160ms ease",
                }}
              >
                <LogOut size={16} />
                {showLogoutLoading ? "Çıkış yapılıyor..." : "Çıkış Yap"}
              </button>
            </div>
          </section>
        </div>
      )}

      <div
        className={`logout-loading-overlay${showLogoutLoading ? " is-visible" : ""}`}
        aria-label="Oturum kapatılıyor"
        aria-hidden={!showLogoutLoading}
      >
        <div className="logout-loading-card">
          <div className="logout-loading-icon">
            <img src="/icons/medishift-brand.png" alt="MediPlan" />
          </div>
          <div className="logout-loading-title">Çıkış yapılıyor...</div>
          <p className="logout-loading-copy">
            Oturum güvenli biçimde sonlandırılırken kısa bir an bekleyin.
          </p>
        </div>
      </div>
    </div>
  );
}
