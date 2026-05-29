import { useMemo, useState } from "react";
import { CalendarDayCell } from "./CalendarDayCell";
import type { ShiftType } from "./ShiftEventChip";

export type WorkCalendarMode = "view" | "request-selection";
export type WorkCalendarView = "month" | "week" | "day";

export type CalendarEvent = {
  id: string;
  date: string;
  title: string;
  type: ShiftType;
  shiftTypeId?: number | null;
  startTime?: string;
  endTime?: string;
  departmentName?: string;
};

export type WorkCalendarProps = {
  mode: WorkCalendarMode;
  month: Date;
  view?: WorkCalendarView;
  events: CalendarEvent[];
  selectedDates?: string[];
  onDateSelect?: (date: string) => void;
  onEventClick?: (event: CalendarEvent) => void;
  onCreateRequestFromDate?: (date: string, event?: CalendarEvent) => void;
};

const weekdays = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

const eventDisplayPriority: Record<ShiftType, number> = {
  bloklu: 0,
  talep: 1,
  mesai: 2,
  nobet: 2,
  izin: 3,
  dinlenme: 4,
  tatil: 4,
};

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getMonthCells(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const mondayOffset = (first.getDay() + 6) % 7;
  const start = new Date(first);
  start.setDate(first.getDate() - mondayOffset);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cellCount = Math.ceil((mondayOffset + daysInMonth) / 7) * 7;

  return Array.from({ length: cellCount }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
}

function getWeekCells(month: Date) {
  const focusDate = new Date(month);
  const mondayOffset = (focusDate.getDay() + 6) % 7;
  const start = new Date(focusDate);
  start.setDate(focusDate.getDate() - mondayOffset);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
}

export function WorkCalendar({
  mode,
  month,
  view = "month",
  events,
  selectedDates = [],
  onDateSelect,
  onEventClick,
  onCreateRequestFromDate,
}: WorkCalendarProps) {
  const [activeEventId, setActiveEventId] = useState<string | null>(null);

  const groupedEvents = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const event of events) {
      const list = map.get(event.date) ?? [];
      list.push(event);
      map.set(event.date, list);
    }
    for (const list of map.values()) {
      list.sort((first, second) => eventDisplayPriority[first.type] - eventDisplayPriority[second.type]);
    }
    return map;
  }, [events]);

  const cells = useMemo(() => {
    if (view === "day") return [month];
    if (view === "week") return getWeekCells(month);
    return getMonthCells(month);
  }, [month, view]);
  const headerDays = useMemo(() => {
    if (view !== "day") return weekdays;
    return [
      month.toLocaleDateString("tr-TR", {
        weekday: "short",
        day: "numeric",
        month: "short",
      }),
    ];
  }, [month, view]);

  const handleDateClick = (dateKey: string) => {
    if (mode === "request-selection") {
      onDateSelect?.(dateKey);
      return;
    }

    const dayEvents = groupedEvents.get(dateKey) ?? [];
    const firstEvent =
      dayEvents.find((event) => event.type === "mesai" || event.type === "nobet") ?? dayEvents[0];
    if (firstEvent) {
      setActiveEventId(firstEvent.id);
      onEventClick?.(firstEvent);
      return;
    }

    onCreateRequestFromDate?.(dateKey);
  };

  const handleEventClick = (event: CalendarEvent) => {
    if (mode === "view") {
      setActiveEventId(event.id);
      onEventClick?.(event);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-[18px] border border-[#dfe7f4] bg-white">
      <div className={`grid border-b border-[#dfe7f4] bg-[#fbfdff] ${view === "day" ? "grid-cols-1" : "grid-cols-7"}`}>
        {headerDays.map((day) => (
          <div key={day} className="h-7 border-r border-[#e5ecf6] text-center text-[11px] font-black leading-7 text-[#52617d] last:border-r-0">
            {day}
          </div>
        ))}
      </div>
      <div className={`grid min-h-0 flex-1 auto-rows-fr ${view === "day" ? "grid-cols-1" : "grid-cols-7"}`}>
        {cells.map((date) => {
          const dateKey = toDateKey(date);
          const dayEvents = groupedEvents.get(dateKey) ?? [];
          const activeEvent = dayEvents.find((event) => event.id === activeEventId) ?? null;

          return (
            <CalendarDayCell
              key={dateKey}
              date={date}
              dateKey={dateKey}
              inMonth={date.getMonth() === month.getMonth()}
              mode={mode}
              events={dayEvents}
              selected={selectedDates.includes(dateKey)}
              activeEvent={activeEvent}
              onDateClick={handleDateClick}
              onEventClick={handleEventClick}
              onClosePopover={() => setActiveEventId(null)}
              onCreateRequestFromDate={(dateValue, event) => onCreateRequestFromDate?.(dateValue, event)}
            />
          );
        })}
      </div>
      <div className="flex min-h-9 flex-wrap items-center gap-3 border-t border-[#e5ecf6] bg-[#fbfdff] px-3 py-1.5 text-[11px] font-bold text-[#63708a]">
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />Mesai</span>
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-violet-600" />Nöbet</span>
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-orange-500" />İzin</span>
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-slate-300" />Dinlenme</span>
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" />Resmi tatil</span>
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-sky-500" />Talep</span>
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-rose-500" />Bloklu</span>
        <span className="ml-auto text-[#8a96ad]">
          {mode === "view"
            ? "Günlere tıklayarak vardiya detaylarını görüntüleyebilir veya talep oluşturabilirsiniz."
            : `${selectedDates.length} gün seçildi`}
        </span>
      </div>
    </div>
  );
}
