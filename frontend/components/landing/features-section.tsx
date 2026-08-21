import { ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { featureItems, trustItems } from "./landing-content";
import { SectionHeading } from "./section-heading";

const iconTone = ["bg-primary/10 text-primary", "bg-accent text-accent-foreground", "bg-success/10 text-success", "bg-secondary text-secondary-foreground", "bg-warning/10 text-warning", "bg-destructive/10 text-destructive"];
const cardSpan = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4", "lg:col-span-12"];

export function TrustStrip() {
  return (
    <section aria-label="Ürün güvenceleri" className="border-b border-border bg-secondary/35">
      <div className="mx-auto grid max-w-7xl divide-y divide-border px-5 sm:grid-cols-2 sm:divide-x sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:px-8">
        {trustItems.map(({ title, description, icon: Icon }) => <div key={title} className="flex gap-3 px-4 py-7 first:pl-0 last:pr-0"><span className="grid size-10 shrink-0 place-items-center rounded-xl border border-primary/10 bg-card text-primary shadow-sm"><Icon className="size-5" /></span><div><h2 className="font-heading text-sm font-extrabold">{title}</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p></div></div>)}
      </div>
    </section>
  );
}

export function FeaturesSection() {
  return (
    <section id="features" className="scroll-mt-24 bg-background px-5 py-20 sm:px-6 lg:px-8 lg:py-28">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow="Tek çalışma alanı" title="Planın her parçası aynı dili konuşsun" description="Dağınık tablolar, mesajlar ve son dakika kontrolleri yerine; ekip kapasitesini ve kararları birlikte görün." />
        <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-12">
          {featureItems.map(({ title, description, icon: Icon }, index) => <Card key={title} className={`landing-motion-card group relative overflow-hidden rounded-[1.5rem] border-border bg-card p-7 shadow-none transition duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-[0_24px_54px_-36px_hsl(var(--primary)/0.45)] md:min-h-[240px] ${cardSpan[index]}`}><div className="absolute right-0 top-0 size-32 translate-x-1/3 -translate-y-1/3 rounded-full bg-primary/[0.04] transition-transform duration-500 group-hover:scale-125" /><div className="relative flex h-full flex-col"><div className="flex items-center justify-between"><span className={`grid size-12 place-items-center rounded-2xl ${iconTone[index]}`}><Icon className="size-5" /></span><ArrowUpRight className="size-5 text-muted-foreground/40 transition group-hover:text-primary" /></div><h3 className={`font-heading mt-auto pt-12 font-extrabold tracking-[-0.025em] ${index < 2 ? "text-2xl" : "text-xl"}`}>{title}</h3><p className="mt-3 max-w-xl leading-7 text-muted-foreground">{description}</p></div></Card>)}
        </div>
      </div>
    </section>
  );
}
