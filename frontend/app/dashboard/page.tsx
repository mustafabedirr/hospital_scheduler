"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DraggableCore, type DraggableData, type DraggableEvent } from "react-draggable";
import {
  BarChart3,
  Bot,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Filter,
  Minus,
  MoreVertical,
  Pin,
  Send,
  Sparkles,
  TrendingUp,
  UsersRound,
  X,
} from "lucide-react";
import { apiClient } from "@/lib/api";
import { getMe, type AuthUser } from "@/lib/auth";
import { StaffDashboardView } from "@/components/dashboard/staff-dashboard-view";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const ASSISTANT_DOCK_SNAP_RADIUS = 300;

type DashboardSummary = {
  activeStaff: number;
  todaysAssignments: number;
  pendingApprovals: number;
  unreadNotifications: number;
};

type StaffRow = {
  id: number;
  fullName: string;
  departmentName: string | null;
  isActive: boolean;
};

type AssignmentRow = {
  id: number;
  assignmentDate: string;
  staffProfileId?: number;
  staffProfileName: string;
  shiftTypeName: string;
  departmentName: string;
  shiftColor: string;
  startTime?: string | null;
  endTime?: string | null;
};

type AvailabilityRequestRow = {
  id: number;
  staffProfileName: string;
  startDate: string;
  endDate: string;
  requestType: "leave" | "unavailable" | "preferred_off" | string;
  notes: string;
  approvalStatus: "pending" | "approved" | "rejected";
  created_at: string;
};

type ShiftKind = "Gündüz" | "Akşam" | "Gece" | "Nöbet" | "İzinli" | "Dinlenme";
type ViewMode = "weekly" | "daily";
type ShiftFilter = ShiftKind | "Tümü";

type ScheduleCell = {
  type: ShiftKind;
  time: string;
  assignment?: AssignmentRow;
};

type ScheduleRow = {
  id: string;
  name: string;
  departmentName: string | null;
  shifts: ScheduleCell[];
};

type MetricTone = "blue" | "green" | "purple" | "amber";
type ActiveModal =
  | "workload"
  | "distribution"
  | "report"
  | "updates"
  | "metric-staff"
  | "metric-score"
  | "metric-hours"
  | "metric-planned-hours"
  | "metric-shifts"
  | "day-shifts"
  | "score-history";

const weekdayShort = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

const shiftStyles: Record<ShiftKind, { bg: string; text: string }> = {
  Gündüz: { bg: "#ecfdf3", text: "#078247" },
  Akşam: { bg: "#eef4ff", text: "#1554d1" },
  Gece: { bg: "#f2eafe", text: "#6d35d5" },
  Nöbet: { bg: "#f2eafe", text: "#6d35d5" },
  İzinli: { bg: "#f4f6fa", text: "#46546b" },
  Dinlenme: { bg: "#f8fafc", text: "#9aa7bb" },
};

const assistantQuickActions = [
  { label: "Vardiya Önerisi", icon: CalendarDays, tone: "text-indigo-600 bg-indigo-50", modal: "day-shifts" },
  { label: "Personel Analizi", icon: UsersRound, tone: "text-blue-600 bg-blue-50", modal: "metric-staff" },
  { label: "Çakışma Kontrolü", icon: Clock3, tone: "text-emerald-600 bg-emerald-50", modal: "score-history" },
  { label: "Rapor Oluştur", icon: TrendingUp, tone: "text-orange-600 bg-orange-50", modal: "report" },
] as const;

const assistantPromptRows = [
  "Bu hafta için vardiya önerisi oluştur",
  "Uygunluk skorumuz nasıl görünüyor?",
  "Nöbet gereksinimleri karşılanıyor mu?",
];

function toIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function getMonday(date: Date) {
  const normalized = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const mondayOffset = (normalized.getDay() + 6) % 7;
  normalized.setDate(normalized.getDate() - mondayOffset);
  return normalized;
}

function formatDayLabel(date: Date) {
  return `${date.getDate()} ${weekdayShort[date.getDay()]}`;
}

function formatWeekRange(startDate: Date) {
  const endDate = addDays(startDate, 6);
  const startMonth = startDate.toLocaleDateString("tr-TR", { month: "long" });
  const endMonth = endDate.toLocaleDateString("tr-TR", { month: "long" });

  if (startDate.getMonth() === endDate.getMonth()) {
    return `${startDate.getDate()} – ${endDate.getDate()} ${endMonth} ${endDate.getFullYear()}`;
  }

  return `${startDate.getDate()} ${startMonth} – ${endDate.getDate()} ${endMonth} ${endDate.getFullYear()}`;
}

function formatSingleDay(date: Date) {
  return date.toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long",
  });
}

function normalizeTime(value?: string | null) {
  if (!value) return "";
  return value.slice(0, 5);
}

function inferShiftKind(assignment?: AssignmentRow): ShiftKind {
  if (!assignment) return "Dinlenme";
  const label = assignment.shiftTypeName.toLocaleLowerCase("tr-TR");
  const start = normalizeTime(assignment.startTime);

  if (label.includes("izin")) return "İzinli";
  if (label.includes("nöbet") || label.includes("nobet")) return "Nöbet";
  if (label.includes("mesai")) return "Gündüz";
  if (label.includes("gece") || start >= "20:00" || start < "08:00") return "Gece";
  if (label.includes("akşam") || label.includes("aksam") || start >= "16:00") return "Akşam";
  return "Gündüz";
}

function formatAssignmentTime(assignment?: AssignmentRow) {
  if (!assignment) return "Dinlenme";
  const label = assignment.shiftTypeName.toLocaleLowerCase("tr-TR");

  if (label.includes("nöbet") || label.includes("nobet")) return "08:00 - 08:00";

  const start = normalizeTime(assignment.startTime) || "08:00";
  const end = normalizeTime(assignment.endTime) || "16:00";
  return `${start} - ${end}`;
}

function formatStaffDisplayName(name: string) {
  const parts = name.split(" ").filter(Boolean);
  if (name.length <= 30) return name;
  if (parts.length === 1) return `${name.slice(0, 27)}...`;
  if (parts.length === 2) return `${parts[0]} ${parts[1][0]}.`;

  const [firstName, ...rest] = parts;
  return `${firstName} ${rest.map((part) => `${part[0]}.`).join(" ")}`;
}

function SummaryMetric({
  icon,
  value,
  label,
  note,
  tone,
  onClick,
}: {
  icon: ReactNode;
  value: string;
  label: string;
  note: string;
  tone: MetricTone;
  onClick?: () => void;
}) {
  const palette = {
    blue: { bg: "#eef4ff", color: "#2563eb" },
    green: { bg: "#eafaf0", color: "#22a35a" },
    purple: { bg: "#f1e9ff", color: "#7c3aed" },
    amber: { bg: "#fff7e6", color: "#f59e0b" },
  }[tone];

  return (
    <div
      style={{ ...styles.summaryMetric, ...(onClick ? styles.clickableMetric : null) }}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(event) => {
        if (!onClick) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      }}
    >
      <span style={{ ...styles.metricIcon, background: palette.bg, color: palette.color }}>{icon}</span>
      <div>
        <strong style={styles.metricValue}>{value}</strong>
        <p style={styles.metricLabel}>{label}</p>
        <small style={{ ...styles.metricNote, color: palette.color }}>{note}</small>
      </div>
    </div>
  );
}

function ShiftChip({ shift }: { shift: ScheduleCell }) {
  const isMesai = shift.assignment?.shiftTypeName.toLocaleLowerCase("tr-TR").includes("mesai");
  const tone = isMesai ? shiftStyles.Gündüz : shiftStyles[shift.type];
  const isRest = shift.type === "Dinlenme";

  return (
    <div style={{ ...styles.shiftChip, background: tone.bg, color: tone.text }}>
      <strong style={styles.shiftChipTitle}>{shift.assignment?.shiftTypeName ?? shift.type}</strong>
      {isRest ? null : <span style={styles.shiftChipTime}>{shift.time}</span>}
    </div>
  );
}

function StaffAvatar({ name, index }: { name: string; index: number }) {
  const palettes = [
    "linear-gradient(135deg,#fed7aa,#fb923c)",
    "linear-gradient(135deg,#bfdbfe,#3b82f6)",
    "linear-gradient(135deg,#fbcfe8,#ec4899)",
    "linear-gradient(135deg,#bbf7d0,#22c55e)",
    "linear-gradient(135deg,#ddd6fe,#8b5cf6)",
  ];
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return <span style={{ ...styles.staffAvatar, background: palettes[index % palettes.length] }}>{initials || "P"}</span>;
}

function PlanSummaryRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div style={styles.planSummaryRow}>
      <span style={styles.planSummaryIcon}>{icon}</span>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [availabilityRequests, setAvailabilityRequests] = useState<AvailabilityRequestRow[]>([]);
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()));
  const [lastUpdated, setLastUpdated] = useState("");
  const [isDistributionHovered, setIsDistributionHovered] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("weekly");
  const [shiftFilter, setShiftFilter] = useState<ShiftFilter>("Tümü");
  const [departmentFilter, setDepartmentFilter] = useState("Tümü");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveModal | null>(null);
  const [hoveredNav, setHoveredNav] = useState<"prev" | "next" | null>(null);
  const [pressedNav, setPressedNav] = useState<"prev" | "next" | null>(null);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [schedulePage, setSchedulePage] = useState(1);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [assistantPosition, setAssistantPosition] = useState<{ x: number; y: number } | null>(null);
  const [isAssistantDragging, setIsAssistantDragging] = useState(false);
  const [isAssistantDockArmed, setIsAssistantDockArmed] = useState(false);
  const [assistantTilt, setAssistantTilt] = useState(0);
  const assistantDragRef = useRef<{
    totalX: number;
    totalY: number;
    lastX: number;
    lastY: number;
    lastTime: number;
    velocityX: number;
    velocityY: number;
    moved: boolean;
  } | null>(null);
  const assistantClickSuppressedRef = useRef(false);
  const assistantDockCaptureRef = useRef(false);
  const assistantDockFieldEscapedRef = useRef(false);
  const assistantDockInitializedRef = useRef(false);
  const assistantDockedRef = useRef(true);
  const assistantMomentumRef = useRef<number | null>(null);
  const dashboardMainRef = useRef<HTMLElement | null>(null);
  const assistantNodeRef = useRef<HTMLDivElement>(null);
  const assistantDockRef = useRef<HTMLDivElement>(null);
  const assistantPositionRef = useRef<{ x: number; y: number } | null>(null);

  const weekDates = useMemo(() => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)), [weekStart]);
  const visibleDates = useMemo(() => (viewMode === "weekly" ? weekDates : [weekStart]), [viewMode, weekDates, weekStart]);
  const visibleDateKeys = useMemo(() => visibleDates.map(toIsoDate), [visibleDates]);

  const loadSummary = useCallback(async () => {
    try {
      const data = await apiClient.get<DashboardSummary>("/dashboard/summary/");
      setSummary(data);
      setSummaryError(null);
    } catch (error) {
      setSummaryError(error instanceof Error ? error.message : "Özet verisi alınamadı.");
    }
  }, []);

  const loadSchedule = useCallback(async (startDate: Date) => {
    const endDate = addDays(startDate, 6);
    const query = new URLSearchParams({
      date_from: toIsoDate(startDate),
      date_to: toIsoDate(endDate),
    }).toString();

    try {
      const assignmentResponse = await apiClient.get<{ assignments: AssignmentRow[] }>(`/assignments/?${query}`);
      setAssignments(assignmentResponse.assignments);
      try {
        const staffResponse = await apiClient.get<{ staff: StaffRow[] }>("/staff/");
        setStaff(staffResponse.staff);
      } catch {
        setStaff([]);
      }
      setLastUpdated(new Date().toLocaleString("tr-TR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }));
      setScheduleError(null);
    } catch (error) {
      setScheduleError(error instanceof Error ? error.message : "Çalışma programı verisi alınamadı.");
    }
  }, []);

  const loadCurrentUser = useCallback(async () => {
    try {
      const response = await getMe();
      setCurrentUser(response.user);
    } catch {
      setCurrentUser(null);
    }
  }, []);

  const loadAvailabilityRequests = useCallback(async () => {
    try {
      const data = await apiClient.get<{ availabilityRequests: AvailabilityRequestRow[] }>("/availability-requests/");
      setAvailabilityRequests(data.availabilityRequests);
    } catch {
      setAvailabilityRequests([]);
    }
  }, []);

  useEffect(() => {
    void loadCurrentUser();
  }, [loadCurrentUser]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    void loadSchedule(weekStart);
  }, [loadSchedule, weekStart]);

  useEffect(() => {
    void loadAvailabilityRequests();
  }, [loadAvailabilityRequests]);

  const assignmentMap = useMemo(() => {
    const map = new Map<string, AssignmentRow>();
    for (const assignment of assignments) {
      const staffKey = assignment.staffProfileId ? String(assignment.staffProfileId) : assignment.staffProfileName;
      map.set(`${staffKey}:${assignment.assignmentDate}`, assignment);
    }
    return map;
  }, [assignments]);

  const activeStaff = useMemo(() => staff.filter((person) => person.isActive), [staff]);

  const scheduleRows = useMemo<ScheduleRow[]>(() => {
    const assignedNames = new Set(assignments.map((assignment) => assignment.staffProfileName));
    const visibleStaff = activeStaff.length > 0 ? activeStaff : staff;
    const staffRows = visibleStaff.length > 0 ? visibleStaff : Array.from(assignedNames).map((name, index) => ({
      id: index,
      fullName: name,
      departmentName: null,
      isActive: true,
    }));

    return staffRows.map((person) => {
      const staffKey = String(person.id);

      return {
        id: staffKey,
        name: person.fullName,
        departmentName: person.departmentName,
        shifts: visibleDateKeys.map((dateKey) => {
          const assignment =
            assignmentMap.get(`${staffKey}:${dateKey}`) ?? assignmentMap.get(`${person.fullName}:${dateKey}`);
          const type = inferShiftKind(assignment);

          return {
            type,
            time: formatAssignmentTime(assignment),
            assignment,
          };
        }),
      };
    });
  }, [activeStaff, assignmentMap, assignments, staff, visibleDateKeys]);

  const filteredScheduleRows = useMemo<ScheduleRow[]>(() => {
    const departmentFilteredRows = departmentFilter === "Tümü"
      ? scheduleRows
      : scheduleRows.filter((row) => row.departmentName === departmentFilter);

    if (shiftFilter === "Tümü") return departmentFilteredRows;

    return departmentFilteredRows.map((row) => ({
      ...row,
      shifts: row.shifts.map((shift) => (shift.type === shiftFilter ? shift : {
        type: "Dinlenme",
        time: "Dinlenme",
      })),
    }));
  }, [departmentFilter, scheduleRows, shiftFilter]);

  useEffect(() => {
    setSchedulePage(1);
  }, [departmentFilter, shiftFilter, viewMode, weekStart]);

  const departmentOptions = useMemo(() => {
    const departments = new Set(
      scheduleRows
        .map((row) => row.departmentName)
        .filter((department): department is string => Boolean(department)),
    );

    return ["Tümü", ...Array.from(departments)];
  }, [scheduleRows]);

  const activeFilterCount = Number(shiftFilter !== "Tümü") + Number(departmentFilter !== "Tümü");

  const totalAssignments = assignments.length;
  const averageStaff = summary?.activeStaff ?? activeStaff.length;
  const workloadAverage = totalAssignments > 0 ? Math.round((totalAssignments * 8 * 10) / Math.max(scheduleRows.length, 1)) / 10 : 0;
  const suitabilityScore = totalAssignments > 0 ? 94 : 0;
  const plannedHours = totalAssignments > 0 ? totalAssignments * 8 : 156;
  const plannedShiftCount = totalAssignments > 0 ? totalAssignments : 32;
  const activeStaffCount = averageStaff || 14;
  const staffCapacity = staff.length || Math.max(activeStaffCount, 14);
  const staffWorkloadBars = useMemo(() => {
    return filteredScheduleRows.map((row) => {
      const plannedShifts = row.shifts.filter((shift) => shift.type !== "Dinlenme" && shift.type !== "İzinli").length;
      const hours = plannedShifts * 8;

      return {
        id: row.id,
        name: row.name,
        hours,
        percent: Math.min(100, Math.round((hours / 45) * 100)),
      };
    });
  }, [filteredScheduleRows]);
  const visibleWorkloadBars = useMemo(() => staffWorkloadBars.slice(0, 3), [staffWorkloadBars]);
  const distributionItems = useMemo(() => {
    const counts = new Map<ShiftKind, number>([
      ["Gündüz", 0],
      ["Akşam", 0],
      ["Gece", 0],
      ["Nöbet", 0],
      ["İzinli", 0],
      ["Dinlenme", 0],
    ]);

    for (const row of filteredScheduleRows) {
      for (const shift of row.shifts) {
        counts.set(shift.type, (counts.get(shift.type) ?? 0) + 1);
      }
    }

    const total = Array.from(counts.values()).reduce((sum, count) => sum + count, 0);

    return Array.from(counts.entries())
      .filter(([, count]) => count > 0)
      .map(([type, count]) => ({
        type,
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
        color: shiftStyles[type].text,
      }));
  }, [filteredScheduleRows]);

  const dayShiftCounts = useMemo(() => {
    const fallback = [4, 5, 5, 4, 6, 4, 4];
    if (filteredScheduleRows.length === 0) return fallback;

    return visibleDates.map((_, index) =>
      filteredScheduleRows.reduce((total, row) => {
        const shift = row.shifts[index];
        return total + (shift && shift.type !== "Dinlenme" && shift.type !== "İzinli" ? 1 : 0);
      }, 0)
    );
  }, [filteredScheduleRows, visibleDates]);

  const maxDayShiftCount = Math.max(...dayShiftCounts, 1);
  const scoreHistory = useMemo(() => {
    const current = suitabilityScore || 94;
    return [Math.max(80, current - 6), Math.max(82, current - 4), Math.max(84, current - 1), current - 3, current, current, current];
  }, [suitabilityScore]);
  const scoreChartPoints = useMemo(() => {
    return scoreHistory.map((score, index) => ({
      score,
      x: 28 + index * 58,
      y: 124 - ((score - 80) / 20) * 86,
      label: `${19 + index} May`,
    }));
  }, [scoreHistory]);
  const scoreLinePath = scoreChartPoints.map((point) => `${point.x},${point.y}`).join(" ");
  const rowsPerPage = 5;
  const schedulePageCount = Math.max(1, Math.ceil(filteredScheduleRows.length / rowsPerPage));
  const normalizedSchedulePage = Math.min(schedulePage, schedulePageCount);
  const scheduleStartIndex = (normalizedSchedulePage - 1) * rowsPerPage;
  const paginatedScheduleRows = filteredScheduleRows.slice(scheduleStartIndex, scheduleStartIndex + rowsPerPage);
  const scheduleEndIndex = Math.min(scheduleStartIndex + paginatedScheduleRows.length, filteredScheduleRows.length);
  const schedulePageSlots = Array.from({ length: rowsPerPage }, (_, index) => paginatedScheduleRows[index] ?? null);

  useEffect(() => {
    setSchedulePage((current) => Math.min(current, schedulePageCount));
  }, [schedulePageCount]);

  const navigateSchedule = useCallback((direction: -1 | 1) => {
    setWeekStart((current) => addDays(current, direction * (viewMode === "weekly" ? 7 : 1)));
  }, [viewMode]);

  const navButtonStyle = useCallback((key: "prev" | "next") => ({
    ...styles.navButton,
    ...(hoveredNav === key ? styles.navButtonHover : null),
    ...(pressedNav === key ? styles.navButtonPressed : null),
  }), [hoveredNav, pressedNav]);

  const clampAssistantPosition = useCallback((x: number, y: number) => {
    if (typeof window === "undefined") return { x, y };

    const avatarSize = 92;
    const margin = 12;
    const pageRect = dashboardMainRef.current?.getBoundingClientRect();
    const bounds = pageRect ?? {
      left: 0,
      top: 0,
      right: window.innerWidth,
      bottom: window.innerHeight,
    };
    const minX = bounds.left + margin;
    const maxX = bounds.right - avatarSize - margin;
    const minY = bounds.top + margin;
    const maxY = bounds.bottom - avatarSize - margin;

    return {
      x: Math.min(Math.max(minX, x), Math.max(minX, maxX)),
      y: Math.min(Math.max(minY, y), Math.max(minY, maxY)),
    };
  }, []);

  const getAssistantDockPosition = useCallback(() => {
    if (typeof window === "undefined") return null;

    const avatarSize = 92;
    const dockRect = assistantDockRef.current?.getBoundingClientRect();
    if (!dockRect || dockRect.width <= 0 || dockRect.height <= 0) return null;

    return clampAssistantPosition(
      dockRect.left + (dockRect.width - avatarSize) / 2,
      dockRect.top + (dockRect.height - avatarSize) / 2,
    );
  }, [clampAssistantPosition]);

  const cancelAssistantMomentum = useCallback(() => {
    if (assistantMomentumRef.current !== null) {
      window.cancelAnimationFrame(assistantMomentumRef.current);
      assistantMomentumRef.current = null;
    }
  }, []);

  useEffect(() => () => {
    if (assistantMomentumRef.current !== null) {
      window.cancelAnimationFrame(assistantMomentumRef.current);
    }
  }, []);

  useEffect(() => {
    assistantPositionRef.current = assistantPosition;
  }, [assistantPosition]);

  useLayoutEffect(() => {
    const target = dashboardMainRef.current;
    if (!target || typeof ResizeObserver === "undefined") return;

    const syncAssistantPosition = () => {
      setAssistantPosition((current) => {
        const shouldUseDock = !assistantDockInitializedRef.current || assistantDockedRef.current || !current;
        const dockPosition = shouldUseDock ? getAssistantDockPosition() : null;
        const next = dockPosition ?? (current ? clampAssistantPosition(current.x, current.y) : null);
        if (!next) return current;
        if (dockPosition) {
          assistantDockInitializedRef.current = true;
          assistantDockedRef.current = true;
        }
        assistantPositionRef.current = next;
        return next;
      });
    };

    const observer = new ResizeObserver(() => {
      syncAssistantPosition();
    });
    observer.observe(target);
    if (assistantDockRef.current) observer.observe(assistantDockRef.current);
    syncAssistantPosition();

    const handleWindowResize = () => {
      syncAssistantPosition();
    };
    window.addEventListener("resize", handleWindowResize);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", handleWindowResize);
    };
  }, [clampAssistantPosition, getAssistantDockPosition]);

  const animateAssistantToDock = useCallback(() => {
    cancelAssistantMomentum();

    const target = getAssistantDockPosition();
    if (!target) return;

    const start = assistantPositionRef.current ?? target;
    const startTime = performance.now();
    const duration = 820;

    const moveToDock = (timestamp: number) => {
      const progress = Math.min(1, (timestamp - startTime) / duration);
      const eased = progress * progress * progress * (progress * (progress * 6 - 15) + 10);
      const next = {
        x: start.x + (target.x - start.x) * eased,
        y: start.y + (target.y - start.y) * eased,
      };

      assistantPositionRef.current = next;
      setAssistantPosition(next);
      setAssistantTilt((1 - eased) * Math.max(-5, Math.min(5, (target.x - start.x) / 52)));

      if (progress >= 1) {
        assistantMomentumRef.current = null;
        assistantDockedRef.current = true;
        assistantPositionRef.current = target;
        setAssistantPosition(target);
        setAssistantTilt(0);
        return;
      }

      assistantMomentumRef.current = window.requestAnimationFrame(moveToDock);
    };

    assistantMomentumRef.current = window.requestAnimationFrame(moveToDock);
  }, [cancelAssistantMomentum, getAssistantDockPosition]);

  const startAssistantMomentum = useCallback((rawVelocityX: number, rawVelocityY: number) => {
    cancelAssistantMomentum();

    let velocityX = Math.max(-1.35, Math.min(1.35, rawVelocityX));
    let velocityY = Math.max(-1.35, Math.min(1.35, rawVelocityY));
    let lastFrameTime = performance.now();

    const moveWithMomentum = (timestamp: number) => {
      const elapsed = Math.min(32, timestamp - lastFrameTime);
      lastFrameTime = timestamp;

      velocityX *= Math.pow(0.91, elapsed / 16);
      velocityY *= Math.pow(0.91, elapsed / 16);

      const fallback = clampAssistantPosition(window.innerWidth - 116, window.innerHeight - 116);
      const previous = assistantPositionRef.current ?? fallback;
      const next = clampAssistantPosition(previous.x + velocityX * elapsed, previous.y + velocityY * elapsed);

      if (next.x === previous.x) velocityX = 0;
      if (next.y === previous.y) velocityY = 0;

      assistantPositionRef.current = next;
      setAssistantPosition(next);

      const dock = getAssistantDockPosition();
      if (dock && Math.hypot(next.x - dock.x, next.y - dock.y) <= ASSISTANT_DOCK_SNAP_RADIUS) {
        assistantMomentumRef.current = null;
        animateAssistantToDock();
        return;
      }

      setAssistantTilt(Math.max(-8, Math.min(8, velocityX * 8)));

      if (Math.abs(velocityX) + Math.abs(velocityY) < 0.045) {
        assistantMomentumRef.current = null;
        setAssistantTilt(0);
        return;
      }

      assistantMomentumRef.current = window.requestAnimationFrame(moveWithMomentum);
    };

    assistantMomentumRef.current = window.requestAnimationFrame(moveWithMomentum);
  }, [animateAssistantToDock, cancelAssistantMomentum, clampAssistantPosition, getAssistantDockPosition]);

  const handleAssistantDragStart = useCallback((_event: DraggableEvent, data: DraggableData) => {
    cancelAssistantMomentum();
    assistantDockCaptureRef.current = false;
    const rect = assistantNodeRef.current?.getBoundingClientRect();
    const now = performance.now();
    const initialPosition = assistantPositionRef.current ?? (rect ? { x: rect.left, y: rect.top } : clampAssistantPosition(data.x, data.y));
    const dock = getAssistantDockPosition();
    assistantDockFieldEscapedRef.current = dock ? Math.hypot(initialPosition.x - dock.x, initialPosition.y - dock.y) > ASSISTANT_DOCK_SNAP_RADIUS : true;
    assistantPositionRef.current = initialPosition;
    setAssistantPosition(initialPosition);
    assistantDragRef.current = {
      totalX: 0,
      totalY: 0,
      lastX: data.x,
      lastY: data.y,
      lastTime: now,
      velocityX: 0,
      velocityY: 0,
      moved: false,
    };
    setIsAssistantDragging(true);
    setIsAssistantDockArmed(false);
    setAssistantTilt(0);
  }, [cancelAssistantMomentum, clampAssistantPosition, getAssistantDockPosition]);

  const handleAssistantDrag = useCallback((_event: DraggableEvent, data: DraggableData) => {
    const drag = assistantDragRef.current;
    if (!drag) return;

    const now = performance.now();
    const elapsed = Math.max(1, now - drag.lastTime);

    drag.totalX += data.deltaX;
    drag.totalY += data.deltaY;
    drag.velocityX = (data.x - drag.lastX) / elapsed;
    drag.velocityY = (data.y - drag.lastY) / elapsed;
    drag.lastX = data.x;
    drag.lastY = data.y;
    drag.lastTime = now;

    if (Math.abs(drag.totalX) > 3 || Math.abs(drag.totalY) > 3) {
      drag.moved = true;
      assistantDockedRef.current = false;
    }
    if (!drag.moved) return;

    const previous = assistantPositionRef.current ?? clampAssistantPosition(window.innerWidth - 116, window.innerHeight - 116);
    const next = clampAssistantPosition(previous.x + data.deltaX, previous.y + data.deltaY);
    assistantPositionRef.current = next;
    setAssistantPosition(next);
    const dock = getAssistantDockPosition();
    const isInsideDockField = dock ? Math.hypot(next.x - dock.x, next.y - dock.y) <= ASSISTANT_DOCK_SNAP_RADIUS : false;
    if (!isInsideDockField) {
      assistantDockFieldEscapedRef.current = true;
    }
    setIsAssistantDockArmed(isInsideDockField);
    if (isInsideDockField && assistantDockFieldEscapedRef.current) {
      assistantDockCaptureRef.current = true;
      assistantClickSuppressedRef.current = true;
      assistantDragRef.current = null;
      setIsAssistantDragging(false);
      setIsAssistantDockArmed(false);
      animateAssistantToDock();
      return;
    }
    setAssistantTilt(Math.max(-9, Math.min(9, drag.velocityX * 10)));
  }, [animateAssistantToDock, clampAssistantPosition, getAssistantDockPosition]);

  const handleAssistantDragStop = useCallback(() => {
    const drag = assistantDragRef.current;
    if (!drag) {
      if (assistantDockCaptureRef.current) {
        assistantDockCaptureRef.current = false;
        window.setTimeout(() => {
          assistantClickSuppressedRef.current = false;
        }, 0);
      }
      return;
    }

    assistantClickSuppressedRef.current = drag.moved;
    assistantDragRef.current = null;
    setIsAssistantDragging(false);
    setIsAssistantDockArmed(false);

    if (drag.moved) {
      const current = assistantPositionRef.current;
      const dock = getAssistantDockPosition();
      const distanceToDock = current && dock ? Math.hypot(current.x - dock.x, current.y - dock.y) : Number.POSITIVE_INFINITY;

      if (distanceToDock <= ASSISTANT_DOCK_SNAP_RADIUS) {
        animateAssistantToDock();
      } else {
        assistantDockedRef.current = false;
        startAssistantMomentum(drag.velocityX, drag.velocityY);
      }
    } else {
      setAssistantTilt(0);
    }
    window.setTimeout(() => {
      assistantClickSuppressedRef.current = false;
    }, 0);
  }, [animateAssistantToDock, getAssistantDockPosition, startAssistantMomentum]);

  const handleAssistantTriggerClick = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    if (!assistantClickSuppressedRef.current) return;
    event.preventDefault();
  }, []);

  const handleAssistantOpenChange = useCallback((open: boolean) => {
    if (open) {
      cancelAssistantMomentum();
      setIsAssistantDragging(false);
      setAssistantTilt(0);
    }
    setIsAssistantOpen(open);
  }, [cancelAssistantMomentum]);

  const activeDateCount = visibleDates.length;
  const assistantOpensRight = assistantPosition ? assistantPosition.x < 390 : false;
  const assistantOpensBelow = assistantPosition ? assistantPosition.y < 330 : false;
  const modalCopy = {
    workload: {
      title: "Bireysel Çalışma Grafiği",
      subtitle: "Seçili hafta ve filtrelere göre personel bazlı çalışma yükü.",
    },
    distribution: {
      title: "Dağılım Analizi",
      subtitle: "Seçili hafta ve filtrelere göre vardiya dağılımı.",
    },
    report: {
      title: "Plan Raporu",
      subtitle: "Aktif personel, planlanan saat ve vardiya özetinin hızlı görünümü.",
    },
    updates: {
      title: "Son Güncellemeler",
      subtitle: "Dashboard verilerinin son yenilenme ve senkronizasyon kayıtları.",
    },
    "metric-staff": {
      title: "Aktif Personel",
      subtitle: "Bu hafta plan kapsamına giren aktif personel durumu.",
    },
    "metric-score": {
      title: "Uygunluk Skoru",
      subtitle: "Planın uygunluk skoruna ilişkin hızlı değerlendirme.",
    },
    "metric-hours": {
      title: "Ortalama Çalışma Saati",
      subtitle: "Kişi başına düşen haftalık ortalama çalışma yükü.",
    },
    "metric-planned-hours": {
      title: "Toplam Planlanan Saat",
      subtitle: "Seçili hafta için planlanan toplam çalışma saati.",
    },
    "metric-shifts": {
      title: "Toplam Vardiya",
      subtitle: "Seçili hafta için oluşturulan toplam vardiya sayısı.",
    },
    "day-shifts": {
      title: "Günlere Göre Vardiya",
      subtitle: "Haftanın günlerine göre toplam vardiya dağılımı.",
    },
    "score-history": {
      title: "Uygunluk Skoru Geçmişi",
      subtitle: "Son 7 günlük uygunluk skor trendi.",
    },
  } satisfies Record<ActiveModal, { title: string; subtitle: string }>;

  if (!currentUser) {
    return (
      <main style={{ ...styles.main, display: "grid", placeItems: "center", color: "#64748b", fontWeight: 800 }}>
        Dashboard hazırlanıyor...
      </main>
    );
  }

  if (currentUser && !currentUser.isSuperuser && !currentUser.canManageDepartment) {
    return (
      <StaffDashboardView
        user={currentUser}
        assignments={assignments}
        requests={availabilityRequests}
        weekStart={weekStart}
        weekDates={weekDates}
        navigateSchedule={navigateSchedule}
      />
    );
  }

  return (
    <main ref={dashboardMainRef} className="dashboard-main-responsive" style={styles.main}>
      <style jsx global>{`
        .dashboard-main-responsive {
          width: 100%;
          height: 100%;
        }

        .dashboard-grid-responsive {
          grid-template-columns: minmax(0, 1fr) minmax(260px, 300px) !important;
          height: 100%;
          min-height: 0;
        }

        .dashboard-metric-grid-responsive {
          grid-template-columns: repeat(5, minmax(145px, 1fr)) !important;
        }

        .dashboard-bottom-insights-responsive {
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.18fr) minmax(0, 1.18fr) !important;
        }

        @media (max-width: 1240px) {
          .dashboard-grid-responsive {
            grid-template-columns: 1fr !important;
          }

          .dashboard-metric-grid-responsive {
            grid-template-columns: repeat(3, minmax(170px, 1fr)) !important;
          }
        }

        @media (max-width: 900px) {
          .dashboard-main-responsive {
            padding: 10px 12px 18px !important;
          }

          .dashboard-metric-grid-responsive,
          .dashboard-bottom-insights-responsive {
            grid-template-columns: 1fr !important;
          }

          .dashboard-plan-toolbar-responsive {
            grid-template-columns: 1fr !important;
            justify-items: stretch !important;
          }
        }

        @media (max-width: 640px) {
          .dashboard-main-responsive {
            padding: 8px !important;
          }
        }
      `}</style>
      <div className="dashboard-grid-responsive" style={styles.dashboardGrid}>
        <div style={styles.leftColumn}>
          <div style={styles.errorStack}>
            {summaryError ? <p style={styles.errorText}>{summaryError}</p> : null}
            {scheduleError ? <p style={styles.errorText}>{scheduleError}</p> : null}
          </div>

          <section className="dashboard-metric-grid-responsive" style={styles.metricGrid}>
            <SummaryMetric
              icon={<UsersRound size={24} />}
              value={`${activeStaffCount} / ${staffCapacity}`}
              label="Aktif Personel"
              note="Detaylı Liste"
              tone="blue"
              onClick={() => setActiveModal("metric-staff")}
            />
            <SummaryMetric
              icon={<CheckCircle2 size={24} />}
              value={`${suitabilityScore}%`}
              label="Genel Uygunluk Skoru"
              note={totalAssignments ? "Çok iyi" : "Veri bekleniyor"}
              tone="green"
              onClick={() => setActiveModal("metric-score")}
            />
            <SummaryMetric
              icon={<Clock3 size={24} />}
              value={String(workloadAverage || 30.4)}
              label="Kişi Başına Ortalama Saat"
              note="Hedef: ≤ 45 saat"
              tone="purple"
              onClick={() => setActiveModal("metric-hours")}
            />
            <SummaryMetric
              icon={<Clock3 size={24} />}
              value={String(plannedHours)}
              label="Toplam Planlanan Saat"
              note="Bu Hafta"
              tone="amber"
              onClick={() => setActiveModal("metric-planned-hours")}
            />
            <SummaryMetric
              icon={<CalendarDays size={24} />}
              value={String(plannedShiftCount)}
              label="Toplam Vardiya"
              note="Bu Hafta"
              tone="blue"
              onClick={() => setActiveModal("metric-shifts")}
            />
          </section>

          <section style={styles.planCard}>
            <div style={styles.planTitleBar}>
              <h2 style={styles.planTitle}>Haftalık Vardiya Programı</h2>
              <button type="button" style={styles.iconOnlyButton} aria-label="Daha fazla">
                <MoreVertical size={17} />
              </button>
            </div>
            <div className="dashboard-plan-toolbar-responsive" style={styles.planToolbar}>
              <div style={styles.viewToggle}>
                <button
                  type="button"
                  style={viewMode === "weekly" ? styles.viewToggleActive : styles.viewToggleButton}
                  onClick={() => setViewMode("weekly")}
                >
                  <CalendarDays size={14} />
                  Haftalık
                </button>
                <button
                  type="button"
                  style={viewMode === "daily" ? styles.viewToggleActive : styles.viewToggleButton}
                  onClick={() => setViewMode("daily")}
                >
                  Günlük
                </button>
              </div>

              <div style={styles.weekNavigator}>
                <button
                  type="button"
                  style={navButtonStyle("prev")}
                  aria-label={viewMode === "weekly" ? "Önceki hafta" : "Önceki gün"}
                  onClick={() => navigateSchedule(-1)}
                  onMouseEnter={() => setHoveredNav("prev")}
                  onMouseLeave={() => {
                    setHoveredNav(null);
                    setPressedNav(null);
                  }}
                  onMouseDown={() => setPressedNav("prev")}
                  onMouseUp={() => setPressedNav(null)}
                >
                  <ChevronLeft size={18} />
                </button>
                <strong>{viewMode === "weekly" ? formatWeekRange(weekStart) : formatSingleDay(weekStart)}</strong>
                <button
                  type="button"
                  style={navButtonStyle("next")}
                  aria-label={viewMode === "weekly" ? "Sonraki hafta" : "Sonraki gün"}
                  onClick={() => navigateSchedule(1)}
                  onMouseEnter={() => setHoveredNav("next")}
                  onMouseLeave={() => {
                    setHoveredNav(null);
                    setPressedNav(null);
                  }}
                  onMouseDown={() => setPressedNav("next")}
                  onMouseUp={() => setPressedNav(null)}
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              <div style={styles.filterWrap}>
                <button
                  type="button"
                  style={{
                    ...styles.filterButton,
                    ...(isFilterOpen ? styles.filterButtonActive : null),
                  }}
                  onClick={() => setIsFilterOpen((current) => !current)}
                >
                  <Filter size={14} />
                  <span style={styles.filterButtonLabel}>
                    {activeFilterCount > 0 ? `${activeFilterCount} filtre` : "Filtreler"}
                  </span>
                  <ChevronDown size={13} />
                </button>
                {isFilterOpen ? (
                  <div style={styles.filterMenu}>
                    <div style={styles.filterSection}>
                      <span style={styles.filterSectionTitle}>Birim</span>
                      <div style={styles.filterOptionGrid}>
                        {departmentOptions.map((item) => (
                          <button
                            key={item}
                            type="button"
                            style={{
                              ...styles.filterMenuItem,
                              ...(departmentFilter === item ? styles.filterMenuItemActive : null),
                            }}
                            onClick={() => setDepartmentFilter(item)}
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div style={styles.filterSection}>
                      <span style={styles.filterSectionTitle}>Vardiya</span>
                      <div style={styles.filterOptionGrid}>
                        {(["Tümü", "Gündüz", "Akşam", "Gece", "Nöbet", "İzinli", "Dinlenme"] as ShiftFilter[]).map((item) => (
                          <button
                            key={item}
                            type="button"
                            style={{
                              ...styles.filterMenuItem,
                              ...(shiftFilter === item ? styles.filterMenuItemActive : null),
                            }}
                            onClick={() => setShiftFilter(item)}
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            <div style={styles.scheduleWrap}>
              <div
                style={{
                  ...styles.scheduleGrid,
                  gridTemplateColumns: `minmax(210px, 1.15fr) repeat(${activeDateCount}, minmax(0, 1fr))`,
                  gridTemplateRows: `38px repeat(${rowsPerPage}, minmax(58px, 1fr))`,
                }}
              >
                <div style={styles.employeeHead}>Çalışanlar</div>
                {visibleDates.map((day) => (
                  <div key={toIsoDate(day)} style={styles.dayHead}>{formatDayLabel(day)}</div>
                ))}

                {schedulePageSlots.map((row, rowIndex) => (
                  <div key={row?.id ?? `empty-${rowIndex}`} style={styles.scheduleRowContents}>
                    {row ? (
                      <>
                        <div style={styles.employeeCell}>
                          <StaffAvatar name={row.name} index={scheduleStartIndex + rowIndex} />
                          <span style={styles.employeeMeta}>
                            <strong style={styles.employeeName} title={row.name}>{formatStaffDisplayName(row.name)}</strong>
                            <small>{row.departmentName || "Hemşire"}</small>
                          </span>
                        </div>
                        {row.shifts.map((shift, index) => (
                          <div key={`${row.id}-${visibleDateKeys[index]}`} style={styles.shiftCell}>
                            <ShiftChip shift={shift} />
                          </div>
                        ))}
                      </>
                    ) : (
                      <>
                        <div style={{ ...styles.employeeCell, ...styles.emptyEmployeeCell }} />
                        {visibleDates.map((day) => (
                          <div key={`empty-${rowIndex}-${toIsoDate(day)}`} style={{ ...styles.shiftCell, ...styles.emptyShiftCell }} />
                        ))}
                      </>
                    )}
                  </div>
                ))}
                {filteredScheduleRows.length === 0 ? (
                  <div style={styles.emptySchedule}>Bu hafta için personel veya vardiya kaydı bulunamadı.</div>
                ) : null}
              </div>
            </div>

            <footer style={styles.planFooter}>
              <span>
                {filteredScheduleRows.length === 0
                  ? "Listelenecek personel bulunamadı."
                  : `${scheduleStartIndex + 1}-${scheduleEndIndex} / ${filteredScheduleRows.length} personel gösteriliyor.`}
              </span>
              <div style={styles.paginationControls}>
                <button
                  type="button"
                  style={{
                    ...styles.paginationButton,
                    ...(normalizedSchedulePage === 1 ? styles.paginationButtonDisabled : null),
                  }}
                  disabled={normalizedSchedulePage === 1}
                  onClick={() => setSchedulePage((current) => Math.max(1, current - 1))}
                  aria-label="Önceki personel sayfası"
                >
                  <ChevronLeft size={15} />
                </button>
                <span style={styles.paginationStatus}>{normalizedSchedulePage} / {schedulePageCount}</span>
                <button
                  type="button"
                  style={{
                    ...styles.paginationButton,
                    ...(normalizedSchedulePage === schedulePageCount ? styles.paginationButtonDisabled : null),
                  }}
                  disabled={normalizedSchedulePage === schedulePageCount}
                  onClick={() => setSchedulePage((current) => Math.min(schedulePageCount, current + 1))}
                  aria-label="Sonraki personel sayfası"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </footer>
          </section>

          <section className="dashboard-bottom-insights-responsive" style={styles.bottomInsights}>
            <article
              style={{
                ...styles.chartCard,
                ...styles.clickableCard,
                ...(isDistributionHovered ? styles.distributionCardHover : null),
              }}
              role="button"
              tabIndex={0}
              onMouseEnter={() => setIsDistributionHovered(true)}
              onMouseLeave={() => setIsDistributionHovered(false)}
              onClick={() => setActiveModal("distribution")}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") setActiveModal("distribution");
              }}
            >
              <div style={styles.sideTitleRow}>
                <h3 style={{ ...styles.chartTitle, margin: 0 }}>Dağılım Analizi</h3>
                <span style={styles.sideActionText}>Detay</span>
              </div>
              <div style={styles.distributionWrap}>
                <div
                  style={{
                    ...styles.donutChart,
                    ...(isDistributionHovered ? styles.donutChartHover : null),
                  }}
                />
                <div style={styles.distributionList}>
                  <span style={styles.distributionItem}><i style={{ ...styles.distributionDot, background: "#7ccf9a" }} />Gündüz <b>56%</b></span>
                  <span style={styles.distributionItem}><i style={{ ...styles.distributionDot, background: "#6ca1ff" }} />Akşam <b>28%</b></span>
                  <span style={styles.distributionItem}><i style={{ ...styles.distributionDot, background: "#9a7cf4" }} />Gece <b>12%</b></span>
                  <span style={styles.distributionItem}><i style={{ ...styles.distributionDot, background: "#cbd5e1" }} />Boş <b>4%</b></span>
                </div>
              </div>
            </article>

            <article
              style={{ ...styles.chartCard, ...styles.clickableCard }}
              role="button"
              tabIndex={0}
              onClick={() => setActiveModal("day-shifts")}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") setActiveModal("day-shifts");
              }}
            >
              <div style={styles.chartHeader}>
                <h3 style={styles.chartTitle}>Günlere Göre Toplam Vardiya</h3>
                <span style={styles.chartSelect}>Vardiya Sayısı <ChevronDown size={13} /></span>
              </div>
              <div style={styles.barChart}>
                {weekDates.map((date, index) => (
                  <div key={toIsoDate(date)} style={styles.barColumn}>
                    <strong>{dayShiftCounts[index]}</strong>
                    <span style={{ ...styles.barFill, height: `${Math.max(18, (dayShiftCounts[index] / maxDayShiftCount) * 86)}px` }} />
                    <small>{formatDayLabel(date)}</small>
                  </div>
                ))}
              </div>
            </article>

            <article
              style={{ ...styles.chartCard, ...styles.clickableCard }}
              role="button"
              tabIndex={0}
              onClick={() => setActiveModal("score-history")}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") setActiveModal("score-history");
              }}
            >
              <div style={styles.chartHeader}>
                <h3 style={styles.chartTitle}>Uygunluk Skoru Geçmişi</h3>
                <span style={styles.chartSelect}>7 Gün <ChevronDown size={13} /></span>
              </div>
              <div style={styles.scoreChart}>
                <svg viewBox="0 0 390 150" preserveAspectRatio="none" style={styles.scoreLineSvg} aria-hidden="true">
                  <defs>
                    <linearGradient id="scoreLineGradient" x1="0" x2="1" y1="0" y2="0">
                      <stop offset="0%" stopColor="#7c3aed" />
                      <stop offset="100%" stopColor="#2563eb" />
                    </linearGradient>
                  </defs>
                  <polyline points={scoreLinePath} fill="none" stroke="url(#scoreLineGradient)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                  {scoreChartPoints.map((point) => (
                    <g key={`${point.label}-${point.score}`}>
                      <circle cx={point.x} cy={point.y} r="5.5" fill="#ffffff" stroke="#3157e8" strokeWidth="3" />
                      <text x={point.x} y={point.y - 12} textAnchor="middle" style={styles.scoreSvgLabel}>%{point.score}</text>
                    </g>
                  ))}
                </svg>
                <div style={styles.scoreAxisLabels}>
                  {scoreChartPoints.map((point) => (
                    <span key={point.label}>{point.label}</span>
                  ))}
                </div>
              </div>
            </article>
          </section>
        </div>

        <aside style={styles.rightColumn}>
          <section style={styles.sideCard}>
            <h3 style={styles.sideTitle}>Plan Özeti</h3>
            <div style={styles.planSummaryList}>
              <PlanSummaryRow icon={<UsersRound size={16} />} label="Aktif Personel" value={`${activeStaffCount} / ${staffCapacity}`} />
              <PlanSummaryRow icon={<CalendarDays size={16} />} label="Toplam Vardiya" value={String(plannedShiftCount)} />
              <PlanSummaryRow icon={<Clock3 size={16} />} label="Toplam Planlanan Saat" value={`${plannedHours} saat`} />
            </div>
            <button type="button" style={styles.reportButton} onClick={() => setActiveModal("report")}>
              Detaylı Rapor
              <BarChart3 size={15} />
            </button>
          </section>

          <section
            style={{ ...styles.sideCard, ...styles.clickableSideCard }}
            role="button"
            tabIndex={0}
            onClick={() => setActiveModal("workload")}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") setActiveModal("workload");
            }}
          >
            <div style={styles.sideTitleRow}>
              <h3 style={{ ...styles.sideTitle, margin: 0 }}>Bireysel Çalışma Grafiği</h3>
              {staffWorkloadBars.length > visibleWorkloadBars.length ? (
                <button type="button" style={styles.inlineActionButton} onClick={(event) => {
                  event.stopPropagation();
                  setActiveModal("workload");
                }}>
                  Tümünü gör
                </button>
              ) : null}
            </div>
            <div style={styles.workloadList}>
              {visibleWorkloadBars.length === 0 ? (
                <p style={styles.workloadEmpty}>Bu hafta için kayıt bulunamadı.</p>
              ) : (
                visibleWorkloadBars.map((item) => (
                  <div key={item.id} style={styles.workloadRow}>
                    <div style={styles.workloadMeta}>
                      <span>{item.name}</span>
                      <strong>{item.hours} saat</strong>
                    </div>
                    <div style={styles.workloadTrack}>
                      <span style={{ ...styles.workloadFill, width: `${item.percent}%` }} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section style={styles.sideCard}>
            <h3 style={styles.sideTitle}>Son Güncellemeler</h3>
            <div style={styles.updateList}>
              <div style={styles.updateItem}>
                <span style={styles.updateIcon}><CalendarDays size={14} /></span>
                <p style={styles.updateItemText}><strong>Vardiya planı güncellendi</strong><small>{lastUpdated || "28 Mayıs 2026 14:32"}</small></p>
              </div>
              <div style={styles.updateItem}>
                <span style={styles.updateIcon}><UsersRound size={14} /></span>
                <p style={styles.updateItemText}><strong>Personel verileri senkronize edildi</strong><small>28 Mayıs 2026 14:28</small></p>
              </div>
            </div>
            <button type="button" style={styles.allUpdatesButton} onClick={() => setActiveModal("updates")}>Tüm Güncellemeleri Gör</button>
          </section>

          <section
            style={{
              ...styles.assistantDockCard,
              ...(isAssistantDockArmed ? styles.assistantDockCardActive : null),
            }}
            aria-label="AI asistan yuvası"
          >
            <div
              ref={assistantDockRef}
              style={{
                ...styles.assistantDockSlot,
                ...(isAssistantDockArmed ? styles.assistantDockSlotActive : null),
              }}
            >
              <span style={styles.assistantDockHalo} />
              <span style={styles.assistantDockCore} />
            </div>
            <div style={styles.assistantDockContent}>
              <div style={styles.assistantDockTitleRow}>
                <strong>AI Asistan</strong>
                <Sparkles size={15} />
              </div>
              <span style={styles.assistantDockStatus}>
                <i style={styles.assistantDockStatusDot} />
                Çevrimiçi
              </span>
              <p style={styles.assistantDockCopy}>Vardiya yönetimi konusunda size yardımcı olabilirim.</p>
              <button
                type="button"
                style={styles.assistantDockButton}
                onClick={() => {
                  animateAssistantToDock();
                  window.setTimeout(() => setIsAssistantOpen(true), 180);
                }}
              >
                Asistanı Aç
                <ChevronRight size={15} />
              </button>
            </div>
          </section>
        </aside>
      </div>

      <Popover open={isAssistantOpen} onOpenChange={handleAssistantOpenChange}>
        <DraggableCore
          nodeRef={assistantNodeRef}
          disabled={isAssistantOpen}
          onStart={handleAssistantDragStart}
          onDrag={handleAssistantDrag}
          onStop={handleAssistantDragStop}
        >
          <div
            ref={assistantNodeRef}
            style={{
              ...styles.assistantFloating,
              ...(assistantPosition ? {
                left: assistantPosition.x,
                top: assistantPosition.y,
                right: "auto",
                bottom: "auto",
              } : null),
              opacity: assistantPosition ? 1 : 0,
            }}
          >
            <PopoverTrigger asChild>
              <motion.button
                type="button"
                className={`group pointer-events-auto relative grid h-[92px] w-[92px] place-items-center rounded-full border border-white/80 bg-[radial-gradient(circle_at_40%_26%,#ffffff_0%,#edf2ff_36%,#8387ff_68%,#5438f5_100%)] text-white shadow-[0_22px_52px_rgba(78,88,240,0.35),inset_0_1px_0_rgba(255,255,255,0.85)] outline-none transition-[box-shadow,filter] duration-200 ${isAssistantOpen ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"}`}
                style={{
                  transform: `${isAssistantOpen ? "translateY(-3px) scale(1.04)" : isAssistantDragging ? "scale(1.08)" : "translateY(0) scale(1)"} rotate(${assistantTilt}deg)`,
                  transition: isAssistantDragging
                    ? "box-shadow 120ms ease, filter 120ms ease"
                    : "transform 240ms cubic-bezier(.2,.8,.2,1), box-shadow 180ms ease, filter 180ms ease",
                }}
                whileHover={{ scale: isAssistantDragging ? 1.08 : 1.06, y: -2 }}
                whileTap={{ scale: 1.08 }}
                onClick={handleAssistantTriggerClick}
                aria-label={isAssistantOpen ? "Yapay zeka asistanını kapat" : "Yapay zeka asistanını aç"}
                aria-expanded={isAssistantOpen}
              >
                <span className="absolute inset-[-10px] rounded-full bg-indigo-300/20 blur-xl transition-opacity group-hover:opacity-90" />
                <span className="absolute right-2 top-2 z-20 h-4 w-4 rounded-full border-2 border-white bg-emerald-400 shadow-[0_0_0_5px_rgba(52,211,153,0.2)]" />
                <span className="absolute inset-2 rounded-full border border-white/70 bg-white/30 shadow-inner" />
                <span className="absolute left-3 top-[38px] h-6 w-3 rounded-full bg-gradient-to-b from-indigo-300 to-violet-600 shadow-[0_0_14px_rgba(99,102,241,0.45)]" />
                <span className="absolute right-3 top-[38px] h-6 w-3 rounded-full bg-gradient-to-b from-cyan-200 to-violet-600 shadow-[0_0_14px_rgba(99,102,241,0.45)]" />
                <span className="relative z-10 grid h-12 w-[58px] place-items-center rounded-[20px] border border-indigo-200/70 bg-slate-950 shadow-[inset_0_0_12px_rgba(67,56,202,0.55),0_10px_24px_rgba(30,41,59,0.22)]">
                  <span className="flex items-center gap-3">
                    <i className="h-3 w-2 rounded-full bg-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.95)]" />
                    <i className="h-3 w-2 rounded-full bg-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.95)]" />
                  </span>
                </span>
                <span className="absolute bottom-1 right-0 z-20 rounded-full bg-white px-3 py-1 text-sm font-black text-indigo-600 shadow-[0_8px_18px_rgba(67,56,202,0.28)]">AI</span>
              </motion.button>
            </PopoverTrigger>
          </div>
        </DraggableCore>

        <AnimatePresence>
          {isAssistantOpen ? (
            <PopoverContent
              forceMount
              side={assistantOpensBelow ? "bottom" : "top"}
              align={assistantOpensRight ? "start" : "end"}
              sideOffset={18}
              className="w-[min(520px,calc(100vw-32px))] overflow-hidden p-0"
            >
              <motion.section
                initial={{ opacity: 0, y: assistantOpensBelow ? -10 : 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: assistantOpensBelow ? -8 : 8, scale: 0.97 }}
                transition={{ type: "spring", stiffness: 360, damping: 30 }}
                className="relative overflow-hidden rounded-[24px] bg-[linear-gradient(135deg,rgba(255,255,255,0.98)_0%,rgba(238,243,255,0.96)_42%,rgba(255,255,255,0.98)_100%)] p-5"
              >
                <div className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full bg-indigo-300/20 blur-3xl" />
                <div className="pointer-events-none absolute left-8 top-3 text-indigo-400/70"><Sparkles size={15} /></div>
                <header className="relative z-10 flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="relative grid h-16 w-16 place-items-center rounded-full border border-white/80 bg-[radial-gradient(circle_at_38%_28%,#ffffff_0%,#eaf0ff_38%,#817bff_72%,#5237f5_100%)] shadow-[0_14px_28px_rgba(79,70,229,0.24)]">
                      <span className="absolute right-1 top-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-400" />
                      <span className="grid h-8 w-10 place-items-center rounded-[14px] bg-slate-950">
                        <span className="flex gap-1.5">
                          <i className="h-2 w-1.5 rounded-full bg-sky-300 shadow-[0_0_10px_rgba(56,189,248,.95)]" />
                          <i className="h-2 w-1.5 rounded-full bg-sky-300 shadow-[0_0_10px_rgba(56,189,248,.95)]" />
                        </span>
                      </span>
                      <span className="absolute bottom-0 right-0 rounded-full bg-white px-2 py-0.5 text-[11px] font-black text-indigo-600 shadow-md">AI</span>
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="m-0 text-xl font-black tracking-tight text-slate-950">AI Asistan</h3>
                        <Sparkles className="text-violet-500" size={21} />
                      </div>
                      <p className="mt-0.5 flex items-center gap-2 text-xs font-semibold text-slate-500">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,.12)]" />
                        Çevrimiçi
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button type="button" variant="ghost" size="icon" className="h-9 w-9 rounded-xl bg-white/85 text-slate-700 shadow-sm hover:bg-white">
                      <Pin size={16} />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-9 w-9 rounded-xl bg-white/85 text-slate-700 shadow-sm hover:bg-white" onClick={() => setIsAssistantOpen(false)}>
                      <Minus size={16} />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-9 w-9 rounded-xl bg-white/85 text-slate-700 shadow-sm hover:bg-white" onClick={() => setIsAssistantOpen(false)}>
                      <X size={17} />
                    </Button>
                  </div>
                </header>

                <section className="relative z-10 mt-4 rounded-[18px] border border-indigo-100/80 bg-white/72 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h4 className="m-0 text-xl font-black text-slate-950">Merhaba Mustafa! 👋</h4>
                      <p className="mt-1 text-sm font-semibold text-indigo-900/70">Size nasıl yardımcı olabilirim?</p>
                    </div>
                    <div className="hidden h-16 w-20 place-items-center rounded-full bg-[radial-gradient(circle,#eef4ff_0%,#d9ddff_48%,transparent_70%)] sm:grid">
                      <Bot className="text-indigo-600" size={34} />
                    </div>
                  </div>
                </section>

                <section className="relative z-10 mt-4">
                  <h4 className="mb-2 text-xs font-black text-slate-950">Hızlı İşlemler</h4>
                  <div className="grid grid-cols-4 gap-2.5">
                    {assistantQuickActions.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.label}
                          type="button"
                          className="group grid min-h-[82px] place-items-center rounded-xl border border-indigo-100/80 bg-white/78 p-2.5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-white hover:shadow-[0_12px_26px_rgba(79,70,229,0.12)] active:translate-y-0"
                          onClick={() => {
                            setIsAssistantOpen(false);
                            setActiveModal(item.modal);
                          }}
                        >
                          <span className={`mb-1.5 grid h-9 w-9 place-items-center rounded-xl ${item.tone}`}>
                            <Icon size={20} />
                          </span>
                          <span className="text-xs font-black leading-tight text-slate-950">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section className="relative z-10 mt-4 grid gap-2">
                  {assistantPromptRows.map((text, index) => (
                    <button
                      key={text}
                      type="button"
                      className="flex h-10 items-center gap-2.5 rounded-xl bg-indigo-50/80 px-3.5 text-left text-xs font-bold text-indigo-950 transition hover:translate-x-0.5 hover:bg-indigo-100 active:scale-[0.99]"
                      onClick={() => {
                        setIsAssistantOpen(false);
                        setActiveModal(index === 0 ? "day-shifts" : index === 1 ? "score-history" : "distribution");
                      }}
                    >
                      <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-indigo-600 shadow-sm">
                        {index === 0 ? <Pin size={12} /> : <CheckCircle2 size={13} />}
                      </span>
                      <span className="min-w-0 flex-1 truncate">{text}</span>
                      <ChevronRight size={16} />
                    </button>
                  ))}
                </section>

                <div className="relative z-10 mt-4 flex items-center gap-2 rounded-xl border border-indigo-100 bg-white/90 p-1.5 shadow-[0_10px_26px_rgba(79,70,229,0.1)]">
                  <Input
                    className="h-9 border-0 bg-transparent px-3 text-xs font-semibold text-indigo-950 shadow-none placeholder:text-indigo-900/45 focus-visible:ring-0 focus-visible:ring-offset-0"
                    placeholder="AI Asistan’a mesaj yazın..."
                  />
                  <Button type="button" size="icon" className="h-9 w-9 rounded-full bg-indigo-600 text-white shadow-[0_10px_22px_rgba(67,56,202,0.24)] hover:bg-indigo-700">
                    <Send size={17} />
                  </Button>
                </div>

                <p className="relative z-10 mt-3 flex items-center justify-center gap-2 text-center text-xs font-semibold text-indigo-900/70">
                  <Sparkles size={14} className="text-violet-500" />
                  AI sürekli öğreniyor ve size daha iyi destek oluyor.
                </p>
              </motion.section>
            </PopoverContent>
          ) : null}
        </AnimatePresence>
      </Popover>

      {activeModal ? (
        <div style={styles.modalOverlay} role="dialog" aria-modal="true">
          <section style={styles.modalCard}>
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>
                  {modalCopy[activeModal].title}
                </h2>
                <p style={styles.modalSubtitle}>
                  {modalCopy[activeModal].subtitle}
                </p>
              </div>
              <button type="button" style={styles.modalCloseButton} onClick={() => setActiveModal(null)} aria-label="Kapat">
                <X size={18} />
              </button>
            </div>

            {activeModal === "workload" ? (
              <div style={styles.modalWorkloadList}>
                {staffWorkloadBars.map((item) => (
                  <div key={item.id} style={styles.modalWorkloadRow}>
                    <div style={styles.workloadMeta}>
                      <span>{item.name}</span>
                      <strong>{item.hours} saat</strong>
                    </div>
                    <div style={styles.workloadTrack}>
                      <span style={{ ...styles.workloadFill, width: `${item.percent}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : activeModal === "distribution" ? (
              <div style={styles.modalDistributionGrid}>
                <div style={styles.modalDonutWrap}>
                  <div style={styles.modalDonutChart} />
                  <strong>{filteredScheduleRows.length} personel</strong>
                  <span>{visibleDates.length} gün</span>
                </div>
                <div style={styles.distributionDetailList}>
                  {distributionItems.map((item) => (
                    <div key={item.type} style={styles.distributionDetailRow}>
                      <span style={{ ...styles.distributionDot, background: item.color }} />
                      <strong>{item.type}</strong>
                      <span>{item.count} kayıt</span>
                      <b>{item.percent}%</b>
                    </div>
                  ))}
                </div>
              </div>
            ) : activeModal === "day-shifts" ? (
              <div style={styles.modalChartPanel}>
                <div style={styles.modalBarGrid}>
                  {weekDates.map((date, index) => (
                    <div key={toIsoDate(date)} style={styles.modalBarItem}>
                      <strong>{dayShiftCounts[index]}</strong>
                      <span style={{ ...styles.modalBarFill, height: `${Math.max(28, (dayShiftCounts[index] / maxDayShiftCount) * 160)}px` }} />
                      <small>{formatDayLabel(date)}</small>
                    </div>
                  ))}
                </div>
              </div>
            ) : activeModal === "score-history" ? (
              <div style={styles.modalChartPanel}>
                <div style={styles.modalScoreChart}>
                  <svg viewBox="0 0 390 170" preserveAspectRatio="none" style={styles.scoreLineSvg} aria-hidden="true">
                    <polyline points={scoreLinePath} fill="none" stroke="#3157e8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                    {scoreChartPoints.map((point) => (
                      <g key={`${point.label}-modal-${point.score}`}>
                        <circle cx={point.x} cy={point.y + 10} r="6" fill="#ffffff" stroke="#3157e8" strokeWidth="3" />
                        <text x={point.x} y={point.y - 5} textAnchor="middle" style={styles.scoreSvgLabel}>%{point.score}</text>
                      </g>
                    ))}
                  </svg>
                  <div style={styles.scoreAxisLabels}>
                    {scoreChartPoints.map((point) => (
                      <span key={`${point.label}-modal`}>{point.label}</span>
                    ))}
                  </div>
                </div>
              </div>
            ) : activeModal === "updates" ? (
              <div style={styles.modalInfoList}>
                <div style={styles.modalInfoRow}>
                  <span style={styles.updateIcon}><CalendarDays size={14} /></span>
                  <div>
                    <strong>Vardiya planı güncellendi</strong>
                    <small>{lastUpdated || "28 Mayıs 2026 14:32"}</small>
                  </div>
                </div>
                <div style={styles.modalInfoRow}>
                  <span style={styles.updateIcon}><UsersRound size={14} /></span>
                  <div>
                    <strong>Personel verileri senkronize edildi</strong>
                    <small>28 Mayıs 2026 14:28</small>
                  </div>
                </div>
                <div style={styles.modalInfoRow}>
                  <span style={styles.updateIcon}><CheckCircle2 size={14} /></span>
                  <div>
                    <strong>Filtre ve görünüm tercihleri uygulandı</strong>
                    <small>{viewMode === "weekly" ? "Haftalık görünüm" : "Günlük görünüm"}</small>
                  </div>
                </div>
              </div>
            ) : (
              <div style={styles.modalMetricGrid}>
                <div style={styles.modalMetricCard}>
                  <span>Aktif Personel</span>
                  <strong>{activeStaffCount} / {staffCapacity}</strong>
                </div>
                <div style={styles.modalMetricCard}>
                  <span>Uygunluk Skoru</span>
                  <strong>%{suitabilityScore || 94}</strong>
                </div>
                <div style={styles.modalMetricCard}>
                  <span>Ortalama Saat</span>
                  <strong>{workloadAverage || 30.4}</strong>
                </div>
                <div style={styles.modalMetricCard}>
                  <span>Planlanan Saat</span>
                  <strong>{plannedHours}</strong>
                </div>
                <div style={styles.modalMetricCard}>
                  <span>Toplam Vardiya</span>
                  <strong>{plannedShiftCount}</strong>
                </div>
                <div style={styles.modalMetricCard}>
                  <span>Seçili Aralık</span>
                  <strong>{viewMode === "weekly" ? formatWeekRange(weekStart) : formatSingleDay(weekStart)}</strong>
                </div>
              </div>
            )}
          </section>
        </div>
      ) : null}
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  main: {
    height: "100%",
    minHeight: 0,
    overflow: "auto",
    padding: "12px 20px",
    background: "linear-gradient(135deg,#f8fbff 0%,#f3f7ff 100%)",
    fontFamily: "'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    color: "#0f1b3d",
    boxSizing: "border-box",
  },
  dashboardGrid: {
    height: "100%",
    minHeight: 0,
    display: "grid",
    gridTemplateColumns: "minmax(760px, 1fr) 300px",
    gap: 16,
    alignItems: "stretch",
  },
  leftColumn: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
    minWidth: 0,
    height: "100%",
    minHeight: 0,
  },
  errorStack: {
    display: "grid",
    gap: 8,
  },
  rightColumn: {
    display: "grid",
    gridTemplateRows: "min-content min-content min-content minmax(128px, 1fr)",
    gridAutoRows: "min-content",
    alignContent: "stretch",
    gap: 14,
    height: "100%",
    minHeight: 0,
    overflow: "visible",
  },
  analysisBanner: {
    display: "flex",
    alignItems: "center",
    gap: 20,
    minHeight: 94,
    borderRadius: 12,
    border: "1px solid #dfe7f4",
    background: "#ffffff",
    padding: "12px 18px",
    boxShadow: "0 16px 38px rgba(15, 23, 42, 0.055)",
  },
  botAvatar: {
    width: 70,
    height: 70,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    color: "#2456e8",
    background: "radial-gradient(circle at 50% 38%, #e7edff 0%, #d8e3ff 46%, #eef4ff 100%)",
    border: "1px solid #dbe5ff",
    flexShrink: 0,
  },
  bannerContent: {
    minWidth: 0,
    flex: 1,
  },
  bannerTitle: {
    margin: "0 0 12px",
    fontSize: 15,
    fontWeight: 700,
    color: "#0f1b3d",
  },
  complianceGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(150px, 1fr))",
    gap: 14,
  },
  compliancePill: {
    minHeight: 36,
    display: "flex",
    alignItems: "center",
    gap: 10,
    borderRadius: 7,
    border: "1px solid #dfe7f4",
    background: "#ffffff",
    padding: "0 12px",
    fontSize: 12,
    fontWeight: 600,
    color: "#31415f",
  },
  successIcon: {
    width: 18,
    height: 18,
    display: "grid",
    placeItems: "center",
    borderRadius: "50%",
    background: "#35b66a",
    color: "#ffffff",
  },
  infoIcon: {
    width: 18,
    height: 18,
    display: "grid",
    placeItems: "center",
    borderRadius: "50%",
    background: "#2f6df6",
    color: "#ffffff",
  },
  errorText: {
    margin: 0,
    padding: "9px 12px",
    borderRadius: 8,
    background: "#fff1f2",
    color: "#dc2626",
    fontSize: 12,
    fontWeight: 700,
  },
  metricGrid: {
    flex: "0.55 1 0",
    minHeight: 94,
    display: "grid",
    gridTemplateColumns: "repeat(5, minmax(150px, 1fr))",
    gap: 12,
    alignItems: "stretch",
  },
  planCard: {
    flex: "2.65 1 0",
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    borderRadius: 12,
    border: "1px solid #dfe7f4",
    background: "#ffffff",
    overflow: "hidden",
    boxShadow: "0 10px 24px rgba(15, 23, 42, 0.035)",
  },
  planTitleBar: {
    minHeight: 48,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: "0 16px",
  },
  planTitle: {
    margin: 0,
    color: "#0f1b3d",
    fontSize: 17,
    fontWeight: 800,
  },
  iconOnlyButton: {
    width: 34,
    height: 34,
    display: "grid",
    placeItems: "center",
    borderRadius: 9,
    border: "1px solid #dfe7f4",
    background: "#ffffff",
    color: "#62708c",
    cursor: "pointer",
  },
  planToolbar: {
    minHeight: 50,
    display: "grid",
    gridTemplateColumns: "220px 1fr 156px",
    alignItems: "center",
    gap: 12,
    padding: "0 16px 10px",
    borderBottom: "1px solid #edf2f7",
    position: "relative",
  },
  viewToggle: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 92px)",
    alignItems: "center",
    width: 184,
    borderRadius: 7,
    border: "1px solid #dfe7f4",
    overflow: "hidden",
    background: "#ffffff",
  },
  viewToggleActive: {
    height: 36,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "0 10px",
    border: "none",
    background: "#f8fbff",
    color: "#1554d1",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
    transition: "background 160ms ease, color 160ms ease",
  },
  viewToggleButton: {
    height: 36,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "0 10px",
    border: "none",
    background: "#ffffff",
    color: "#31415f",
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 160ms ease, color 160ms ease",
  },
  weekNavigator: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 18,
    color: "#0f1b3d",
    fontSize: 15,
  },
  navButton: {
    width: 30,
    height: 30,
    display: "grid",
    placeItems: "center",
    border: "none",
    borderRadius: 8,
    background: "transparent",
    color: "#62708c",
    cursor: "pointer",
    transition: "transform 160ms ease, background 160ms ease, color 160ms ease, box-shadow 160ms ease",
  },
  navButtonHover: {
    background: "#eef4ff",
    color: "#1d4ed8",
    transform: "translateY(-1px)",
    boxShadow: "0 8px 18px rgba(37, 99, 235, 0.14)",
  },
  navButtonPressed: {
    transform: "translateY(0) scale(0.94)",
    boxShadow: "0 4px 10px rgba(37, 99, 235, 0.12)",
  },
  filterWrap: {
    position: "relative",
    display: "flex",
    justifyContent: "flex-end",
  },
  filterButton: {
    width: 142,
    height: 38,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 7,
    borderRadius: 8,
    border: "1px solid #dfe7f4",
    background: "#ffffff",
    color: "#46546b",
    fontSize: 12,
    fontWeight: 600,
    padding: "0 10px",
    cursor: "pointer",
    transition: "background 160ms ease, border-color 160ms ease, color 160ms ease, box-shadow 160ms ease",
  },
  filterButtonLabel: {
    flex: 1,
    overflow: "hidden",
    textAlign: "left",
    whiteSpace: "nowrap",
  },
  filterButtonActive: {
    border: "1px solid #bcd0ff",
    background: "#f5f8ff",
    color: "#1d4ed8",
    boxShadow: "0 8px 18px rgba(37, 99, 235, 0.1)",
  },
  filterMenu: {
    position: "absolute",
    top: 42,
    right: 0,
    zIndex: 20,
    width: 230,
    display: "grid",
    gap: 10,
    borderRadius: 10,
    border: "1px solid #dce6f5",
    background: "rgba(255, 255, 255, 0.96)",
    padding: 8,
    boxShadow: "0 18px 38px rgba(15, 23, 42, 0.14)",
    backdropFilter: "blur(12px)",
  },
  filterSection: {
    display: "grid",
    gap: 6,
  },
  filterSectionTitle: {
    padding: "0 4px",
    color: "#64748b",
    fontSize: 10,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  filterOptionGrid: {
    display: "grid",
    gap: 4,
  },
  filterMenuItem: {
    minHeight: 30,
    border: "none",
    borderRadius: 7,
    background: "transparent",
    color: "#46546b",
    fontSize: 12,
    fontWeight: 700,
    textAlign: "left",
    padding: "0 10px",
    cursor: "pointer",
    transition: "background 150ms ease, color 150ms ease, transform 150ms ease",
  },
  filterMenuItemActive: {
    background: "#eef4ff",
    color: "#1d4ed8",
    transform: "translateX(2px)",
  },
  scheduleWrap: {
    flex: "1 1 auto",
    minHeight: 0,
    overflow: "auto",
  },
  scheduleGrid: {
    height: "100%",
    minHeight: 330,
    width: "100%",
    minWidth: 0,
    display: "grid",
    gridTemplateColumns: "minmax(210px, 1.15fr) repeat(7, minmax(0, 1fr))",
  },
  employeeHead: {
    minHeight: 38,
    display: "flex",
    alignItems: "center",
    padding: "0 20px",
    borderRight: "1px solid #edf2f7",
    borderBottom: "1px solid #edf2f7",
    color: "#0f1b3d",
    fontSize: 12,
    fontWeight: 700,
  },
  dayHead: {
    minHeight: 38,
    display: "grid",
    placeItems: "center",
    borderRight: "1px solid #edf2f7",
    borderBottom: "1px solid #edf2f7",
    color: "#22304c",
    fontSize: 12,
    fontWeight: 700,
  },
  scheduleRowContents: {
    display: "contents",
  },
  employeeCell: {
    minHeight: 58,
    display: "flex",
    alignItems: "center",
    padding: "0 16px",
    borderRight: "1px solid #edf2f7",
    borderBottom: "1px solid #edf2f7",
    color: "#15233f",
    fontSize: 12,
    fontWeight: 700,
    gap: 10,
  },
  staffAvatar: {
    width: 32,
    height: 32,
    display: "grid",
    placeItems: "center",
    borderRadius: "50%",
    color: "#ffffff",
    fontSize: 11,
    fontWeight: 900,
    boxShadow: "0 6px 14px rgba(15,23,42,.12)",
    flexShrink: 0,
  },
  employeeMeta: {
    display: "grid",
    minWidth: 0,
    gap: 2,
  },
  employeeName: {
    display: "-webkit-box",
    overflow: "hidden",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: 2,
    lineHeight: 1.18,
  },
  emptyEmployeeCell: {
    background: "#ffffff",
  },
  shiftCell: {
    minHeight: 0,
    display: "grid",
    placeItems: "center",
    padding: 7,
    borderRight: "1px solid #edf2f7",
    borderBottom: "1px solid #edf2f7",
  },
  emptyShiftCell: {
    background: "#ffffff",
  },
  shiftChip: {
    width: "100%",
    height: "100%",
    minHeight: 34,
    display: "grid",
    placeItems: "center",
    alignContent: "center",
    gap: 0,
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 700,
    textAlign: "center",
  },
  shiftChipTitle: {
    lineHeight: 1.12,
  },
  shiftChipTime: {
    lineHeight: 1.1,
  },
  planFooter: {
    minHeight: 44,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: "0 16px",
    borderTop: "1px solid #edf2f7",
    color: "#71809e",
    fontSize: 12,
    fontWeight: 650,
  },
  paginationControls: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
  },
  paginationButton: {
    width: 30,
    height: 30,
    display: "grid",
    placeItems: "center",
    border: "1px solid #dfe7f4",
    borderRadius: 8,
    background: "#ffffff",
    color: "#2456e8",
    cursor: "pointer",
    transition: "background 160ms ease, color 160ms ease, transform 160ms ease, box-shadow 160ms ease",
  },
  paginationButtonDisabled: {
    opacity: 0.44,
    color: "#94a3b8",
    cursor: "not-allowed",
    transform: "none",
    boxShadow: "none",
  },
  paginationStatus: {
    minWidth: 46,
    height: 30,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    background: "#edf4ff",
    color: "#2456e8",
    fontSize: 12,
    fontWeight: 850,
  },
  showAllButton: {
    height: 30,
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    border: "none",
    borderRadius: 7,
    background: "#edf4ff",
    color: "#2456e8",
    padding: "0 12px",
    fontSize: 12,
    fontWeight: 800,
    cursor: "pointer",
  },
  assistantFloating: {
    position: "fixed",
    right: 28,
    bottom: 28,
    width: 92,
    height: 92,
    zIndex: 70,
    display: "grid",
    justifyItems: "end",
    pointerEvents: "auto",
    transition: "opacity 180ms ease",
  },
  assistantDockCard: {
    minHeight: 132,
    display: "grid",
    gridTemplateColumns: "86px minmax(0, 1fr)",
    alignItems: "center",
    gap: 12,
    borderRadius: 12,
    border: "1px solid rgba(218, 226, 247, 0.95)",
    background: "linear-gradient(135deg, rgba(255,255,255,0.98), rgba(247,249,255,0.86))",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.94), 0 16px 34px rgba(79,70,229,0.08)",
    overflow: "hidden",
    position: "relative",
    padding: "14px 15px 14px 12px",
    transition: "background 220ms ease, border-color 220ms ease, box-shadow 220ms ease, transform 220ms ease",
  },
  assistantDockCardActive: {
    border: "1px solid rgba(99, 102, 241, 0.38)",
    background: "linear-gradient(135deg, rgba(255,255,255,0.98), rgba(238,242,255,0.92))",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.96), 0 18px 38px rgba(79,70,229,0.13)",
  },
  assistantDockSlot: {
    position: "relative",
    width: 82,
    height: 82,
    display: "grid",
    placeItems: "center",
    borderRadius: 22,
    border: "1px solid rgba(226, 232, 255, 0.82)",
    background: "radial-gradient(circle at 42% 32%, rgba(255,255,255,0.92), rgba(238,242,255,0.74) 55%, rgba(99,102,241,0.16))",
    boxShadow: "inset 0 0 0 8px rgba(255,255,255,0.46), 0 16px 32px rgba(79,70,229,0.11)",
    transition: "width 220ms ease, height 220ms ease, border-color 220ms ease, box-shadow 220ms ease, transform 220ms ease",
  },
  assistantDockSlotActive: {
    width: 90,
    height: 90,
    border: "1px solid rgba(99, 102, 241, 0.46)",
    boxShadow: "inset 0 0 0 9px rgba(255,255,255,0.56), 0 22px 46px rgba(79,70,229,0.2)",
    transform: "scale(1.02)",
  },
  assistantDockHalo: {
    width: 54,
    height: 54,
    borderRadius: "50%",
    border: "1px solid rgba(99, 102, 241, 0.18)",
    background: "radial-gradient(circle at 50% 45%, rgba(255,255,255,0.9), rgba(224,231,255,0.52) 64%, rgba(129,140,248,0.14))",
  },
  assistantDockCore: {
    position: "absolute",
    width: 28,
    height: 20,
    borderRadius: "12px 12px 8px 8px",
    background: "linear-gradient(180deg, rgba(148,163,184,0.36), rgba(148,163,184,0.16))",
    boxShadow: "0 8px 18px rgba(79,70,229,0.08)",
  },
  assistantDockContent: {
    minWidth: 0,
    display: "grid",
    gap: 5,
  },
  assistantDockTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    color: "#0f1b3d",
    fontSize: 14,
    fontWeight: 900,
  },
  assistantDockStatus: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    color: "#52617d",
    fontSize: 11,
    fontWeight: 700,
  },
  assistantDockStatusDot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: "#35b66a",
    boxShadow: "0 0 0 4px rgba(53, 182, 106, 0.12)",
  },
  assistantDockCopy: {
    margin: "2px 0 3px",
    color: "#40506d",
    fontSize: 11,
    lineHeight: 1.32,
    fontWeight: 650,
  },
  assistantDockButton: {
    width: "100%",
    height: 34,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    border: "none",
    borderRadius: 8,
    background: "linear-gradient(135deg, #4f46e5, #3157e8)",
    color: "#ffffff",
    fontSize: 12,
    fontWeight: 850,
    cursor: "pointer",
    boxShadow: "0 12px 22px rgba(49,87,232,0.24)",
    transition: "transform 160ms ease, box-shadow 160ms ease, filter 160ms ease",
  },
  assistantFloatingButton: {
    position: "relative",
    width: 60,
    height: 60,
    display: "grid",
    placeItems: "center",
    borderRadius: "50%",
    border: "1px solid rgba(190, 211, 255, 0.95)",
    background: "linear-gradient(145deg, #ffffff 0%, #dfe8ff 38%, #3157e8 100%)",
    color: "#ffffff",
    boxShadow: "0 18px 42px rgba(37, 99, 235, 0.32), inset 0 1px 0 rgba(255,255,255,.8)",
    cursor: "grab",
    pointerEvents: "auto",
    touchAction: "none",
    userSelect: "none",
    transition: "transform 180ms ease, box-shadow 180ms ease, filter 180ms ease",
    overflow: "hidden",
  },
  assistantFloatingButtonActive: {
    transform: "translateY(-2px) scale(1.04)",
    boxShadow: "0 22px 54px rgba(37, 99, 235, 0.4)",
    filter: "saturate(1.05)",
  },
  assistantFloatingButtonDragging: {
    cursor: "grabbing",
    boxShadow: "0 26px 62px rgba(37, 99, 235, 0.46), inset 0 1px 0 rgba(255,255,255,.9)",
    filter: "saturate(1.12) brightness(1.03)",
  },
  assistantButtonGlow: {
    position: "absolute",
    inset: 5,
    borderRadius: "50%",
    background: "radial-gradient(circle at 36% 26%, rgba(255,255,255,.95), rgba(255,255,255,0) 46%)",
    pointerEvents: "none",
  },
  assistantButtonCore: {
    position: "relative",
    zIndex: 1,
    width: 40,
    height: 40,
    display: "grid",
    placeItems: "center",
    borderRadius: "50%",
    background: "linear-gradient(145deg, rgba(255,255,255,.28), rgba(255,255,255,.06))",
    boxShadow: "inset 0 0 0 1px rgba(255,255,255,.22)",
  },
  assistantBadge: {
    position: "absolute",
    left: 7,
    bottom: 6,
    zIndex: 2,
    height: 16,
    minWidth: 22,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    background: "#ffffff",
    color: "#2456e8",
    fontSize: 9,
    fontWeight: 900,
    boxShadow: "0 6px 14px rgba(15,23,42,.12)",
  },
  assistantPulse: {
    position: "absolute",
    zIndex: 2,
    right: 7,
    top: 7,
    width: 11,
    height: 11,
    borderRadius: "50%",
    background: "#35b66a",
    border: "2px solid #ffffff",
    boxShadow: "0 0 0 5px rgba(53, 182, 106, 0.14)",
  },
  assistantPopover: {
    position: "absolute",
    right: 0,
    bottom: 72,
    width: 360,
    display: "grid",
    gap: 12,
    borderRadius: 16,
    border: "1px solid rgba(210, 222, 244, 0.94)",
    background: "rgba(255, 255, 255, 0.97)",
    padding: 14,
    boxShadow: "0 24px 70px rgba(15, 23, 42, 0.18)",
    backdropFilter: "blur(14px)",
    pointerEvents: "auto",
    transformOrigin: "right bottom",
  },
  assistantPopoverToRight: {
    right: "auto",
    left: 0,
    transformOrigin: "left bottom",
  },
  assistantPopoverBelow: {
    top: 72,
    bottom: "auto",
    transformOrigin: "right top",
  },
  assistantPopoverHeader: {
    display: "grid",
    gridTemplateColumns: "36px 1fr 30px",
    alignItems: "center",
    gap: 10,
    color: "#0f1b3d",
  },
  assistantMiniAvatar: {
    width: 36,
    height: 36,
    display: "grid",
    placeItems: "center",
    borderRadius: "50%",
    background: "#eef4ff",
    color: "#2456e8",
  },
  assistantCloseButton: {
    width: 30,
    height: 30,
    display: "grid",
    placeItems: "center",
    border: "none",
    borderRadius: 8,
    background: "#f3f6fb",
    color: "#64748b",
    cursor: "pointer",
  },
  assistantInsight: {
    margin: 0,
    color: "#40506d",
    fontSize: 13,
    lineHeight: 1.45,
    fontWeight: 650,
  },
  assistantChecklist: {
    display: "grid",
    gap: 8,
  },
  assistantSuggestionBox: {
    display: "grid",
    gap: 5,
    borderRadius: 12,
    border: "1px solid #dce6f5",
    background: "linear-gradient(135deg,#f8fbff,#eef4ff)",
    color: "#40506d",
    padding: "11px 12px",
    fontSize: 12,
    lineHeight: 1.45,
  },
  emptySchedule: {
    gridColumn: "1 / -1",
    gridRow: "2 / span 5",
    minHeight: 0,
    display: "grid",
    placeItems: "center",
    background: "rgba(255,255,255,0.78)",
    color: "#94a3b8",
    fontSize: 13,
    fontWeight: 700,
    borderBottom: "1px solid #edf2f7",
    pointerEvents: "none",
  },
  sideCard: {
    borderRadius: 11,
    border: "1px solid #dfe7f4",
    background: "#ffffff",
    padding: "16px 17px",
    boxShadow: "0 10px 24px rgba(15, 23, 42, 0.035)",
  },
  planSummaryList: {
    display: "grid",
    gap: 13,
    marginTop: 4,
  },
  planSummaryRow: {
    display: "grid",
    gridTemplateColumns: "28px 1fr auto",
    alignItems: "center",
    gap: 10,
    color: "#52617d",
    fontSize: 12,
    fontWeight: 700,
  },
  planSummaryIcon: {
    width: 28,
    height: 28,
    display: "grid",
    placeItems: "center",
    borderRadius: 8,
    background: "#eef4ff",
    color: "#3157e8",
  },
  reportButton: {
    width: "100%",
    height: 36,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 15,
    border: "none",
    borderRadius: 8,
    background: "#edf4ff",
    color: "#2456e8",
    fontSize: 12,
    fontWeight: 800,
    cursor: "pointer",
  },
  sideTitle: {
    margin: "0 0 12px",
    fontSize: 15,
    fontWeight: 700,
    color: "#0f1b3d",
  },
  sideTitleRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 12,
  },
  sideActionText: {
    color: "#2563eb",
    fontSize: 11,
    fontWeight: 700,
  },
  clickableSideCard: {
    cursor: "pointer",
    transition: "transform 260ms ease, box-shadow 260ms ease",
  },
  inlineActionButton: {
    border: "none",
    background: "transparent",
    color: "#2563eb",
    fontSize: 11,
    fontWeight: 700,
    cursor: "pointer",
    padding: 0,
  },
  sideStack: {
    display: "grid",
    gap: 12,
  },
  summaryMetric: {
    height: "100%",
    minHeight: 84,
    display: "flex",
    alignItems: "center",
    gap: 14,
    borderRadius: 9,
    border: "1px solid #e3eaf4",
    background: "#ffffff",
    padding: "10px 12px",
  },
  clickableMetric: {
    cursor: "pointer",
    transition: "transform 180ms ease, box-shadow 180ms ease, border 180ms ease",
  },
  metricIcon: {
    width: 46,
    height: 46,
    display: "grid",
    placeItems: "center",
    borderRadius: 10,
    flexShrink: 0,
  },
  metricValue: {
    display: "block",
    color: "#0f1b3d",
    fontSize: 18,
    lineHeight: 1,
  },
  metricLabel: {
    margin: "5px 0 3px",
    color: "#66708c",
    fontSize: 12,
    fontWeight: 600,
  },
  metricNote: {
    fontSize: 12,
    fontWeight: 700,
  },
  distributionWrap: {
    display: "grid",
    gridTemplateColumns: "110px 1fr",
    gap: 14,
    alignItems: "center",
  },
  donutChart: {
    width: 96,
    height: 96,
    borderRadius: "50%",
    background: "conic-gradient(#7ccf9a 0 56%, #6ca1ff 56% 84%, #9a7cf4 84% 96%, #cbd5e1 96% 100%)",
    position: "relative",
    boxShadow: "inset 0 0 0 22px #ffffff",
    transition: "transform 260ms ease, box-shadow 260ms ease, filter 260ms ease",
  },
  distributionCardHover: {
    transform: "translateY(-2px)",
    boxShadow: "0 18px 34px rgba(37, 99, 235, 0.12)",
    transition: "transform 260ms ease, box-shadow 260ms ease",
  },
  donutChartHover: {
    transform: "scale(1.08) rotate(8deg)",
    filter: "saturate(1.08)",
    boxShadow: "inset 0 0 0 22px #ffffff, 0 14px 28px rgba(37, 99, 235, 0.18)",
  },
  distributionList: {
    display: "grid",
    gap: 9,
    fontSize: 12,
    color: "#46546b",
    fontWeight: 600,
  },
  distributionItem: {
    display: "grid",
    gridTemplateColumns: "12px 1fr auto",
    alignItems: "center",
    gap: 8,
  },
  distributionDot: {
    width: 10,
    height: 10,
    borderRadius: "50%",
    display: "inline-block",
  },
  workloadList: {
    display: "grid",
    gap: 10,
  },
  workloadRow: {
    display: "grid",
    gap: 7,
    borderRadius: 8,
    border: "1px solid #e7edf7",
    background: "#fbfdff",
    padding: "9px 10px",
  },
  workloadMeta: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    fontSize: 12,
    fontWeight: 700,
    color: "#273653",
  },
  workloadTrack: {
    height: 7,
    overflow: "hidden",
    borderRadius: 99,
    background: "#edf3ff",
  },
  workloadFill: {
    display: "block",
    height: "100%",
    borderRadius: 99,
    background: "linear-gradient(90deg, #2563eb, #60a5fa)",
    transition: "width 360ms ease",
  },
  workloadEmpty: {
    margin: 0,
    color: "#7d8aa4",
    fontSize: 12,
    fontWeight: 600,
  },
  bottomInsights: {
    flex: "1.1 1 0",
    display: "grid",
    gridTemplateColumns: "1fr 1.3fr 1.3fr",
    gap: 14,
    minHeight: 210,
    alignItems: "stretch",
  },
  chartCard: {
    minHeight: 0,
    height: "100%",
    borderRadius: 12,
    border: "1px solid #dfe7f4",
    background: "#ffffff",
    padding: 16,
    boxShadow: "0 10px 24px rgba(15, 23, 42, 0.035)",
  },
  clickableCard: {
    cursor: "pointer",
    transition: "transform 180ms ease, box-shadow 180ms ease",
  },
  chartHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 10,
  },
  chartTitle: {
    margin: 0,
    color: "#0f1b3d",
    fontSize: 14,
    fontWeight: 800,
  },
  chartSelect: {
    height: 28,
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    border: "1px solid #dfe7f4",
    borderRadius: 7,
    color: "#40506d",
    padding: "0 9px",
    fontSize: 11,
    fontWeight: 700,
  },
  bottomDistribution: {
    height: "calc(100% - 22px)",
    display: "grid",
    gridTemplateColumns: "150px 1fr",
    alignItems: "center",
    gap: 14,
  },
  bigDonut: {
    width: 130,
    height: 130,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    alignContent: "center",
    background: "conic-gradient(#43bf76 0 44%, #7c3aed 44% 75%, #f59e0b 75% 88%, #a8b3c7 88% 100%)",
    boxShadow: "inset 0 0 0 34px #ffffff",
    color: "#0f1b3d",
  },
  bottomLegend: {
    display: "grid",
    gap: 10,
    color: "#52617d",
    fontSize: 12,
    fontWeight: 700,
  },
  barChart: {
    height: 150,
    display: "grid",
    gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
    alignItems: "end",
    gap: 12,
    paddingTop: 18,
    borderTop: "1px dashed #dfe7f4",
  },
  barColumn: {
    minWidth: 0,
    height: "100%",
    display: "grid",
    gridTemplateRows: "18px 1fr 34px",
    justifyItems: "center",
    alignItems: "end",
    color: "#40506d",
    fontSize: 11,
    fontWeight: 800,
  },
  barFill: {
    width: 24,
    display: "block",
    borderRadius: "7px 7px 3px 3px",
    background: "linear-gradient(180deg,#6ea2ff,#3157e8)",
    boxShadow: "0 8px 18px rgba(49,87,232,.2)",
  },
  scoreChart: {
    position: "relative",
    height: 154,
    marginTop: 12,
    borderTop: "1px dashed #dfe7f4",
    borderBottom: "1px dashed #dfe7f4",
    background: "linear-gradient(180deg, rgba(49,87,232,.08) 0 1px, transparent 1px 33%, rgba(49,87,232,.08) 33% calc(33% + 1px), transparent calc(33% + 1px) 66%, rgba(49,87,232,.08) 66% calc(66% + 1px), transparent calc(66% + 1px) 100%)",
    overflow: "hidden",
  },
  scoreLineSvg: {
    position: "absolute",
    inset: "4px 0 22px",
    width: "100%",
    height: "calc(100% - 26px)",
    overflow: "visible",
  },
  scoreSvgLabel: {
    fill: "#3157e8",
    fontSize: 11,
    fontWeight: 800,
  },
  scoreAxisLabels: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    display: "grid",
    gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
    gap: 4,
    color: "#71809e",
    fontSize: 10,
    fontWeight: 700,
    textAlign: "center",
  },
  scorePoint: {
    position: "absolute",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 34,
    height: 22,
    borderRadius: 999,
    background: "#ffffff",
    color: "#3157e8",
    border: "1px solid #c7d8ff",
    fontSize: 10,
    fontWeight: 900,
    boxShadow: "0 8px 16px rgba(49,87,232,.14)",
  },
  modalOverlay: {
    position: "fixed",
    inset: 0,
    zIndex: 80,
    display: "grid",
    placeItems: "center",
    padding: 24,
    background: "rgba(15, 23, 42, 0.34)",
    backdropFilter: "blur(10px)",
  },
  modalCard: {
    width: "min(760px, calc(100vw - 48px))",
    maxHeight: "min(720px, calc(100vh - 48px))",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    borderRadius: 18,
    border: "1px solid rgba(226, 232, 240, 0.9)",
    background: "rgba(255, 255, 255, 0.96)",
    boxShadow: "0 28px 80px rgba(15, 23, 42, 0.22)",
  },
  modalHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 18,
    padding: "20px 22px",
    borderBottom: "1px solid #e8eef7",
  },
  modalTitle: {
    margin: 0,
    color: "#0f1b3d",
    fontSize: 20,
    fontWeight: 700,
  },
  modalSubtitle: {
    margin: "7px 0 0",
    color: "#64748b",
    fontSize: 13,
    fontWeight: 600,
  },
  modalCloseButton: {
    width: 36,
    height: 36,
    display: "grid",
    placeItems: "center",
    borderRadius: 10,
    border: "1px solid #dbe5f2",
    background: "#ffffff",
    color: "#334155",
    cursor: "pointer",
  },
  modalWorkloadList: {
    display: "grid",
    gap: 10,
    overflow: "auto",
    padding: 20,
  },
  modalWorkloadRow: {
    display: "grid",
    gap: 9,
    borderRadius: 12,
    border: "1px solid #e4ebf6",
    background: "#fbfdff",
    padding: "12px 14px",
  },
  modalDistributionGrid: {
    display: "grid",
    gridTemplateColumns: "220px 1fr",
    gap: 20,
    overflow: "auto",
    padding: 20,
  },
  modalDonutWrap: {
    display: "grid",
    justifyItems: "center",
    alignContent: "center",
    gap: 8,
    minHeight: 260,
    borderRadius: 16,
    border: "1px solid #e4ebf6",
    background: "#f8fbff",
    color: "#0f1b3d",
    fontSize: 13,
  },
  modalDonutChart: {
    width: 150,
    height: 150,
    borderRadius: "50%",
    background: "conic-gradient(#078247 0 38%, #1554d1 38% 52%, #6d35d5 52% 72%, #46546b 72% 80%, #9aa7bb 80% 100%)",
    boxShadow: "inset 0 0 0 34px #ffffff, 0 18px 34px rgba(37, 99, 235, 0.16)",
  },
  distributionDetailList: {
    display: "grid",
    gap: 10,
    alignContent: "start",
  },
  distributionDetailRow: {
    display: "grid",
    gridTemplateColumns: "12px 1fr auto auto",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    border: "1px solid #e4ebf6",
    background: "#ffffff",
    padding: "12px 14px",
    color: "#334155",
    fontSize: 13,
    fontWeight: 700,
  },
  modalMetricGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 12,
    overflow: "auto",
    padding: 20,
  },
  modalMetricCard: {
    minHeight: 94,
    display: "grid",
    alignContent: "center",
    gap: 8,
    borderRadius: 12,
    border: "1px solid #e4ebf6",
    background: "#fbfdff",
    padding: "14px 16px",
    color: "#40506d",
    fontSize: 12,
    fontWeight: 700,
  },
  modalChartPanel: {
    overflow: "auto",
    padding: 20,
  },
  modalBarGrid: {
    height: 230,
    display: "grid",
    gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
    alignItems: "end",
    gap: 14,
    borderRadius: 14,
    border: "1px solid #e4ebf6",
    background: "#fbfdff",
    padding: "18px 18px 14px",
  },
  modalBarItem: {
    height: "100%",
    display: "grid",
    gridTemplateRows: "22px 1fr 32px",
    justifyItems: "center",
    alignItems: "end",
    color: "#40506d",
    fontSize: 12,
    fontWeight: 800,
  },
  modalBarFill: {
    width: 30,
    display: "block",
    borderRadius: "9px 9px 4px 4px",
    background: "linear-gradient(180deg,#7aa7ff,#3157e8)",
    boxShadow: "0 10px 22px rgba(49,87,232,.22)",
  },
  modalScoreChart: {
    position: "relative",
    height: 260,
    borderRadius: 14,
    border: "1px solid #e4ebf6",
    background: "linear-gradient(180deg, rgba(49,87,232,.08) 0 1px, transparent 1px 33%, rgba(49,87,232,.08) 33% calc(33% + 1px), transparent calc(33% + 1px) 66%, rgba(49,87,232,.08) 66% calc(66% + 1px), transparent calc(66% + 1px) 100%), #fbfdff",
    padding: 18,
  },
  modalInfoList: {
    display: "grid",
    gap: 12,
    overflow: "auto",
    padding: 20,
  },
  modalInfoRow: {
    display: "grid",
    gridTemplateColumns: "34px 1fr",
    alignItems: "center",
    gap: 12,
    borderRadius: 12,
    border: "1px solid #e4ebf6",
    background: "#fbfdff",
    padding: "12px 14px",
    color: "#40506d",
    fontSize: 12,
    fontWeight: 700,
  },
  updateText: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    margin: 0,
    color: "#485875",
    fontSize: 12,
    fontWeight: 700,
  },
  updateSubtext: {
    margin: "8px 0 0 25px",
    color: "#7d8aa4",
    fontSize: 12,
    fontWeight: 600,
  },
  updateList: {
    display: "grid",
    gap: 12,
    marginTop: 4,
  },
  updateItem: {
    display: "grid",
    gridTemplateColumns: "30px 1fr",
    gap: 10,
    alignItems: "start",
    color: "#52617d",
  },
  updateItemText: {
    display: "grid",
    gap: 4,
    margin: 0,
    color: "#40506d",
    fontSize: 12,
    fontWeight: 700,
  },
  updateIcon: {
    width: 30,
    height: 30,
    display: "grid",
    placeItems: "center",
    borderRadius: "50%",
    background: "#edf4ff",
    color: "#3157e8",
  },
  allUpdatesButton: {
    border: "none",
    background: "transparent",
    color: "#2456e8",
    fontSize: 12,
    fontWeight: 800,
    padding: "12px 0 0",
    cursor: "pointer",
  },
};
