import { AlertCircle, Check, ChevronLeft, ChevronRight, Clock3, Users2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "./section-heading";

const rows = [
  { time: "08:00", name: "Gündüz", team: "Acil Servis", people: "8 kişi", tone: "bg-primary" },
  { time: "16:00", name: "Akşam", team: "Acil Servis", people: "6 kişi", tone: "bg-accent-foreground" },
  { time: "20:00", name: "Gece", team: "Yoğun Bakım", people: "5 kişi", tone: "bg-success" },
];

export function ProductShowcase() {
  return (
    <section id="product" className="scroll-mt-24 border-y border-border bg-secondary/30 px-5 py-20 sm:px-6 lg:px-8 lg:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]"><SectionHeading align="left" eyebrow="Planlama panosu" title="Karmaşık vardiyaları sakin bir çalışma yüzeyine dönüştürün" description="Kapasiteyi, talepleri ve görev dağılımını farklı ekranlarda aramak yerine aynı karar alanında değerlendirin." /><div className="hidden max-w-sm gap-3 lg:grid">{["Uygunluk ve izinler planın yanında", "Açık ihtiyaçlar ekibin karşısında", "Değişiklikler tek noktadan paylaşılır"].map((item) => <p key={item} className="flex items-center gap-3 text-sm font-semibold"><span className="grid size-6 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-3.5" /></span>{item}</p>)}</div></div>

        <Card className="landing-elevation mt-12 overflow-hidden rounded-[1.75rem] border-border bg-card shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-4 sm:px-7"><div><p className="font-heading font-extrabold">Mayıs vardiya planı</p><p className="mt-1 text-xs text-muted-foreground">Acil Servis · 12–18 Mayıs</p></div><div className="flex items-center gap-2" aria-hidden="true"><span className="grid size-9 place-items-center rounded-xl border border-border"><ChevronLeft className="size-4" /></span><Badge variant="secondary">Bu hafta</Badge><span className="grid size-9 place-items-center rounded-xl border border-border"><ChevronRight className="size-4" /></span></div></div>
          <div className="grid lg:grid-cols-[1fr_19rem]">
            <div className="min-w-0 p-4 sm:p-7"><div className="grid grid-cols-[4.5rem_1fr_auto] border-b border-border pb-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground"><span>Saat</span><span>Vardiya ve birim</span><span>Ekip</span></div><div className="divide-y divide-border">{rows.map((row) => <div key={row.time} className="grid grid-cols-[4.5rem_1fr_auto] items-center py-5"><time dateTime={row.time} className="font-data text-xs font-bold text-primary">{row.time}</time><div className="flex min-w-0 items-center gap-3"><span className={`size-2.5 shrink-0 rounded-full ${row.tone}`} /><div className="min-w-0"><p className="font-heading truncate text-sm font-extrabold">{row.name}</p><p className="mt-1 truncate text-xs text-muted-foreground">{row.team}</p></div></div><span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground"><Users2 className="size-4" />{row.people}</span></div>)}</div></div>
            <aside className="border-t border-border bg-secondary/35 p-5 lg:border-l lg:border-t-0 lg:p-7" aria-label="Plan durumu"><p className="font-heading text-sm font-extrabold">Plan durumu</p><div className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">{[{ icon: Check, label: "Kapsanan vardiya", value: "18 / 20", color: "text-success bg-success/10" }, { icon: AlertCircle, label: "Açık ihtiyaç", value: "2 vardiya", color: "text-warning bg-warning/10" }, { icon: Clock3, label: "Bekleyen talep", value: "4 talep", color: "text-primary bg-primary/10" }].map(({ icon: Icon, label, value, color }) => <div key={label} className="rounded-2xl border border-border bg-card p-4"><div className={`grid size-9 place-items-center rounded-xl ${color}`}><Icon className="size-4" /></div><p className="font-data mt-4 text-lg font-extrabold">{value}</p><p className="mt-1 text-xs text-muted-foreground">{label}</p></div>)}</div></aside>
          </div>
        </Card>
      </div>
    </section>
  );
}
