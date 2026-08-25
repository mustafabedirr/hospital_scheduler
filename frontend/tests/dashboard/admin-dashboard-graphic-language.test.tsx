import { render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

const apiMocks = vi.hoisted(() => ({
  get: vi.fn((url: string) => {
    if (url === "/dashboard/summary/") {
      return Promise.resolve({
        activeStaff: 4,
        todaysAssignments: 7,
        pendingApprovals: 2,
        unreadNotifications: 3,
      });
    }

    if (url.startsWith("/assignments/")) {
      return Promise.resolve({
        assignments: [
          {
            id: 1,
            assignmentDate: "2026-08-17",
            staffProfileId: 1,
            staffProfileName: "Ayse Yilmaz",
            shiftTypeName: "Gunduz",
            departmentName: "Acil",
            shiftColor: "#2563eb",
            startTime: "08:00",
            endTime: "16:00",
          },
          {
            id: 2,
            assignmentDate: "2026-08-18",
            staffProfileId: 2,
            staffProfileName: "Mehmet Demir",
            shiftTypeName: "Gece",
            departmentName: "Acil",
            shiftColor: "#7c3aed",
            startTime: "20:00",
            endTime: "08:00",
          },
        ],
      });
    }

    if (url === "/staff/") {
      return Promise.resolve({
        staff: [
          { id: 1, fullName: "Ayse Yilmaz", departmentName: "Acil", isActive: true },
          { id: 2, fullName: "Mehmet Demir", departmentName: "Acil", isActive: true },
        ],
      });
    }

    if (url === "/availability-requests/") {
      return Promise.resolve({ availabilityRequests: [] });
    }

    return Promise.reject(new Error(`Unhandled GET ${url}`));
  }),
}));

vi.mock("@/lib/api", () => ({
  apiClient: {
    get: apiMocks.get,
  },
}));

vi.mock("@/lib/auth", () => ({
  getMe: vi.fn(() =>
    Promise.resolve({
      user: {
        id: 1,
        email: "admin@mediplan.test",
        firstName: "Mustafa",
        lastName: "Admin",
        isSuperuser: true,
        canManageDepartment: true,
      },
    })
  ),
}));

import DashboardPage from "@/app/dashboard/page";

describe("DashboardPage graphic language", () => {
  it("renders the admin workspace with shadcn ops surfaces and chart components", async () => {
    global.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };

    const { container } = render(<DashboardPage />);

    await waitFor(() => expect(screen.getByRole("heading", { name: "Haftalık Vardiya Programı" })).toBeInTheDocument());

    expect(container.querySelector('[data-graphic-language="shadcn-ops"]')).toBeInTheDocument();
    expect(container.querySelector(".dashboard-metric-grid-responsive")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Haftalık görünüm" })).toHaveTextContent("");
    expect(screen.getByRole("button", { name: "Günlük görünüm" })).toHaveTextContent("");
    expect(screen.getByRole("button", { name: "Filtreler" })).toHaveTextContent("");
    expect(screen.queryByRole("button", { name: "Daha fazla" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Admin Dashboard" })).not.toBeInTheDocument();
    expect(screen.queryByText("Operasyon kontrol merkezi")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Raporu aç" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Bugün Özeti" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Plan Özeti" })).not.toBeInTheDocument();
    expect(screen.queryByLabelText("AI asistan yuvası")).not.toBeInTheDocument();

    expect(container.querySelector('[data-schedule-grid="shadcn-weekly-schedule"]')).toBeInTheDocument();
    expect(screen.getByText("Pzt")).toBeInTheDocument();
    expect(screen.queryByText("17 Pzt")).not.toBeInTheDocument();

    const chartContainers = container.querySelectorAll("[data-chart]");
    expect(chartContainers).toHaveLength(3);
    expect(screen.getByText("Dağılım Analizi")).toBeInTheDocument();
    expect(screen.getByText("Günlere Göre Toplam Vardiya")).toBeInTheDocument();
    expect(screen.getByText("Uygunluk Skoru Geçmişi")).toBeInTheDocument();
  });

  it("keeps dashboard charts behind shadcn chart components and prioritizes the schedule table", () => {
    const source = readFileSync(join(process.cwd(), "app/dashboard/page.tsx"), "utf8");

    expect(source).not.toContain('from "recharts"');
    expect(source).not.toContain('from "react-chartjs-2"');
    expect(source).not.toContain('from "chart.js"');
    expect(source).toContain("ShadcnDonutChart");
    expect(source).toContain("ShadcnBarChart");
    expect(source).toContain("ShadcnLineChart");
    expect(source).toContain('flex: "4.2 1 0"');
    expect(source).toContain('gap: 10');
    expect(source).toContain("planHeaderControls");
    expect(source).toContain("weekRangeLabel");
    expect(source).not.toContain("function SummaryMetric");
    expect(source).not.toContain("dashboard-metric-grid-responsive");
    expect(source).not.toContain("filterButtonLabel");
    expect(source).not.toContain("MoreVertical");
    expect(source).not.toContain("dashboard-plan-toolbar-responsive");
    expect(source).toContain("{summaryError || scheduleError ? (");
    expect(source).toContain("employeeIdentity");
    expect(source).toContain("shiftChipIcon");
    expect(source).toContain("data-shift-kind");
    expect(source).toContain("formatWeekdayLabel");
    expect(source).toContain("DropdownMenuRadioGroup");
    expect(source).toContain('gridTemplateColumns: "minmax(820px, 1fr) 270px"');
    expect(source).toContain("gridTemplateColumns: `minmax(188px, 0.95fr)");
    expect(source).toContain('gridTemplateRows: `38px repeat(${rowsPerPage}, minmax(58px, 1fr))`');
    expect(source).toContain("fontSize: 10.5");
    expect(source).toContain("fontWeight: 560");
    expect(source).toContain('minHeight: 36');
    expect(source).toContain('padding: "5px 5px"');
    expect(source).not.toContain("fadeInRightPageMotion");
    expect(source).not.toContain("dashboard-page-fadein-right");
    expect(source).not.toContain("x: 18");
    expect(source).not.toContain("schedulePageAnimationKey");
    expect(source).not.toContain("scheduleCellMotion");
    expect(source).toContain('className="dashboard-shift-cell"');
    expect(source).toContain('wordSpacing: "1.5px"');
    expect(source).toContain("whileHover");
  });
});
