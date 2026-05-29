"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, CalendarDays, Info } from "lucide-react";
import { useRouter } from "next/navigation";
import { CalendarToolbar, type CalendarView } from "@/components/calendar/CalendarToolbar";
import { WorkCalendar, type CalendarEvent } from "@/components/calendar/WorkCalendar";
import { ShiftEventChip } from "@/components/calendar/ShiftEventChip";
import { Surface } from "@/components/ui/Surface";
import { apiClient } from "@/lib/api";
import { getMe } from "@/lib/auth";

type ApiCalendarEvent = {
  start: string;
  title?: string;
  extendedProps?: {
    kind?: string;
    availabilityStatus?: string;
    label?: string;
    hours?: string;
    department?: string;
    note?: string;
    shift_type?: string;
  };
};

const allShiftTypes: Array<CalendarEvent["type"]> = ["mesai", "nobet", "izin", "dinlenme"];

function normalizeDate(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function splitHours(hours?: string) {
  if (!hours) return {};
  const [startTime, endTime] = hours.split("-").map((part) => part.trim());
  return { startTime, endTime };
}

function resolveShiftType(event: ApiCalendarEvent): CalendarEvent["type"] {
  const props = event.extendedProps;
  const label = `${props?.availabilityStatus ?? ""} ${props?.shift_type ?? ""} ${props?.label ?? ""} ${event.title ?? ""}`.toLocaleLowerCase("tr-TR");

  if (label.includes("izin") || label.includes("leave")) return "izin";
  if (label.includes("nöbet") || label.includes("nobet") || label.includes("gece")) return "nobet";
  if (label.includes("dinlen") || label.includes("boş") || label.includes("bos")) return "dinlenme";
  return "mesai";
}

function mapCalendarEvent(event: ApiCalendarEvent, index: number): CalendarEvent | null {
  const date = event.start?.slice(0, 10);
  if (!date) return null;

  const props = event.extendedProps;
  const type = resolveShiftType(event);
  const fallbackTitle = type === "nobet" ? "Nöbet" : type === "izin" ? "İzin" : type === "dinlenme" ? "Dinlenme" : "Mesai";
  const { startTime, endTime } = splitHours(props?.hours);

  return {
    id: `${date}-${index}-${event.title ?? props?.label ?? fallbackTitle}`,
    date,
    title: props?.shift_type || props?.label || event.title || fallbackTitle,
    type,
    startTime,
    endTime,
    departmentName: props?.department,
  };
}

function formatDateLabel(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    weekday: "long",
  });
}

export default function CalendarPage() {
  const router = useRouter();
  const [month, setMonth] = useState(() => new Date());
  const [view, setView] = useState<CalendarView>("month");
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [activeTypes, setActiveTypes] = useState<Array<CalendarEvent["type"]>>(allShiftTypes);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCalendar = useCallback(async () => {
    setLoading(true);
    try {
      const me = await getMe();
      if (!me.user.staffProfileId) {
        setEvents([]);
        setError(null);
        return;
      }

      const response = await apiClient.get<{ events: ApiCalendarEvent[] }>(
        `/staff-calendar/events/?staffProfileId=${me.user.staffProfileId}`
      );
      setEvents(response.events.map(mapCalendarEvent).filter((item): item is CalendarEvent => Boolean(item)));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Takvim verileri yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCalendar();
  }, [loadCalendar]);

  const filteredEvents = useMemo(
    () => events.filter((event) => activeTypes.includes(event.type)),
    [activeTypes, events]
  );

  const upcomingEvents = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return filteredEvents
      .filter((event) => event.date >= today)
      .sort((first, second) => first.date.localeCompare(second.date))
      .slice(0, 4);
  }, [filteredEvents]);

  const moveCalendar = (direction: -1 | 1) => {
    setMonth((current) => {
      if (view === "month") {
        return new Date(current.getFullYear(), current.getMonth() + direction, 1);
      }

      const next = new Date(current);
      next.setDate(current.getDate() + (view === "week" ? direction * 7 : direction));
      return next;
    });
  };

  const toggleType = (type: CalendarEvent["type"]) => {
    setActiveTypes((current) => {
      if (current.includes(type) && current.length > 1) {
        return current.filter((item) => item !== type);
      }
      if (current.includes(type)) return current;
      return [...current, type];
    });
  };

  const resetCalendar = () => {
    setActiveTypes(allShiftTypes);
    setView("month");
    setMonth(new Date());
  };

  const goToRequest = (date: string) => {
    router.push(`/my-availability?date=${date}`);
  };

  return (
    <main className="min-h-full overflow-auto bg-[#f5f7fb] px-5 py-5 font-sans text-[#0d1b4c]">
      <div className="mx-auto grid max-w-[1500px] gap-4">
        <header>
          <h1 className="m-0 text-2xl font-black tracking-tight">Vardiya Takvimim</h1>
          <p className="m-0 mt-1 text-sm font-bold text-[#52617d]">
            Mevcut çalışma planınızı görüntüleyebilir ve vardiya detaylarını inceleyebilirsiniz.
          </p>
        </header>

        <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
          <Surface className="grid gap-3 p-4">
            <CalendarToolbar
              month={month}
              view={view}
              onPrev={() => moveCalendar(-1)}
              onNext={() => moveCalendar(1)}
              onToday={() => setMonth(new Date())}
              onMonthChange={(nextMonth) => setMonth(normalizeDate(nextMonth))}
              onViewChange={setView}
              filterOptions={[
                { value: "mesai", label: "Mesai", active: activeTypes.includes("mesai"), onToggle: () => toggleType("mesai") },
                { value: "nobet", label: "Nöbet", active: activeTypes.includes("nobet"), onToggle: () => toggleType("nobet") },
                { value: "izin", label: "İzin", active: activeTypes.includes("izin"), onToggle: () => toggleType("izin") },
                { value: "dinlenme", label: "Dinlenme", active: activeTypes.includes("dinlenme"), onToggle: () => toggleType("dinlenme") },
              ]}
            />
            {error ? <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</div> : null}
            <WorkCalendar
              mode="view"
              month={month}
              view={view}
              events={filteredEvents}
              onCreateRequestFromDate={goToRequest}
            />
            {loading ? <p className="m-0 text-xs font-bold text-[#8a96ad]">Takvim verileri yükleniyor...</p> : null}
          </Surface>

          <aside className="grid content-start gap-4">
            <Surface className="grid gap-3 p-4">
              <div className="flex items-center justify-between">
                <h2 className="m-0 text-base font-black">Yaklaşan Vardiyalarım</h2>
                <button
                  type="button"
                  onClick={resetCalendar}
                  className="text-xs font-black text-blue-700 transition hover:text-blue-800 active:scale-[0.98]"
                >
                  Tümü
                </button>
              </div>
              <div className="grid gap-3">
                {loading ? (
                  <div className="rounded-2xl border border-dashed border-[#dfe7f4] bg-[#fbfdff] p-4 text-center text-xs font-bold text-[#8a96ad]">
                    Yükleniyor...
                  </div>
                ) : upcomingEvents.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#dfe7f4] bg-[#fbfdff] p-4 text-center text-xs font-bold text-[#8a96ad]">
                    Yaklaşan vardiya bulunmuyor.
                  </div>
                ) : (
                  upcomingEvents.map((event) => (
                    <article key={event.id} className="grid gap-2 rounded-2xl border border-[#dfe7f4] bg-white p-3">
                      <p className="m-0 text-xs font-black text-[#0d1b4c]">{formatDateLabel(event.date)}</p>
                      <ShiftEventChip
                        title={event.title}
                        type={event.type}
                        startTime={event.startTime}
                        endTime={event.endTime}
                      />
                      <p className="m-0 text-xs font-bold text-[#63708a]">{event.departmentName || "Birim bilgisi yok"}</p>
                    </article>
                  ))
                )}
              </div>
              <button
                type="button"
                onClick={resetCalendar}
                className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#f1f5ff] text-xs font-black text-blue-700 transition hover:-translate-y-0.5 hover:bg-blue-100 hover:shadow-[0_12px_22px_rgba(37,99,235,0.12)] active:translate-y-0 active:scale-[0.98]"
              >
                Tüm Vardiyalarım
                <ArrowRight className="h-4 w-4" />
              </button>
            </Surface>

            <Surface className="flex gap-3 bg-[#f8faff] p-4">
              <Info className="mt-1 h-5 w-5 shrink-0 text-blue-600" />
              <p className="m-0 text-sm font-bold leading-6 text-[#52617d]">
                Takvimde bir güne tıkladığınızda hızlı işlemler menüsü açılır. “Talep Oluştur”
                dediğinizde İzin & Uygunluk sayfasına yönlendirilirsiniz.
              </p>
            </Surface>

            <Surface className="flex items-center gap-3 p-4">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-blue-700">
                <CalendarDays className="h-6 w-6" />
              </div>
              <div>
                <p className="m-0 text-sm font-black">Kısa Bilgi</p>
                <p className="m-0 mt-1 text-xs font-bold text-[#63708a]">
                  Bu ekran sadece görüntüleme modunda çalışır.
                </p>
              </div>
            </Surface>
          </aside>
        </section>
      </div>
    </main>
  );
}
