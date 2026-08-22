import { act, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LandingHero } from "@/components/landing/landing-hero";

const slogan = "Her vardiya, doğru ekip ve net bir plan.";

describe("LandingHero", () => {
  afterEach(() => vi.useRealTimers());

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

  it("types the visible slogan once while preserving the complete accessible heading", () => {
    vi.useFakeTimers();
    const { container } = render(<LandingHero />);
    const typedText = container.querySelector("[data-typewriter-text]");

    expect(screen.getByRole("heading", { level: 1, name: slogan })).toBeVisible();
    expect(typedText).toHaveTextContent("");

    act(() => vi.advanceTimersByTime(10_000));

    expect(typedText).toHaveTextContent(slogan);
  });

  it("shows the complete slogan immediately when reduced motion is requested", () => {
    const defaultMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const { container } = render(<LandingHero />);

    expect(container.querySelector("[data-typewriter-text]")).toHaveTextContent(slogan);
    window.matchMedia = defaultMatchMedia;
  });
});
