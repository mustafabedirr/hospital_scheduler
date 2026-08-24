"use client";

import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import {
  AlertCircle,
  ArrowDownUp,
  Bookmark,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Filter,
  Handshake,
  Info,
  Moon,
  Plus,
  RefreshCw,
  Repeat,
  Search,
  Sparkles,
  Store,
  Sun,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type ShiftMarketApplicant = {
  id: string;
  name: string;
  status: "pending" | "accepted" | "rejected";
  date: string;
};

type ShiftMarketListing = {
  id: string;
  ownerName: string;
  listingType: "shift_transfer" | "overtime_transfer" | "swap_request";
  departmentName: string;
  shiftDate: string;
  startTime: string;
  endTime: string;
  durationHours: number;
  reason?: string;
  applicants: ShiftMarketApplicant[];
  status: "open" | "pending_acceptance" | "manager_approval" | "completed";
  postDate: string;
};

type FilterOption = {
  value: string;
  label: string;
  icon?: ReactNode;
};

const CURRENT_USER = "Mustafa Bedir";
const pageSize = 10;

const INITIAL_LISTINGS: ShiftMarketListing[] = [
  {
    id: "1",
    ownerName: "Mustafa Bedir",
    listingType: "shift_transfer",
    departmentName: "Ameliyathane",
    shiftDate: "28 Nisan 2026",
    startTime: "16:00",
    endTime: "00:00",
    durationHours: 8,
    applicants: [
      { id: "a1", name: "Ayşe Yılmaz", status: "pending", date: "26 Nis 14:00" },
      { id: "a2", name: "Ali Kaya", status: "pending", date: "26 Nis 15:30" },
    ],
    status: "open",
    postDate: "26 Nis 10:30",
  },
  {
    id: "2",
    ownerName: "Elif Ömercik",
    listingType: "overtime_transfer",
    departmentName: "Acil Servis",
    shiftDate: "30 Nisan 2026",
    startTime: "08:00",
    endTime: "16:00",
    durationHours: 8,
    reason: "Yoğunluk nedeniyle",
    applicants: [{ id: "a3", name: "Hasan Şahin", status: "pending", date: "26 Nis 11:00" }],
    status: "open",
    postDate: "26 Nis 09:15",
  },
  {
    id: "3",
    ownerName: "Hüseyin Özmen",
    listingType: "swap_request",
    departmentName: "Yoğun Bakım",
    shiftDate: "1 Mayıs 2026",
    startTime: "16:00",
    endTime: "00:00",
    durationHours: 8,
    reason: "Takas önerisi",
    applicants: [],
    status: "open",
    postDate: "25 Nis 17:45",
  },
  {
    id: "4",
    ownerName: "Meryem Bingöl Özhan",
    listingType: "shift_transfer",
    departmentName: "Doğumhane",
    shiftDate: "3 Mayıs 2026",
    startTime: "00:00",
    endTime: "08:00",
    durationHours: 8,
    reason: "Kişisel neden",
    applicants: [{ id: "a4", name: "Zeynep Demir", status: "pending", date: "27 Nis 09:00" }],
    status: "open",
    postDate: "27 Nis 08:20",
  },
  {
    id: "5",
    ownerName: "Ahmet Soylu",
    listingType: "overtime_transfer",
    departmentName: "Poliklinik",
    shiftDate: "4 Mayıs 2026",
    startTime: "08:00",
    endTime: "16:00",
    durationHours: 8,
    reason: "Plan değişikliği",
    applicants: [{ id: "a5", name: "Fatma Çelik", status: "accepted", date: "26 Nis 16:00" }],
    status: "manager_approval",
    postDate: "24 Nis 11:10",
  },
  {
    id: "6",
    ownerName: "Burak Yılmaz",
    listingType: "shift_transfer",
    departmentName: "Acil Servis",
    shiftDate: "5 Mayıs 2026",
    startTime: "16:00",
    endTime: "00:00",
    durationHours: 8,
    applicants: [],
    status: "open",
    postDate: "27 Nis 14:30",
  },
  {
    id: "7",
    ownerName: "Zeynep Demir",
    listingType: "swap_request",
    departmentName: "Ameliyathane",
    shiftDate: "6 Mayıs 2026",
    startTime: "08:00",
    endTime: "16:00",
    durationHours: 8,
    reason: "Gece nöbetine geçmek istiyorum",
    applicants: [
      { id: "a6", name: "Kemal Arslan", status: "pending", date: "27 Nis 18:00" },
      { id: "a7", name: "Selin Korkmaz", status: "pending", date: "28 Nis 08:15" },
      { id: "a8", name: "Osman Taşkın", status: "pending", date: "28 Nis 09:30" },
    ],
    status: "open",
    postDate: "27 Nis 12:00",
  },
  {
    id: "8",
    ownerName: "Fatma Çelik",
    listingType: "overtime_transfer",
    departmentName: "Yoğun Bakım",
    shiftDate: "7 Mayıs 2026",
    startTime: "16:00",
    endTime: "00:00",
    durationHours: 8,
    reason: "Ek mesai fazlası",
    applicants: [],
    status: "open",
    postDate: "28 Nis 07:45",
  },
];

const tabOptions: FilterOption[] = [
  { value: "all", label: "Tüm ilanlar", icon: <Store className="size-4" /> },
  { value: "shift_transfer", label: "Nöbet devri", icon: <Moon className="size-4" /> },
  { value: "overtime_transfer", label: "Mesai devri", icon: <Sun className="size-4" /> },
  { value: "swap_request", label: "Takas isteği", icon: <Repeat className="size-4" /> },
  { value: "mine", label: "Benim ilanlarım", icon: <UserRound className="size-4" /> },
  { value: "saved", label: "Kaydedilenler", icon: <Bookmark className="size-4" /> },
  { value: "manager_approval", label: "Onay bekleyenler", icon: <AlertCircle className="size-4" /> },
];

const statusOptions: FilterOption[] = [
  { value: "all", label: "Tüm durumlar" },
  { value: "open", label: "Açık" },
  { value: "manager_approval", label: "Onay bekliyor" },
  { value: "completed", label: "Tamamlandı" },
];

const sortOptions: FilterOption[] = [
  { value: "newest", label: "En yeni" },
  { value: "oldest", label: "En eski" },
];

const listingTypeLabel: Record<ShiftMarketListing["listingType"], string> = {
  shift_transfer: "Nöbet devri",
  overtime_transfer: "Mesai devri",
  swap_request: "Takas isteği",
};

const listingTypeTone: Record<ShiftMarketListing["listingType"], string> = {
  shift_transfer: "border-indigo-200 bg-indigo-50 text-indigo-700",
  overtime_transfer: "border-amber-200 bg-amber-50 text-amber-700",
  swap_request: "border-teal-200 bg-teal-50 text-teal-700",
};

const statusLabel: Record<ShiftMarketListing["status"], string> = {
  open: "Açık",
  pending_acceptance: "Takas",
  manager_approval: "Onay bekliyor",
  completed: "Tamamlandı",
};

const statusTone: Record<ShiftMarketListing["status"], string> = {
  open: "border-emerald-200 bg-emerald-50 text-emerald-700",
  pending_acceptance: "border-blue-200 bg-blue-50 text-blue-700",
  manager_approval: "border-amber-200 bg-amber-50 text-amber-700",
  completed: "border-slate-200 bg-slate-50 text-slate-700",
};

const typeIcon: Record<ShiftMarketListing["listingType"], ReactNode> = {
  shift_transfer: <Moon className="size-3.5" />,
  overtime_transfer: <Sun className="size-3.5" />,
  swap_request: <Repeat className="size-3.5" />,
};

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
  label,
  value,
  options,
  icon,
  onChange,
}: {
  label: string;
  value: string;
  options: FilterOption[];
  icon: ReactNode;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" className="h-9 w-full justify-between rounded-lg border-slate-200 bg-white text-xs font-bold">
          <span className="inline-flex min-w-0 items-center gap-2">
            <span className="shrink-0 text-indigo-600">{icon}</span>
            <span className="truncate">{selected?.label ?? label}</span>
          </span>
          <ChevronDown className={cn("size-4 shrink-0 text-slate-400 transition-transform", open ? "rotate-180" : "")} />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-60 rounded-lg p-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={cn(
              "flex h-9 w-full items-center justify-between gap-2 rounded-md px-2.5 text-left text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700",
              option.value === value ? "bg-indigo-50 text-indigo-700" : ""
            )}
            onClick={() => {
              onChange(option.value);
              setOpen(false);
            }}
          >
            <span className="inline-flex min-w-0 items-center gap-2">
              {option.icon ? <span className="shrink-0">{option.icon}</span> : null}
              <span className="truncate">{option.label}</span>
            </span>
            {option.value === value ? <Check className="size-4 shrink-0" /> : null}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}

function TypeBadge({ type }: { type: ShiftMarketListing["listingType"] }) {
  return (
    <Badge variant="outline" className={cn("justify-center gap-1.5 rounded-md px-2.5 py-1 font-semibold", listingTypeTone[type])}>
      {typeIcon[type]}
      {listingTypeLabel[type]}
    </Badge>
  );
}

function StatusBadge({ status }: { status: ShiftMarketListing["status"] }) {
  const Icon = status === "completed" ? CheckCircle2 : status === "manager_approval" ? AlertCircle : Clock3;

  return (
    <Badge variant="outline" className={cn("justify-center gap-1.5 rounded-full px-2.5 py-1 font-semibold", statusTone[status])}>
      <Icon className="size-3.5" />
      {statusLabel[status]}
    </Badge>
  );
}

export default function ShiftMarketPage() {
  const [listings, setListings] = useState<ShiftMarketListing[]>(INITIAL_LISTINGS);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [showScrollHint, setShowScrollHint] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState<ShiftMarketListing | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [showAiMatches, setShowAiMatches] = useState(false);
  const [swapShiftSelect, setSwapShiftSelect] = useState("");
  const [formType, setFormType] = useState<ShiftMarketListing["listingType"]>("shift_transfer");
  const [formDate, setFormDate] = useState("");
  const [formStart, setFormStart] = useState("");
  const [formEnd, setFormEnd] = useState("");
  const [formDept, setFormDept] = useState("Ameliyathane");
  const [formReason, setFormReason] = useState("");

  const departments = useMemo(() => Array.from(new Set(listings.map((listing) => listing.departmentName))), [listings]);
  const departmentOptions = useMemo<FilterOption[]>(
    () => [{ value: "all", label: "Tüm birimler" }, ...departments.map((department) => ({ value: department, label: department }))],
    [departments]
  );

  const counts = useMemo(() => {
    const open = listings.filter((listing) => listing.status === "open").length;
    const approval = listings.filter((listing) => listing.status === "manager_approval").length;
    const applicants = listings.reduce((total, listing) => total + listing.applicants.length, 0);
    return { total: listings.length, open, approval, applicants };
  }, [listings]);

  const filteredListings = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLocaleLowerCase("tr-TR");
    return listings
      .filter((listing) => {
        if (activeTab === "mine" && listing.ownerName !== CURRENT_USER) return false;
        if (activeTab === "saved" && !savedIds.has(listing.id)) return false;
        if (activeTab === "manager_approval" && listing.status !== "manager_approval") return false;
        if (["shift_transfer", "overtime_transfer", "swap_request"].includes(activeTab) && listing.listingType !== activeTab) return false;
        if (departmentFilter !== "all" && listing.departmentName !== departmentFilter) return false;
        if (statusFilter !== "all" && listing.status !== statusFilter) return false;
        if (!normalizedSearch) return true;

        return [listing.ownerName, listing.departmentName, listing.shiftDate, listing.reason || "", listingTypeLabel[listing.listingType]]
          .join(" ")
          .toLocaleLowerCase("tr-TR")
          .includes(normalizedSearch);
      })
      .sort((a, b) => (sortOrder === "newest" ? Number(b.id) - Number(a.id) : Number(a.id) - Number(b.id)));
  }, [activeTab, departmentFilter, listings, savedIds, searchQuery, sortOrder, statusFilter]);

  const maxSummaryValue = Math.max(counts.total, 1);
  const visibleStart = filteredListings.length === 0 ? 0 : 1;
  const visibleEnd = Math.min(pageSize, filteredListings.length);
  const pagedListings = filteredListings.slice(0, pageSize);

  const summaryStats = [
    {
      label: "Toplam İlan",
      value: counts.total,
      note: "Pazardaki kayıt",
      icon: Store,
      iconClassName: "bg-indigo-50 text-indigo-600",
      barClassName: "bg-indigo-100",
      fillClassName: "bg-indigo-600",
    },
    {
      label: "Açık İlan",
      value: counts.open,
      note: "Talip bekliyor",
      icon: Handshake,
      iconClassName: "bg-emerald-50 text-emerald-600",
      barClassName: "bg-emerald-100",
      fillClassName: "bg-emerald-500",
    },
    {
      label: "Talip",
      value: counts.applicants,
      note: "Aktif başvuru",
      icon: UsersRound,
      iconClassName: "bg-blue-50 text-blue-600",
      barClassName: "bg-blue-100",
      fillClassName: "bg-blue-600",
    },
    {
      label: "Onay Bekleyen",
      value: counts.approval,
      note: "Yönetici masasında",
      icon: AlertCircle,
      iconClassName: "bg-amber-50 text-amber-600",
      barClassName: "bg-amber-100",
      fillClassName: "bg-amber-500",
    },
  ];

  const mockAiMatches = [
    { id: "ai1", name: "Burak Yılmaz", role: "Uzman Hemşire", matchScore: 98 },
    { id: "ai2", name: "Zeynep Demir", role: "Hemşire", matchScore: 85 },
  ];

  const notify = (message: string, duration = 3000) => {
    setNotification(message);
    window.setTimeout(() => setNotification(null), duration);
  };

  const toggleSave = (id: string) => {
    setSavedIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const updateSelectedListing = (listingId: string, updater: (listing: ShiftMarketListing) => ShiftMarketListing) => {
    setSelectedListing((previous) => (previous?.id === listingId ? updater(previous) : previous));
  };

  const handleCreateListing = (event: React.FormEvent) => {
    event.preventDefault();
    const newListing: ShiftMarketListing = {
      id: String(Date.now()),
      ownerName: CURRENT_USER,
      listingType: formType,
      departmentName: formDept,
      shiftDate: formDate || "Belirtilmedi",
      startTime: formStart || "00:00",
      endTime: formEnd || "00:00",
      durationHours: 8,
      reason: formReason,
      applicants: [],
      status: "open",
      postDate: "Şimdi",
    };
    setListings((previous) => [newListing, ...previous]);
    setIsCreateModalOpen(false);
    setFormReason("");
    notify("İlan yayınlandı.");
  };

  const handleApply = (listingId: string) => {
    setIsApplying(true);
    window.setTimeout(() => {
      const applicant = { id: Math.random().toString(), name: CURRENT_USER, status: "pending" as const, date: "Şimdi" };
      const applyUpdate = (listing: ShiftMarketListing) => ({ ...listing, applicants: [...listing.applicants, applicant] });
      setListings((previous) => previous.map((listing) => (listing.id === listingId ? applyUpdate(listing) : listing)));
      updateSelectedListing(listingId, applyUpdate);
      setIsApplying(false);
      notify("Uygunluk doğrulandı. Başvurunuz iletildi.");
    }, 900);
  };

  const handleAcceptApplicant = (listingId: string, applicantId: string) => {
    const acceptUpdate = (listing: ShiftMarketListing) => ({
      ...listing,
      status: "manager_approval" as const,
      applicants: listing.applicants.map((applicant) =>
        applicant.id === applicantId ? { ...applicant, status: "accepted" as const } : { ...applicant, status: "rejected" as const }
      ),
    });
    setListings((previous) => previous.map((listing) => (listing.id === listingId ? acceptUpdate(listing) : listing)));
    updateSelectedListing(listingId, acceptUpdate);
    notify("Talip onaylandı. Yönetici onayına gönderildi.");
  };

  const handleManagerApprove = (listingId: string) => {
    const approveUpdate = (listing: ShiftMarketListing) => ({ ...listing, status: "completed" as const });
    setListings((previous) => previous.map((listing) => (listing.id === listingId ? approveUpdate(listing) : listing)));
    updateSelectedListing(listingId, approveUpdate);
    notify("Vardiya devri tamamlandı ve takvime aktarıldı.", 4000);
  };

  return (
    <main data-graphic-language="shadcn-ops" style={styles.main}>
      {notification ? (
        <div className="fixed left-1/2 top-6 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border border-emerald-200 bg-white px-5 py-3 text-sm font-bold text-emerald-700 shadow-xl">
          <CheckCircle2 className="size-5" />
          {notification}
        </div>
      ) : null}
      <style>{`
        .shift-market-info-tooltip::before {
          content: "";
          position: absolute;
          top: -6px;
          left: 9px;
          width: 10px;
          height: 10px;
          transform: rotate(45deg);
          border-left: 1px solid #dbe4ef;
          border-top: 1px solid #dbe4ef;
          background: rgba(255, 255, 255, 0.98);
        }

        .shift-market-info-tooltip > strong {
          display: block;
          margin-bottom: 5px;
          color: #122340;
          font-size: 13px;
          font-weight: 700;
        }

        .shift-market-info-tooltip p {
          margin: 0;
          color: #64748b;
          font-weight: 600;
        }

        .shift-market-tooltip-steps {
          display: grid;
          gap: 7px;
          margin-top: 9px;
          padding-top: 9px;
          border-top: 1px solid #edf2f8;
        }

        .shift-market-tooltip-steps span {
          display: grid;
          grid-template-columns: 18px 1fr;
          align-items: start;
          gap: 7px;
          min-width: 0;
          padding: 5px 8px;
          border: 1px solid #e6edf7;
          border-radius: 9px;
          background: linear-gradient(180deg, #ffffff, #f8fbff);
          color: #243754;
          font-size: 11px;
          font-weight: 700;
          line-height: 1.4;
          box-shadow: 0 6px 14px rgba(15, 23, 42, 0.04);
        }

        .shift-market-tooltip-steps em {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 18px;
          height: 18px;
          border-radius: 5px;
          background: #eef4ff;
          color: #2456e8;
          font-family: var(--font-data), monospace;
          font-size: 10px;
          font-style: normal;
          font-weight: 800;
          line-height: 1;
        }

        .shift-market-info-badge-wrap:hover .shift-market-info-tooltip,
        .shift-market-info-badge-wrap:focus-within .shift-market-info-tooltip {
          opacity: 1 !important;
          visibility: visible !important;
          transform: translateY(0) !important;
        }
      `}</style>

      <section style={styles.pageShell} className="flex min-h-0 flex-col text-slate-950">
        <header className="mb-5 flex shrink-0 items-start justify-between gap-4 max-md:flex-col">
          <div className="min-w-0">
            <div className="flex min-w-0 items-center gap-2">
              <h1 className="font-heading text-[26px] font-extrabold leading-tight tracking-normal text-slate-950">
                Vardiya Pazarı
              </h1>
              <span className="shift-market-info-badge-wrap" style={styles.infoBadgeWrap}>
                <button
                  type="button"
                  className="shift-market-info-badge"
                  style={styles.infoBadge}
                  aria-label="Vardiya pazarı kullanım adımları"
                >
                  <Info className="size-4" />
                </button>
                <span className="shift-market-info-tooltip" style={styles.infoTooltip}>
                  <strong>Sayfayı kullanma adımları</strong>
                  <p>İlanları filtreleyin, uygun vardiyayı inceleyin ve talip/onay akışını aynı alandan yönetin.</p>
                  <span className="shift-market-tooltip-steps">
                    <span><em>1</em>İlanları filtreleyin</span>
                    <span><em>2</em>Uygun ilanı inceleyin</span>
                    <span><em>3</em>Talip olun veya onaylayın</span>
                  </span>
                </span>
              </span>
            </div>
            <p className="mt-1 text-[15px] font-semibold leading-6 text-slate-500">
              Devir, mesai ve takas ilanlarını aynı operasyon masasında yönetin.
            </p>
          </div>
          <Button type="button" className="h-11 rounded-xl px-5 text-sm font-bold shadow-sm" onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="size-4" />
            Yeni ilan
          </Button>
        </header>

        <section className="mb-3 grid shrink-0 grid-cols-4 gap-3 max-lg:grid-cols-2 max-sm:grid-cols-1" aria-label="Vardiya pazarı özeti">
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
            .shift-market-listing-card {
              transition: transform 180ms ease, box-shadow 180ms ease, background 180ms ease;
            }

            .shift-market-listing-card:hover {
              transform: translateY(-1px);
              box-shadow: inset 0 0 0 1px rgba(191, 219, 254, 0.76), 0 22px 44px -34px rgba(37, 99, 235, 0.58);
            }

            .shift-market-listing-card:hover .shift-market-card-surface {
              background: linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(248,251,255,0.98) 100%);
            }

            .shift-market-market-scroll {
              scrollbar-width: none;
              -ms-overflow-style: none;
            }

            .shift-market-market-scroll::-webkit-scrollbar {
              width: 0;
              height: 0;
              display: none;
            }

            .shift-market-scroll-hint {
              animation: shiftMarketScrollHintFade 4.2s ease 1.2s forwards;
            }

            @keyframes shiftMarketScrollHintFade {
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
              <h2 style={styles.tableTitle}>Pazar Akışı</h2>
            </div>
            <div className="shift-market-table-header-controls grid grid-cols-[170px_170px_minmax(240px,1fr)_auto_auto] items-center gap-2 max-xl:grid-cols-[160px_160px_minmax(220px,1fr)_auto_auto] max-lg:w-full max-lg:grid-cols-1" style={styles.tableHeaderControls}>
              <OptionPopover label="İlan tipi" value={activeTab} options={tabOptions} icon={<Filter className="size-4" />} onChange={setActiveTab} />
              <OptionPopover label="Birim" value={departmentFilter} options={departmentOptions} icon={<Building2 className="size-4" />} onChange={setDepartmentFilter} />
              <div className="relative min-w-0">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Personel, birim veya tarih ara..."
                  className="h-9 rounded-lg border-slate-200 bg-white pl-9 text-xs font-semibold shadow-none"
                />
              </div>
              <OptionPopover label="Durum" value={statusFilter} options={statusOptions} icon={<Clock3 className="size-4" />} onChange={setStatusFilter} />
              <OptionPopover label="Sıralama" value={sortOrder} options={sortOptions} icon={<ArrowDownUp className="size-4" />} onChange={setSortOrder} />
            </div>
          </div>

          <div className="shift-market-market-scroll relative" style={styles.tableWrap} onScroll={() => setShowScrollHint(false)}>
            {pagedListings.length === 0 ? (
              <p style={styles.emptyState}>Filtreye uygun ilan bulunamadı.</p>
            ) : (
              <div className="shift-market-card-grid grid grid-cols-3 gap-3 p-4 max-xl:grid-cols-2 max-md:grid-cols-1">
                {pagedListings.map((listing) => {
                  const TypeVisual = listing.listingType === "shift_transfer" ? Moon : listing.listingType === "overtime_transfer" ? Sun : Repeat;
                  const isSaved = savedIds.has(listing.id);

                  return (
                    <article key={listing.id} data-testid="shift-market-listing-card" className="shift-market-listing-card rounded-xl border border-slate-200 bg-white shadow-sm">
                      <div className="shift-market-card-surface flex h-full min-h-[252px] flex-col rounded-xl bg-white p-4">
                        <div className="mb-4 flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <span className={cn("grid size-11 shrink-0 place-items-center rounded-lg border shadow-sm", listingTypeTone[listing.listingType])}>
                              <TypeVisual className="size-5" />
                            </span>
                            <div className="min-w-0">
                              <TypeBadge type={listing.listingType} />
                              <h3 className="mt-2 truncate text-[15px] font-extrabold leading-tight text-slate-950">{listing.ownerName}</h3>
                            </div>
                          </div>
                          <Button type="button" variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => toggleSave(listing.id)} aria-label={isSaved ? "Kaydı kaldır" : "Kaydet"}>
                            <Bookmark className={cn("size-4", isSaved ? "fill-indigo-600 text-indigo-600" : "text-slate-500")} />
                          </Button>
                        </div>

                        <button type="button" className="grid flex-1 gap-3 border-0 bg-transparent p-0 text-left" onClick={() => setSelectedListing(listing)}>
                          <div className="grid grid-cols-[1fr_auto] items-start gap-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-extrabold text-slate-950">{listing.shiftDate}</p>
                              <p className="font-data mt-1 text-xs font-semibold text-slate-500">{listing.startTime} - {listing.endTime} · {listing.durationHours} sa</p>
                            </div>
                            <StatusBadge status={listing.status} />
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-bold text-slate-600">
                              <Building2 className="size-3.5 text-slate-400" />
                              {listing.departmentName}
                            </span>
                            <span className="font-data inline-flex h-8 items-center rounded-lg border border-blue-100 bg-blue-50 px-2.5 text-xs font-extrabold text-blue-700">
                              {listing.applicants.length} talip
                            </span>
                          </div>

                          <p className="shift-market-card-note min-h-10 rounded-lg border border-sky-100 bg-sky-50 px-3 py-2 text-sm font-semibold leading-5 text-slate-700">
                            {listing.reason || "Bu ilan için ek not girilmedi."}
                          </p>
                        </button>

                        <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                          <span className="font-data text-xs font-semibold text-slate-400">{listing.postDate}</span>
                          <Button type="button" variant="outline" size="sm" className="h-8 rounded-lg border-slate-200 bg-white text-xs font-bold" onClick={() => setSelectedListing(listing)}>
                            İncele
                            <ChevronRight className="size-4" />
                          </Button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
            {pagedListings.length > 0 && showScrollHint ? (
              <div className="shift-market-scroll-hint pointer-events-none sticky bottom-3 z-20 mx-auto grid size-9 place-items-center rounded-full border border-slate-200 bg-white/95 text-slate-500 shadow-sm" aria-label="Liste kaydırılabilir" role="img">
                <ChevronDown className="size-4" aria-hidden="true" />
              </div>
            ) : null}
          </div>

          <footer className="grid min-h-14 shrink-0 grid-cols-[1fr_auto_auto] items-center gap-3 border-t border-slate-200 bg-white/95 px-4 py-2 text-xs font-bold text-slate-500 max-md:grid-cols-1">
            <div className="flex min-w-0 items-center gap-2">
              <span className="truncate">Toplam {filteredListings.length} ilan</span>
              <span className="text-slate-300">/</span>
              <span className="truncate">{visibleStart} - {visibleEnd} arası gösteriliyor</span>
            </div>
            <Button type="button" variant="outline" size="sm" className="h-9 justify-self-end rounded-lg border-slate-200 bg-white text-xs font-bold max-md:justify-self-start">
              10 / sayfa
              <ChevronDown className="size-4" />
            </Button>
            <div className="flex items-center justify-end gap-1 max-md:justify-start">
              <Button type="button" variant="outline" size="icon" className="h-9 w-9 rounded-lg border-slate-200 bg-white text-slate-500" disabled aria-label="Önceki sayfa">
                <ChevronLeft className="size-4" />
              </Button>
              <Button type="button" variant="default" size="icon" className="h-9 w-9 rounded-lg text-xs font-bold" aria-current="page">
                1
              </Button>
              <Button type="button" variant="outline" size="icon" className="h-9 w-9 rounded-lg border-slate-200 bg-white text-slate-500" disabled={filteredListings.length <= pageSize} aria-label="Sonraki sayfa">
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </footer>
        </section>
      </section>

      {isCreateModalOpen ? (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <div style={styles.modalHeader}>
              <div style={styles.modalTitleGroup}>
                <span style={styles.modalIconBox}>
                  <Store className="size-7" />
                </span>
                <div>
                  <h2 style={styles.modalTitle}>Yeni ilan</h2>
                  <p style={styles.modalSubtitle}>Devredilecek vardiya veya takas teklifini pazara ekleyin.</p>
                </div>
              </div>
              <button type="button" style={styles.modalClose} onClick={() => setIsCreateModalOpen(false)} aria-label="Kapat">
                <X className="size-5" />
              </button>
            </div>
            <form onSubmit={handleCreateListing}>
              <div style={styles.modalTopGrid}>
                <label style={styles.modalField}>
                  İlan Tipi
                  <select value={formType} onChange={(event) => setFormType(event.target.value as ShiftMarketListing["listingType"])} style={styles.modalInput}>
                    <option value="shift_transfer">Nöbet devri</option>
                    <option value="overtime_transfer">Mesai devri</option>
                    <option value="swap_request">Takas isteği</option>
                  </select>
                </label>
                <label style={styles.modalField}>
                  Birim
                  <select value={formDept} onChange={(event) => setFormDept(event.target.value)} style={styles.modalInput}>
                    {departments.map((department) => (
                      <option key={department}>{department}</option>
                    ))}
                  </select>
                </label>
                <label style={styles.modalField}>
                  Tarih
                  <input type="text" placeholder="5 Mayıs 2026" value={formDate} onChange={(event) => setFormDate(event.target.value)} style={styles.modalInput} required />
                </label>
                <div style={styles.modalTwoGrid}>
                  <label style={styles.modalField}>
                    Başlangıç
                    <input type="time" value={formStart} onChange={(event) => setFormStart(event.target.value)} style={styles.modalInput} required />
                  </label>
                  <label style={styles.modalField}>
                    Bitiş
                    <input type="time" value={formEnd} onChange={(event) => setFormEnd(event.target.value)} style={styles.modalInput} required />
                  </label>
                </div>
              </div>
              <div style={styles.modalSectionCard}>
                <label style={styles.modalField}>
                  Sebep / Not
                  <textarea rows={3} value={formReason} onChange={(event) => setFormReason(event.target.value)} style={styles.modalTextarea} placeholder="İlan detayları veya takas şartları..." />
                </label>
              </div>
              <div style={styles.modalActions}>
                <button type="button" style={styles.modalSecondaryButton} onClick={() => setIsCreateModalOpen(false)}>
                  Vazgeç
                </button>
                <button type="submit" style={styles.modalPrimaryButton}>
                  İlanı yayınla
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {selectedListing ? (
        <div style={styles.modalOverlay}>
          <div style={styles.detailModalCard}>
            <div style={styles.modalHeader}>
              <div style={styles.modalTitleGroup}>
                <span style={styles.modalIconBox}>{typeIcon[selectedListing.listingType]}</span>
                <div>
                  <h2 style={styles.modalTitle}>{listingTypeLabel[selectedListing.listingType]}</h2>
                  <p style={styles.modalSubtitle}>{selectedListing.ownerName} · {selectedListing.departmentName}</p>
                </div>
              </div>
              <button type="button" style={styles.modalClose} onClick={() => setSelectedListing(null)} aria-label="Kapat">
                <X className="size-5" />
              </button>
            </div>

            <div style={styles.detailGrid}>
              <div style={styles.detailMetric}>
                <span>Tarih</span>
                <strong>{selectedListing.shiftDate}</strong>
              </div>
              <div style={styles.detailMetric}>
                <span>Saat</span>
                <strong>{selectedListing.startTime} - {selectedListing.endTime}</strong>
              </div>
              <div style={styles.detailMetric}>
                <span>Süre</span>
                <strong>{selectedListing.durationHours} sa</strong>
              </div>
            </div>

            {selectedListing.reason ? <p style={styles.detailNote}>{selectedListing.reason}</p> : null}

            <div style={styles.modalSectionCard}>
              {selectedListing.status === "completed" ? (
                <div className="grid justify-items-center gap-3 py-5 text-center">
                  <span className="grid size-14 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="size-7" />
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-950">Devir tamamlandı</h3>
                  <p className="max-w-sm text-sm font-semibold leading-6 text-slate-500">Bu vardiya yeni personelin takvimine işlendi.</p>
                </div>
              ) : selectedListing.status === "manager_approval" ? (
                <div className="grid gap-4">
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-800">
                    Yönetici onayı bekleniyor. Aktarım onaylandığında takvim güncellenecek.
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" className="rounded-lg" onClick={() => setSelectedListing(null)}>
                      Kapat
                    </Button>
                    <Button type="button" className="rounded-lg" onClick={() => handleManagerApprove(selectedListing.id)}>
                      Aktarımı onayla
                    </Button>
                  </div>
                </div>
              ) : selectedListing.ownerName !== CURRENT_USER ? (
                <div className="grid gap-4 text-center">
                  {selectedListing.applicants.some((applicant) => applicant.name === CURRENT_USER) ? (
                    <div className="grid justify-items-center gap-2 py-4">
                      <CheckCircle2 className="size-9 text-emerald-600" />
                      <h3 className="text-lg font-extrabold text-slate-950">Başvurunuz alındı</h3>
                      <p className="text-sm font-semibold text-slate-500">İlan sahibinin onayı bekleniyor.</p>
                    </div>
                  ) : (
                    <>
                      {selectedListing.listingType === "swap_request" ? (
                        <label className="grid gap-2 text-left text-sm font-bold text-slate-700">
                          Takas olarak önereceğiniz vardiya
                          <select value={swapShiftSelect} onChange={(event) => setSwapShiftSelect(event.target.value)} style={styles.modalInput}>
                            <option value="">Vardiya seçin</option>
                            <option value="10 Mayis">10 Mayıs Gündüz Mesaisi</option>
                            <option value="14 Mayis">14 Mayıs Gece Nöbeti</option>
                          </select>
                        </label>
                      ) : null}
                      <Button
                        type="button"
                        className="h-11 rounded-lg text-sm font-bold"
                        disabled={isApplying}
                        onClick={() => {
                          if (selectedListing.listingType === "swap_request" && !swapShiftSelect) {
                            notify("Lütfen takas edeceğiniz vardiyayı seçin.");
                            return;
                          }
                          handleApply(selectedListing.id);
                        }}
                      >
                        {isApplying ? <RefreshCw className="size-4 animate-spin" /> : <Handshake className="size-4" />}
                        {selectedListing.listingType === "swap_request" ? "Takas teklifi gönder" : "İlana talip ol"}
                      </Button>
                    </>
                  )}
                </div>
              ) : (
                <div>
                  <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <h3 className="text-sm font-extrabold uppercase tracking-normal text-slate-950">Talipler ({selectedListing.applicants.length})</h3>
                    <Button type="button" variant="outline" size="sm" className="rounded-lg border-indigo-200 bg-indigo-50 text-indigo-700" onClick={() => setShowAiMatches((value) => !value)}>
                      <Sparkles className="size-4" />
                      Eşleşme önerileri
                    </Button>
                  </div>
                  {showAiMatches ? (
                    <div className="mb-4 grid gap-2 rounded-lg border border-indigo-100 bg-indigo-50/60 p-3">
                      {mockAiMatches.map((match) => (
                        <div key={match.id} className="flex items-center justify-between gap-3 rounded-lg border border-indigo-100 bg-white p-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-extrabold text-slate-950">{match.name}</p>
                            <p className="text-xs font-semibold text-slate-500">{match.role} · %{match.matchScore}</p>
                          </div>
                          <Button type="button" variant="outline" size="sm" className="rounded-lg" onClick={() => notify(`${match.name} personeline teklif gönderildi.`)}>
                            Teklif gönder
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : null}
                  {selectedListing.applicants.length === 0 ? (
                    <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center text-sm font-semibold text-slate-500">Henüz talip yok.</p>
                  ) : (
                    <div className="grid gap-2">
                      {selectedListing.applicants.map((applicant) => (
                        <div key={applicant.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3">
                          <div>
                            <p className="text-sm font-extrabold text-slate-950">{applicant.name}</p>
                            <p className="font-data text-xs font-semibold text-slate-500">{applicant.date}</p>
                          </div>
                          {selectedListing.status !== "open" ? (
                            <Badge variant="outline" className={cn("rounded-md font-semibold", applicant.status === "accepted" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-50 text-slate-600")}>
                              {applicant.status === "accepted" ? "Kabul edildi" : "Reddedildi"}
                            </Badge>
                          ) : (
                            <div className="flex gap-2">
                              <Button type="button" size="sm" className="rounded-lg bg-emerald-600 hover:bg-emerald-700" onClick={() => handleAcceptApplicant(selectedListing.id, applicant.id)}>
                                Kabul et
                              </Button>
                              <Button type="button" variant="outline" size="sm" className="rounded-lg">
                                Reddet
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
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
  infoBadgeWrap: {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    verticalAlign: "middle",
  },
  infoBadge: {
    width: 28,
    height: 28,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid #dbe4ef",
    borderRadius: 999,
    background: "#f8fbff",
    color: "#5d79dc",
    cursor: "help",
  },
  infoTooltip: {
    position: "absolute",
    left: 0,
    right: "auto",
    top: "calc(100% + 10px)",
    transform: "translateY(4px)",
    width: "min(320px, calc(100vw - 32px))",
    padding: 12,
    border: "1px solid #dbe4ef",
    borderRadius: 16,
    background: "rgba(255, 255, 255, 0.98)",
    boxShadow: "0 18px 36px rgba(15, 23, 42, 0.13)",
    color: "#5f7089",
    fontSize: 12,
    lineHeight: 1.5,
    opacity: 0,
    visibility: "hidden",
    pointerEvents: "none",
    transition: "opacity 140ms ease, visibility 140ms ease, transform 140ms ease",
    zIndex: 30,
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
    flex: "1 1 820px",
    maxWidth: 920,
    minWidth: 0,
  },
  tableTitleRow: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
  },
  tableTitle: {
    margin: 0,
    color: "#111b38",
    fontSize: 19,
    lineHeight: 1.2,
    fontWeight: 750,
    letterSpacing: 0,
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
  emptyState: {
    margin: 16,
    minHeight: 180,
    display: "grid",
    placeItems: "center",
    borderRadius: 12,
    border: "1px solid #dbeafe",
    background: "#eff6ff",
    color: "#1d4ed8",
    fontSize: 13,
    fontWeight: 750,
  },
  modalOverlay: {
    position: "fixed",
    inset: 0,
    zIndex: 80,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(38, 55, 104, 0.48)",
    backdropFilter: "blur(9px)",
    padding: 34,
  },
  modalCard: {
    width: "min(880px, calc(100vw - 68px))",
    maxHeight: "calc(100vh - 68px)",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    background: "rgba(255,255,255,0.98)",
    borderRadius: 12,
    border: "1px solid rgba(218, 226, 244, 0.95)",
    boxShadow: "0 34px 90px rgba(17, 31, 72, 0.28)",
  },
  detailModalCard: {
    width: "min(720px, calc(100vw - 68px))",
    maxHeight: "calc(100vh - 68px)",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    background: "rgba(255,255,255,0.98)",
    borderRadius: 12,
    border: "1px solid rgba(218, 226, 244, 0.95)",
    boxShadow: "0 34px 90px rgba(17, 31, 72, 0.28)",
  },
  modalHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 22,
    padding: "32px 34px 22px",
  },
  modalTitleGroup: {
    display: "flex",
    alignItems: "center",
    gap: 18,
  },
  modalIconBox: {
    width: 58,
    height: 58,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    background: "#eef3ff",
    color: "#315fe8",
    flexShrink: 0,
  },
  modalTitle: {
    margin: 0,
    fontSize: 26,
    lineHeight: 1.1,
    fontWeight: 750,
    letterSpacing: 0,
    color: "#101a3c",
  },
  modalSubtitle: {
    margin: "9px 0 0",
    fontSize: 13,
    fontWeight: 600,
    color: "#61708f",
    lineHeight: 1.45,
  },
  modalClose: {
    width: 46,
    height: 46,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid #dbe4f4",
    borderRadius: 8,
    background: "#ffffff",
    color: "#0f1f46",
    cursor: "pointer",
  },
  modalTopGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 24,
    padding: "0 34px 22px",
  },
  modalTwoGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 14,
  },
  modalField: {
    display: "grid",
    gap: 10,
    fontSize: 13,
    fontWeight: 750,
    color: "#101a3c",
  },
  modalInput: {
    width: "100%",
    height: 46,
    boxSizing: "border-box",
    border: "1px solid #d4deef",
    borderRadius: 8,
    outline: "none",
    padding: "0 14px",
    background: "#ffffff",
    color: "#10204a",
    fontSize: 14,
    fontWeight: 600,
    fontFamily: "inherit",
  },
  modalTextarea: {
    width: "100%",
    height: 86,
    resize: "none",
    boxSizing: "border-box",
    border: "1px solid #d4deef",
    borderRadius: 8,
    outline: "none",
    padding: "14px",
    color: "#10204a",
    fontSize: 14,
    fontWeight: 600,
    fontFamily: "inherit",
    background: "#ffffff",
  },
  modalSectionCard: {
    margin: "0 22px 12px",
    padding: "22px 18px 18px",
    border: "1px solid #dfe7f4",
    borderRadius: 10,
    background: "linear-gradient(180deg, #ffffff 0%, #fbfdff 100%)",
  },
  modalActions: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: "auto",
    padding: "24px 34px 28px",
    borderTop: "1px solid #edf2f8",
    background: "rgba(255,255,255,0.96)",
  },
  modalSecondaryButton: {
    height: 42,
    minWidth: 142,
    border: "1px solid #d4deef",
    borderRadius: 8,
    background: "#ffffff",
    color: "#2456e8",
    fontSize: 13,
    fontWeight: 750,
    cursor: "pointer",
  },
  modalPrimaryButton: {
    height: 42,
    minWidth: 194,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    border: "none",
    borderRadius: 8,
    background: "linear-gradient(135deg, #3f63f4 0%, #234bdc 100%)",
    color: "#ffffff",
    fontSize: 13,
    fontWeight: 750,
    cursor: "pointer",
    boxShadow: "0 14px 24px rgba(35,75,220,0.24)",
  },
  detailGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 12,
    padding: "0 34px 18px",
  },
  detailMetric: {
    display: "grid",
    gap: 6,
    border: "1px solid #dfe7f4",
    borderRadius: 10,
    background: "#ffffff",
    padding: "12px 14px",
    color: "#61708f",
    fontSize: 12,
    fontWeight: 700,
  },
  detailNote: {
    margin: "0 34px 18px",
    border: "1px solid #dbeafe",
    borderRadius: 10,
    background: "#eff6ff",
    padding: "12px 14px",
    color: "#1e40af",
    fontSize: 13,
    fontWeight: 700,
    lineHeight: 1.5,
  },
};
