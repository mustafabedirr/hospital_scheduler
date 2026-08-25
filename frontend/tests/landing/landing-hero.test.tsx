import { act, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LandingHero } from "@/components/landing/landing-hero";
import { TypewriterHeading } from "@/components/landing/typewriter-heading";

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

  it("marks hero content and preview for viewport-height aware spacing", () => {
    const { container } = render(<LandingHero />);

    expect(container.querySelector(".landing-hero-copy")).toContainElement(
      screen.getByRole("heading", { level: 1 }),
    );
    expect(container.querySelector(".landing-hero-preview")).toContainElement(
      screen.getByRole("region", { name: "MediPlan vardiya planı önizlemesi" }),
    );
  });

  it("types the visible slogan once while preserving the complete accessible heading", () => {
    vi.useFakeTimers();
    const { container } = render(<LandingHero />);
    const typedText = container.querySelector("[data-typewriter-text]");

    expect(screen.getByRole("heading", { level: 1, name: slogan })).toBeVisible();
    expect(typedText).toHaveTextContent(slogan);
    expect(container.querySelectorAll('[data-typewriter-visible="true"]').length).toBe(0);

    act(() => vi.advanceTimersByTime(10_000));

    expect(typedText).toHaveTextContent(slogan);
    expect(container.querySelectorAll('[data-typewriter-visible="true"]').length).toBe(slogan.length);
  });

  it("keeps the final heading text in the visible layout while revealing characters", () => {
    vi.useFakeTimers();
    const { container } = render(<LandingHero />);
    const typedText = container.querySelector("[data-typewriter-text]");

    expect(typedText).toHaveTextContent(slogan);
    expect(container.querySelectorAll("[data-typewriter-character]").length).toBe(slogan.length);
    expect(container.querySelectorAll('[data-typewriter-visible="true"]').length).toBe(0);

    act(() => vi.advanceTimersByTime(1_000));

    expect(typedText).toHaveTextContent(slogan);
    expect(container.querySelectorAll('[data-typewriter-visible="true"]').length).toBeGreaterThan(0);
    expect(container.querySelectorAll('[data-typewriter-visible="false"]').length).toBeGreaterThan(0);
  });

  it("renders the hero typewriter in fixed left-aligned lines", () => {
    const { container } = render(<LandingHero />);
    const lines = [...container.querySelectorAll("[data-typewriter-line]")];

    expect(lines.map((line) => line.textContent)).toEqual([
      "Her vardiya, ",
      "doğru ekip ve ",
      "net bir plan.",
    ]);
    lines.forEach((line) => expect(line).toHaveClass("typewriter-line"));
  });

  it("restarts the hero typewriter on a six second loop", () => {
    vi.useFakeTimers();
    const { container } = render(<LandingHero />);

    act(() => vi.advanceTimersByTime(1_200));
    expect(container.querySelectorAll('[data-typewriter-visible="true"]').length).toBeGreaterThan(0);

    act(() => vi.advanceTimersByTime(4_800));
    expect(container.querySelectorAll('[data-typewriter-visible="true"]').length).toBe(0);
  });

  it("anchors the typewriter cursor with the baseline-centered alignment hook", () => {
    vi.useFakeTimers();
    const { container } = render(<LandingHero />);

    act(() => vi.advanceTimersByTime(600));

    expect(container.querySelector(".typewriter-cursor")).toHaveClass(
      "typewriter-cursor-centered",
    );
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

  it("restarts visible typewriter output when the heading text changes", () => {
    vi.useFakeTimers();
    const { container, rerender } = render(
      <TypewriterHeading text="Plan bugÃ¼n netleÅŸir." />,
    );

    act(() => vi.advanceTimersByTime(10_000));
    expect(container.querySelector("[data-typewriter-text]")).toHaveTextContent(
      "Plan bugÃ¼n netleÅŸir.",
    );

    rerender(<TypewriterHeading text="Ekip yarÄ±na hazÄ±r." />);

    expect(container.querySelector("[data-typewriter-text]")).toHaveTextContent(
      "Ekip yarÄ±na hazÄ±r.",
    );
    expect(container.querySelectorAll('[data-typewriter-visible="true"]').length).toBe(0);
    expect(
      screen.getByRole("heading", { level: 1, name: "Ekip yarÄ±na hazÄ±r." }),
    ).toBeVisible();
  });
});
