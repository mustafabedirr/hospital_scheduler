import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const routerMocks = vi.hoisted(() => ({
  push: vi.fn(),
}));

const apiMocks = vi.hoisted(() => ({
  get: vi.fn((url: string) => {
    if (url === "/staff/") {
      return Promise.resolve({
        staff: [
          {
            id: 1,
            fullName: "Ayse Yilmaz",
            photoUrl: null,
            role: "nurse",
            employeeNo: "P-001",
            title: "Hemsire",
            profession: "Hemsire",
            departmentName: "Acil",
            weeklyLimitHours: 40,
            gender: "female",
            isActive: true,
          },
          {
            id: 2,
            fullName: "Mehmet Kaya",
            photoUrl: null,
            role: "doctor",
            employeeNo: "P-002",
            title: "Doktor",
            profession: "Doktor",
            departmentName: "Anestezi",
            weeklyLimitHours: 45,
            gender: "male",
            isActive: false,
          },
        ],
      });
    }

    return Promise.reject(new Error(`Unhandled GET ${url}`));
  }),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => routerMocks,
}));

vi.mock("@/lib/api", () => ({
  apiClient: {
    get: apiMocks.get,
  },
}));

import StaffPage from "@/app/staff/page";

describe("StaffPage graphic language", () => {
  it("renders the staff workspace with the approvals and shifts shadcn operations style", async () => {
    const { container } = render(<StaffPage />);

    await waitFor(() => expect(screen.getByText("Ayse Yilmaz")).toBeInTheDocument());

    expect(container.querySelector('[data-graphic-language="shadcn-ops"]')).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Personel Yönetimi" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Yeni personel" })).toBeInTheDocument();
    expect(screen.getByText("Personel Tablosu")).toBeInTheDocument();
    expect(screen.getByText("Toplam 2 personel")).toBeInTheDocument();

    expect(screen.getByRole("columnheader", { name: "Personel" })).toHaveStyle({ textAlign: "left" });
    expect(screen.queryByText("AY")).not.toBeInTheDocument();
    expect(screen.queryByText("MK")).not.toBeInTheDocument();
    const headerControls = container.querySelector(".staff-table-header-controls");
    expect(headerControls).toContainElement(screen.getByPlaceholderText("Personel, unvan, meslek veya birim ara..."));
    expect(headerControls).toHaveClass("grid-cols-[180px_180px_minmax(260px,1fr)_auto_auto]");
    expect(screen.getByRole("button", { name: "Filtrele" })).toHaveClass("h-9", "text-xs");
    expect(screen.getByRole("button", { name: "Personeli yenile" })).toHaveClass("h-9", "w-9");

    const scrollArea = container.querySelector(".staff-table-scroll");
    expect(scrollArea).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Liste kaydırılabilir" })).toBeInTheDocument();

    fireEvent.scroll(scrollArea as Element);

    expect(screen.queryByRole("img", { name: "Liste kaydırılabilir" })).not.toBeInTheDocument();
  });
});
