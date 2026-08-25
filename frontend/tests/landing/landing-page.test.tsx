import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LandingPage from "@/app/landing/page";

describe("LandingPage", () => {
  it("marks its viewport root for fluid sizing and scoped scrollbar hiding", () => {
    const { container } = render(<LandingPage />);
    const viewportRoot = container.firstElementChild;

    expect(viewportRoot).toHaveClass("landing-viewport");
    expect(viewportRoot).toHaveAttribute("data-landing-scroll-root");
  });

  it("keeps the hero as the first viewport fold before trust content", () => {
    const { container } = render(<LandingPage />);
    const fold = container.querySelector("[data-landing-fold]");
    const trust = screen.getByRole("region", { name: "Ürün güvenceleri" });
    const features = container.querySelector("#features");

    expect(fold).toContainElement(screen.getByRole("heading", { level: 1 }).closest("section"));
    expect(fold).not.toContainElement(trust);
    expect(fold?.nextElementSibling).toBe(trust);
    expect(trust.nextElementSibling).toBe(features);
  });

  it("preserves one main landmark and the approved section order", () => {
    const { container } = render(<LandingPage />);

    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(
      [...container.querySelectorAll("main section[id]")].map((section) => section.id),
    ).toEqual(["hero", "features", "product", "how-it-works", "faq"]);
  });

  it("routes every primary conversion to signup with one label", () => {
    render(<LandingPage />);

    const signupLinks = screen.getAllByRole("link", { name: /Ücretsiz başlayın/i });
    expect(signupLinks.length).toBeGreaterThanOrEqual(2);
    signupLinks.forEach((link) => expect(link).toHaveAttribute("href", "/signup"));
  });

  it("routes landing brand links back to the top of the page", () => {
    const { container } = render(<LandingPage />);
    const pageTop = container.querySelector("#top");
    const brandLinks = screen.getAllByRole("link", { name: /MediPlan/i });

    expect(pageTop).toBeInTheDocument();
    expect(brandLinks.length).toBeGreaterThanOrEqual(2);
    brandLinks.forEach((link) => expect(link).toHaveAttribute("href", "#top"));
  });

  it("marks landing content blocks for scroll fade-in reveal", () => {
    const { container } = render(<LandingPage />);

    const revealRoot = container.querySelector("[data-landing-reveal-root]");
    const revealItems = container.querySelectorAll("[data-landing-reveal]");

    expect(revealRoot).toBeInTheDocument();
    expect(revealItems.length).toBeGreaterThanOrEqual(7);
    expect(revealRoot).toContainElement(container.querySelector("[data-landing-fold]"));
    expect(revealRoot).toContainElement(screen.getByRole("region", { name: "Ürün güvenceleri" }));
    expect(revealRoot).toContainElement(container.querySelector("footer"));
  });

  it("adds staggered motion hooks to trust strip items", () => {
    const { container } = render(<LandingPage />);
    const trustItems = [...container.querySelectorAll("[data-trust-item]")];

    expect(trustItems).toHaveLength(4);
    trustItems.forEach((item, index) => {
      expect(item).toHaveClass("trust-strip-item");
      expect(item).toHaveStyle({ "--trust-index": String(index) });
      expect(item.querySelector(".trust-strip-icon")).toBeInTheDocument();
    });
  });

  it("keeps the features heading on one line at desktop sizes", () => {
    render(<LandingPage />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Planın her parçası aynı dili konuşsun" }),
    ).toHaveClass("landing-heading-nowrap");
  });

  it("adds staggered micro-motion hooks to feature cards", () => {
    const { container } = render(<LandingPage />);
    const featureCards = [...container.querySelectorAll("[data-feature-card]")];

    expect(featureCards).toHaveLength(6);
    featureCards.forEach((card, index) => {
      expect(card).toHaveClass("feature-card-motion");
      expect(card).toHaveStyle({ "--feature-index": String(index) });
      expect(card.querySelector(".feature-card-icon")).toBeInTheDocument();
      expect(card.querySelector(".feature-card-arrow")).toBeInTheDocument();
    });
  });

  it("uses the motion accordion structure for the FAQ section", () => {
    const { container } = render(<LandingPage />);
    const faqAccordion = container.querySelector("[data-faq-motion-accordion]");
    const faqItems = container.querySelectorAll("[data-faq-motion-item]");

    expect(faqAccordion).toBeInTheDocument();
    expect(faqItems).toHaveLength(4);
    expect(screen.getByRole("button", { name: /MediPlan hangi ekipler/i })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("keeps only one FAQ item open and omits bottom lines on the last item", () => {
    const { container } = render(<LandingPage />);
    const faqItems = [...container.querySelectorAll("[data-faq-motion-item]")];
    const firstQuestion = screen.getByRole("button", { name: /MediPlan hangi ekipler/i });
    const secondQuestion = screen.getByRole("button", { name: /Mevcut/i });
    const lastItem = faqItems.at(-1);

    expect(firstQuestion).toHaveAttribute("aria-expanded", "true");
    expect(secondQuestion).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(secondQuestion);

    expect(firstQuestion).toHaveAttribute("aria-expanded", "false");
    expect(secondQuestion).toHaveAttribute("aria-expanded", "true");
    expect(lastItem?.querySelector("[data-faq-motion-divider]")).not.toBeInTheDocument();
    expect(lastItem?.querySelector("[data-faq-motion-active-line]")).not.toBeInTheDocument();
  });
});
