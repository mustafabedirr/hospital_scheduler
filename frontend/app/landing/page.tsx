import { FeaturesSection, TrustStrip } from "@/components/landing/features-section";
import { FaqSection, HowItWorksSection, LandingCta } from "@/components/landing/how-faq-sections";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";
import { LandingHero } from "@/components/landing/landing-hero";
import { ProductShowcase } from "@/components/landing/product-showcase";

export default function LandingPage() {
  return <div className="min-h-screen bg-background text-foreground"><a href="#main-content" className="sr-only z-[100] rounded-md bg-card px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4">İçeriğe geç</a><LandingHeader /><main id="main-content"><LandingHero /><TrustStrip /><FeaturesSection /><ProductShowcase /><HowItWorksSection /><FaqSection /><LandingCta /></main><LandingFooter /></div>;
}
