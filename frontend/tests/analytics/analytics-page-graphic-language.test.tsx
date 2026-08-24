import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const apiMocks = vi.hoisted(() => ({
  get: vi.fn((url: string) => {
    if (url.startsWith("/analytics/report/")) {
      return Promise.resolve({
        summary: {
          activeStaff: 2,
          totalAssignments: 12,
          plannedAssignments: 7,
          approvedAssignments: 4,
          cancelledAssignments: 1,
          totalIssues: 3,
          highSeverityIssues: 1,
          mediumSeverityIssues: 1,
          lowSeverityIssues: 1,
          unreadNotifications: 2,
        },
        byStatus: [],
        byDepartment: [],
        byShiftType: [],
        byStaff: [
          {
            staffProfileId: 1,
            staffProfileName: "Ayse Yilmaz",
            departmentName: "Acil",
            totalHours: 42,
            assignmentCount: 5,
            nightCount: 2,
            overtimeCount: 1,
            mandatoryHours: 40,
            extraHours: 2,
          },
        ],
        issuesByType: [],
        issues: [],
        range: {
          dateFrom: "2026-08-01",
          dateTo: "2026-08-31",
          departmentId: null,
          status: null,
        },
      });
    }

    if (url === "/departments/") {
      return Promise.resolve([{ id: 1, name: "Acil" }]);
    }

    return Promise.reject(new Error(`Unhandled GET ${url}`));
  }),
}));

vi.mock("@/lib/api", () => ({
  apiClient: {
    get: apiMocks.get,
  },
}));

import AnalyticsPage from "@/app/analytics/page";

describe("AnalyticsPage graphic language", () => {
  it("renders the analytics workspace with compact table header controls", async () => {
    const { container } = render(<AnalyticsPage />);

    await waitFor(() => expect(screen.getByText("Ayse Yilmaz")).toBeInTheDocument());

    expect(container.querySelector('[data-graphic-language="shadcn-ops"]')).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Analiz Paneli" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Raporu indir" })).toBeInTheDocument();
    expect(screen.getByText("Personel Çalışma Özeti")).toBeInTheDocument();
    expect(screen.getByText("Toplam 1 kayıt")).toBeInTheDocument();

    const tableTitleRow = container.querySelector(".analytics-table-title-row");
    const headerControls = container.querySelector(".analytics-table-header-controls");
    expect(tableTitleRow).toBeInTheDocument();
    expect(headerControls).toBeInTheDocument();
    expect(tableTitleRow).toContainElement(screen.getByText("Personel Çalışma Özeti"));
    expect(tableTitleRow).toContainElement(headerControls as HTMLElement);
    expect(tableTitleRow).not.toHaveTextContent(/Fazla süre/i);

    expect(headerControls).toContainElement(screen.getByPlaceholderText("Personel veya birim ara..."));
    expect(headerControls).toContainElement(screen.getByRole("button", { name: /Tarih aralığı seç/i }));
    expect(screen.queryByLabelText("Başlangıç tarihi")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Bitiş tarihi")).not.toBeInTheDocument();
    expect(headerControls).toHaveClass("grid-cols-[170px_170px_230px_minmax(220px,1fr)_auto]");
    expect(screen.queryByRole("button", { name: "Filtrele" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Analizi yenile" })).toHaveClass("h-9", "w-9");

    expect(screen.getByRole("columnheader", { name: "Personel" })).toHaveStyle({ textAlign: "left" });

    const scrollArea = container.querySelector(".analytics-table-scroll");
    expect(scrollArea).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Liste kaydırılabilir" })).toBeInTheDocument();

    fireEvent.scroll(scrollArea as Element);

    expect(screen.queryByRole("img", { name: "Liste kaydırılabilir" })).not.toBeInTheDocument();
  });
});
