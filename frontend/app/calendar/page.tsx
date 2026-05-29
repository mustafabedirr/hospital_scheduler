"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, CalendarCheck, CircleOff, Info, Send, Sun, X } from "lucide-react";
import { CalendarToolbar, type CalendarView } from "@/components/calendar/CalendarToolbar";
import { CalendarBoard } from "@/components/calendar/calendar-board";
import { WorkCalendar, type CalendarEvent } from "@/components/calendar/WorkCalendar";
import { ShiftEventChip } from "@/components/calendar/ShiftEventChip";
import { Surface } from "@/components/ui/Surface";
import { apiClient } from "@/lib/api";
import { getMe } from "@/lib/auth";

type ApiCalendarEvent = {
  id?: number | string;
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
    shiftType?: string;
    shiftTypeId?: number;
  };
};

type ShiftTypeOption = {
  id: number;
  name: string;
};

type AvailabilityRequestType = "leave" | "unavailable" | "preferred_off";

type AvailabilityRequestRow = {
  id: number;
  staffProfileName: string;
  departmentName: string;
  shiftTypeName: string | null;
  startDate: string;
  endDate: string;
  requestType: AvailabilityRequestType | string;
  notes: string;
  approvalStatus: "pending" | "approved" | "rejected";
  created_at: string;
};

type RequestModalState = {
  date: string;
  shiftTypeId: number | null;
  requestType: AvailabilityRequestType;
  note: string;
};

const allShiftTypes: Array<CalendarEvent["type"]> = [
  "mesai",
  "nobet",
  "izin",
  "dinlenme",
  "tatil",
  "talep",
  "bloklu",
];
const CALENDAR_NOTICE_STORAGE_KEY = "calendar-request-flow-notice-dismissed";

const requestTypeMeta: Record<
  AvailabilityRequestType,
  { label: string; icon: typeof CalendarCheck; tone: string }
> = {
  leave: {
    label: "İzin",
    icon: CalendarCheck,
    tone: "text-blue-600",
  },
  unavailable: {
    label: "Uygun Değil",
    icon: CircleOff,
    tone: "text-red-500",
  },
  preferred_off: {
    label: "Tercihli Boş Gün",
    icon: Sun,
    tone: "text-orange-500",
  },
};

const requestStatusLabel: Record<AvailabilityRequestRow["approvalStatus"], string> = {
  pending: "Beklemede",
  approved: "Onaylandı",
  rejected: "Reddedildi",
};

const requestChipLabel: Record<AvailabilityRequestType, string> = {
  leave: "İzin",
  unavailable: "Uygun Değil",
  preferred_off: "Tercihli Boş Gün",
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
  const label = `${props?.availabilityStatus ?? ""} ${props?.shift_type ?? ""} ${props?.shiftType ?? ""} ${props?.label ?? ""} ${event.title ?? ""}`.toLocaleLowerCase("tr-TR");

  if (label.includes("resmi") || label.includes("tatil") || label.includes("bayram") || label.includes("holiday")) return "tatil";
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
  const fallbackTitle = type === "nobet" ? "Nöbet" : type === "izin" ? "İzin" : type === "tatil" ? "Resmi Tatil" : type === "dinlenme" ? "Dinlenme" : "Mesai";
  const { startTime, endTime } = splitHours(props?.hours);

  return {
    id: `${date}-${event.id ?? index}-${event.title ?? props?.label ?? fallbackTitle}`,
    date,
    title: props?.shiftType || props?.shift_type || props?.label || event.title || fallbackTitle,
    type,
    shiftTypeId: props?.shiftTypeId ?? null,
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

function formatDateRange(startDate: string, endDate: string) {
  const start = formatDateLabel(startDate);
  const end = formatDateLabel(endDate);
  return startDate === endDate ? start : `${start} - ${end}`;
}

function formatCreatedAt(value: string) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "short",
  });
}

function getDateKeysInRange(startDate: string, endDate: string) {
  const start = new Date(`${startDate}T12:00:00`);
  const end = new Date(`${endDate}T12:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return [];
  }

  const keys: string[] = [];
  const cursor = new Date(start);
  while (cursor <= end) {
    keys.push(cursor.toISOString().slice(0, 10));
    cursor.setDate(cursor.getDate() + 1);
  }
  return keys;
}

function normalizeLabel(value: string) {
  return value.toLocaleLowerCase("tr-TR");
}

function findShiftTypeByTitle(shiftTypes: ShiftTypeOption[], title?: string) {
  if (!title) return null;
  const normalizedTitle = normalizeLabel(title);
  return shiftTypes.find((shiftType) => normalizedTitle.includes(normalizeLabel(shiftType.name)))?.id ?? null;
}

export default function CalendarPage() {
  const [variant, setVariant] = useState<"loading" | "admin" | "staff">("loading");

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const me = await getMe();
        if (cancelled) return;
        setVariant(me.user.isSuperuser || me.user.canManageDepartment ? "admin" : "staff");
      } catch {
        if (!cancelled) {
          setVariant("staff");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (variant === "loading") {
    return (
      <main className="my-3 ml-[10px] mr-4 grid h-[calc(100%-24px)] place-items-center overflow-hidden bg-[#f5f7fb] font-sans text-sm font-bold text-[#63708a]">
        Takvim yükleniyor...
      </main>
    );
  }

  if (variant === "admin") {
    return (
      <main
        style={{
          padding: "24px 30px",
          fontFamily: "'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
          height: "100%",
          minHeight: 0,
          overflow: "hidden",
          boxSizing: "border-box",
          background: "linear-gradient(135deg, #f8fbff 0%, #f3f7ff 100%)",
        }}
      >
        <CalendarBoard />
      </main>
    );
  }

  return <StaffCalendarPage />;
}

function StaffCalendarPage() {
  const [month, setMonth] = useState(() => new Date());
  const [view, setView] = useState<CalendarView>("month");
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [requests, setRequests] = useState<AvailabilityRequestRow[]>([]);
  const [shiftTypes, setShiftTypes] = useState<ShiftTypeOption[]>([]);
  const [activeTypes, setActiveTypes] = useState<Array<CalendarEvent["type"]>>(allShiftTypes);
  const [requestModal, setRequestModal] = useState<RequestModalState | null>(null);
  const [requestSaving, setRequestSaving] = useState(false);
  const [cancelingRequestId, setCancelingRequestId] = useState<number | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [requestSuccess, setRequestSuccess] = useState<string | null>(null);
  const [showCalendarNotice, setShowCalendarNotice] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCalendar = useCallback(async () => {
    setLoading(true);
    try {
      const me = await getMe();
      const [requestResponse, shiftTypeResponse] = await Promise.all([
        apiClient.get<{ availabilityRequests: AvailabilityRequestRow[] }>("/availability-requests/"),
        apiClient.get<{ shiftTypes: ShiftTypeOption[] }>("/shift-types/"),
      ]);

      setRequests(requestResponse.availabilityRequests);
      setShiftTypes(shiftTypeResponse.shiftTypes);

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

  useEffect(() => {
    if (window.localStorage.getItem(CALENDAR_NOTICE_STORAGE_KEY) === "true") {
      setShowCalendarNotice(false);
    }
  }, []);

  const filteredEvents = useMemo(
    () => events.filter((event) => activeTypes.includes(event.type)),
    [activeTypes, events]
  );

  const requestCalendarEvents = useMemo<CalendarEvent[]>(
    () =>
      requests.flatMap((request) => {
        if (request.approvalStatus === "rejected") return [];

        const requestType = request.requestType as AvailabilityRequestType;
        const requestLabel = requestChipLabel[requestType] || request.requestType;
        const statusLabel = request.approvalStatus === "approved" ? "Onaylandı" : "Onay bekliyor";
        const eventType: CalendarEvent["type"] = request.approvalStatus === "approved" ? "bloklu" : "talep";
        if (!activeTypes.includes(eventType)) return [];

        const title = request.approvalStatus === "approved" ? `Bloklu: ${requestLabel}` : `${requestLabel} Talebi`;

        return getDateKeysInRange(request.startDate, request.endDate).map((date) => ({
          id: `availability-request-${request.id}-${date}`,
          date,
          title,
          type: eventType,
          shiftTypeId: null,
          startTime: statusLabel,
          departmentName: request.shiftTypeName || "Tüm vardiyalar",
        }));
      }),
    [activeTypes, requests]
  );

  const calendarEvents = useMemo(
    () => [...requestCalendarEvents, ...filteredEvents],
    [filteredEvents, requestCalendarEvents]
  );

  const upcomingEvents = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return filteredEvents
      .filter((event) => event.date >= today && (event.type === "mesai" || event.type === "nobet"))
      .sort((first, second) => first.date.localeCompare(second.date))
      .slice(0, 2);
  }, [filteredEvents]);

  const requestList = useMemo(
    () =>
      requests
        .filter((request) => request.requestType === "leave" || request.requestType === "unavailable" || request.requestType === "preferred_off")
        .slice(0, 4),
    [requests]
  );

  const modalDayShiftOptions = useMemo(() => {
    if (!requestModal) return [];

    const byId = new Map<number, ShiftTypeOption>();
    for (const event of events) {
      if (event.date !== requestModal.date) continue;
      if (event.type !== "mesai" && event.type !== "nobet") continue;

      const shiftTypeId = event.shiftTypeId ?? findShiftTypeByTitle(shiftTypes, event.title);
      if (shiftTypeId) {
        byId.set(shiftTypeId, { id: shiftTypeId, name: event.title });
      }
    }

    return byId.size > 0 ? Array.from(byId.values()) : shiftTypes;
  }, [events, requestModal, shiftTypes]);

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

  const openRequestModal = (date: string, event?: CalendarEvent) => {
    setRequestError(null);
    setRequestSuccess(null);
    setRequestModal({
      date,
      shiftTypeId: event?.shiftTypeId ?? findShiftTypeByTitle(shiftTypes, event?.title),
      requestType: "leave",
      note: "",
    });
  };

  const submitRequest = async () => {
    if (!requestModal) return;

    setRequestSaving(true);
    setRequestError(null);
    try {
      const created = await apiClient.post<AvailabilityRequestRow>("/availability-requests/", {
        startDate: requestModal.date,
        endDate: requestModal.date,
        requestType: requestModal.requestType,
        shiftTypeId: requestModal.shiftTypeId,
        notes: requestModal.note.trim(),
      });

      setRequests((current) => [created, ...current]);
      setRequestModal(null);
      setRequestSuccess("Talebiniz onaya gönderildi.");
      setError(null);
    } catch (err) {
      setRequestError(err instanceof Error ? err.message : "Talep oluşturulamadı.");
    } finally {
      setRequestSaving(false);
    }
  };

  const cancelRequest = async (requestId: number) => {
    setCancelingRequestId(requestId);
    setRequestSuccess(null);
    setError(null);
    try {
      await apiClient.delete(`/availability-requests/${requestId}/`);
      setRequests((current) => current.filter((request) => request.id !== requestId));
      setRequestSuccess("Talep iptal edildi.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Talep iptal edilemedi.");
    } finally {
      setCancelingRequestId(null);
    }
  };

  const closeCalendarNotice = (hidePermanently = false) => {
    if (hidePermanently) {
      window.localStorage.setItem(CALENDAR_NOTICE_STORAGE_KEY, "true");
    }
    setShowCalendarNotice(false);
  };

  return (
    <main className="my-3 ml-[10px] mr-4 h-[calc(100%-24px)] overflow-hidden bg-[#f5f7fb] font-sans text-[#0d1b4c]">
      <div className="grid h-full max-w-none gap-2">
        <section className="grid min-h-0 gap-3 xl:grid-cols-[minmax(0,1fr)_340px]">
          <Surface className="flex min-h-0 flex-col gap-2 p-3">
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
                { value: "tatil", label: "Resmi Tatil", active: activeTypes.includes("tatil"), onToggle: () => toggleType("tatil") },
                { value: "dinlenme", label: "Dinlenme", active: activeTypes.includes("dinlenme"), onToggle: () => toggleType("dinlenme") },
                { value: "talep", label: "Talep", active: activeTypes.includes("talep"), onToggle: () => toggleType("talep") },
                { value: "bloklu", label: "Bloklu", active: activeTypes.includes("bloklu"), onToggle: () => toggleType("bloklu") },
              ]}
            />
            {error ? <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</div> : null}
            <WorkCalendar
              mode="view"
              month={month}
              view={view}
              events={calendarEvents}
              onCreateRequestFromDate={openRequestModal}
            />
            {loading ? <p className="m-0 text-xs font-bold text-[#8a96ad]">Takvim verileri yükleniyor...</p> : null}
          </Surface>

          <aside className="grid min-h-0 content-start gap-3">
            <Surface className="grid gap-2 p-3">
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
                    <article key={event.id} className="grid gap-2 rounded-2xl border border-[#dfe7f4] bg-white p-2.5">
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

            <Surface className="flex items-center gap-3 p-3">
              <div className="flex w-full flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="m-0 text-base font-black text-[#0d1b4c]">İzin / Uygunsuzluk Talepleri</h2>
                  <span className="rounded-full bg-[#f1f5ff] px-2.5 py-1 text-[11px] font-black text-blue-700">
                    {requestList.length}
                  </span>
                </div>
                {requestSuccess ? (
                  <div className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
                    {requestSuccess}
                  </div>
                ) : null}
                <div className="grid gap-2">
                  {loading ? (
                    <div className="rounded-2xl border border-dashed border-[#dfe7f4] bg-[#fbfdff] p-4 text-center text-xs font-bold text-[#8a96ad]">
                      Talepler yükleniyor...
                    </div>
                  ) : requestList.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#dfe7f4] bg-[#fbfdff] p-4 text-center text-xs font-bold text-[#8a96ad]">
                      Aktif izin veya uygunsuzluk talebi yok.
                    </div>
                  ) : (
                    requestList.map((request) => (
                      <article key={request.id} className="grid gap-1.5 rounded-2xl border border-[#dfe7f4] bg-white p-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="m-0 text-xs font-black text-[#0d1b4c]">
                              {formatDateRange(request.startDate, request.endDate)}
                            </p>
                            <p className="m-0 mt-1 text-[11px] font-bold text-[#63708a]">
                              {request.shiftTypeName || "Tüm vardiyalar"}
                            </p>
                          </div>
                          <span className="rounded-full bg-[#f1f5ff] px-2 py-1 text-[10px] font-black text-blue-700">
                            {requestStatusLabel[request.approvalStatus]}
                          </span>
                        </div>
                        <p className="m-0 text-xs font-black text-blue-700">
                          {requestTypeMeta[request.requestType as AvailabilityRequestType]?.label || request.requestType}
                        </p>
                        <p className="m-0 text-[11px] font-bold text-[#8a96ad]">
                          Oluşturulma: {formatCreatedAt(request.created_at)}
                        </p>
                        {request.approvalStatus === "pending" ? (
                          <button
                            type="button"
                            disabled={cancelingRequestId === request.id}
                            onClick={() => void cancelRequest(request.id)}
                            className="mt-1 inline-flex h-8 items-center justify-center gap-1.5 rounded-xl border border-red-100 bg-red-50 px-2 text-[11px] font-black text-red-600 transition hover:-translate-y-0.5 hover:border-red-200 hover:bg-red-100 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <X className="h-3.5 w-3.5" />
                            {cancelingRequestId === request.id ? "İptal ediliyor..." : "Talebi İptal Et"}
                          </button>
                        ) : null}
                      </article>
                    ))
                  )}
                </div>
              </div>
            </Surface>
          </aside>
        </section>
      </div>
      {showCalendarNotice ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="calendar-notice-title"
            className="w-full max-w-[460px] rounded-3xl border border-[#dfe7f4] bg-white p-5 shadow-[0_28px_70px_rgba(15,23,42,0.24)]"
          >
            <div className="flex items-start gap-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue-700">
                <Info className="h-5 w-5" />
              </div>
              <div>
                <h2 id="calendar-notice-title" className="m-0 text-lg font-black text-[#0d1b4c]">
                  Takvimden talep oluşturma
                </h2>
                <p className="m-0 mt-2 text-sm font-bold leading-6 text-[#52617d]">
                  Takvimde bir güne tıkladığınızda vardiya detaylarını görebilir, ardından izin veya uygunsuzluk
                  talebini bu ekrandan onaya gönderebilirsiniz.
                </p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => closeCalendarNotice(false)}
                className="h-11 rounded-xl bg-blue-600 text-sm font-black text-white shadow-[0_14px_28px_rgba(37,99,235,0.24)] transition hover:-translate-y-0.5 hover:bg-blue-700 active:translate-y-0 active:scale-[0.98]"
              >
                Tamam
              </button>
              <button
                type="button"
                onClick={() => closeCalendarNotice(true)}
                className="h-11 rounded-xl border border-[#dfe7f4] bg-white text-sm font-black text-[#52617d] transition hover:-translate-y-0.5 hover:bg-[#f6f8fe] active:translate-y-0 active:scale-[0.98]"
              >
                Bu uyarıyı bir daha gösterme
              </button>
            </div>
          </section>
        </div>
      ) : null}
      {requestModal ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/30 p-4 backdrop-blur-sm">
          <section className="w-full max-w-[430px] rounded-3xl border border-[#dfe7f4] bg-white p-5 shadow-[0_28px_70px_rgba(15,23,42,0.24)]">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <p className="m-0 text-xs font-black uppercase tracking-[0.08em] text-blue-600">Talep oluştur</p>
                <h2 className="m-0 mt-1 text-xl font-black text-[#0d1b4c]">
                  {formatDateLabel(requestModal.date)}
                </h2>
                <p className="m-0 mt-2 text-sm font-bold leading-6 text-[#63708a]">
                  Vardiya ve talep türünü seçerek onaya gönderin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRequestModal(null)}
                className="grid h-9 w-9 place-items-center rounded-xl text-[#73819a] transition hover:bg-[#f3f7ff] hover:text-blue-600"
                aria-label="Kapat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-4">
              <label className="grid gap-1.5 text-xs font-black text-[#0d1b4c]">
                Vardiya
                <select
                  value={requestModal.shiftTypeId ?? "all"}
                  onChange={(event) =>
                    setRequestModal((current) =>
                      current
                        ? {
                            ...current,
                            shiftTypeId: event.target.value === "all" ? null : Number(event.target.value),
                          }
                        : current
                    )
                  }
                  className="h-11 rounded-xl border border-[#dfe7f4] bg-white px-3 text-xs font-bold text-[#40506d] outline-none transition hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                >
                  <option value="all">Tüm vardiyalar</option>
                  {modalDayShiftOptions.map((shiftType) => (
                    <option key={shiftType.id} value={shiftType.id}>
                      {shiftType.name}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(requestTypeMeta) as AvailabilityRequestType[]).map((type) => {
                  const meta = requestTypeMeta[type];
                  const Icon = meta.icon;
                  const active = requestModal.requestType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() =>
                        setRequestModal((current) => (current ? { ...current, requestType: type } : current))
                      }
                      className={`grid min-h-[74px] place-items-center gap-1 rounded-2xl border px-2 text-center text-[11px] font-black transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50 active:translate-y-0 ${
                        active
                          ? "border-blue-500 bg-blue-50 text-blue-800 shadow-[0_12px_24px_rgba(37,99,235,0.12)]"
                          : "border-[#dfe7f4] bg-white text-[#0d1b4c]"
                      }`}
                    >
                      <Icon className={`h-5 w-5 ${meta.tone}`} />
                      {meta.label}
                    </button>
                  );
                })}
              </div>

              <label className="grid gap-1.5 text-xs font-black text-[#0d1b4c]">
                Not
                <textarea
                  maxLength={150}
                  value={requestModal.note}
                  onChange={(event) =>
                    setRequestModal((current) =>
                      current ? { ...current, note: event.target.value.slice(0, 150) } : current
                    )
                  }
                  placeholder="Not eklemek ister misiniz?"
                  className="h-20 resize-none rounded-xl border border-[#dfe7f4] bg-white p-3 text-xs font-bold text-[#40506d] outline-none transition hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
                <span className="text-right text-[11px] font-bold text-[#8a96ad]">
                  {requestModal.note.length} / 150
                </span>
              </label>

              {requestError ? (
                <div className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700">{requestError}</div>
              ) : null}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRequestModal(null)}
                className="h-11 rounded-xl border border-[#dfe7f4] bg-white text-sm font-black text-[#52617d] transition hover:-translate-y-0.5 hover:bg-[#f6f8fe] active:translate-y-0 active:scale-[0.98]"
              >
                Vazgeç
              </button>
              <button
                type="button"
                disabled={requestSaving}
                onClick={() => void submitRequest()}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-black text-white shadow-[0_14px_28px_rgba(37,99,235,0.24)] transition hover:-translate-y-0.5 hover:bg-blue-700 active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
              >
                <Send className="h-4 w-4" />
                {requestSaving ? "Gönderiliyor..." : "Talep Gönder"}
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </main>
  );
}
