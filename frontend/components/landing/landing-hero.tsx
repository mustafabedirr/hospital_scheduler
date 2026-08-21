import Link from "next/link";
import { ArrowRight, CheckCircle2, PlayCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClinicalSchedulePreview } from "./clinical-schedule-preview";
import { primaryCtaLabel } from "./landing-content";

export function LandingHero() {
  return (
    <section className="landing-hero relative isolate overflow-hidden text-white">
      <div className="landing-grid pointer-events-none absolute inset-0" />
      <div className="relative mx-auto grid min-h-[700px] max-w-7xl items-center gap-14 px-5 py-16 sm:px-6 lg:grid-cols-[0.78fr_1.22fr] lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <Badge className="border border-white/20 bg-white/10 text-white shadow-none backdrop-blur-md">Sağlık ekipleri için planlama merkezi</Badge>
          <h1 className="font-heading mt-7 text-balance text-5xl font-extrabold leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-[4.5rem]">Her vardiya, doğru ekip ve net bir plan.</h1>
          <p className="mt-7 max-w-xl text-pretty text-lg leading-8 text-white/80 sm:text-xl">Vardiya, nöbet, izin ve ekip taleplerini tek çalışma alanında birleştirin. Planın tamamını görün, değişiklikleri zamanında yönetin.</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="rounded-xl bg-white px-7 text-primary shadow-[0_18px_36px_hsl(var(--foreground)/0.24)] hover:bg-white/90"><Link href="/signup">{primaryCtaLabel} <ArrowRight /></Link></Button>
            <Button asChild size="lg" variant="outline" className="rounded-xl border-white/25 bg-white/10 text-white hover:bg-white/15 hover:text-white"><a href="#product"><PlayCircle /> Ürünü inceleyin</a></Button>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-white/82">{["Ortak plan görünümü", "Rol bazlı erişim", "Talep ve değişim akışı"].map((item) => <span key={item} className="flex items-center gap-2"><CheckCircle2 className="size-4" />{item}</span>)}</div>
        </div>
        <div className="relative mx-auto w-full max-w-3xl lg:-mr-14"><div className="absolute -inset-10 rounded-[3rem] bg-white/10 blur-3xl" /><ClinicalSchedulePreview /></div>
      </div>
    </section>
  );
}
