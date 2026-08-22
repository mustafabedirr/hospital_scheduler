import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LandingPage from "@/app/landing/page";

describe("LandingPage", () => {
  it("marks its viewport root for fluid sizing and scoped scrollbar hiding", () => {
    const { container } = render(<LandingPage />);
    const viewportRoot = container.firstElementChild;

    expect(viewportRoot).toHaveClass("landing-viewport");
    expect(viewportRoot).toHaveAttribute("data-landing-scroll-root");
  });

  it("keeps hero and trust content inside the first viewport fold", () => {
    const { container } = render(<LandingPage />);
    const fold = container.querySelector("[data-landing-fold]");
    const features = container.querySelector("#features");

    expect(fold).toContainElement(screen.getByRole("heading", { level: 1 }).closest("section"));
    expect(fold).toContainElement(screen.getByRole("region", { name: "Ürün güvenceleri" }));
    expect(fold?.nextElementSibling).toBe(features);
  });

  it("preserves one main landmark and the approved section order", () => {
    const { container } = render(<LandingPage />);

    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(
      [...container.querySelectorAll("main section[id]")].map((section) => section.id),
    ).toEqual(["features", "product", "how-it-works", "faq"]);
  });

  it("routes every primary conversion to signup with one label", () => {
    render(<LandingPage />);

    const signupLinks = screen.getAllByRole("link", { name: /Ücretsiz başlayın/i });
    expect(signupLinks.length).toBeGreaterThanOrEqual(2);
    signupLinks.forEach((link) => expect(link).toHaveAttribute("href", "/signup"));
  });
});
