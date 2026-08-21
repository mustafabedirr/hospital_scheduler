import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LandingHero } from "@/components/landing/landing-hero";

describe("LandingHero", () => {
  it("uses one product promise and sends the primary action to signup", () => {
    render(<LandingHero />);

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("link", { name: /Ücretsiz başlayın/i })).toHaveAttribute(
      "href",
      "/signup",
    );
  });

  it("shows a product-native clinical schedule preview instead of a carousel", () => {
    render(<LandingHero />);

    const preview = screen.getByRole("region", {
      name: "MediPlan vardiya planı önizlemesi",
    });

    expect(preview).toBeVisible();
    expect(within(preview).queryAllByRole("button")).toHaveLength(0);
    expect(screen.queryByText("Canlı ürün görünümü")).not.toBeInTheDocument();
  });
});
