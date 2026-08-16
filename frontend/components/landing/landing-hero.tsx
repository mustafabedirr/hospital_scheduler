import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HeroPreviewCarousel } from "./hero-preview-carousel";
import { heroPreviewItems } from "./landing-content";

export function LandingHero() {
  return (
    <section className="relative overflow-hidden bg-[radial-gradient(circle_at_82%_20%,rgba(255,255,255,0.18),transparent_24%),radial-gradient(circle_at_12%_86%,rgba(143,103,255,0.28),transparent_28%),linear-gradient(135deg,#2f54db_0%,#4f6df7_52%,#6b97ff_100%)] text-white">
      <div className="mx-auto grid min-h-[720px] max-w-7xl items-center gap-14 px-5 py-16 sm:px-6 lg:grid-cols-[0.86fr_1.14fr] lg:px-8 lg:py-24">
        <div>
          <Badge className="border border-white/20 bg-white/12 text-white shadow-none backdrop-blur-md">Sağlık ekipleri için akıllı planlama</Badge>
          <h1 className="mt-7 text-balance text-5xl font-black leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-7xl">Ekibin ritmini bozmadan planlayın.</h1>
          <p className="mt-7 max-w-xl text-pretty text-lg leading-8 text-white/82 sm:text-xl">Vardiya, nöbet, izin ve ekip iletişimini tek çalışma alanında birleştirin. Daha adil planlar üretin, değişiklikleri daha erken görün.</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="rounded-xl bg-white text-[#3f63ea] shadow-[0_18px_36px_rgba(28,52,125,0.24)] hover:bg-white/92"><Link href="/signup">Demo talep et <ArrowRight /></Link></Button>
            <Button asChild size="lg" variant="outline" className="rounded-xl border-white/28 bg-white/8 text-white hover:bg-white/14 hover:text-white"><a href="#features">Özellikleri incele</a></Button>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-white/88">{["Kredi kartı gerekmez", "Kurulumsuz başlangıç", "Ekip odaklı destek"].map((item) => <span key={item} className="flex items-center gap-2"><CheckCircle2 className="size-4 text-white" />{item}</span>)}</div>
        </div>
        <div className="relative mx-auto w-full max-w-2xl">
          <div className="absolute -inset-7 rounded-[2.5rem] bg-white/12 blur-3xl" />
          <div className="hero-board-glass relative rounded-[1.75rem] p-3 sm:p-5">
            <div className="mb-4 flex items-center justify-between px-2 text-white/72"><span className="text-xs font-bold uppercase tracking-[0.18em]">Canlı ürün görünümü</span><span className="flex items-center gap-2 text-xs"><span className="size-2 rounded-full bg-emerald-300" /> Sistem hazır</span></div>
            <HeroPreviewCarousel items={heroPreviewItems} />
          </div>
        </div>
      </div>
    </section>
  );
}
