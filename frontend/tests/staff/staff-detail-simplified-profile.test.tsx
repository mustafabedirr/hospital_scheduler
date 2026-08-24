import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const apiMocks = vi.hoisted(() => ({
  get: vi.fn((url: string) => {
    if (url === "/staff/3/") {
      return Promise.resolve({
        id: 3,
        fullName: "Ahmet Soylu",
        photoUrl: null,
        departmentName: "Anestezi",
        employeeNo: "3",
        title: "Teknisyen",
        profession: "Anestezi Teknisyeni",
        role: "technician",
        employmentType: "full_time",
        weeklyLimitHours: 100,
        phone: "",
        phoneInternal: "",
        email: "",
        birthDate: null,
        maritalStatus: "Evli",
        gender: "male",
        cannotTakeNightShifts: false,
        isNewMother: false,
        isActive: true,
        canManageDepartment: false,
      });
    }

    if (url === "/shift-types/") {
      return Promise.resolve({ shiftTypes: [] });
    }

    if (url.startsWith("/availability/?staffProfileId=3")) {
      return Promise.resolve({ availability: [] });
    }

    return Promise.reject(new Error(`Unhandled GET ${url}`));
  }),
}));

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "3" }),
}));

vi.mock("@/lib/api", () => ({
  apiClient: {
    get: apiMocks.get,
    patch: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("@/components/staff/staff-preference-calendar", () => ({
  default: () => <div data-testid="staff-calendar">Calendar</div>,
}));

import StaffDetailPage from "@/app/staff/[id]/page";

describe("StaffDetailPage simplified profile", () => {
  it("removes profile clutter and the metrics column beside the calendar", async () => {
    const { container } = render(<StaffDetailPage />);

    await waitFor(() => expect(screen.getByText("Ahmet Soylu")).toBeInTheDocument());

    expect(screen.queryByText(/Meslek:/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Medeni Hali:/i)).not.toBeInTheDocument();
    expect(container.querySelector(".staff-detail-secondary-shell")).not.toBeInTheDocument();
    expect(container.querySelector(".staff-detail-content-grid")).toBeInTheDocument();
    expect(container.querySelector(".staff-detail-content-grid")?.parentElement?.tagName).toBe("DIV");
    expect(container.querySelector(".staff-detail-metrics-column")).not.toBeInTheDocument();
    expect(screen.queryByText("Haftalık limit saat")).not.toBeInTheDocument();
    expect(screen.queryByText("Gece / Nöbet planlaması")).not.toBeInTheDocument();
    expect(screen.queryByText("Aktif çalışma modeli")).not.toBeInTheDocument();
  });
});
