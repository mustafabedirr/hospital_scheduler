import { FeaturesSection, TrustStrip } from "@/components/landing/features-section";
import { FaqSection, HowItWorksSection, LandingCta } from "@/components/landing/how-faq-sections";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";
import { LandingHero } from "@/components/landing/landing-hero";
import { ProductShowcase } from "@/components/landing/product-showcase";

export default function LandingPage() {
  return (
    <div data-landing-scroll-root className="landing-page landing-viewport min-h-screen bg-background text-foreground">
      <a href="#main-content" className="sr-only z-[100] rounded-xl bg-card px-4 py-3 font-semibold shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-4">İçeriğe geç</a>
      <LandingHeader />
      <main id="main-content">
        <div data-landing-fold className="landing-fold">
          <LandingHero />
          <TrustStrip />
        </div>
        <FeaturesSection />
        <ProductShowcase />
        <HowItWorksSection />
        <FaqSection />
        <LandingCta />
      </main>
      <LandingFooter />
    </div>
  );
}
