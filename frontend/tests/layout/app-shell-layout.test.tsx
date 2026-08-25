import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const storeMocks = vi.hoisted(() => ({
  setUnreadCount: vi.fn(),
  sidebarCollapsed: false,
  topbarActions: null,
  topbarTitleAddon: null,
  toggleSidebar: vi.fn(),
}));

const navigationMocks = vi.hoisted(() => ({
  pathname: "/dashboard",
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
  router: {
    replace: vi.fn(),
    refresh: vi.fn(),
  },
}));

vi.mock("next/navigation", () => ({
  usePathname: () => navigationMocks.pathname,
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
    user: navigationMocks.user,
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
    navigationMocks.pathname = "/dashboard";
    navigationMocks.user = {
      id: 1,
      username: "manager",
      firstName: "Unit",
      lastName: "Manager",
      email: "manager@example.com",
      isStaff: true,
      isSuperuser: true,
      canManageDepartment: true,
    };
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

  it.each([
    ["/approvals", "Onay Masası"],
    ["/shifts", "Vardiya Yönetimi"],
    ["/staff", "Personel Yönetimi"],
    ["/auto-schedule", "Otomatik Liste"],
    ["/shift-market", "Vardiya Pazarı"],
    ["/analytics", "Analiz Paneli"],
  ])("renders the topbar-06 page title on %s", async (path, title) => {
    navigationMocks.pathname = path;

    render(
      <AppShell>
        <main>Page content</main>
      </AppShell>,
    );

    await screen.findByRole("heading", { name: title });
    expect(screen.getByText("Page content")).toBeInTheDocument();
  });

  it("keeps the shift-market topbar visible for staff users", async () => {
    navigationMocks.pathname = "/shift-market";
    navigationMocks.user = {
      id: 2,
      username: "staff",
      firstName: "Shift",
      lastName: "User",
      email: "staff@example.com",
      isStaff: true,
      isSuperuser: false,
      canManageDepartment: false,
    };

    render(
      <AppShell>
        <main>Shift market content</main>
      </AppShell>,
    );

    await screen.findByRole("heading", { name: "Vardiya Pazarı" });
    expect(screen.getByText("Shift market content")).toBeInTheDocument();
  });
});
