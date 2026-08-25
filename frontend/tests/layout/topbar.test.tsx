import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const storeMocks = vi.hoisted(() => ({
  sidebarCollapsed: false,
  toggleSidebar: vi.fn(),
}));

const headerMock = vi.hoisted(() =>
  vi.fn(() => <div data-testid="shadcn-space-topbar-06">Downloaded topbar</div>),
);

vi.mock("@/components/shadcn-space/blocks/topbar-06/header", () => ({
  default: headerMock,
}));

vi.mock("@/store/ui-store", () => ({
  useUiStore: (selector: (state: typeof storeMocks) => unknown) =>
    selector(storeMocks),
}));

import { Topbar } from "@/components/layout/topbar";

describe("Topbar", () => {
  it("integrates the downloaded shadcn-space topbar-06 block with page and sidebar controls", () => {
    render(
      <Topbar
        title="Admin Dashboard"
        subtitle="Vardiya kapasitesi ve ekip yoğunluğunu izleyin."
      />,
    );

    expect(screen.getByTestId("shadcn-space-topbar-06")).toBeInTheDocument();
    expect(headerMock).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Admin Dashboard",
        subtitle: "Vardiya kapasitesi ve ekip yoğunluğunu izleyin.",
        sidebarCollapsed: false,
        onToggleSidebar: storeMocks.toggleSidebar,
      }),
      undefined,
    );
  });

  it("passes page-level actions into the downloaded topbar-06 action slot", () => {
    render(
      <Topbar
        title="Vardiya Yönetimi"
        subtitle="Filtreye uyan vardiya kayıtlarını inceleyin."
        actions={<button type="button">Yeni vardiya</button>}
      />,
    );

    expect(headerMock).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Vardiya Yönetimi",
        actions: expect.any(Object),
      }),
      undefined,
    );
  });
});
