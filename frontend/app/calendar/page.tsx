"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, Bell, CalendarDays, Info, Search } from "lucide-react";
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
  const [month, setMonth] = useState(() => normalizeDate(new Date()));
  const [view, setView] = useState<CalendarView>("month");
  const [events, setEvents] = useState<CalendarEvent[]>([]);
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

  const upcomingEvents = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return events
      .filter((event) => event.date >= today)
      .sort((first, second) => first.date.localeCompare(second.date))
      .slice(0, 4);
  }, [events]);

  const goToRequest = (date: string) => {
    router.push(`/my-availability?date=${date}`);
  };

  return (
    <main className="min-h-full overflow-auto bg-[#f5f7fb] px-5 py-5 font-sans text-[#0d1b4c]">
      <div className="mx-auto grid max-w-[1500px] gap-4">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="m-0 text-2xl font-black tracking-tight">Vardiya Takvimim</h1>
            <p className="m-0 mt-1 text-sm font-bold text-[#52617d]">
              Mevcut çalışma planınızı görüntüleyebilir ve vardiya detaylarını inceleyebilirsiniz.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label className="hidden h-11 min-w-[300px] items-center gap-2 rounded-2xl border border-[#dfe7f4] bg-white px-3 text-sm text-[#8a96ad] shadow-[0_10px_24px_rgba(15,23,42,0.04)] md:flex">
              <Search className="h-4 w-4" />
              <input
                className="min-w-0 flex-1 bg-transparent text-sm font-bold outline-none placeholder:text-[#8a96ad]"
                placeholder="Ara (vardiya, tarih, duyuru...)"
              />
            </label>
            <button className="relative grid h-11 w-11 place-items-center rounded-2xl border border-[#dfe7f4] bg-white text-[#40506d] shadow-[0_10px_24px_rgba(15,23,42,0.04)] transition hover:-translate-y-0.5 hover:text-blue-600" type="button">
              <Bell className="h-5 w-5" />
              <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-red-500" />
            </button>
          </div>
        </header>

        <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
          <Surface className="grid gap-3 p-4">
            <CalendarToolbar
              month={month}
              view={view}
              onPrev={() => setMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))}
              onNext={() => setMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))}
              onToday={() => setMonth(normalizeDate(new Date()))}
              onViewChange={setView}
              onFilter={() => undefined}
            />
            {error ? <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</div> : null}
            <WorkCalendar
              mode="view"
              month={month}
              events={events}
              onCreateRequestFromDate={goToRequest}
            />
            {loading ? <p className="m-0 text-xs font-bold text-[#8a96ad]">Takvim verileri yükleniyor...</p> : null}
          </Surface>

          <aside className="grid content-start gap-4">
            <Surface className="grid gap-3 p-4">
              <div className="flex items-center justify-between">
                <h2 className="m-0 text-base font-black">Yaklaşan Vardiyalarım</h2>
                <button type="button" className="text-xs font-black text-blue-700 transition hover:text-blue-800">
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
                className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#f1f5ff] text-xs font-black text-blue-700 transition hover:-translate-y-0.5 hover:bg-blue-100 active:translate-y-0"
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
