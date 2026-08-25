"use client";

import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  Archive,
  Ban,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Filter,
  MoreVertical,
  RefreshCw,
  Search,
  Sun,
  Trash2,
  UserRound,
  X,
  Clock3,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageTopbarActions } from "@/components/layout/page-topbar-actions";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { apiClient } from "@/lib/api";
import { cn } from "@/lib/utils";

type ApprovalStatus = "pending" | "approved" | "rejected";

type ApprovalRow = {
  id: number;
  staffProfileName: string;
  departmentName: string;
  shiftTypeName: string | null;
  startDate: string;
  endDate: string;
  requestType: string;
  notes: string;
  approvalStatus: ApprovalStatus;
  createdByName: string;
  reviewedByName: string | null;
  reviewedAt: string | null;
  created_at: string;
};

const requestTypeLabel: Record<string, string> = {
  leave: "İzin",
  unavailable: "Uygunsuz",
};

const statusLabel: Record<ApprovalStatus, string> = {
  pending: "Bekliyor",
  approved: "Onaylandı",
  rejected: "Reddedildi",
};

const filterOptions: Array<{ value: "" | ApprovalStatus; label: string }> = [
  { value: "", label: "Tüm talepler" },
  { value: "pending", label: "Bekleyenler" },
  { value: "approved", label: "Onaylananlar" },
  { value: "rejected", label: "Reddedilenler" },
];

const requestTypeTone: Record<string, string> = {
  leave: "border-blue-200 bg-blue-50 text-blue-700",
  unavailable: "border-violet-200 bg-violet-50 text-violet-700",
};

const statusTone: Record<ApprovalStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-rose-200 bg-rose-50 text-rose-700",
};

const approvalTableColumns = [
  { key: "staff", heading: "Personel Bilgileri", width: "18%", headingAlign: "text-left", contentAlign: "text-left" },
  { key: "type", heading: "Talep Türü", width: "12%", headingAlign: "text-center", contentAlign: "text-center" },
  { key: "date", heading: "Tarih", width: "13%", headingAlign: "text-center", contentAlign: "text-center" },
  { key: "shift", heading: "Vardiya", width: "10%", headingAlign: "text-center", contentAlign: "text-center" },
  { key: "note", heading: "Not", width: "5%", headingAlign: "text-center", contentAlign: "text-center" },
  { key: "creator", heading: "Oluşturan", width: "12%", headingAlign: "text-center", contentAlign: "text-center" },
  { key: "status", heading: "Durum", width: "10%", headingAlign: "text-center", contentAlign: "text-center" },
  { key: "reviewer", heading: "İnceleyen", width: "9%", headingAlign: "text-center", contentAlign: "text-center" },
  { key: "action", heading: "İşlem", width: "8%", headingAlign: "text-center", contentAlign: "text-center" },
  { key: "menu", heading: "", width: "3%", headingAlign: "text-center", contentAlign: "text-center" },
];

function formatDate(date: string | null) {
  if (!date) return "-";
  return new Date(`${date}T12:00:00`).toLocaleDateString("tr-TR");
}

function formatDateRange(startDate: string, endDate: string) {
  return startDate === endDate ? formatDate(startDate) : `${formatDate(startDate)} - ${formatDate(endDate)}`;
}

function formatWeekday(date: string | null) {
  if (!date) return "-";
  return new Date(`${date}T12:00:00`).toLocaleDateString("tr-TR", { weekday: "short" });
}

function formatRequestDate(row: ApprovalRow) {
  const dateRange = formatDateRange(row.startDate, row.endDate);
  const weekdayRange = row.startDate === row.endDate
    ? formatWeekday(row.startDate)
    : `${formatWeekday(row.startDate)} - ${formatWeekday(row.endDate)}`;

  return { dateRange, weekdayRange };
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase("tr-TR"))
    .join("") || "MB";
}

function RequestTypeBadge({ type }: { type: string }) {
  const Icon = type === "leave" ? CalendarDays : Ban;

  return (
    <Badge variant="outline" className={cn("gap-1.5 rounded-md px-2.5 py-1 font-semibold", requestTypeTone[type] ?? requestTypeTone.unavailable)}>
      <Icon className="size-3.5" />
      {requestTypeLabel[type] || type}
    </Badge>
  );
}

function NotePopover({ note }: { note: string }) {
  const [open, setOpen] = useState(false);
  const trimmedNote = note.trim();

  if (!trimmedNote) {
    return <span className="block text-center text-sm font-semibold text-slate-300">-</span>;
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className="inline-flex" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-lg text-slate-500 hover:bg-indigo-50 hover:text-indigo-700"
            aria-label="Notu görüntüle"
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
          >
            <FileText className="size-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="center" side="top" className="max-w-72 rounded-lg p-3 text-sm font-semibold leading-6 text-slate-600">
          {trimmedNote}
        </PopoverContent>
      </div>
    </Popover>
  );
}

function ShiftBadge({ label }: { label: string | null }) {
  const normalized = label || "Tüm gün";
  const Icon = normalized.toLocaleLowerCase("tr-TR").includes("nöbet") ? Clock3 : normalized === "Tüm gün" ? Sun : BriefcaseBusiness;

  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-600">
      <Icon className="size-3.5 text-slate-400" />
      {normalized}
    </span>
  );
}

function StatusBadge({ status }: { status: ApprovalStatus }) {
  const Icon = status === "approved" ? Check : status === "rejected" ? X : Clock3;

  return (
    <Badge variant="outline" className={cn("gap-1.5 rounded-full px-2.5 py-1 font-semibold", statusTone[status])}>
      <Icon className="size-3.5" />
      {statusLabel[status]}
    </Badge>
  );
}

function ApprovalActionCell({
  status,
  saving,
  onApprove,
  onReject,
}: {
  status: ApprovalStatus;
  saving: boolean;
  onApprove: () => void;
  onReject: () => void;
}) {
  if (status === "pending") {
    return (
      <div className="flex items-center justify-center gap-2">
        <Button
          type="button"
          size="icon"
          variant="outline"
          className="h-8 w-8 rounded-lg border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
          onClick={onApprove}
          disabled={saving}
          aria-label="Talebi onayla"
        >
          <Check className="size-4" />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="outline"
          className="h-8 w-8 rounded-lg border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
          onClick={onReject}
          disabled={saving}
          aria-label="Talebi reddet"
        >
          <X className="size-4" />
        </Button>
      </div>
    );
  }

  const Icon = status === "approved" ? Check : X;
  const tone = status === "approved"
    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
    : "border-rose-200 bg-rose-50 text-rose-700";

  return (
    <span className={cn("inline-grid h-8 w-8 place-items-center rounded-lg border", tone)} aria-label={statusLabel[status]} role="img">
      <Icon className="size-4" />
    </span>
  );
}

export default function ApprovalsPage() {
  const [rows, setRows] = useState<ApprovalRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<"" | ApprovalStatus>("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [openActionId, setOpenActionId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showScrollHint, setShowScrollHint] = useState(true);
  const pageSize = 10;

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const suffix = filterType ? `?approvalStatus=${filterType}` : "";
      const data = await apiClient.get<{ availabilityRequests: ApprovalRow[] }>(
        `/availability-requests/${suffix}`
      );
      setRows(data.availabilityRequests);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Talepler yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, [filterType]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const handleDecision = async (id: number, decision: "approve" | "reject") => {
    setSavingId(id);
    try {
      const response = await apiClient.post<{ request: ApprovalRow }>(
        `/availability-requests/${id}/${decision}/`
      );
      setRows((previous) =>
        previous.map((item) => (item.id === id ? response.request : item))
      );
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "İşlem tamamlanamadı.");
    } finally {
      setSavingId(null);
    }
  };

  const handleArchiveRequest = (id: number) => {
    setRows((previous) => previous.filter((item) => item.id !== id));
    setOpenActionId(null);
    setError(null);
  };

  const handleReconsiderRequest = async (id: number) => {
    try {
      const response = await apiClient.patch<ApprovalRow>(
        `/availability-requests/${id}/`,
        {
          approvalStatus: "pending",
          reviewedByName: null,
          reviewedAt: null,
        }
      );
      setRows((previous) =>
        previous.map((item) =>
          item.id === id
            ? {
                ...item,
                ...response,
                approvalStatus: "pending",
                reviewedByName: null,
                reviewedAt: null,
              }
            : item
        )
      );
      setOpenActionId(null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Talep yeniden değerlendirmeye alınamadı.");
    }
  };

  const handleDeleteRequest = async (id: number) => {
    try {
      await apiClient.delete(`/availability-requests/${id}/`);
      setRows((previous) => previous.filter((item) => item.id !== id));
      setOpenActionId(null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Talep silinemedi.");
    }
  };

  const visibleRequestRows = useMemo(() => rows.filter((row) => row.requestType !== "preferred_off"), [rows]);

  const filteredRows = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLocaleLowerCase("tr-TR");
    return visibleRequestRows.filter((row) => {
      if (filterType && row.approvalStatus !== filterType) return false;
      if (!normalizedSearch) return true;

      return [
        row.staffProfileName,
        row.departmentName,
        row.shiftTypeName || "Tüm gün",
        requestTypeLabel[row.requestType] || row.requestType,
        row.notes,
      ]
        .join(" ")
        .toLocaleLowerCase("tr-TR")
        .includes(normalizedSearch);
    });
  }, [filterType, searchTerm, visibleRequestRows]);

  useEffect(() => {
    setCurrentPage(1);
    setShowScrollHint(true);
  }, [filterType, searchTerm, visibleRequestRows.length]);

  const handleReportDownload = () => {
    const headers = [
      "Personel",
      "Birim",
      "Talep türü",
      "Günler",
      "Vardiya",
      "Not",
      "Oluşturan",
      "Durum",
      "İnceleyen",
    ];
    const escapeCsv = (value: string) => `"${value.replaceAll('"', '""')}"`;
    const csvRows = filteredRows.map((row) =>
      [
        row.staffProfileName,
        row.departmentName || "-",
        requestTypeLabel[row.requestType] || row.requestType,
        formatDateRange(row.startDate, row.endDate),
        row.shiftTypeName || "Tüm gün",
        row.notes || "-",
        row.createdByName || "Sistem",
        statusLabel[row.approvalStatus],
        row.reviewedByName || "-",
      ].map(escapeCsv).join(",")
    );
    const csv = [headers.map(escapeCsv).join(","), ...csvRows].join("\n");
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `izin-uygunluk-talepleri-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pagedRows = filteredRows.slice(
    (safeCurrentPage - 1) * pageSize,
    safeCurrentPage * pageSize
  );
  const visibleStart = filteredRows.length === 0 ? 0 : (safeCurrentPage - 1) * pageSize + 1;
  const visibleEnd = Math.min(safeCurrentPage * pageSize, filteredRows.length);
  const activeFilterLabel = filterOptions.find((option) => option.value === filterType)?.label ?? "Tüm talepler";
  const pendingCount = visibleRequestRows.filter((row) => row.approvalStatus === "pending").length;
  const approvedCount = visibleRequestRows.filter((row) => row.approvalStatus === "approved").length;
  const rejectedCount = visibleRequestRows.filter((row) => row.approvalStatus === "rejected").length;
  const totalCount = visibleRequestRows.length;
  const maxSummaryValue = Math.max(totalCount, 1);
  const summaryStats = [
    {
      label: "Bekleyen",
      value: pendingCount,
      note: "Karar bekliyor",
      icon: Clock3,
      iconClassName: "bg-amber-50 text-amber-600",
      barClassName: "bg-amber-100",
      fillClassName: "bg-amber-500",
    },
    {
      label: "Onaylanan",
      value: approvedCount,
      note: "Takvime işlenebilir",
      icon: Check,
      iconClassName: "bg-emerald-50 text-emerald-600",
      barClassName: "bg-emerald-100",
      fillClassName: "bg-emerald-500",
    },
    {
      label: "Reddedilen",
      value: rejectedCount,
      note: "İşlem kapandı",
      icon: X,
      iconClassName: "bg-rose-50 text-rose-600",
      barClassName: "bg-rose-100",
      fillClassName: "bg-rose-500",
    },
    {
      label: "Toplam Talep",
      value: totalCount,
      note: "Tüm talepler",
      icon: FileText,
      iconClassName: "bg-indigo-50 text-indigo-600",
      barClassName: "bg-indigo-100",
      fillClassName: "bg-indigo-600",
    },
  ];
  return (
    <main data-graphic-language="shadcn-ops" style={styles.main}>
      <section style={styles.pageShell} className="flex min-h-0 flex-col text-slate-950">
        <PageTopbarActions
          actions={
            <Button type="button" variant="outline" className="h-9 rounded-lg border-slate-200 bg-white px-4 text-xs font-bold shadow-sm" onClick={handleReportDownload}>
              <Download className="size-4" />
              Raporu indir
            </Button>
          }
        />

        <section className="mb-3 grid shrink-0 grid-cols-4 gap-3 max-lg:grid-cols-2 max-sm:grid-cols-1" aria-label="Talep durum özeti">
          {summaryStats.map((item) => {
            const Icon = item.icon;
            const fillWidth = `${Math.max(8, Math.round((item.value / maxSummaryValue) * 100))}%`;
            return (
              <Card key={item.label} className="overflow-hidden rounded-xl border-slate-200/90 bg-white shadow-sm">
                <CardHeader className="p-0">
                  <div className="grid min-h-[86px] grid-cols-[44px_1fr] gap-3 px-4 py-3">
                    <span className={cn("grid size-11 place-items-center rounded-lg shadow-sm", item.iconClassName)}>
                      <Icon className="size-5" />
                    </span>
                    <div className="min-w-0 self-center">
                      <p className="truncate text-xs font-bold text-slate-500">{item.label}</p>
                      <p className="font-data mt-1 text-[22px] font-extrabold leading-none text-slate-950">{item.value}</p>
                      <p className="mt-1 truncate text-xs font-semibold text-slate-500">{item.note}</p>
                    </div>
                  </div>
                  <div className={cn("mx-4 mb-3 h-0.5 rounded-full", item.barClassName)}>
                    <div className={cn("h-full rounded-full", item.fillClassName)} style={{ width: fillWidth }} />
                  </div>
                </CardHeader>
              </Card>
            );
          })}
        </section>

        <section style={styles.tableSection}>
          <style>{`
            .staff-table-row {
              transition: transform 180ms ease, box-shadow 180ms ease, background 180ms ease;
            }

            .staff-table-row:hover {
              transform: translateY(-1px);
              box-shadow: inset 0 0 0 1px rgba(191, 219, 254, 0.7), 0 18px 36px -32px rgba(37, 99, 235, 0.5);
            }

            .staff-table-row:hover td {
              background: linear-gradient(90deg, rgba(248, 251, 255, 0.98) 0%, rgba(255,255,255,0.98) 100%);
            }

            .approvals-table-scroll {
              scrollbar-width: none;
              -ms-overflow-style: none;
            }

            .approvals-table-scroll::-webkit-scrollbar {
              width: 0;
              height: 0;
              display: none;
            }

            .approvals-scroll-hint {
              animation: approvalsScrollHintFade 4.2s ease 1.2s forwards;
            }

            @keyframes approvalsScrollHintFade {
              0%, 42% {
                opacity: 1;
                transform: translateY(0);
              }
              100% {
                opacity: 0;
                transform: translateY(8px);
              }
            }
          `}</style>
          <div style={styles.tableHeader}>
            <div style={styles.tableTitleRow}>
              <h2 style={styles.tableTitle}>Talep Tablosu</h2>
            </div>
            <div className="approvals-table-header-controls grid grid-cols-[180px_minmax(260px,1fr)_auto_auto] items-center gap-2 max-xl:grid-cols-[170px_minmax(220px,1fr)_auto_auto] max-lg:w-full max-lg:grid-cols-1" style={styles.tableHeaderControls}>
              <div className="flex min-w-0 items-center max-sm:flex-col max-sm:items-stretch">
                <Popover open={filterOpen} onOpenChange={setFilterOpen}>
                  <PopoverTrigger asChild>
                    <Button type="button" variant="outline" className="h-9 w-full justify-between rounded-lg border-slate-200 bg-white text-xs font-bold">
                      <span className="inline-flex min-w-0 items-center gap-2">
                        <Filter className="size-4 shrink-0 text-indigo-600" />
                        <span className="truncate">{activeFilterLabel}</span>
                      </span>
                      <ChevronDown className={cn("size-4 shrink-0 text-slate-400 transition-transform", filterOpen ? "rotate-180" : "")} />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="start" className="w-56 rounded-lg p-1">
                    {filterOptions.map((option) => (
                      <button
                        key={option.label}
                        type="button"
                        className={cn(
                          "flex h-9 w-full items-center justify-between rounded-md px-2.5 text-left text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700",
                          option.value === filterType ? "bg-indigo-50 text-indigo-700" : ""
                        )}
                        onClick={() => {
                          setFilterType(option.value);
                          setFilterOpen(false);
                        }}
                      >
                        <span>{option.label}</span>
                        {option.value === filterType ? <Check className="size-4" /> : null}
                      </button>
                    ))}
                  </PopoverContent>
                </Popover>
              </div>
              <div className="relative min-w-0">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Personel, birim veya talep türü ara..."
                  className="h-9 rounded-lg border-slate-200 bg-white pl-9 text-xs font-semibold shadow-none"
                />
              </div>
              <Button type="button" variant="secondary" className="h-9 rounded-lg px-4 text-xs font-bold" onClick={() => void loadRequests()}>
                <Filter className="size-4" />
                Filtrele
              </Button>
              <Button type="button" variant="outline" size="icon" className="h-9 w-9 rounded-lg border-slate-200 bg-white shadow-none" onClick={() => void loadRequests()} aria-label="Talepleri yenile">
                <RefreshCw className="size-4" />
              </Button>
            </div>
          </div>
          {error ? (
            <p className="mx-5 mb-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">{error}</p>
          ) : null}
          {loading ? (
            <p style={styles.stateText}>
              Yükleniyor...
            </p>
          ) : (
            <>
              <div className="approvals-table-scroll relative" style={styles.tableWrap} onScroll={() => setShowScrollHint(false)}>
                <table style={styles.table}>
                  <colgroup>
                    {approvalTableColumns.map((column) => (
                      <col key={column.key} style={{ width: column.width }} />
                    ))}
                  </colgroup>
                  <thead>
                    <tr>
                      {approvalTableColumns.map((column) => {
                        const isStaffColumn = column.key === "staff";
                        return (
                          <th
                            key={column.key}
                            style={{
                              ...styles.th,
                              ...(isStaffColumn ? styles.staffColumnHeader : {}),
                              textAlign: column.headingAlign === "text-center" ? "center" : "left",
                            }}
                          >
                            {column.heading}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {pagedRows.length === 0 ? (
                      <tr>
                        <td colSpan={10} style={{ ...styles.td, textAlign: "center", color: "#94a3b8" }}>
                          Gösterilecek izin veya uygunluk talebi bulunamadı.
                        </td>
                      </tr>
                    ) : (
                      pagedRows.map((row) => {
                        const requestDate = formatRequestDate(row);
                        return (
                          <tr key={row.id} className="staff-table-row" style={styles.tableRow}>
                            <td style={{ ...styles.td, ...styles.staffColumnCell, textAlign: "left" }}>
                              <div className="flex items-center justify-start gap-3">
                                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-indigo-50 font-data text-xs font-extrabold text-indigo-700">
                                  {getInitials(row.staffProfileName)}
                                </span>
                                <div className="grid min-w-0 gap-0.5 text-left">
                                  <span className="truncate text-sm font-extrabold text-slate-950">{row.staffProfileName}</span>
                                  <span className="truncate text-xs font-semibold text-slate-500">{row.departmentName || "-"}</span>
                                </div>
                              </div>
                            </td>
                            <td style={{ ...styles.td, textAlign: "center" }}><RequestTypeBadge type={row.requestType} /></td>
                            <td style={{ ...styles.td, textAlign: "center" }}>
                              <div className="grid text-sm font-bold text-slate-700">
                                <span>{requestDate.dateRange}</span>
                                <span className="text-xs font-semibold text-slate-500">{requestDate.weekdayRange}</span>
                              </div>
                            </td>
                            <td style={{ ...styles.td, textAlign: "center" }}><ShiftBadge label={row.shiftTypeName} /></td>
                            <td style={{ ...styles.td, textAlign: "center" }}><NotePopover note={row.notes || ""} /></td>
                            <td style={{ ...styles.td, textAlign: "center" }}>
                              <div className="grid gap-1">
                                <span className="inline-flex min-w-0 items-center justify-center gap-1.5 text-sm font-bold text-indigo-700">
                                  <UserRound className="size-3.5" />
                                  <span className="truncate">{row.createdByName || "Sistem"}</span>
                                </span>
                                <span className="font-data text-xs font-semibold text-slate-400">{formatDate(row.created_at?.slice(0, 10) || null)}</span>
                              </div>
                            </td>
                            <td style={{ ...styles.td, textAlign: "center" }}><StatusBadge status={row.approvalStatus} /></td>
                            <td style={{ ...styles.td, textAlign: "center" }}>
                              <div className="grid gap-1 text-sm font-semibold text-slate-600">
                                <span className="font-data text-xs text-slate-400">{row.reviewedAt ? formatDate(row.reviewedAt.slice(0, 10)) : "-"}</span>
                              </div>
                            </td>
                            <td style={{ ...styles.td, textAlign: "center" }}>
                              <ApprovalActionCell
                                status={row.approvalStatus}
                                saving={savingId === row.id}
                                onApprove={() => void handleDecision(row.id, "approve")}
                                onReject={() => void handleDecision(row.id, "reject")}
                              />
                            </td>
                            <td style={{ ...styles.td, textAlign: "center" }}>
                              <Popover open={openActionId === row.id} onOpenChange={(open) => setOpenActionId(open ? row.id : null)}>
                                <PopoverTrigger asChild>
                                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8 rounded-lg" aria-label="Diğer işlemler">
                                    <MoreVertical className="size-4" />
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent align="end" className="w-48 rounded-lg p-1">
                                  <button type="button" className="flex h-9 w-full items-center gap-2 rounded-md px-2.5 text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700" onClick={() => handleArchiveRequest(row.id)}>
                                    <Archive className="size-4" />
                                    Arşivle
                                  </button>
                                  <button type="button" className="flex h-9 w-full items-center gap-2 rounded-md px-2.5 text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700" onClick={() => void handleReconsiderRequest(row.id)}>
                                    <RefreshCw className="size-4" />
                                    Yeniden değerlendir
                                  </button>
                                  <button type="button" className="flex h-9 w-full items-center gap-2 rounded-md px-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50" onClick={() => void handleDeleteRequest(row.id)}>
                                    <Trash2 className="size-4" />
                                    Sil
                                  </button>
                                </PopoverContent>
                              </Popover>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
                {filteredRows.length > pageSize && showScrollHint ? (
                  <div className="approvals-scroll-hint pointer-events-none sticky bottom-3 z-20 mx-auto grid size-9 place-items-center rounded-full border border-slate-200 bg-white/95 text-slate-500 shadow-sm" aria-label="Liste kaydırılabilir" role="img">
                    <ChevronDown className="size-4" aria-hidden="true" />
                  </div>
                ) : null}
              </div>
              <footer className="approvals-table-footer grid min-h-14 shrink-0 grid-cols-[1fr_auto_auto] items-center gap-3 border-t border-slate-200 bg-white/95 px-4 py-2 text-xs font-bold text-slate-500 max-md:grid-cols-1">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate">Toplam {filteredRows.length} talep</span>
                  <span className="text-slate-300">/</span>
                  <span className="truncate">{filteredRows.length} kayıttan {visibleStart} - {visibleEnd} arası gösteriliyor</span>
                </div>
                <Button type="button" variant="outline" size="sm" className="h-9 justify-self-end rounded-lg border-slate-200 bg-white text-xs font-bold max-md:justify-self-start">
                    10 / sayfa
                  <ChevronDown className="size-4" />
                </Button>
                <div className="flex items-center justify-end gap-1 max-md:justify-start">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-9 w-9 rounded-lg border-slate-200 bg-white text-slate-500"
                    disabled={safeCurrentPage <= 1}
                    onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                    aria-label="Önceki sayfa"
                  >
                    <ChevronLeft className="size-4" />
                  </Button>
                  {Array.from({ length: Math.min(totalPages, 3) }, (_, pageIndex) => pageIndex + 1).map((page) => (
                    <Button
                      key={page}
                      type="button"
                      variant={safeCurrentPage === page ? "default" : "outline"}
                      size="icon"
                      className="h-9 w-9 rounded-lg text-xs font-bold"
                      onClick={() => setCurrentPage(page)}
                      aria-current={safeCurrentPage === page ? "page" : undefined}
                    >
                      {page}
                    </Button>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-9 w-9 rounded-lg border-slate-200 bg-white text-slate-500"
                    disabled={safeCurrentPage >= totalPages}
                    onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                    aria-label="Sonraki sayfa"
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </footer>
            </>
          )}
        </section>
      </section>
    </main>
  );
}

const styles: Record<string, CSSProperties> = {
  main: {
    padding: "24px 28px 18px",
    fontFamily: "var(--font-body), Inter, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    height: "100%",
    minHeight: 0,
    overflow: "hidden",
    boxSizing: "border-box",
    background: "transparent",
  },
  pageShell: {
    height: "100%",
    minHeight: 0,
    width: "100%",
    maxWidth: 1480,
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    borderRadius: 0,
    padding: 0,
    background: "transparent",
    border: "0",
    boxShadow: "none",
  },
  tableSection: {
    flex: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    borderRadius: 18,
    border: "1px solid rgba(218,226,244,0.96)",
    background: "rgba(255,255,255,0.95)",
    boxShadow: "0 18px 42px rgba(23,37,84,0.08)",
  },
  tableHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 18,
    padding: "14px 22px 12px",
    borderBottom: "1px solid #e7edf7",
    flexShrink: 0,
  },
  tableHeaderControls: {
    flex: "1 1 760px",
    maxWidth: 840,
    minWidth: 0,
  },
  tableTitle: {
    margin: 0,
    color: "#111b38",
    fontSize: 19,
    lineHeight: 1.2,
    fontWeight: 700,
    letterSpacing: "-0.02em",
  },
  tableTitleRow: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    position: "relative",
  },
  stateText: {
    padding: 24,
    margin: 0,
    color: "#64748b",
    fontSize: 13,
    fontWeight: 600,
  },
  tableWrap: {
    flex: 1,
    minHeight: 0,
    overflow: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "separate",
    borderSpacing: 0,
  },
  th: {
    position: "sticky",
    top: 0,
    zIndex: 2,
    background: "linear-gradient(180deg, #fbfdff 0%, #f7faff 100%)",
    padding: "9px 20px",
    color: "#667391",
    fontSize: 12,
    fontWeight: 700,
    whiteSpace: "nowrap",
    borderBottom: "1px solid #e7edf7",
  },
  staffColumnHeader: {
    paddingLeft: 14,
  },
  td: {
    padding: "13px 20px",
    color: "#263754",
    fontSize: 13,
    fontWeight: 600,
    verticalAlign: "middle",
    borderBottom: "1px solid #edf2f8",
    background: "#ffffff",
  },
  staffColumnCell: {
    paddingLeft: 14,
  },
  tableRow: {
    cursor: "default",
  },
};
