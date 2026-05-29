import { ChevronLeft, ChevronRight, Filter } from "lucide-react";
import { IconButton } from "@/components/ui/IconButton";
import { ViewToggle } from "@/components/ui/ViewToggle";

export type CalendarView = "month" | "week" | "day";

type CalendarToolbarProps = {
  month: Date;
  view: CalendarView;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onViewChange: (view: CalendarView) => void;
  onFilter?: () => void;
};

export function CalendarToolbar({
  month,
  view,
  onPrev,
  onNext,
  onToday,
  onViewChange,
  onFilter,
}: CalendarToolbarProps) {
  const monthLabel = month.toLocaleDateString("tr-TR", { month: "long", year: "numeric" });

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <IconButton label="Önceki" onClick={onPrev}>
          <ChevronLeft className="h-4 w-4" />
        </IconButton>
        <IconButton label="Sonraki" onClick={onNext}>
          <ChevronRight className="h-4 w-4" />
        </IconButton>
        <button
          type="button"
          onClick={onToday}
          className="h-9 rounded-xl bg-[#f1f5ff] px-4 text-xs font-black text-blue-700 transition hover:-translate-y-0.5 hover:bg-blue-100 active:translate-y-0"
        >
          Bugün
        </button>
      </div>

      <div className="text-center text-base font-black capitalize text-[#0d1b4c]">{monthLabel}</div>

      <div className="flex items-center gap-2">
        <ViewToggle
          value={view}
          onChange={onViewChange}
          options={[
            { value: "month", label: "Ay" },
            { value: "week", label: "Hafta" },
            { value: "day", label: "Gün" },
          ]}
        />
        {onFilter ? (
          <button
            type="button"
            onClick={onFilter}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#dfe7f4] bg-white px-4 text-xs font-black text-[#40506d] transition hover:-translate-y-0.5 hover:border-blue-200 hover:bg-[#f3f7ff] hover:text-blue-600 active:translate-y-0"
          >
            <Filter className="h-4 w-4" />
            Filtrele
          </button>
        ) : null}
      </div>
    </div>
  );
}
