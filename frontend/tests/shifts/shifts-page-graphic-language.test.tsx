import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useUiStore } from "@/store/ui-store";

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
  it("renders compact shadcn-style controls and working filters", async () => {
    const { container } = render(<ShiftsPage />);

    await waitFor(() => expect(screen.getByText("Ayse Yilmaz")).toBeInTheDocument());
    const topbarActions = useUiStore.getState().topbarActions;

    expect(container.querySelector('[data-graphic-language="shadcn-ops"]')).toBeInTheDocument();
    expect(screen.getByLabelText("Vardiya özeti").querySelectorAll(".rounded-xl.border-slate-200\\/90.bg-white.shadow-sm")).toHaveLength(4);
    expect(screen.getByText("Vardiya Tablosu")).toBeInTheDocument();
    expect(screen.getByText("Toplam 1 vardiya")).toBeInTheDocument();
    expect(screen.queryByText("Vardiya Filtreleri")).not.toBeInTheDocument();
    expect(screen.queryByText("Toplu İşlemler")).not.toBeInTheDocument();
    expect(screen.queryByText("Başlangıç Tarihi")).not.toBeInTheDocument();
    expect(screen.queryByText("Bitiş Tarihi")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Filtrele" })).not.toBeInTheDocument();

    const tableToolbar = screen.getByTestId("shifts-table-toolbar");
    expect(tableToolbar).toHaveStyle({ overflow: "visible" });
    expect(Array.from(container.querySelectorAll("style")).map((style) => style.textContent).join("\n")).not.toMatch(
      /\.shift-(filter-control|filter-button|bulk-action):hover[^{]*\{[^}]*translateY/
    );
    expect(screen.getByRole("button", { name: "Birim filtresi: Tümü" })).toHaveStyle({ height: "36px", borderRadius: "8px" });
    expect(screen.getByRole("button", { name: "Durum filtresi: Tümü" })).toHaveStyle({ height: "36px", borderRadius: "8px" });

    render(<>{topbarActions}</>);
    expect(screen.getByRole("button", { name: "Excel çıktısı" })).toHaveClass("h-9", "rounded-lg", "text-xs", "font-bold");
    expect(screen.getByRole("button", { name: "Yeni vardiya" })).toHaveClass("h-9", "rounded-lg", "text-xs", "font-bold");

    fireEvent.click(screen.getByRole("button", { name: "Birim filtresi: Tümü" }));
    expect(screen.getByRole("option", { name: "Acil" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("option", { name: "Acil" }));
    await waitFor(() => expect(apiMocks.get).toHaveBeenCalledWith("/assignments/?department=1"));

    expect(screen.getByRole("columnheader", { name: "Personel" })).toHaveStyle({ textAlign: "center" });

    const scrollArea = container.querySelector(".shifts-table-scroll");
    expect(scrollArea).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Liste kaydırılabilir" })).toBeInTheDocument();

    fireEvent.scroll(scrollArea as Element);

    expect(screen.queryByRole("img", { name: "Liste kaydırılabilir" })).not.toBeInTheDocument();
  });
});
