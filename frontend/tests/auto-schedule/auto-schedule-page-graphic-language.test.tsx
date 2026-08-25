import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const apiMocks = vi.hoisted(() => ({
  shiftTypesRequests: 0,
  get: vi.fn((url: string) => {
    if (url === "/departments/") {
      return Promise.resolve([{ id: 1, name: "Acil", code: "ACL" }]);
    }

    if (url === "/shift-types/") {
      apiMocks.shiftTypesRequests += 1;
      return Promise.resolve({
        shiftTypes: [
          {
            id: 1,
            name: "Sabah",
            startTime: "08:00",
            endTime: "16:00",
            isNight: false,
            color: "#4c5bf6",
          },
          {
            id: 2,
            name: "Gece",
            startTime: "20:00",
            endTime: "08:00",
            isNight: true,
            color: "#8b5cf6",
          },
        ],
      });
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

import AutoSchedulePage from "@/app/auto-schedule/page";

describe("AutoSchedulePage graphic language", () => {
  it("renders the auto schedule workspace with the shared shadcn operations style", async () => {
    const { container } = render(<AutoSchedulePage />);

    await waitFor(() => expect(screen.getByText("Sabah")).toBeInTheDocument());

    expect(container.querySelector('[data-graphic-language="shadcn-ops"]')).toBeInTheDocument();
    expect(container.querySelector("select")).not.toBeInTheDocument();
    expect(container.querySelector("style")?.textContent).not.toContain(".auto-list-control:hover:not(:has(:disabled)) {\n            transform: translateY");
    fireEvent.click(screen.getByRole("button", { name: /Acil/ }));
    expect(await screen.findByTestId("department-popover-content")).toHaveClass("rounded-lg");
    fireEvent.click(screen.getByRole("button", { name: /Acil/ }));
    expect(screen.queryByRole("heading", { name: "Otomatik Liste" })).not.toBeInTheDocument();
    expect(screen.queryByText("Birim, tarih aralığı ve planlama kurallarına göre vardiya taslağı üretin.")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Taslak oluştur" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tipleri yenile" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Listeyi oluştur" })).toBeInTheDocument();
    const addShiftTypeButton = screen.getByRole("button", { name: "Yeni vardiya tipi" });
    expect(addShiftTypeButton).toBeInTheDocument();
    expect(addShiftTypeButton.textContent).toBe("");
    expect(screen.getByText("Planlama Kuralları")).toBeInTheDocument();
    expect(screen.getByLabelText("Liste oluşturma bilgilendirmesi")).toBeInTheDocument();
    expect(container.querySelectorAll(".auto-info-tooltip")).toHaveLength(2);
    expect(screen.getByText("Liste rehberi")).toBeInTheDocument();
    expect(screen.getByText("Vardiya Tipleri")).toBeInTheDocument();
    expect(screen.getByLabelText("Vardiya tipi açıklaması")).toBeInTheDocument();
    expect(screen.getByText("Vardiya rehberi")).toBeInTheDocument();
    expect(screen.queryByText("Bilgilendirme")).not.toBeInTheDocument();
    expect(screen.queryByText("Liste Önizleme")).not.toBeInTheDocument();
    expect(screen.queryByText("Taslak Vardiya")).not.toBeInTheDocument();
    expect(screen.queryByText("Tanımlı vardiya tipi")).not.toBeInTheDocument();
    expect(screen.queryByText("Toplam")).not.toBeInTheDocument();

    expect(screen.queryByText("Saat aralığı")).not.toBeInTheDocument();
    expect(screen.queryByText("Kategori")).not.toBeInTheDocument();
    expect(screen.queryByText("Süre")).not.toBeInTheDocument();
    expect(screen.queryByText("Gündüz")).not.toBeInTheDocument();
    expect(screen.queryByText("Nöbet")).not.toBeInTheDocument();
    expect(screen.getByText("08:00 - 16:00")).toBeInTheDocument();

    expect(screen.getByText("Oluşturulan listeler burada görüntülenecek.")).toBeInTheDocument();
    expect(screen.queryByText("01.05.2026 - 31.05.2026")).not.toBeInTheDocument();

    const dateControls = screen.getByText("Başlangıç Tarihi").closest("label");
    expect(dateControls).toBeTruthy();
    expect(within(dateControls as HTMLElement).getAllByRole("button")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Vardiya tiplerini yenile" }));

    const toastRegion = await screen.findByTestId("auto-schedule-toast-region");
    expect(toastRegion).toHaveStyle({ position: "fixed" });
    expect(toastRegion).toHaveStyle({ width: "fit-content" });
    const toastAlert = await screen.findByRole("alert");
    expect(toastAlert).toHaveTextContent("Vardiya tipleri yenilendi.");
    expect(toastAlert).toHaveClass("auto-toast-alert");

    fireEvent.click(screen.getByRole("button", { name: "Sabah işlemleri" }));

    const shiftMenu = await screen.findByTestId("shift-action-menu");
    expect(shiftMenu).toHaveStyle({ position: "fixed" });
    expect(shiftMenu).toHaveStyle({ transform: "none" });
  });

  it("uses shadcn spinner affordances while async auto schedule actions are pending", async () => {
    let resolvePreview: (value: unknown) => void = () => undefined;
    apiMocks.post.mockReturnValueOnce(
      new Promise((resolve) => {
        resolvePreview = resolve;
      })
    );

    render(<AutoSchedulePage />);

    await waitFor(() => expect(screen.getByText("Sabah")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: /Listeyi olu.tur/i }));

    expect(await screen.findByRole("status", { name: /Liste olu.turuluyor/i })).toBeInTheDocument();

    resolvePreview({
      previewAssignments: [],
      warnings: [],
      meta: {
        fairnessScore: 0,
        hourSpread: 0,
        totalNightSpread: 0,
        weekendNightSpread: 0,
        weekdayNightSpread: 0,
        mesaiSpread: 0,
        selectedAttemptNo: 1,
      },
    });
  });
});
