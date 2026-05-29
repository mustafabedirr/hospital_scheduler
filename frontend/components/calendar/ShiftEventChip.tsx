export type ShiftType = "mesai" | "nobet" | "izin" | "dinlenme" | "tatil" | "talep" | "bloklu";

type ShiftEventChipProps = {
  title: string;
  type: ShiftType;
  startTime?: string;
  endTime?: string;
  compact?: boolean;
  onClick?: () => void;
};

const chipTone: Record<
  ShiftType,
  {
    shell: string;
    badge: string;
    code: string;
  }
> = {
  mesai: {
    shell: "border-emerald-100 bg-emerald-50/70 text-[#101936] hover:border-emerald-200 hover:bg-emerald-50",
    badge: "border-emerald-500 bg-white text-emerald-600 shadow-[0_5px_12px_rgba(16,185,129,0.14)]",
    code: "M",
  },
  nobet: {
    shell: "border-violet-100 bg-violet-50/75 text-[#101936] hover:border-violet-200 hover:bg-violet-50",
    badge: "border-violet-500 bg-white text-violet-600 shadow-[0_5px_12px_rgba(124,58,237,0.14)]",
    code: "N",
  },
  izin: {
    shell: "border-orange-100 bg-orange-50/75 text-[#101936] hover:border-orange-200 hover:bg-orange-50",
    badge: "border-orange-500 bg-white text-orange-600 shadow-[0_5px_12px_rgba(249,115,22,0.14)]",
    code: "İ",
  },
  dinlenme: {
    shell: "border-slate-200 bg-white text-[#101936] hover:border-slate-300 hover:bg-slate-50",
    badge: "border-slate-300 bg-slate-50 text-slate-500 shadow-[0_5px_12px_rgba(100,116,139,0.12)]",
    code: "-",
  },
  tatil: {
    shell: "border-red-100 bg-red-50/75 text-[#101936] hover:border-red-200 hover:bg-red-50",
    badge: "border-red-500 bg-white text-red-600 shadow-[0_5px_12px_rgba(239,68,68,0.14)]",
    code: "T",
  },
  talep: {
    shell: "border-sky-100 bg-sky-50/75 text-[#101936] hover:border-sky-200 hover:bg-sky-50",
    badge: "border-sky-500 bg-white text-sky-600 shadow-[0_5px_12px_rgba(14,165,233,0.14)]",
    code: "R",
  },
  bloklu: {
    shell: "border-rose-100 bg-rose-50/75 text-[#101936] hover:border-rose-200 hover:bg-rose-50",
    badge: "border-rose-500 bg-white text-rose-600 shadow-[0_5px_12px_rgba(244,63,94,0.14)]",
    code: "B",
  },
};

function shortenHolidayTitle(title: string) {
  const normalized = title.toLocaleLowerCase("tr-TR");
  if (normalized.includes("ramazan")) return "Ramazan Bayramı";
  if (normalized.includes("kurban")) return "Kurban Bayramı";
  if (normalized.includes("ulusal egemenlik")) return "23 Nisan";
  if (normalized.includes("gençlik") || normalized.includes("genclik")) return "19 Mayıs";
  if (normalized.includes("demokrasi")) return "15 Temmuz";
  if (normalized.includes("zafer")) return "30 Ağustos";
  if (normalized.includes("cumhuriyet")) return "29 Ekim";
  if (normalized.includes("emek")) return "1 Mayıs";
  if (normalized.includes("yılbaşı") || normalized.includes("yilbasi")) return "Yılbaşı";
  return title.length > 18 ? "Resmi Tatil" : title;
}

export function ShiftEventChip({
  title,
  type,
  startTime,
  endTime,
  compact = false,
  onClick,
}: ShiftEventChipProps) {
  const tone = chipTone[type];
  const timeLabel = startTime && endTime ? `${startTime} - ${endTime}` : startTime;
  const displayTitle = compact && type === "tatil" ? shortenHolidayTitle(title) : title;

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onClick?.();
      }}
      title={title}
      className={`group flex w-full items-center justify-between gap-2 overflow-visible rounded-[10px] border text-left font-black leading-tight transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_22px_rgba(15,23,42,0.08)] active:translate-y-0 active:scale-[0.99] ${tone.shell} ${
        compact ? "min-h-8 px-2.5 py-1" : "min-h-11 px-3 py-2"
      }`}
    >
      <span className="min-w-0 flex-1 pr-1">
        <span className={`${compact ? "text-[12px]" : "text-sm"} block truncate tracking-[-0.01em]`}>
          {displayTitle}
        </span>
        {timeLabel ? (
          <span className={`${compact ? "text-[10px]" : "text-xs"} mt-0.5 block truncate font-extrabold text-[#6b738b]`}>
            {timeLabel}
          </span>
        ) : null}
      </span>
      <span
        className={`grid shrink-0 place-items-center rounded-md border font-black transition duration-200 group-hover:scale-105 ${
          compact ? "h-6 w-6 text-[13px]" : "h-7 w-7 text-sm"
        } ${tone.badge}`}
      >
        {tone.code}
      </span>
    </button>
  );
}
