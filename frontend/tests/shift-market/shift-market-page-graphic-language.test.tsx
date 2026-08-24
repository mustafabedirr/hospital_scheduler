import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import ShiftMarketPage from "@/app/shift-market/page";

describe("ShiftMarketPage graphic language", () => {
  it("renders the shift market workspace with the shared shadcn operations style", () => {
    const { container } = render(<ShiftMarketPage />);

    expect(container.querySelector('[data-graphic-language="shadcn-ops"]')).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Vardiya Pazarı" })).toBeInTheDocument();
    const helpTrigger = screen.getByRole("button", { name: "Vardiya pazarı kullanım adımları" });
    fireEvent.mouseEnter(helpTrigger);
    expect(helpTrigger.closest(".shift-market-info-badge-wrap")).toBeInTheDocument();
    expect(container.querySelector(".shift-market-info-tooltip")).toBeInTheDocument();
    expect(screen.getByText("Sayfayı kullanma adımları")).toBeInTheDocument();
    expect(screen.getByText("İlanları filtreleyin")).toBeInTheDocument();
    expect(screen.getByText("Uygun ilanı inceleyin")).toBeInTheDocument();
    expect(screen.getByText("Talip olun veya onaylayın")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Yeni ilan" })).toBeInTheDocument();
    expect(screen.getByText("Pazar Akışı")).toBeInTheDocument();
    expect(screen.getByText("Toplam 8 ilan")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Personel, birim veya tarih ara...")).toBeInTheDocument();

    const headerControls = container.querySelector(".shift-market-table-header-controls");
    expect(headerControls).toHaveClass("grid-cols-[170px_170px_minmax(240px,1fr)_auto_auto]");

    const cardGrid = container.querySelector(".shift-market-card-grid");
    expect(cardGrid).toBeInTheDocument();
    expect(screen.getAllByTestId("shift-market-listing-card")).toHaveLength(8);
    const highlightedNote = screen.getByText("Gece nöbetine geçmek istiyorum");
    expect(highlightedNote).toBeInTheDocument();
    expect(highlightedNote).toHaveClass("shift-market-card-note", "bg-sky-50");

    const scrollArea = container.querySelector(".shift-market-market-scroll");
    expect(scrollArea).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Liste kaydırılabilir" })).toBeInTheDocument();

    fireEvent.scroll(scrollArea as Element);

    expect(screen.queryByRole("img", { name: "Liste kaydırılabilir" })).not.toBeInTheDocument();
  });
});
