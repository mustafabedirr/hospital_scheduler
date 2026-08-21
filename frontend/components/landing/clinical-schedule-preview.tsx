import { BellRing, CalendarDays, ChevronDown, Clock3, Users2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { scheduleDays, scheduleItems } from "./landing-content";

const statusTone = {
  primary: "border-primary/15 bg-primary/10 text-primary",
  accent: "border-accent bg-accent text-accent-foreground",
  success: "border-success/20 bg-success/10 text-success",
};

export function ClinicalSchedulePreview() {
  return (
    <section role="region" aria-labelledby="clinical-preview-title" className="clinical-preview-enter landing-elevation-strong relative overflow-hidden rounded-[1.75rem] border border-white/45 bg-card text-card-foreground">
      <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><CalendarDays className="size-5" /></span>
          <div><p id="clinical-preview-title" className="font-heading text-sm font-extrabold">MediPlan vardiya planı önizlemesi</p><p className="text-xs text-muted-foreground">12–18 Mayıs · Acil Servis</p></div>
        </div>
        <span aria-hidden="true" className="grid size-9 place-items-center rounded-xl border border-border bg-background text-muted-foreground"><ChevronDown className="size-4" /></span>
      </div>

      <div className="grid grid-cols-7 gap-1 border-b border-border bg-secondary/45 px-3 py-3 sm:px-5">
        {scheduleDays.map((item) => <div key={item.date} aria-current={item.active ? "date" : undefined} className={`flex min-w-0 flex-col items-center rounded-xl px-1 py-2 ${item.active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground"}`}><span className="text-[10px] font-bold uppercase tracking-wide">{item.day}</span><span className="font-data mt-1 text-sm font-bold">{item.date}</span></div>)}
      </div>

      <div className="grid gap-5 p-4 sm:grid-cols-[1fr_10.5rem] sm:p-6">
        <div>
          <div className="mb-4 flex items-center justify-between"><div><p className="font-heading text-sm font-extrabold">14 Mayıs Çarşamba</p><p className="mt-0.5 text-xs text-muted-foreground">3 planlanmış görev</p></div><Badge variant="secondary" className="border border-primary/10 bg-primary/5 text-primary">Güncel</Badge></div>
          <div className="relative space-y-3 pl-4">
            <span className="clinical-timeline-line absolute bottom-5 left-[5px] top-5 w-px bg-primary/25" />
            {scheduleItems.map((item) => <article key={`${item.time}-${item.title}`} className="relative rounded-2xl border border-border bg-background/80 p-3.5 shadow-sm"><span className="absolute -left-[1.05rem] top-5 size-2.5 rounded-full border-2 border-card bg-primary" /><div className="flex items-start justify-between gap-3"><div><time dateTime={item.time} className="font-data text-[11px] font-bold text-primary">{item.time}–{item.endTime}</time><h3 className="font-heading mt-1 text-sm font-extrabold">{item.title}</h3><p className="mt-1 text-xs text-muted-foreground">{item.unit}</p></div><span className={`rounded-full border px-2 py-1 text-[10px] font-bold ${statusTone[item.tone]}`}>{item.status}</span></div></article>)}
          </div>
        </div>
        <aside className="grid grid-cols-3 gap-2 sm:grid-cols-1" aria-label="Plan özeti">
          {[{ icon: Clock3, value: "24 sa", label: "Planlanan" }, { icon: Users2, value: "12", label: "Ekip üyesi" }, { icon: BellRing, value: "2", label: "Bekleyen talep" }].map(({ icon: Icon, value, label }) => <div key={label} className="rounded-2xl border border-border bg-secondary/45 p-3"><Icon className="size-4 text-primary" /><p className="font-data mt-3 text-base font-extrabold">{value}</p><p className="mt-1 text-[10px] leading-4 text-muted-foreground">{label}</p></div>)}
        </aside>
      </div>
    </section>
  );
}
