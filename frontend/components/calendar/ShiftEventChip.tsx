import { CalendarDays, ClipboardList, Clock, Coffee, LockKeyhole, Moon, PartyPopper } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type ShiftType = "mesai" | "nobet" | "izin" | "dinlenme" | "tatil" | "talep" | "bloklu";

type ShiftEventChipProps = {
  title: string;
  type: ShiftType;
  startTime?: string;
  endTime?: string;
  compact?: boolean;
  onClick?: () => void;
};

const toneClass: Record<ShiftType, string> = {
  mesai: "border-emerald-100 bg-emerald-50 text-emerald-800 hover:border-emerald-200 hover:bg-emerald-100",
  nobet: "border-violet-100 bg-violet-50 text-violet-800 hover:border-violet-200 hover:bg-violet-100",
  izin: "border-orange-100 bg-orange-50 text-orange-800 hover:border-orange-200 hover:bg-orange-100",
  dinlenme: "border-slate-100 bg-slate-50 text-slate-600 hover:border-slate-200 hover:bg-slate-100",
  tatil: "border-amber-100 bg-amber-50 text-amber-800 hover:border-amber-200 hover:bg-amber-100",
  talep: "border-sky-100 bg-sky-50 text-sky-800 hover:border-sky-200 hover:bg-sky-100",
  bloklu: "border-rose-100 bg-rose-50 text-rose-800 hover:border-rose-200 hover:bg-rose-100",
};

const iconClass: Record<ShiftType, LucideIcon> = {
  mesai: Clock,
  nobet: Moon,
  izin: Coffee,
  dinlenme: CalendarDays,
  tatil: PartyPopper,
  talep: ClipboardList,
  bloklu: LockKeyhole,
};

const compactTitleMap: Record<string, string> = {
  "Uygun Değil Talebi": "Uyg. değil talebi",
  "Tercihli Boş Gün Talebi": "Boş gün talebi",
  "Bloklu: Uygun Değil": "Bloklu uyg.",
  "Bloklu: Tercihli Boş Gün": "Bloklu boş gün",
  "Bloklu: İzin": "Bloklu izin",
  "Resmi Tatil": "Tatil",
};

export function ShiftEventChip({
  title,
  type,
  startTime,
  endTime,
  compact = false,
  onClick,
}: ShiftEventChipProps) {
  const Icon = iconClass[type];
  const timeLabel = startTime && endTime ? `${startTime} - ${endTime}` : startTime;
  const displayTitle = compact ? compactTitleMap[title] ?? title : title;

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onClick?.();
      }}
      title={title}
      className={`group flex w-full min-w-0 max-w-full items-center gap-1.5 overflow-hidden rounded-[10px] border px-2 text-left text-[11px] font-extrabold leading-tight transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_18px_rgba(15,23,42,0.08)] active:translate-y-0 ${toneClass[type]} ${
        compact ? "min-h-8 py-1" : "min-h-10 py-1.5"
      }`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0 transition group-hover:scale-110" />
      <span className="min-w-0 flex-1 overflow-hidden">
        <span className="block max-w-full truncate">{displayTitle}</span>
        {timeLabel ? <span className="block truncate font-bold opacity-80">{timeLabel}</span> : null}
      </span>
    </button>
  );
}
