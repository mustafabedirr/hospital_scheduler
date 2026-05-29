import { ArrowRight, FileText, Send } from "lucide-react";
import type { CalendarEvent } from "./WorkCalendar";

type DayDetailPopoverProps = {
  event: CalendarEvent;
  dateLabel: string;
  onClose: () => void;
  onCreateRequest: (date: string, event?: CalendarEvent) => void;
};

const typeLabel: Record<CalendarEvent["type"], string> = {
  mesai: "Mesai",
  nobet: "Nöbet",
  izin: "İzin",
  dinlenme: "Dinlenme",
  tatil: "Resmi Tatil",
  talep: "Talep",
  bloklu: "Bloklu",
};

export function DayDetailPopover({
  event,
  dateLabel,
  onClose,
  onCreateRequest,
}: DayDetailPopoverProps) {
  const timeLabel =
    event.startTime && event.endTime ? `${event.startTime} - ${event.endTime}` : event.startTime || "-";

  return (
    <div
      className="absolute left-3 top-12 z-30 w-[230px] rounded-2xl border border-[#dfe7f4] bg-white p-3 text-[#0d1b4c] shadow-[0_18px_42px_rgba(15,23,42,0.16)]"
      onClick={(clickEvent) => clickEvent.stopPropagation()}
    >
      <div className="mb-2 flex items-start justify-between gap-3">
        <div>
          <p className="m-0 text-sm font-black">{dateLabel}</p>
          <p className="m-0 mt-1 text-xs font-bold text-[#63708a]">{event.departmentName || "Birim bilgisi yok"}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="grid h-7 w-7 place-items-center rounded-lg text-[#73819a] transition hover:bg-[#f3f7ff] hover:text-blue-600"
          aria-label="Kapat"
        >
          ×
        </button>
      </div>
      <div className="rounded-xl bg-[#f6f8fe] p-3">
        <p className="m-0 text-xs font-black text-blue-700">{typeLabel[event.type]}</p>
        <p className="m-0 mt-1 text-sm font-black">{timeLabel}</p>
        <p className="m-0 mt-1 text-xs font-bold text-[#63708a]">{event.title}</p>
      </div>
      <div className="mt-3 grid gap-2">
        <button
          type="button"
          className="flex h-9 items-center justify-between rounded-xl px-2.5 text-xs font-black text-blue-700 transition hover:bg-blue-50 active:scale-[0.98]"
        >
          <span className="inline-flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Detayları Gör
          </span>
          <ArrowRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onCreateRequest(event.date, event)}
          className="flex h-9 items-center justify-between rounded-xl px-2.5 text-xs font-black text-blue-700 transition hover:bg-blue-50 active:scale-[0.98]"
        >
          <span className="inline-flex items-center gap-2">
            <Send className="h-4 w-4" />
            Bu Gün İçin Talep Oluştur
          </span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
