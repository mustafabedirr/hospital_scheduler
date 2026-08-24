"use client";

import { useCallback, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { type DateRange } from "react-day-picker";
import {
  BriefcaseBusiness,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Filter,
  Moon,
  RefreshCw,
  Search,
  UsersRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import DatePicker02 from "@/components/shadcn-space/date-picker/date-picker-02";
import { apiClient } from "@/lib/api";
import { cn } from "@/lib/utils";

type Summary = {
  activeStaff: number;
  totalAssignments: number;
  plannedAssignments: number;
  approvedAssignments: number;
  cancelledAssignments: number;
  totalIssues: number;
  highSeverityIssues: number;
  mediumSeverityIssues: number;
  lowSeverityIssues: number;
  unreadNotifications: number;
};

type BreakdownItem = {
  label: string;
  count: number;
};

type AnalyticsIssue = {
  type: string;
  severity: "high" | "medium" | "low";
  title: string;
  message: string;
  staff: string;
  date: string;
  department: string;
};

type StaffSummaryRow = {
  staffProfileId?: number;
  staffProfileName: string;
  departmentName: string;
  totalHours: number;
  assignmentCount?: number;
  nightCount: number;
  overtimeCount: number;
  mandatoryHours: number;
  extraHours: number;
};

type AnalyticsReport = {
  summary: Summary;
  byStatus: BreakdownItem[];
  byDepartment: BreakdownItem[];
  byShiftType: BreakdownItem[];
  byStaff: StaffSummaryRow[];
  issuesByType: BreakdownItem[];
  issues: AnalyticsIssue[];
  range: {
    dateFrom: string;
    dateTo: string;
    departmentId: number | null;
    status: string | null;
  };
};

type Department = {
  id: number;
  name: string;
};

type FilterOption = {
  value: string;
  label: string;
};

const pageSize = 10;

const statusOptions: FilterOption[] = [
  { value: "", label: "Tüm durumlar" },
  { value: "planned", label: "Taslak" },
  { value: "approved", label: "Onaylı" },
  { value: "cancelled", label: "İptal" },
];

const surplusTone = {
  balanced: "border-emerald-200 bg-emerald-50 text-emerald-700",
  elevated: "border-amber-200 bg-amber-50 text-amber-700",
};

function isoDate(value: Date) {
  return value.toISOString().slice(0, 10);
}

function parseLocalDate(value: string) {
  if (!value) return undefined;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return undefined;
  return new Date(year, month - 1, day);
}

function formatHours(value: number) {
  return value.toLocaleString("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

function getDefaultSummary(): Summary {
  return {
    activeStaff: 0,
    totalAssignments: 0,
    plannedAssignments: 0,
    approvedAssignments: 0,
    cancelledAssignments: 0,
    totalIssues: 0,
    highSeverityIssues: 0,
    mediumSeverityIssues: 0,
    lowSeverityIssues: 0,
    unreadNotifications: 0,
  };
}

function getInitials(name: string) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toLocaleUpperCase("tr-TR"))
      .join("") || "MB"
  );
}

function OptionPopover({
  value,
  options,
  icon,
  onChange,
}: {
  value: string;
  options: FilterOption[];
  icon: ReactNode;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selectedOption = options.find((option) => option.value === value) ?? options[0];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" className="h-9 w-full justify-between rounded-lg border-slate-200 bg-white text-xs font-bold">
          <span className="inline-flex min-w-0 items-center gap-2">
            <span className="shrink-0 text-indigo-600">{icon}</span>
            <span className="truncate">{selectedOption?.label ?? "Tümü"}</span>
          </span>
          <ChevronDown className={cn("size-4 shrink-0 text-slate-400 transition-transform", open ? "rotate-180" : "")} />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 rounded-lg p-1">
        {options.map((option) => (
          <button
            key={option.value || option.label}
            type="button"
            className={cn(
              "flex h-9 w-full items-center justify-between rounded-md px-2.5 text-left text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700",
              option.value === value ? "bg-indigo-50 text-indigo-700" : ""
            )}
            onClick={() => {
              onChange(option.value);
              setOpen(false);
            }}
          >
            <span className="truncate">{option.label}</span>
            {option.value === value ? <Check className="size-4 shrink-0" /> : null}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}

export default function AnalyticsPage() {
  const today = useMemo(() => new Date(), []);
  const [dateFrom, setDateFrom] = useState(
    isoDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 30))
  );
  const [dateTo, setDateTo] = useState(
    isoDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 30))
  );
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [staffSummary, setStaffSummary] = useState<StaffSummaryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showScrollHint, setShowScrollHint] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams({ date_from: dateFrom, date_to: dateTo });
      if (departmentFilter) query.set("department", departmentFilter);
      if (statusFilter) query.set("status", statusFilter);

      const [reportData, deptData] = await Promise.all([
        apiClient.get<AnalyticsReport>(`/analytics/report/?${query.toString()}`),
        apiClient.get<Department[]>("/departments/"),
      ]);

      setSummary(reportData.summary);
      setStaffSummary(reportData.byStaff ?? []);
      setCurrentPage(1);
      setDepartments(deptData);
      setShowScrollHint(true);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analiz verisi yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo, departmentFilter, statusFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setCurrentPage(1);
    setShowScrollHint(true);
  }, [searchTerm, staffSummary.length]);

  const filteredRows = useMemo(() => {
    const normalized = searchTerm.trim().toLocaleLowerCase("tr-TR");
    if (!normalized) return staffSummary;

    return staffSummary.filter((row) =>
      [row.staffProfileName, row.departmentName]
        .join(" ")
        .toLocaleLowerCase("tr-TR")
        .includes(normalized)
    );
  }, [searchTerm, staffSummary]);

  const selectedDateRange = useMemo<DateRange | undefined>(() => {
    const from = parseLocalDate(dateFrom);
    const to = parseLocalDate(dateTo);
    if (!from) return undefined;
    return { from, to };
  }, [dateFrom, dateTo]);

  const handleDateRangeSelect = (range: DateRange | undefined) => {
    if (!range?.from) return;
    setDateFrom(isoDate(range.from));
    setDateTo(isoDate(range.to ?? range.from));
  };

  const totals = useMemo(
    () =>
      filteredRows.reduce(
        (acc, row) => ({
          hours: acc.hours + row.totalHours,
          nights: acc.nights + row.nightCount,
          overtime: acc.overtime + row.overtimeCount,
          extraHours: acc.extraHours + Math.max(row.extraHours, 0),
        }),
        { hours: 0, nights: 0, overtime: 0, extraHours: 0 }
      ),
    [filteredRows]
  );

  const departmentOptions = useMemo<FilterOption[]>(
    () => [
      { value: "", label: "Tüm birimler" },
      ...departments.map((department) => ({
        value: String(department.id),
        label: department.name,
      })),
    ],
    [departments]
  );

  const activeSummary = summary ?? getDefaultSummary();
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const visibleStart = filteredRows.length === 0 ? 0 : (safeCurrentPage - 1) * pageSize + 1;
  const visibleEnd = Math.min(safeCurrentPage * pageSize, filteredRows.length);
  const pagedRows = filteredRows.slice((safeCurrentPage - 1) * pageSize, safeCurrentPage * pageSize);
  const maxSummaryValue = Math.max(activeSummary.activeStaff, totals.hours, totals.nights, totals.overtime, 1);

  const handleReportDownload = () => {
    const headers = [
      "Personel",
      "Birim",
      "Toplam Saat",
      "Nöbet",
      "Mesai",
      "Zorunlu Süre",
      "Fazla Süre",
    ];
    const escapeCsv = (value: string) => `"${value.replaceAll('"', '""')}"`;
    const rows = filteredRows.map((row) =>
      [
        row.staffProfileName,
        row.departmentName,
        `${formatHours(row.totalHours)} saat`,
        String(row.nightCount),
        String(row.overtimeCount),
        `${formatHours(row.mandatoryHours)} saat`,
        row.extraHours > 0 ? `${formatHours(row.extraHours)} saat` : "-",
      ].map(escapeCsv).join(",")
    );
    const csv = [headers.map(escapeCsv).join(","), ...rows].join("\n");
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `personel-analiz-${dateFrom}-${dateTo}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const summaryStats = [
    {
      label: "Aktif Personel",
      value: activeSummary.activeStaff,
      note: "Analize dahil kadro",
      icon: UsersRound,
      iconClassName: "bg-indigo-50 text-indigo-600",
      barClassName: "bg-indigo-100",
      fillClassName: "bg-indigo-600",
      basis: activeSummary.activeStaff,
    },
    {
      label: "Toplam Saat",
      value: formatHours(totals.hours),
      note: "Personel bazlı süre",
      icon: Clock3,
      iconClassName: "bg-blue-50 text-blue-600",
      barClassName: "bg-blue-100",
      fillClassName: "bg-blue-600",
      basis: totals.hours,
    },
    {
      label: "Nöbet",
      value: totals.nights,
      note: "Seçili aralıkta",
      icon: Moon,
      iconClassName: "bg-violet-50 text-violet-600",
      barClassName: "bg-violet-100",
      fillClassName: "bg-violet-600",
      basis: totals.nights,
    },
    {
      label: "Mesai",
      value: totals.overtime,
      note: "Ek çalışma adedi",
      icon: BriefcaseBusiness,
      iconClassName: "bg-amber-50 text-amber-600",
      barClassName: "bg-amber-100",
      fillClassName: "bg-amber-500",
      basis: totals.overtime,
    },
  ];

  return (
    <main data-graphic-language="shadcn-ops" style={styles.main}>
      <section style={styles.pageShell} className="flex min-h-0 flex-col text-slate-950">
        <header className="mb-5 flex shrink-0 items-start justify-between gap-4 max-md:flex-col">
          <div className="min-w-0">
            <h1 className="font-heading text-[26px] font-extrabold leading-tight tracking-normal text-slate-950">
              Analiz Paneli
            </h1>
            <p className="mt-1 text-[15px] font-semibold leading-6 text-slate-500">
              Personel yükünü, nöbet yoğunluğunu ve fazla süreleri aynı operasyon dilinde izleyin.
            </p>
          </div>
          <Button type="button" variant="outline" className="h-11 rounded-xl border-slate-200 bg-white px-5 text-sm font-bold shadow-sm" onClick={handleReportDownload}>
            <Download className="size-4" />
            Raporu indir
          </Button>
        </header>

        <section className="mb-3 grid shrink-0 grid-cols-4 gap-3 max-lg:grid-cols-2 max-sm:grid-cols-1" aria-label="Analiz özeti">
          {summaryStats.map((item) => {
            const Icon = item.icon;
            const fillWidth = `${Math.max(8, Math.round((Number(item.basis) / maxSummaryValue) * 100))}%`;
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
            .analytics-table-row {
              transition: transform 180ms ease, box-shadow 180ms ease, background 180ms ease;
            }

            .analytics-table-row:hover {
              transform: translateY(-1px);
              box-shadow: inset 0 0 0 1px rgba(191, 219, 254, 0.7), 0 18px 36px -32px rgba(37, 99, 235, 0.5);
            }

            .analytics-table-row:hover td {
              background: linear-gradient(90deg, rgba(248, 251, 255, 0.98) 0%, rgba(255,255,255,0.98) 100%);
            }

            .analytics-table-scroll {
              scrollbar-width: none;
              -ms-overflow-style: none;
            }

            .analytics-table-scroll::-webkit-scrollbar {
              width: 0;
              height: 0;
              display: none;
            }

            .analytics-scroll-hint {
              animation: analyticsScrollHintFade 4.2s ease 1.2s forwards;
            }

            @keyframes analyticsScrollHintFade {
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
            <div style={styles.tableTitleBlock}>
              <div className="analytics-table-title-row" style={styles.tableTitleRow}>
                <h2 style={styles.tableTitle}>Personel Çalışma Özeti</h2>
                <div className="analytics-table-header-controls grid grid-cols-[170px_170px_230px_minmax(220px,1fr)_auto] items-center gap-2 max-xl:grid-cols-[160px_160px_220px_minmax(180px,1fr)_auto] max-lg:w-full max-lg:grid-cols-1" style={styles.tableHeaderControls}>
                  <OptionPopover
                    value={departmentFilter}
                    options={departmentOptions}
                    icon={<Building2 className="size-4" />}
                    onChange={setDepartmentFilter}
                  />
                  <OptionPopover
                    value={statusFilter}
                    options={statusOptions}
                    icon={<Filter className="size-4" />}
                    onChange={setStatusFilter}
                  />
                  <DatePicker02
                    value={selectedDateRange}
                    onChange={handleDateRangeSelect}
                    showLabel={false}
                    triggerLabel="Tarih aralığı seç"
                    className="min-w-0"
                  />
                  <div className="relative min-w-0">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      value={searchTerm}
                      onChange={(event) => setSearchTerm(event.target.value)}
                      placeholder="Personel veya birim ara..."
                      className="h-9 rounded-lg border-slate-200 bg-white pl-9 text-xs font-semibold shadow-none"
                    />
                  </div>
                  <Button type="button" variant="outline" size="icon" className="h-9 w-9 rounded-lg border-slate-200 bg-white shadow-none" onClick={() => void load()} disabled={loading} aria-label="Analizi yenile">
                    <RefreshCw className={cn("size-4", loading ? "animate-spin" : "")} />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {error ? (
            <p className="mx-5 mb-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">{error}</p>
          ) : null}

          {loading ? (
            <p style={styles.stateText}>Yükleniyor...</p>
          ) : (
            <>
              <div className="analytics-table-scroll relative" style={styles.tableWrap} onScroll={() => setShowScrollHint(false)}>
                <table style={styles.table}>
                  <colgroup>
                    <col style={{ width: "25%" }} />
                    <col style={{ width: "16%" }} />
                    <col style={{ width: "13%" }} />
                    <col style={{ width: "10%" }} />
                    <col style={{ width: "10%" }} />
                    <col style={{ width: "13%" }} />
                    <col style={{ width: "13%" }} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th style={{ ...styles.th, textAlign: "left" }}>Personel</th>
                      <th style={styles.th}>Birim</th>
                      <th style={styles.th}>Toplam Saat</th>
                      <th style={styles.th}>Nöbet</th>
                      <th style={styles.th}>Mesai</th>
                      <th style={styles.th}>Zorunlu Süre</th>
                      <th style={styles.th}>Fazla Süre</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedRows.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ ...styles.td, textAlign: "center", color: "#94a3b8" }}>
                          Filtreye uygun analiz kaydı bulunamadı.
                        </td>
                      </tr>
                    ) : (
                      pagedRows.map((row, index) => (
                        <tr key={`${row.staffProfileId ?? row.staffProfileName}-${index}`} className="analytics-table-row" style={styles.tableRow}>
                          <td style={{ ...styles.td, textAlign: "left" }}>
                            <div className="inline-flex min-w-0 items-center justify-start gap-3">
                              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-indigo-50 font-data text-xs font-extrabold text-indigo-700">
                                {getInitials(row.staffProfileName)}
                              </span>
                              <span className="grid min-w-0 gap-0.5 text-left">
                                <span className="truncate text-sm font-extrabold text-slate-950">{row.staffProfileName}</span>
                                <span className="truncate text-xs font-semibold text-slate-500">
                                  Toplam görev: {row.assignmentCount ?? row.nightCount + row.overtimeCount}
                                </span>
                              </span>
                            </div>
                          </td>
                          <td style={styles.td}>
                            <Badge variant="outline" className="justify-center gap-1.5 rounded-md border-slate-200 bg-slate-50 px-2.5 py-1 font-semibold text-slate-700">
                              <Building2 className="size-3.5" />
                              {row.departmentName || "-"}
                            </Badge>
                          </td>
                          <td style={styles.td}>
                            <span className="font-data text-xs font-extrabold text-slate-800">{formatHours(row.totalHours)} sa</span>
                          </td>
                          <td style={styles.td}>
                            <Badge variant="outline" className="rounded-md border-violet-200 bg-violet-50 px-2.5 py-1 font-bold text-violet-700">
                              <Moon className="size-3.5" />
                              {row.nightCount}
                            </Badge>
                          </td>
                          <td style={styles.td}>
                            <Badge variant="outline" className="rounded-md border-amber-200 bg-amber-50 px-2.5 py-1 font-bold text-amber-700">
                              <BriefcaseBusiness className="size-3.5" />
                              {row.overtimeCount}
                            </Badge>
                          </td>
                          <td style={styles.td}>
                            <span className="font-data text-xs font-extrabold text-slate-700">{formatHours(row.mandatoryHours)} sa</span>
                          </td>
                          <td style={styles.td}>
                            <Badge
                              variant="outline"
                              className={cn(
                                "rounded-md px-2.5 py-1 font-bold",
                                row.extraHours > 0 ? surplusTone.elevated : surplusTone.balanced
                              )}
                            >
                              {row.extraHours > 0 ? `${formatHours(row.extraHours)} sa` : "Dengeli"}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                {pagedRows.length > 0 && showScrollHint ? (
                  <div className="analytics-scroll-hint pointer-events-none sticky bottom-3 z-20 mx-auto grid size-9 place-items-center rounded-full border border-slate-200 bg-white/95 text-slate-500 shadow-sm" aria-label="Liste kaydırılabilir" role="img">
                    <ChevronDown className="size-4" aria-hidden="true" />
                  </div>
                ) : null}
              </div>

              <footer className="grid min-h-14 shrink-0 grid-cols-[1fr_auto_auto] items-center gap-3 border-t border-slate-200 bg-white/95 px-4 py-2 text-xs font-bold text-slate-500 max-md:grid-cols-1">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate">Toplam {filteredRows.length} kayıt</span>
                  <span className="text-slate-300">/</span>
                  <span className="truncate">{visibleStart} - {visibleEnd} arası gösteriliyor</span>
                </div>
                <Button type="button" variant="outline" size="sm" className="h-9 justify-self-end rounded-lg border-slate-200 bg-white text-xs font-bold max-md:justify-self-start">
                  10 / sayfa
                  <ChevronDown className="size-4" />
                </Button>
                <div className="flex items-center justify-end gap-1 max-md:justify-start">
                  <Button type="button" variant="outline" size="icon" className="h-9 w-9 rounded-lg border-slate-200 bg-white text-slate-500" disabled={safeCurrentPage <= 1} onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} aria-label="Önceki sayfa">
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
                  <Button type="button" variant="outline" size="icon" className="h-9 w-9 rounded-lg border-slate-200 bg-white text-slate-500" disabled={safeCurrentPage >= totalPages} onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))} aria-label="Sonraki sayfa">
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
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    alignItems: "stretch",
    gap: 18,
    padding: "14px 22px 12px",
    borderBottom: "1px solid #e7edf7",
    flexShrink: 0,
  },
  tableHeaderControls: {
    flex: "1 1 780px",
    maxWidth: 1020,
    minWidth: 0,
    marginLeft: "auto",
  },
  tableTitleBlock: {
    width: "100%",
    minWidth: 0,
  },
  tableTitle: {
    flex: "0 0 auto",
    margin: 0,
    color: "#111b38",
    fontSize: 19,
    lineHeight: 1.2,
    fontWeight: 700,
    letterSpacing: 0,
  },
  tableTitleRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 18,
    flexWrap: "wrap",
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
    padding: "9px 18px",
    color: "#667391",
    fontSize: 12,
    fontWeight: 800,
    textAlign: "center",
    whiteSpace: "nowrap",
    borderBottom: "1px solid #e7edf7",
  },
  td: {
    padding: "13px 18px",
    color: "#263754",
    fontSize: 13,
    fontWeight: 650,
    verticalAlign: "middle",
    textAlign: "center",
    borderBottom: "1px solid #edf2f8",
    background: "#ffffff",
  },
  tableRow: {
    cursor: "default",
  },
};
