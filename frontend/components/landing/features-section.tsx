import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { featureItems, trustItems } from "./landing-content";
import { SectionHeading } from "./section-heading";

const iconTone = [
  "bg-primary/10 text-primary",
  "bg-accent text-accent-foreground",
  "bg-success/10 text-success",
  "bg-secondary text-secondary-foreground",
  "bg-warning/10 text-warning",
  "bg-destructive/10 text-destructive",
];

const cardSpan = [
  "lg:col-span-7",
  "lg:col-span-5",
  "lg:col-span-4",
  "lg:col-span-4",
  "lg:col-span-4",
  "lg:col-span-12",
];

export function TrustStrip() {
  return (
    <section aria-label="Ürün güvenceleri" data-landing-reveal className="border-b border-border bg-secondary/35">
      <div className="landing-shell grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        {trustItems.map(({ title, description, icon: Icon }, index) => (
          <div
            key={title}
            data-trust-item
            className="trust-strip-item flex gap-3 px-4 py-7 first:pl-0 last:pr-0"
            style={{ "--trust-index": index } as CSSProperties}
          >
            <span className="trust-strip-icon grid size-10 shrink-0 place-items-center rounded-xl border border-primary/10 bg-card text-primary shadow-sm">
              <Icon className="size-5" />
            </span>
            <div>
              <h2 className="font-heading text-sm font-extrabold">{title}</h2>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function FeaturesSection() {
  return (
    <section id="features" data-landing-reveal className="landing-section scroll-mt-24 bg-background">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Tek çalışma alanı"
          title="Planın her parçası aynı dili konuşsun"
          titleClassName="landing-heading-nowrap"
          description="Dağınık tablolar, mesajlar ve son dakika kontrolleri yerine; ekip kapasitesini ve kararları birlikte görün."
        />
        <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-12">
          {featureItems.map(({ title, description, icon: Icon }, index) => (
            <Card
              key={title}
              data-feature-card
              className={`feature-card-motion landing-motion-card group relative overflow-hidden rounded-[1.5rem] border-border bg-card p-7 shadow-none md:min-h-[240px] ${cardSpan[index]}`}
              style={{ "--feature-index": index } as CSSProperties}
            >
              <div className="feature-card-sheen absolute right-0 top-0 size-32 translate-x-1/3 -translate-y-1/3 rounded-full bg-primary/[0.04]" />
              <div className="relative flex h-full flex-col">
                <div className="flex items-center justify-between">
                  <span
                    className={`feature-card-icon grid size-12 place-items-center rounded-2xl ${iconTone[index]}`}
                  >
                    <Icon className="size-5" />
                  </span>
                  <ArrowUpRight className="feature-card-arrow size-5 text-muted-foreground/40" />
                </div>
                <h3
                  className={`font-heading mt-auto pt-12 font-extrabold tracking-[-0.025em] ${
                    index < 2 ? "text-2xl" : "text-xl"
                  }`}
                >
                  {title}
                </h3>
                <p className="mt-3 max-w-xl leading-7 text-muted-foreground">{description}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
