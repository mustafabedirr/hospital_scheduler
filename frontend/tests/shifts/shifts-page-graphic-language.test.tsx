import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const apiMocks = vi.hoisted(() => ({
  get: vi.fn((url: string) => {
    if (url.startsWith("/assignments/")) {
      return Promise.resolve({
        assignments: [
          {
            id: 1,
            assignmentDate: "2026-08-23",
            status: "planned",
            staffProfileName: "Ayse Yilmaz",
            shiftTypeName: "Sabah",
            departmentName: "Acil",
            shiftColor: "#4c5bf6",
            startTime: "08:00",
            endTime: "16:00",
          },
        ],
      });
    }

    if (url === "/departments/") {
      return Promise.resolve([{ id: 1, name: "Acil" }]);
    }

    if (url === "/staff/") {
      return Promise.resolve({ staff: [{ id: 1, fullName: "Ayse Yilmaz", departmentName: "Acil" }] });
    }

    if (url === "/shift-types/") {
      return Promise.resolve({ shiftTypes: [{ id: 1, name: "Sabah", startTime: "08:00", endTime: "16:00", color: "#4c5bf6" }] });
    }

    return Promise.reject(new Error(`Unhandled GET ${url}`));
  }),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}));

vi.mock("@/lib/api", () => ({
  apiClient: {
    get: apiMocks.get,
    post: apiMocks.post,
    patch: apiMocks.patch,
    delete: apiMocks.delete,
  },
}));

import ShiftsPage from "@/app/shifts/page";

describe("ShiftsPage graphic language", () => {
  it("renders the shifts workspace with the approvals shadcn operations style", async () => {
    const { container } = render(<ShiftsPage />);

    await waitFor(() => expect(screen.getByText("Ayse Yilmaz")).toBeInTheDocument());

    expect(container.querySelector('[data-graphic-language="shadcn-ops"]')).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Vardiya Yönetimi" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Yeni vardiya" })).toBeInTheDocument();
    expect(screen.getByText("Vardiya Tablosu")).toBeInTheDocument();
    expect(screen.getByText("Toplam 1 vardiya")).toBeInTheDocument();
    expect(screen.queryByText("Vardiya Filtreleri")).not.toBeInTheDocument();
    expect(screen.queryByText("Toplu İşlemler")).not.toBeInTheDocument();
    expect(screen.queryByText("Başlangıç Tarihi")).not.toBeInTheDocument();
    expect(screen.queryByText("Bitiş Tarihi")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Filtrele" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Birim filtresi: Tümü" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Durum filtresi: Tümü" })).toBeInTheDocument();

    expect(screen.getByRole("columnheader", { name: "Personel" })).toHaveStyle({ textAlign: "center" });

    const scrollArea = container.querySelector(".shifts-table-scroll");
    expect(scrollArea).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Liste kaydırılabilir" })).toBeInTheDocument();

    fireEvent.scroll(scrollArea as Element);

    expect(screen.queryByRole("img", { name: "Liste kaydırılabilir" })).not.toBeInTheDocument();
  });
});
