import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LandingHeader } from "@/components/landing/landing-header";

describe("LandingHeader", () => {
  it("animates the brand mark independently from its container", () => {
    render(<LandingHeader />);

    const brandLink = screen.getByRole("link", { name: "MediPlan ana sayfa" });
    const brandBox = brandLink.querySelector("span");
    const brandMark = brandLink.querySelector("img");

    expect(brandBox).not.toHaveClass("landing-brand-mark-spin");
    expect(brandMark).toHaveClass("landing-brand-mark-spin");
  });
});
