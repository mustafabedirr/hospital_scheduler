import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const storeMocks = vi.hoisted(() => ({
  setUnreadCount: vi.fn(),
  sidebarCollapsed: false,
  toggleSidebar: vi.fn(),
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
  Topbar: ({ title, subtitle }: { title: string; subtitle: string }) => (
    <header>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </header>
  ),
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
  useUiStore: (selector: (state: typeof storeMocks) => unknown) =>
    selector(storeMocks),
}));

import { AppShell } from "@/components/layout/app-shell";

describe("AppShell unified layout", () => {
  beforeEach(() => {
    storeMocks.setUnreadCount.mockClear();
    navigationMocks.router.replace.mockClear();
    navigationMocks.router.refresh.mockClear();
  });

  it("authenticated pages are rendered inside the MediPlan application canvas", async () => {
    render(
      <AppShell>
        <main>Dashboard content</main>
      </AppShell>
    );

    await screen.findByRole("heading", { name: "Admin Dashboard" });

    expect(screen.getByTestId("mediplan-app-shell")).toHaveClass("mediplan-app-shell");
    expect(screen.getByTestId("mediplan-main-frame")).toHaveClass("mediplan-main-frame");
    expect(screen.getByTestId("mediplan-content-viewport")).toHaveClass("mediplan-content-viewport");
    expect(screen.getByText("Vardiya kapasitesi, uygunluk skoru ve ekip yoğunluğunu aynı klinik operasyon dilinde izleyin.")).toBeInTheDocument();
    expect(screen.queryByText("Kontrol Paneli")).not.toBeInTheDocument();
    expect(screen.getByText("Dashboard content")).toBeInTheDocument();
  });
});
