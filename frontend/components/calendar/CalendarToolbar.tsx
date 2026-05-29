import { ChevronDown, ChevronLeft, ChevronRight, Filter } from "lucide-react";
import { useMemo, useState } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { ViewToggle } from "@/components/ui/ViewToggle";

export type CalendarView = "month" | "week" | "day";

type CalendarToolbarProps = {
  month: Date;
  view: CalendarView;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onMonthChange?: (month: Date) => void;
  onViewChange: (view: CalendarView) => void;
  filterOptions?: Array<{
    value: string;
    label: string;
    active: boolean;
    onToggle: () => void;
  }>;
};

export function CalendarToolbar({
  month,
  view,
  onPrev,
  onNext,
  onToday,
  onMonthChange,
  onViewChange,
  filterOptions,
}: CalendarToolbarProps) {
  const [monthOpen, setMonthOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const monthLabel = month.toLocaleDateString("tr-TR", { month: "long", year: "numeric" });
  const activeFilterCount = filterOptions?.filter((option) => option.active).length ?? 0;
  const monthOptions = useMemo(
    () =>
      Array.from({ length: 13 }, (_, index) => {
        const date = new Date(month.getFullYear(), month.getMonth() + index - 6, 1);
        return {
          value: `${date.getFullYear()}-${date.getMonth()}`,
          date,
          label: date.toLocaleDateString("tr-TR", { month: "long", year: "numeric" }),
        };
      }),
    [month]
  );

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
          className="h-9 rounded-xl bg-[#f1f5ff] px-4 text-xs font-black text-blue-700 transition duration-200 hover:-translate-y-0.5 hover:bg-blue-100 hover:shadow-[0_10px_20px_rgba(37,99,235,0.12)] active:translate-y-0 active:scale-[0.98]"
        >
          Bugün
        </button>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => setMonthOpen((open) => !open)}
          className="inline-flex h-10 min-w-[180px] items-center justify-center gap-2 rounded-xl border border-transparent px-4 text-center text-base font-black capitalize text-[#0d1b4c] transition duration-200 hover:border-[#dfe7f4] hover:bg-white hover:shadow-[0_12px_22px_rgba(15,23,42,0.06)] active:scale-[0.98]"
        >
          {monthLabel}
          <ChevronDown className={`h-4 w-4 transition duration-200 ${monthOpen ? "rotate-180 text-blue-600" : "text-[#73819a]"}`} />
        </button>
        {monthOpen && onMonthChange ? (
          <div className="absolute left-1/2 top-12 z-40 grid w-[220px] -translate-x-1/2 gap-1 rounded-2xl border border-[#dfe7f4] bg-white p-2 shadow-[0_18px_42px_rgba(15,23,42,0.14)]">
            {monthOptions.map((option) => {
              const active =
                option.date.getFullYear() === month.getFullYear() &&
                option.date.getMonth() === month.getMonth();
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onMonthChange(option.date);
                    setMonthOpen(false);
                  }}
                  className={`h-9 rounded-xl px-3 text-left text-xs font-black capitalize transition duration-200 hover:bg-blue-50 hover:text-blue-700 active:scale-[0.98] ${
                    active ? "bg-blue-600 text-white hover:bg-blue-600 hover:text-white" : "text-[#40506d]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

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
        {filterOptions ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => setFilterOpen((open) => !open)}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#dfe7f4] bg-white px-4 text-xs font-black text-[#40506d] transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:bg-[#f3f7ff] hover:text-blue-600 hover:shadow-[0_10px_20px_rgba(37,99,235,0.1)] active:translate-y-0 active:scale-[0.98]"
            >
              <Filter className="h-4 w-4" />
              Filtrele
              <span className="rounded-full bg-blue-50 px-1.5 py-0.5 text-[10px] text-blue-700">{activeFilterCount}</span>
              <ChevronDown className={`h-4 w-4 transition duration-200 ${filterOpen ? "rotate-180" : ""}`} />
            </button>
            {filterOpen ? (
              <div className="absolute right-0 top-12 z-40 grid w-[190px] gap-1 rounded-2xl border border-[#dfe7f4] bg-white p-2 shadow-[0_18px_42px_rgba(15,23,42,0.14)]">
                {filterOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={option.onToggle}
                    className={`flex h-9 items-center justify-between rounded-xl px-3 text-xs font-black transition duration-200 hover:bg-blue-50 hover:text-blue-700 active:scale-[0.98] ${
                      option.active ? "text-blue-700" : "text-[#40506d]"
                    }`}
                  >
                    {option.label}
                    <span
                      className={`h-4 w-4 rounded-full border transition duration-200 ${
                        option.active
                          ? "border-blue-600 bg-blue-600 shadow-[0_0_0_3px_rgba(37,99,235,0.12)]"
                          : "border-[#cbd6e6]"
                      }`}
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
