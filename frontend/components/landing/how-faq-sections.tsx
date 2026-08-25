import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { faqItems, primaryCtaLabel, processSteps } from "./landing-content";
import { FaqMotionAccordion } from "./faq-motion-accordion";
import { SectionHeading } from "./section-heading";

export function HowItWorksSection() {
  return (
    <section id="how-it-works" data-landing-reveal className="landing-section scroll-mt-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Üç adımda ortak plan"
          title="Talep geldiği andan ekiple paylaşılana kadar"
          description="Gerçek çalışma sırasını bozmadan, her kararı görünür ve takip edilebilir hale getirin."
        />
        <ol className="relative mt-14 grid gap-4 lg:grid-cols-3">
          <span className="absolute left-[16%] right-[16%] top-9 hidden h-px bg-border lg:block" />
          {processSteps.map(({ title, description, icon: Icon }, index) => (
            <li key={title} className="relative">
              <Card className="h-full rounded-[1.5rem] border-border p-7 shadow-none">
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground">
                    <Icon className="size-5" />
                  </span>
                  <span className="font-data text-xs font-bold text-primary">0{index + 1}</span>
                </div>
                <h3 className="font-heading mt-8 text-xl font-extrabold">{title}</h3>
                <p className="mt-3 leading-7 text-muted-foreground">{description}</p>
              </Card>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function FaqSection() {
  return (
    <section
      id="faq"
      data-landing-reveal
      className="scroll-mt-24 border-y border-border bg-card px-5 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.72fr_1.28fr]">
        <SectionHeading
          align="left"
          eyebrow="Sık sorulanlar"
          title="Başlamadan önce bilmek isteyecekleriniz"
          description="MediPlan'ın ekip yapınıza ve planlama düzeninize nasıl uyacağını netleştirin."
        />
        <div className="rounded-[1.5rem] border border-border bg-background px-6 py-2 sm:px-8">
          <FaqMotionAccordion items={faqItems} />
        </div>
      </div>
    </section>
  );
}

export function LandingCta() {
  return (
    <section data-landing-reveal className="px-5 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="landing-hero landing-elevation-strong relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] px-6 py-12 text-white sm:px-10 lg:flex lg:items-center lg:justify-between lg:px-16 lg:py-16">
        <div className="landing-grid pointer-events-none absolute inset-0" />
        <div className="relative max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-white/65">
            Planı birlikte netleştirin
          </p>
          <h2 className="font-heading mt-4 text-3xl font-extrabold tracking-[-0.045em] sm:text-5xl">
            Ekibinizin ritmine uyan çalışma alanını kurun.
          </h2>
          <p className="mt-4 text-lg leading-8 text-white/75">
            Kurum yapınızı oluşturun; vardiya, talepler ve ekip iletişimini aynı planın
            etrafında buluşturun.
          </p>
        </div>
        <Button
          asChild
          size="lg"
          className="relative mt-8 rounded-xl bg-white px-7 text-primary hover:bg-white/90 lg:mt-0"
        >
          <Link href="/signup">
            {primaryCtaLabel} <ArrowRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}
