import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PageShell } from "@/components/layout/page-shell";

describe("PageShell", () => {
  it("standardizes page header, actions and content surface", () => {
    render(
      <PageShell
        eyebrow="Operasyon"
        title="Vardiya Planlama"
        description="Ekip, nöbet ve izin akışını ortak çalışma alanında yönetin."
        actions={<button type="button">Yeni vardiya</button>}
      >
        <section>Takvim çalışma alanı</section>
      </PageShell>
    );

    expect(screen.getByTestId("mediplan-page-shell")).toHaveClass("mediplan-page-shell");
    expect(screen.getByText("Operasyon")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Vardiya Planlama" })).toBeInTheDocument();
    expect(screen.getByText("Ekip, nöbet ve izin akışını ortak çalışma alanında yönetin.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Yeni vardiya" })).toBeInTheDocument();
    expect(screen.getByText("Takvim çalışma alanı")).toBeInTheDocument();
  });
});
