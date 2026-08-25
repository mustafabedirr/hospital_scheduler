import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const apiMocks = vi.hoisted(() => ({
  get: vi.fn(() =>
    Promise.resolve({
      availabilityRequests: [
        {
          id: 41,
          staffProfileName: "Ayse Yilmaz",
          departmentName: "Anestezi",
          shiftTypeName: null,
          startDate: "2026-06-21",
          endDate: "2026-06-21",
          requestType: "unavailable",
          notes: "",
          approvalStatus: "approved",
          createdByName: "Sistem",
          reviewedByName: "Sistem",
          reviewedAt: "2026-06-14T10:00:00Z",
          created_at: "2026-06-14T09:00:00Z",
        },
      ],
    })
  ),
  patch: vi.fn(() =>
    Promise.resolve({
      id: 41,
      staffProfileName: "Ayse Yilmaz",
      departmentName: "Anestezi",
      shiftTypeName: null,
      startDate: "2026-06-21",
      endDate: "2026-06-21",
      requestType: "unavailable",
      notes: "",
      approvalStatus: "pending",
      createdByName: "Sistem",
      reviewedByName: null,
      reviewedAt: null,
      created_at: "2026-06-14T09:00:00Z",
    })
  ),
  delete: vi.fn(() => Promise.resolve(null)),
}));

vi.mock("@/lib/api", () => ({
  apiClient: {
    get: apiMocks.get,
    patch: apiMocks.patch,
    delete: apiMocks.delete,
  },
}));

import ApprovalsPage from "@/app/approvals/page";

describe("ApprovalsPage actions", () => {
  it("uses Uygunsuz as the unavailable request label", async () => {
    render(<ApprovalsPage />);

    await waitFor(() => expect(screen.getByText("Ayse Yilmaz")).toBeInTheDocument());

    expect(screen.getByText("Uygunsuz")).toBeInTheDocument();
    expect(screen.queryByText("Uygun değil")).not.toBeInTheDocument();
  });

  it("wires the row more menu actions to request operations", async () => {
    render(<ApprovalsPage />);

    await waitFor(() => expect(screen.getByText("Ayse Yilmaz")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: "Diğer işlemler" }));
    fireEvent.click(screen.getByRole("button", { name: "Yeniden değerlendir" }));

    await waitFor(() =>
      expect(apiMocks.patch).toHaveBeenCalledWith("/availability-requests/41/", {
        approvalStatus: "pending",
        reviewedByName: null,
        reviewedAt: null,
      })
    );

    fireEvent.click(screen.getByRole("button", { name: "Diğer işlemler" }));
    fireEvent.click(screen.getByRole("button", { name: "Sil" }));

    await waitFor(() => expect(apiMocks.delete).toHaveBeenCalledWith("/availability-requests/41/"));
  });
});
