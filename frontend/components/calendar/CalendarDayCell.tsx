import { Check } from "lucide-react";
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
  onCreateRequestFromDate: (date: string) => void;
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

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onDateClick(dateKey)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onDateClick(dateKey);
        }
      }}
      className={`relative flex min-h-[118px] flex-col border-r border-t border-[#e5ecf6] p-2 text-left transition duration-200 ${
        inMonth ? "bg-white text-[#0d1b4c]" : "bg-[#f8faff] text-[#8a96ad]"
      } ${
        mode === "request-selection"
          ? "hover:bg-blue-50/60 hover:shadow-[inset_0_0_0_1px_rgba(37,99,235,0.18)]"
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

      <span className="grid gap-1.5">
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
          <span className="rounded-lg bg-[#f1f5fb] px-2 py-1 text-[11px] font-black text-[#52617d]">
            +{overflowCount} daha fazla
          </span>
        ) : null}
      </span>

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
