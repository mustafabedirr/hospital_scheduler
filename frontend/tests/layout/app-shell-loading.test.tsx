import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const storeMocks = vi.hoisted(() => ({
  setUnreadCount: vi.fn(),
}));

const navigationMocks = vi.hoisted(() => ({
  router: {
    replace: vi.fn(),
    refresh: vi.fn(),
  },
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
  useRouter: () => navigationMocks.router,
}));

vi.mock("@/components/layout/sidebar", () => ({
  Sidebar: ({ isLoggingOut }: { isLoggingOut: boolean }) => (
    <aside data-testid="sidebar" data-logging-out={String(isLoggingOut)} />
  ),
}));

vi.mock("@/components/layout/topbar", () => ({
  Topbar: ({ title }: { title: string }) => <header>{title}</header>,
}));

vi.mock("@/lib/auth", () => ({
  getMe: vi.fn(async () => ({
    user: {
      id: 1,
      username: "manager",
      firstName: "Unit",
      lastName: "Manager",
      email: "manager@example.com",
      isStaff: true,
      isSuperuser: true,
      canManageDepartment: true,
    },
  })),
  logout: vi.fn(),
}));

vi.mock("@/lib/api", () => ({
  apiClient: {
    get: vi.fn(async () => ({ notifications: [] })),
  },
}));

vi.mock("@/hooks/use-websocket", () => ({
  useWebsocket: vi.fn(),
}));

vi.mock("@/store/ui-store", () => ({
  useUiStore: (selector: (state: { setUnreadCount: () => void }) => unknown) =>
    selector({ setUnreadCount: storeMocks.setUnreadCount }),
}));

import { AppShell } from "@/components/layout/app-shell";

describe("AppShell loading overlay", () => {
  beforeEach(() => {
    storeMocks.setUnreadCount.mockClear();
    navigationMocks.router.replace.mockClear();
    navigationMocks.router.refresh.mockClear();
    window.sessionStorage.clear();
  });

  it("dashboard loading overlayini immersive mavi glass görünümünde sunar", async () => {
    window.sessionStorage.setItem("medishift-dashboard-loading", "1");

    const { container } = render(<AppShell><main>Dashboard content</main></AppShell>);

    await screen.findByText("Admin Dashboard");
    const overlay = container.querySelector("[aria-label='Dashboard yükleniyor']");
    expect(overlay).not.toBeNull();
    expect(overlay).toHaveClass("dashboard-loading-overlay");
    expect(overlay).not.toHaveClass("mediplan-loading-overlay");
    expect(overlay?.querySelector(".dashboard-loading-card")).not.toHaveClass("mediplan-loading-card");
    expect(overlay?.querySelector(".dashboard-loading-brand span")).toHaveTextContent("MediPlan");
    expect(overlay?.querySelector(".dashboard-loading-title")).toHaveTextContent("Yükleniyor...");
    expect(overlay?.querySelector(".dashboard-loading-copy")).toHaveTextContent("Vardiya özeti, ekip metrikleri ve takvim verileri güvenli biçimde yükleniyor");
    expect(screen.getByTestId("dashboard-loading-progress")).toHaveClass("dashboard-loading-progress");
  });
});
