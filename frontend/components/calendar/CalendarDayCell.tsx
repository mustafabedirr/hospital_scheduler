import { Ban, Check } from "lucide-react";
import { DayDetailPopover } from "./DayDetailPopover";
import { ShiftEventChip } from "./ShiftEventChip";
import type { CalendarEvent, WorkCalendarMode } from "./WorkCalendar";

type CalendarDayCellProps = {
  date: Date;
  dateKey: string;
  inMonth: boolean;
  mode: WorkCalendarMode;
  events: CalendarEvent[];
  selected: boolean;
  activeEvent: CalendarEvent | null;
  onDateClick: (dateKey: string) => void;
  onEventClick: (event: CalendarEvent) => void;
  onClosePopover: () => void;
  onCreateRequestFromDate: (date: string, event?: CalendarEvent) => void;
};

function formatPopoverDate(dateKey: string) {
  return new Date(`${dateKey}T12:00:00`).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long",
  });
}

export function CalendarDayCell({
  date,
  dateKey,
  inMonth,
  mode,
  events,
  selected,
  activeEvent,
  onDateClick,
  onEventClick,
  onClosePopover,
  onCreateRequestFromDate,
}: CalendarDayCellProps) {
  const visibleEvents = events.slice(0, 2);
  const overflowCount = Math.max(events.length - visibleEvents.length, 0);
  const isEmptyViewCell = mode === "view" && events.length === 0 && inMonth;
  const handleCellRequest = () => {
    if (mode === "view" && events.length === 0 && !inMonth) return;
    onDateClick(dateKey);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleCellRequest}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleCellRequest();
        }
      }}
      className={`relative flex min-h-0 flex-col border-r border-t border-[#e5ecf6] p-2 text-left transition duration-200 ${
        inMonth ? "bg-white text-[#0d1b4c]" : "bg-[#f8faff] text-[#8a96ad]"
      } ${
        mode === "request-selection"
          ? "hover:bg-blue-50/60 hover:shadow-[inset_0_0_0_1px_rgba(37,99,235,0.18)]"
          : isEmptyViewCell
            ? "group cursor-pointer hover:bg-red-50/40 hover:shadow-[inset_0_0_0_1px_rgba(239,68,68,0.18)]"
            : "hover:bg-[#fbfdff]"
      } ${selected ? "bg-blue-50 shadow-[inset_0_0_0_2px_rgba(37,99,235,0.72)]" : ""}`}
    >
      <span className="mb-2 flex items-center justify-between">
        <span className={`text-xs font-black ${inMonth ? "text-[#0d1b4c]" : "text-[#8a96ad]"}`}>
          {date.getDate()}
        </span>
        {selected ? (
          <span className="grid h-5 w-5 place-items-center rounded-full bg-blue-600 text-white">
            <Check className="h-3.5 w-3.5" />
          </span>
        ) : null}
      </span>

      <span className="grid min-w-0 max-w-full gap-1.5 overflow-hidden">
        {visibleEvents.map((event) => (
          <ShiftEventChip
            key={event.id}
            title={event.title}
            type={event.type}
            startTime={event.startTime}
            endTime={event.endTime}
            compact
            onClick={() => (mode === "request-selection" ? onDateClick(dateKey) : onEventClick(event))}
          />
        ))}
        {overflowCount > 0 ? (
          <span className="max-w-full truncate rounded-lg bg-[#f1f5fb] px-2 py-1 text-[11px] font-black text-[#52617d]">
            +{overflowCount} daha fazla
          </span>
        ) : null}
      </span>

      {isEmptyViewCell ? (
        <span className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition duration-200 group-hover:opacity-100">
          <span className="grid h-10 w-10 place-items-center rounded-full border border-red-100 bg-white/90 text-red-500 shadow-[0_14px_30px_rgba(239,68,68,0.16)] transition duration-300 group-hover:scale-110 group-hover:animate-pulse">
            <Ban className="h-5 w-5" />
          </span>
        </span>
      ) : null}

      {activeEvent ? (
        <DayDetailPopover
          event={activeEvent}
          dateLabel={formatPopoverDate(dateKey)}
          onClose={onClosePopover}
          onCreateRequest={onCreateRequestFromDate}
        />
      ) : null}
    </div>
  );
}
