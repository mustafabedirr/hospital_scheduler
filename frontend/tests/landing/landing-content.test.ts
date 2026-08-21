import { describe, expect, it } from "vitest";
import {
  faqItems,
  featureItems,
  navigationItems,
  primaryCtaLabel,
  processSteps,
  trustItems,
} from "@/components/landing/landing-content";

describe("landing content", () => {
  it("keeps Turkish copy readable", () => {
    const content = JSON.stringify({
      faqItems,
      featureItems,
      navigationItems,
      primaryCtaLabel,
      processSteps,
      trustItems,
    });

    expect(content).toContain("Özellikler");
    expect(content).toContain("Ücretsiz başlayın");
    expect(content).not.toMatch(/Ã|Ä|Å/);
  });

  it("describes the real three-step scheduling workflow", () => {
    expect(processSteps.map((step) => step.title)).toEqual([
      "Talepleri toplayın",
      "Planı oluşturun",
      "Ekiple paylaşın",
    ]);
  });
});
