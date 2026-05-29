"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Info, Search } from "lucide-react";
import {
  AvailabilityRequestPanel,
  type AvailabilityRequestDraft,
  type ShiftScope,
} from "@/components/availability/AvailabilityRequestPanel";
import { RequestHistoryPanel } from "@/components/availability/RequestHistoryPanel";
import type { RequestHistoryItem } from "@/components/availability/RequestHistoryCard";
import { CalendarToolbar, type CalendarView } from "@/components/calendar/CalendarToolbar";
import { WorkCalendar, type CalendarEvent } from "@/components/calendar/WorkCalendar";
import { Surface } from "@/components/ui/Surface";
import { apiClient } from "@/lib/api";
import { getMe } from "@/lib/auth";

type ShiftTypeOption = {
  id: number;
  name: string;
};

type AvailabilityRequestRow = {
  id: number;
  staffProfileName: string;
  departmentName: string;
  shiftTypeName: string | null;
  startDate: string;
  endDate: string;
  requestType: string;
  notes: string;
  approvalStatus: "pending" | "approved" | "rejected";
  created_at: string;
};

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

const requestTypeLabel: Record<string, string> = {
  leave: "İzin",
  unavailable: "Uygun Değil",
  preferred_off: "Tercihli Boş Gün",
};

function normalizeDate(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function isDateKey(value: string | null): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

function formatDateLabel(dateStr: string) {
  return new Date(`${dateStr}T12:00:00`).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatDateRange(startDate: string, endDate: string) {
  const start = formatDateLabel(startDate);
  const end = formatDateLabel(endDate);
  return startDate === endDate ? start : `${start} - ${end}`;
}

function formatCreatedAt(value: string) {
  if (!value) return "-";
  return new Date(value).toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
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

function findShiftTypeId(shiftTypes: ShiftTypeOption[], scope: ShiftScope) {
  if (scope === "all") return null;

  const keywords: Record<Exclude<ShiftScope, "all">, string[]> = {
    mesai: ["mesai", "gündüz", "gunduz"],
    nobet: ["nöbet", "nobet", "gece"],
    gunduz: ["gündüz", "gunduz", "mesai"],
    gece: ["gece", "nöbet", "nobet"],
  };

  const match = shiftTypes.find((shiftType) => {
    const name = shiftType.name.toLocaleLowerCase("tr-TR");
    return keywords[scope].some((keyword) => name.includes(keyword));
  });

  return match?.id ?? null;
}

export default function MyAvailabilityPage() {
  const [month, setMonth] = useState(() => normalizeDate(new Date()));
  const [view, setView] = useState<CalendarView>("month");
  const [requests, setRequests] = useState<AvailabilityRequestRow[]>([]);
  const [shiftTypes, setShiftTypes] = useState<ShiftTypeOption[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [draft, setDraft] = useState<AvailabilityRequestDraft>({
    requestType: "leave",
    selectedDates: [],
    shiftScope: "all",
    note: "",
  });

  const loadPage = useCallback(async () => {
    setLoading(true);
    try {
      const me = await getMe();
      const [requestResponse, shiftTypeResponse] = await Promise.all([
        apiClient.get<{ availabilityRequests: AvailabilityRequestRow[] }>("/availability-requests/"),
        apiClient.get<{ shiftTypes: ShiftTypeOption[] }>("/shift-types/"),
      ]);

      setRequests(requestResponse.availabilityRequests);
      setShiftTypes(shiftTypeResponse.shiftTypes);

      if (me.user.staffProfileId) {
        const eventsResponse = await apiClient.get<{ events: ApiCalendarEvent[] }>(
          `/staff-calendar/events/?staffProfileId=${me.user.staffProfileId}`
        );
        setEvents(eventsResponse.events.map(mapCalendarEvent).filter((item): item is CalendarEvent => Boolean(item)));
      } else {
        setEvents([]);
      }

      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sayfa verileri yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPage();
  }, [loadPage]);

  useEffect(() => {
    const date = new URLSearchParams(window.location.search).get("date");
    if (!isDateKey(date)) return;

    setDraft((current) =>
      current.selectedDates.includes(date)
        ? current
        : { ...current, selectedDates: [...current.selectedDates, date].sort() }
    );
    setMonth(normalizeDate(new Date(`${date}T12:00:00`)));
  }, []);

  const historyItems = useMemo<RequestHistoryItem[]>(
    () =>
      requests.map((request) => ({
        id: request.id,
        dateLabel: formatDateRange(request.startDate, request.endDate),
        timeLabel: request.shiftTypeName || "Tüm Vardiyalar",
        requestTypeLabel: requestTypeLabel[request.requestType] || request.requestType,
        createdAtLabel: formatCreatedAt(request.created_at),
        status: request.approvalStatus,
      })),
    [requests]
  );

  const toggleDate = (date: string) => {
    setSuccess(null);
    setDraft((current) => ({
      ...current,
      selectedDates: current.selectedDates.includes(date)
        ? current.selectedDates.filter((item) => item !== date)
        : [...current.selectedDates, date].sort(),
    }));
  };

  const clearDraft = () => {
    setDraft({
      requestType: "leave",
      selectedDates: [],
      shiftScope: "all",
      note: "",
    });
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async () => {
    if (draft.selectedDates.length === 0) {
      setError("Lütfen en az bir gün seçin.");
      return;
    }

    setSaving(true);
    setSuccess(null);
    try {
      await apiClient.post("/availability-requests/", {
        startDate: draft.selectedDates[0],
        endDate: draft.selectedDates[draft.selectedDates.length - 1],
        requestType: draft.requestType,
        shiftTypeId: findShiftTypeId(shiftTypes, draft.shiftScope),
        notes: draft.note.trim(),
      });

      setDraft({
        requestType: "leave",
        selectedDates: [],
        shiftScope: "all",
        note: "",
      });
      setSuccess("Talebiniz başarıyla oluşturuldu.");
      await loadPage();
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Talep oluşturulamadı.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-full overflow-auto bg-[#f5f7fb] px-5 py-5 font-sans text-[#0d1b4c]">
      <div className="mx-auto grid max-w-[1500px] gap-4">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="m-0 text-2xl font-black tracking-tight">İzin & Uygunluk Taleplerim</h1>
            <p className="m-0 mt-1 text-sm font-bold text-[#52617d]">
              İzin, uygunluk ve tercihli boş gün taleplerinizi oluşturabilir ve geçmiş taleplerinizi takip edebilirsiniz.
            </p>
          </div>
          <label className="hidden h-11 min-w-[300px] items-center gap-2 rounded-2xl border border-[#dfe7f4] bg-white px-3 text-sm text-[#8a96ad] shadow-[0_10px_24px_rgba(15,23,42,0.04)] md:flex">
            <Search className="h-4 w-4" />
            <input
              className="min-w-0 flex-1 bg-transparent text-sm font-bold outline-none placeholder:text-[#8a96ad]"
              placeholder="Talep veya tarih ara..."
            />
          </label>
        </header>

        <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_620px]">
          <Surface className="grid gap-3 p-4">
            <CalendarToolbar
              month={month}
              view={view}
              onPrev={() => setMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))}
              onNext={() => setMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))}
              onToday={() => setMonth(normalizeDate(new Date()))}
              onViewChange={setView}
            />
            <WorkCalendar
              mode="request-selection"
              month={month}
              events={events}
              selectedDates={draft.selectedDates}
              onDateSelect={toggleDate}
            />
            {loading ? <p className="m-0 text-xs font-bold text-[#8a96ad]">Sayfa verileri yükleniyor...</p> : null}
          </Surface>

          <aside className="grid content-start gap-4 lg:grid-cols-2 xl:grid-cols-1">
            <AvailabilityRequestPanel
              draft={draft}
              saving={saving}
              error={error}
              success={success}
              onChange={(nextDraft) => {
                setDraft(nextDraft);
                setError(null);
                setSuccess(null);
              }}
              onClear={clearDraft}
              onSubmit={() => void handleSubmit()}
            />
            <RequestHistoryPanel items={historyItems} loading={loading} />
          </aside>
        </section>

        <Surface className="flex items-start gap-3 bg-[#f8faff] p-4">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
          <p className="m-0 text-sm font-bold leading-6 text-[#52617d]">
            Takvimdeki renkler mevcut çalışma planınızı gösterir. Talep oluşturmanız onay sürecine tabidir.
          </p>
        </Surface>
      </div>
    </main>
  );
}
