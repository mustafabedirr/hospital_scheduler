"use client";

import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  BriefcaseBusiness,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Filter,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Stethoscope,
  UserRoundCheck,
  UsersRound,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { apiClient } from "@/lib/api";
import { cn } from "@/lib/utils";

type StaffRow = {
  id: number;
  fullName: string;
  photoUrl?: string | null;
  role: string;
  employeeNo: string | null;
  title: string;
  profession: string;
  departmentName: string | null;
  weeklyLimitHours: number;
  gender?: "female" | "male" | "other" | "unspecified";
  isActive: boolean;
};

type StaffStatusFilter = "all" | "active" | "inactive";

const roleLabelTr: Record<string, string> = {
  doctor: "Doktor",
  nurse: "Hemşire",
  technician: "Teknisyen",
  admin: "Yönetici",
};

const departmentTone: Record<string, string> = {
  Acil: "border-rose-200 bg-rose-50 text-rose-700",
  "Acil Servis": "border-rose-200 bg-rose-50 text-rose-700",
  Anestezi: "border-violet-200 bg-violet-50 text-violet-700",
  Ameliyathane: "border-teal-200 bg-teal-50 text-teal-700",
  Dahiliye: "border-lime-200 bg-lime-50 text-lime-700",
  Kardiyoloji: "border-orange-200 bg-orange-50 text-orange-700",
  Radyoloji: "border-amber-200 bg-amber-50 text-amber-700",
};

const titleTone: Record<string, string> = {
  Hemşire: "border-blue-200 bg-blue-50 text-blue-700",
  Hemsire: "border-blue-200 bg-blue-50 text-blue-700",
  Doktor: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Teknisyen: "border-slate-200 bg-slate-50 text-slate-700",
  Uzman: "border-violet-200 bg-violet-50 text-violet-700",
  Yönetici: "border-indigo-200 bg-indigo-50 text-indigo-700",
};

const statusOptions: Array<{ value: StaffStatusFilter; label: string }> = [
  { value: "all", label: "Tüm personel" },
  { value: "active", label: "Aktif kadro" },
  { value: "inactive", label: "Pasif kayıtlar" },
];

const staffTableColumns = [
  { key: "staff", heading: "Personel", width: "24%", align: "left" },
  { key: "employee", heading: "Personel No", width: "12%", align: "center" },
  { key: "title", heading: "Unvan", width: "13%", align: "center" },
  { key: "profession", heading: "Meslek", width: "13%", align: "center" },
  { key: "department", heading: "Birim", width: "16%", align: "center" },
  { key: "hours", heading: "Haftalık", width: "10%", align: "center" },
  { key: "status", heading: "Durum", width: "8%", align: "center" },
  { key: "action", heading: "İşlem", width: "4%", align: "center" },
];

const pageSize = 10;

function getDefaultAvatarSrc(gender?: StaffRow["gender"]) {
  if (gender === "female") {
    return "/images/staff-avatar-female.svg";
  }
  return "/images/staff-avatar-male.svg";
}

function getRoleLabel(row: StaffRow) {
  return row.title || roleLabelTr[row.role] || row.role;
}

function StaffToneBadge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Badge variant="outline" className={cn("justify-center gap-1.5 rounded-md px-2.5 py-1 font-semibold", className)}>
      {children}
    </Badge>
  );
}

export default function StaffPage() {
  const router = useRouter();
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("Tümü");
  const [statusFilter, setStatusFilter] = useState<StaffStatusFilter>("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [departmentOpen, setDepartmentOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [showScrollHint, setShowScrollHint] = useState(true);

  const loadStaff = async () => {
    setLoading(true);
    try {
      const data = await apiClient.get<{ staff: StaffRow[] }>("/staff/");
      setStaff(data.staff);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Personel yüklenemedi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadStaff();
  }, []);

  const departments = useMemo(() => {
    return Array.from(new Set(staff.map((s) => s.departmentName).filter((n): n is string => Boolean(n))));
  }, [staff]);

  const filteredStaff = useMemo(() => {
    const normalized = search.trim().toLocaleLowerCase("tr-TR");
    return staff.filter((s) => {
      const matchesDepartment = departmentFilter === "Tümü" || s.departmentName === departmentFilter;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && s.isActive) ||
        (statusFilter === "inactive" && !s.isActive);
      const matchesSearch =
        normalized.length === 0 ||
        s.fullName.toLocaleLowerCase("tr-TR").includes(normalized) ||
        (s.departmentName ?? "").toLocaleLowerCase("tr-TR").includes(normalized) ||
        s.role.toLocaleLowerCase("tr-TR").includes(normalized) ||
        (s.title ?? "").toLocaleLowerCase("tr-TR").includes(normalized) ||
        (s.profession ?? "").toLocaleLowerCase("tr-TR").includes(normalized);

      return matchesDepartment && matchesStatus && matchesSearch;
    });
  }, [departmentFilter, search, staff, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
    setShowScrollHint(true);
  }, [departmentFilter, search, statusFilter]);

  const totalStaff = staff.length;
  const activeStaff = staff.filter((s) => s.isActive).length;
  const inactiveStaff = totalStaff - activeStaff;
  const visibleDepartments = useMemo(() => {
    return Array.from(new Set(filteredStaff.map((s) => s.departmentName).filter((n): n is string => Boolean(n))));
  }, [filteredStaff]);
  const maxSummaryValue = Math.max(totalStaff, 1);

  const totalPages = Math.max(1, Math.ceil(filteredStaff.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedStaff = filteredStaff.slice((safePage - 1) * pageSize, safePage * pageSize);
  const visibleStart = filteredStaff.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const visibleEnd = Math.min(safePage * pageSize, filteredStaff.length);
  const activeStatusLabel = statusOptions.find((option) => option.value === statusFilter)?.label ?? "Tüm personel";

  const summaryStats = [
    {
      label: "Toplam Personel",
      value: totalStaff,
      note: "Kayıtlı kadro",
      icon: UsersRound,
      iconClassName: "bg-indigo-50 text-indigo-600",
      barClassName: "bg-indigo-100",
      fillClassName: "bg-indigo-600",
    },
    {
      label: "Aktif Kadro",
      value: activeStaff,
      note: "Planlamaya dahil",
      icon: UserRoundCheck,
      iconClassName: "bg-emerald-50 text-emerald-600",
      barClassName: "bg-emerald-100",
      fillClassName: "bg-emerald-500",
    },
    {
      label: "Pasif Kayıt",
      value: inactiveStaff,
      note: "Takipte tutuluyor",
      icon: Clock3,
      iconClassName: "bg-amber-50 text-amber-600",
      barClassName: "bg-amber-100",
      fillClassName: "bg-amber-500",
    },
    {
      label: "Görünen Birim",
      value: visibleDepartments.length,
      note: "Filtre sonucunda",
      icon: Building2,
      iconClassName: "bg-blue-50 text-blue-600",
      barClassName: "bg-blue-100",
      fillClassName: "bg-blue-600",
    },
  ];

  return (
    <main data-graphic-language="shadcn-ops" style={styles.main}>
      <section style={styles.pageShell} className="flex min-h-0 flex-col text-slate-950">
        <header className="mb-5 flex shrink-0 items-start justify-between gap-4 max-md:flex-col">
          <div className="min-w-0">
            <h1 className="font-heading text-[26px] font-extrabold leading-tight tracking-normal text-slate-950">
              Personel Yönetimi
            </h1>
            <p className="mt-1 text-[15px] font-semibold leading-6 text-slate-500">
              Kadro, birim ve görev bilgilerini aynı operasyon masasında yönetin.
            </p>
          </div>
          <Button type="button" className="h-11 rounded-xl px-5 text-sm font-bold shadow-sm">
            <Plus className="size-4" />
            Yeni personel
          </Button>
        </header>

        <section className="mb-3 grid shrink-0 grid-cols-4 gap-3 max-lg:grid-cols-2 max-sm:grid-cols-1" aria-label="Personel özeti">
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

            .staff-table-scroll {
              scrollbar-width: none;
              -ms-overflow-style: none;
            }

            .staff-table-scroll::-webkit-scrollbar {
              width: 0;
              height: 0;
              display: none;
            }

            .staff-scroll-hint {
              animation: staffScrollHintFade 4.2s ease 1.2s forwards;
            }

            @keyframes staffScrollHintFade {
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
              <h2 style={styles.tableTitle}>Personel Tablosu</h2>
            </div>
            <div className="staff-table-header-controls grid grid-cols-[180px_180px_minmax(260px,1fr)_auto_auto] items-center gap-2 max-xl:grid-cols-[170px_170px_minmax(220px,1fr)_auto_auto] max-lg:w-full max-lg:grid-cols-1" style={styles.tableHeaderControls}>
              <Popover open={filterOpen} onOpenChange={setFilterOpen}>
                <PopoverTrigger asChild>
                  <Button type="button" variant="outline" className="h-9 w-full justify-between rounded-lg border-slate-200 bg-white text-xs font-bold">
                    <span className="inline-flex min-w-0 items-center gap-2">
                      <Filter className="size-4 shrink-0 text-indigo-600" />
                      <span className="truncate">{activeStatusLabel}</span>
                    </span>
                    <ChevronDown className={cn("size-4 shrink-0 text-slate-400 transition-transform", filterOpen ? "rotate-180" : "")} />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-56 rounded-lg p-1">
                  {statusOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={cn(
                        "flex h-9 w-full items-center justify-between rounded-md px-2.5 text-left text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700",
                        option.value === statusFilter ? "bg-indigo-50 text-indigo-700" : ""
                      )}
                      onClick={() => {
                        setStatusFilter(option.value);
                        setFilterOpen(false);
                      }}
                    >
                      <span>{option.label}</span>
                      {option.value === statusFilter ? <Check className="size-4" /> : null}
                    </button>
                  ))}
                </PopoverContent>
              </Popover>

              <Popover open={departmentOpen} onOpenChange={setDepartmentOpen}>
                <PopoverTrigger asChild>
                  <Button type="button" variant="outline" className="h-9 w-full justify-between rounded-lg border-slate-200 bg-white text-xs font-bold">
                    <span className="inline-flex min-w-0 items-center gap-2">
                      <Building2 className="size-4 shrink-0 text-indigo-600" />
                      <span className="truncate">{departmentFilter}</span>
                    </span>
                    <ChevronDown className={cn("size-4 shrink-0 text-slate-400 transition-transform", departmentOpen ? "rotate-180" : "")} />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-60 rounded-lg p-1">
                  {["Tümü", ...departments].map((department) => (
                    <button
                      key={department}
                      type="button"
                      className={cn(
                        "flex h-9 w-full items-center justify-between rounded-md px-2.5 text-left text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700",
                        department === departmentFilter ? "bg-indigo-50 text-indigo-700" : ""
                      )}
                      onClick={() => {
                        setDepartmentFilter(department);
                        setDepartmentOpen(false);
                      }}
                    >
                      <span className="truncate">{department}</span>
                      {department === departmentFilter ? <Check className="size-4 shrink-0" /> : null}
                    </button>
                  ))}
                </PopoverContent>
              </Popover>

              <div className="relative min-w-0">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Personel, unvan, meslek veya birim ara..."
                  className="h-9 rounded-lg border-slate-200 bg-white pl-9 text-xs font-semibold shadow-none"
                />
              </div>

              <Button type="button" variant="secondary" className="h-9 rounded-lg px-4 text-xs font-bold" onClick={() => void loadStaff()}>
                <Filter className="size-4" />
                Filtrele
              </Button>
              <Button type="button" variant="outline" size="icon" className="h-9 w-9 rounded-lg border-slate-200 bg-white shadow-none" onClick={() => void loadStaff()} aria-label="Personeli yenile">
                <RefreshCw className="size-4" />
              </Button>
            </div>
          </div>
          {error ? (
            <p className="m-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">{error}</p>
          ) : null}

          {loading ? (
            <p style={styles.stateText}>Yükleniyor...</p>
          ) : (
            <>
              <div className="staff-table-scroll relative" style={styles.tableWrap} onScroll={() => setShowScrollHint(false)}>
                <table style={styles.table}>
                  <colgroup>
                    {staffTableColumns.map((column) => (
                      <col key={column.key} style={{ width: column.width }} />
                    ))}
                  </colgroup>
                  <thead>
                    <tr>
                      {staffTableColumns.map((column) => (
                        <th key={column.key} style={{ ...styles.th, textAlign: column.align as CSSProperties["textAlign"] }}>
                          {column.heading}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedStaff.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ ...styles.td, textAlign: "center", color: "#94a3b8" }}>
                          Filtreye uygun personel bulunamadı.
                        </td>
                      </tr>
                    ) : (
                      paginatedStaff.map((row) => {
                        const titleLabel = getRoleLabel(row);
                        const professionLabel = row.profession || roleLabelTr[row.role] || row.role;
                        const departmentLabel = row.departmentName ?? "Tanımsız";
                        const DepartmentIcon = departmentLabel === "Anestezi" ? Stethoscope : departmentLabel === "Ameliyathane" ? BriefcaseBusiness : Building2;

                        return (
                          <tr key={row.id} className="staff-table-row" style={styles.tableRow}>
                            <td style={{ ...styles.td, textAlign: "left" }}>
                              <button type="button" className="inline-flex min-w-0 items-center justify-start gap-3 border-0 bg-transparent p-0 text-left" onClick={() => router.push(`/staff/${row.id}`)}>
                                <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-indigo-50 font-data text-xs font-extrabold text-indigo-700">
                                  <img src={row.photoUrl || getDefaultAvatarSrc(row.gender)} alt={row.fullName} className="size-full object-cover" />
                                  <span className={cn("absolute bottom-0.5 right-0.5 size-2.5 rounded-full border-2 border-white", row.isActive ? "bg-emerald-500" : "bg-slate-300")} />
                                </span>
                                <span className="grid min-w-0 gap-0.5 text-left">
                                  <span className="truncate text-sm font-extrabold text-slate-950">{row.fullName}</span>
                                  <span className="truncate text-xs font-semibold text-slate-500">{departmentLabel}</span>
                                </span>
                              </button>
                            </td>
                            <td style={styles.td}>
                              <span className="font-data inline-flex h-8 min-w-14 items-center justify-center rounded-lg border border-slate-200 bg-white px-2 text-xs font-extrabold text-slate-700 shadow-sm">
                                {row.employeeNo ?? row.id}
                              </span>
                            </td>
                            <td style={styles.td}>
                              <StaffToneBadge className={titleTone[titleLabel] ?? "border-slate-200 bg-slate-50 text-slate-700"}>
                                {titleLabel}
                              </StaffToneBadge>
                            </td>
                            <td style={styles.td}>
                              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-slate-600">
                                <ShieldCheck className="size-3.5 text-slate-400" />
                                {professionLabel}
                              </span>
                            </td>
                            <td style={styles.td}>
                              <StaffToneBadge className={departmentTone[departmentLabel] ?? "border-slate-200 bg-slate-50 text-slate-700"}>
                                <DepartmentIcon className="size-3.5" />
                                {departmentLabel}
                              </StaffToneBadge>
                            </td>
                            <td style={styles.td}>
                              <span className="font-data text-xs font-extrabold text-slate-700">{row.weeklyLimitHours} sa</span>
                            </td>
                            <td style={styles.td}>
                              <Badge
                                variant="outline"
                                className={cn(
                                  "gap-1.5 rounded-full px-2.5 py-1 font-semibold",
                                  row.isActive ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-rose-200 bg-rose-50 text-rose-700"
                                )}
                              >
                                {row.isActive ? <Check className="size-3.5" /> : <X className="size-3.5" />}
                                {row.isActive ? "Aktif" : "Pasif"}
                              </Badge>
                            </td>
                            <td style={styles.td}>
                              <Button type="button" variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => router.push(`/staff/${row.id}`)} aria-label={`${row.fullName} düzenle`}>
                                <Pencil className="size-4" />
                              </Button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
                {paginatedStaff.length > 0 && showScrollHint ? (
                  <div className="staff-scroll-hint pointer-events-none sticky bottom-3 z-20 mx-auto grid size-9 place-items-center rounded-full border border-slate-200 bg-white/95 text-slate-500 shadow-sm" aria-label="Liste kaydırılabilir" role="img">
                    <ChevronDown className="size-4" aria-hidden="true" />
                  </div>
                ) : null}
              </div>

              <footer className="grid min-h-14 shrink-0 grid-cols-[1fr_auto_auto] items-center gap-3 border-t border-slate-200 bg-white/95 px-4 py-2 text-xs font-bold text-slate-500 max-md:grid-cols-1">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate">Toplam {filteredStaff.length} personel</span>
                  <span className="text-slate-300">/</span>
                  <span className="truncate">{visibleStart} - {visibleEnd} arası gösteriliyor</span>
                </div>
                <Button type="button" variant="outline" size="sm" className="h-9 justify-self-end rounded-lg border-slate-200 bg-white text-xs font-bold max-md:justify-self-start">
                  10 / sayfa
                  <ChevronDown className="size-4" />
                </Button>
                <div className="flex items-center justify-end gap-1 max-md:justify-start">
                  <Button type="button" variant="outline" size="icon" className="h-9 w-9 rounded-lg border-slate-200 bg-white text-slate-500" disabled={safePage <= 1} onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} aria-label="Önceki sayfa">
                    <ChevronLeft className="size-4" />
                  </Button>
                  {Array.from({ length: Math.min(totalPages, 3) }, (_, pageIndex) => pageIndex + 1).map((page) => (
                    <Button
                      key={page}
                      type="button"
                      variant={safePage === page ? "default" : "outline"}
                      size="icon"
                      className="h-9 w-9 rounded-lg text-xs font-bold"
                      onClick={() => setCurrentPage(page)}
                      aria-current={safePage === page ? "page" : undefined}
                    >
                      {page}
                    </Button>
                  ))}
                  <Button type="button" variant="outline" size="icon" className="h-9 w-9 rounded-lg border-slate-200 bg-white text-slate-500" disabled={safePage >= totalPages} onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))} aria-label="Sonraki sayfa">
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
    letterSpacing: 0,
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
