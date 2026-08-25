"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Download,
  FileText,
  Filter,
  Moon,
  Pencil,
  Plus,
  BriefcaseBusiness,
  ClipboardList,
  RefreshCw,
  Tag,
  Trash2,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { PageTopbarActions } from "@/components/layout/page-topbar-actions";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { apiClient } from "@/lib/api";
import { cn } from "@/lib/utils";

type ShiftRow = {
  id: number;
  assignmentDate: string;
  status: string;
  staffProfileName: string;
  shiftTypeName: string;
  departmentName: string;
  shiftColor: string;
  startTime: string;
  endTime: string;
};

type Department = {
  id: number;
  name: string;
};

type StaffOption = {
  id: number;
  fullName: string;
  departmentName: string | null;
};

type ShiftTypeOption = {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  color: string;
};

type CreateField =
  | "departmentId"
  | "staffProfileId"
  | "shiftTypeId"
  | "assignmentDate"
  | "startTime"
  | "endTime";

type DropdownOption = {
  value: string;
  label: string;
  description?: string;
};

type ModalDropdownProps = {
  value: string;
  placeholder: string;
  options: DropdownOption[];
  icon: ReactNode;
  hasError?: boolean;
  onChange: (value: string) => void;
};

type FilterDropdownProps = {
  value: string;
  options: DropdownOption[];
  ariaLabel: string;
  icon: ReactNode;
  width?: number;
  onChange: (value: string) => void;
};

const statusLabelTr: Record<string, string> = {
  planned: "Planlandı",
  approved: "Onaylandı",
  cancelled: "İptal",
};

const statusColors: Record<string, { bg: string; text: string }> = {
  planned: { bg: "#FEF3C7", text: "#D97706" },
  approved: { bg: "#ECFDF5", text: "#059669" },
  cancelled: { bg: "#FEF2F2", text: "#DC2626" },
};

const timeOptions: DropdownOption[] = ["00:00", "06:00", "08:00", "12:00", "16:00", "20:00", "22:00"].map(
  (time) => ({ value: time, label: time })
);

function formatDateTr(iso: string) {
  try {
    const d = new Date(`${iso}T12:00:00`);
    return d.toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function hexToRgb(hex: string) {
  const normalized = hex.replace("#", "").trim();
  const fullHex =
    normalized.length === 3
      ? normalized
          .split("")
          .map((char) => `${char}${char}`)
          .join("")
      : normalized;

  if (!/^[0-9a-fA-F]{6}$/.test(fullHex)) {
    return null;
  }

  return {
    r: parseInt(fullHex.slice(0, 2), 16),
    g: parseInt(fullHex.slice(2, 4), 16),
    b: parseInt(fullHex.slice(4, 6), 16),
  };
}

function getSoftShiftBadgeStyle(color?: string) {
  const fallback = "#6366f1";
  const baseColor = color || fallback;
  const rgb = hexToRgb(baseColor);

  if (!rgb) {
    return {
      color: fallback,
      backgroundColor: "rgba(99, 102, 241, 0.10)",
      border: "1px solid rgba(99, 102, 241, 0.18)",
    };
  }

  return {
    color: baseColor,
    backgroundColor: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.10)`,
    border: `1px solid rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.18)`,
  };
}

function ModalDropdown({
  value,
  placeholder,
  options,
  icon,
  hasError = false,
  onChange,
}: ModalDropdownProps) {
  const [open, setOpen] = useState(false);
  const selectedOption = options.find((option) => option.value === value);

  return (
    <div
      style={styles.modalDropdown}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
    >
      <button
        type="button"
        className="shift-modal-button shift-modal-dropdown-trigger"
        style={{
          ...styles.modalDropdownButton,
          ...(hasError ? styles.modalInputShellError : {}),
        }}
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span style={styles.modalDropdownIcon}>{icon}</span>
        <span
          style={{
            ...styles.modalDropdownValue,
            color: selectedOption ? "#10204a" : "#61708f",
          }}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span
          style={{
            ...styles.modalDropdownChevron,
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
          }}
        >
          <ChevronDown size={17} />
        </span>
      </button>

      {open ? (
        <div style={styles.modalDropdownMenu} role="listbox">
          {options.map((option) => {
            const selected = option.value === value;

            return (
              <button
                key={option.value}
                type="button"
                className="shift-modal-dropdown-option"
                style={{
                  ...styles.modalDropdownItem,
                  ...(selected ? styles.modalDropdownItemActive : {}),
                }}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                role="option"
                aria-selected={selected}
              >
                <span>
                  <strong style={styles.modalDropdownItemTitle}>{option.label}</strong>
                  {option.description ? (
                    <small style={styles.modalDropdownItemDesc}>{option.description}</small>
                  ) : null}
                </span>
                {selected ? <Check size={16} /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function FilterDropdown({ value, options, ariaLabel, icon, width, onChange }: FilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const selectedOption = options.find((option) => option.value === value) ?? options[0];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div style={{ ...styles.filterDropdown, ...(width ? { width, minWidth: width } : {}) }}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className="shift-filter-control h-9 w-full justify-between rounded-lg border-slate-200 bg-white text-xs font-bold shadow-none"
            style={styles.filterDropdownButton}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-label={`${ariaLabel}: ${selectedOption?.label ?? "Tümü"}`}
          >
            <span className="inline-flex min-w-0 items-center gap-2">
              <span className="shrink-0 text-indigo-600">{icon}</span>
              <span style={styles.filterDropdownValue}>{selectedOption?.label ?? "Tümü"}</span>
            </span>
            <ChevronDown className={cn("size-4 shrink-0 text-slate-400 transition-transform", open ? "rotate-180" : "")} />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-56 rounded-lg border-slate-200 bg-white p-1 shadow-lg">
          <div role="listbox">
          {options.map((option) => {
            const selected = option.value === value;

            return (
              <button
                key={option.value}
                type="button"
                className={cn(
                  "flex h-9 w-full items-center justify-between rounded-md px-2.5 text-left text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700",
                  selected ? "bg-indigo-50 text-indigo-700" : ""
                )}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                role="option"
                aria-selected={selected}
              >
                <span>{option.label}</span>
                {selected ? <Check className="size-4 shrink-0" /> : null}
              </button>
            );
          })}
          </div>
        </PopoverContent>
      </div>
    </Popover>
  );
}

export default function ShiftsPage() {
  const [rows, setRows] = useState<ShiftRow[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [staffOptions, setStaffOptions] = useState<StaffOption[]>([]);
  const [shiftTypeOptions, setShiftTypeOptions] = useState<ShiftTypeOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"" | "planned" | "approved" | "cancelled">("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [savingBulk, setSavingBulk] = useState<"approve" | "delete" | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [editingAssignmentId, setEditingAssignmentId] = useState<number | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createSuccess, setCreateSuccess] = useState(false);
  const [createErrorFields, setCreateErrorFields] = useState<CreateField[]>([]);
  const [showScrollHint, setShowScrollHint] = useState(true);
  const [newAssignment, setNewAssignment] = useState({
    shiftName: "",
    departmentId: "",
    staffProfileId: "",
    shiftTypeId: "",
    assignmentDate: "",
    startTime: "08:00",
    endTime: "16:00",
    isNightShift: false,
    status: "planned",
    notes: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (statusFilter) query.set("status", statusFilter);
      if (departmentFilter) query.set("department", departmentFilter);

      const suffix = query.toString();
      const [assignmentResponse, departmentResponse, staffResponse, shiftTypeResponse] = await Promise.all([
        apiClient.get<{ assignments: ShiftRow[] }>(
          suffix.length > 0 ? `/assignments/?${suffix}` : "/assignments/"
        ),
        apiClient.get<Department[]>("/departments/"),
        apiClient.get<{ staff: StaffOption[] }>("/staff/"),
        apiClient.get<{ shiftTypes: ShiftTypeOption[] }>("/shift-types/"),
      ]);

      setRows(assignmentResponse.assignments);
      setDepartments(departmentResponse);
      setStaffOptions(staffResponse.staff);
      setShiftTypeOptions(shiftTypeResponse.shiftTypes);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Vardiya listesi alınamadı.");
    } finally {
      setLoading(false);
    }
  }, [departmentFilter, statusFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setShowScrollHint(true);
  }, [departmentFilter, rows.length, statusFilter]);

  const counts = useMemo(() => {
    return rows.reduce(
      (acc, row) => {
        acc.total += 1;
        if (row.status === "planned") acc.planned += 1;
        else if (row.status === "approved") acc.approved += 1;
        else if (row.status === "cancelled") acc.cancelled += 1;
        return acc;
      },
      { total: 0, planned: 0, approved: 0, cancelled: 0 }
    );
  }, [rows]);

  const selectedDeptName = useMemo(() => {
    if (!departmentFilter) return "Tümü";
    const d = departments.find((dep) => String(dep.id) === departmentFilter);
    return d ? d.name : "Tümü";
  }, [departmentFilter, departments]);

  const summaryStats = [
    {
      label: "Toplam Vardiya",
      value: counts.total,
      note: "Filtreye uyan satır",
      icon: ClipboardList,
      iconClassName: "bg-indigo-50 text-indigo-600",
      barClassName: "bg-indigo-100",
      fillClassName: "bg-indigo-600",
      fillWidth: "100%",
    },
    {
      label: "Seçili Birim",
      value: selectedDeptName,
      note: "Birim kapsamı",
      icon: BriefcaseBusiness,
      iconClassName: "bg-emerald-50 text-emerald-600",
      barClassName: "bg-emerald-100",
      fillClassName: "bg-emerald-600",
      fillWidth: departmentFilter ? "72%" : "100%",
    },
    {
      label: "Durum",
      value: statusFilter ? statusLabelTr[statusFilter] || statusFilter : "Tümü",
      note: "Aktif filtre durumu",
      icon: Filter,
      iconClassName: "bg-amber-50 text-amber-600",
      barClassName: "bg-amber-100",
      fillClassName: "bg-amber-500",
      fillWidth: statusFilter ? "72%" : "100%",
    },
    {
      label: "Planlanan",
      value: counts.planned,
      note: "Taslak vardiya",
      icon: CalendarDays,
      iconClassName: "bg-violet-50 text-violet-600",
      barClassName: "bg-violet-100",
      fillClassName: "bg-violet-600",
      fillWidth: counts.total ? `${Math.max(8, Math.round((counts.planned / counts.total) * 100))}%` : "8%",
    },
  ];

  const performBulk = async (action: "approve" | "delete") => {
    const payload = {
      departmentId: departmentFilter || undefined,
      status: statusFilter || undefined,
    };
    setSavingBulk(action);
    try {
      if (action === "approve") {
        await apiClient.post("/approve/", payload);
      } else {
        await apiClient.post("/delete-filtered/", payload);
      }
      await load();
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Toplu işlem tamamlanamadı.");
    } finally {
      setSavingBulk(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (pendingDeleteId !== id) {
      setPendingDeleteId(id);
      return;
    }

    try {
      await apiClient.delete(`/assignments/${id}/`);
      setRows((prev) => prev.filter((r) => r.id !== id));
      setPendingDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Silme işlemi başarısız.");
    }
  };

  const filteredStaffOptions = useMemo(() => {
    if (!newAssignment.departmentId) {
      return staffOptions;
    }
    const selectedDepartment = departments.find(
      (department) => String(department.id) === newAssignment.departmentId
    );
    if (!selectedDepartment) {
      return staffOptions;
    }
    return staffOptions.filter(
      (staff) => staff.departmentName === selectedDepartment.name
    );
  }, [departments, newAssignment.departmentId, staffOptions]);

  const duplicateAssignmentWarning = useMemo(() => {
    if (!newAssignment.staffProfileId || !newAssignment.assignmentDate) {
      return null;
    }

    const matchedRow = rows.find((row) => {
      const matchedStaff = staffOptions.find(
        (staff) =>
          String(staff.id) === newAssignment.staffProfileId &&
          staff.fullName === row.staffProfileName
      );
      return Boolean(
        matchedStaff && row.assignmentDate === newAssignment.assignmentDate
      );
    });

    if (!matchedRow) {
      return null;
    }

    return `${matchedRow.staffProfileName} için ${matchedRow.assignmentDate} tarihinde zaten ${matchedRow.shiftTypeName} vardiyası var.`;
  }, [
    newAssignment.assignmentDate,
    newAssignment.staffProfileId,
    rows,
    staffOptions,
  ]);

  const hasCreateFieldError = useCallback(
    (field: CreateField) => createErrorFields.includes(field),
    [createErrorFields]
  );

  const clearCreateFieldError = useCallback((field: CreateField) => {
    setCreateErrorFields((previous) => previous.filter((item) => item !== field));
  }, []);

  const shiftTypeDropdownOptions = useMemo<DropdownOption[]>(
    () =>
      shiftTypeOptions.map((shiftType) => ({
        value: String(shiftType.id),
        label: shiftType.name,
        description: `${shiftType.startTime} - ${shiftType.endTime}`,
      })),
    [shiftTypeOptions]
  );

  const staffDropdownOptions = useMemo<DropdownOption[]>(
    () =>
      filteredStaffOptions.map((staff) => ({
        value: String(staff.id),
        label: staff.fullName,
        description: staff.departmentName || "Birim bilgisi yok",
      })),
    [filteredStaffOptions]
  );

  const resetCreateForm = useCallback(() => {
    setEditingAssignmentId(null);
    setCreateSuccess(false);
    setCreateErrorFields([]);
    setNewAssignment({
      shiftName: "",
      departmentId: departmentFilter || (departments[0] ? String(departments[0].id) : ""),
      staffProfileId: "",
      shiftTypeId: "",
      assignmentDate: "",
      startTime: "08:00",
      endTime: "16:00",
      isNightShift: false,
      status: "planned",
      notes: "",
    });
  }, [departmentFilter, departments]);

  const openCreateModal = () => {
    resetCreateForm();
    setShowCreateModal(true);
  };

  const openEditModal = (row: ShiftRow) => {
    const matchedDepartment = departments.find((department) => department.name === row.departmentName);
    const matchedStaff = staffOptions.find((staff) => staff.fullName === row.staffProfileName);
    const matchedShiftType = shiftTypeOptions.find((shiftType) => shiftType.name === row.shiftTypeName);

    setPendingDeleteId(null);
    setEditingAssignmentId(row.id);
    setCreateSuccess(false);
    setCreateErrorFields([]);
    setNewAssignment({
      shiftName: row.shiftTypeName,
      departmentId: matchedDepartment ? String(matchedDepartment.id) : "",
      staffProfileId: matchedStaff ? String(matchedStaff.id) : "",
      shiftTypeId: matchedShiftType ? String(matchedShiftType.id) : "",
      assignmentDate: row.assignmentDate,
      startTime: (row.startTime || matchedShiftType?.startTime || "08:00").slice(0, 5),
      endTime: (row.endTime || matchedShiftType?.endTime || "16:00").slice(0, 5),
      isNightShift: row.shiftTypeName.toLocaleLowerCase("tr-TR").includes("gece"),
      status: row.status || "planned",
      notes: "",
    });
    setShowCreateModal(true);
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
    setCreating(false);
    setCreateSuccess(false);
    setCreateErrorFields([]);
    setEditingAssignmentId(null);
  };

  const handleCreateAssignment = async () => {
    const missingFields = [
      !newAssignment.departmentId ? "departmentId" : null,
      !newAssignment.staffProfileId ? "staffProfileId" : null,
      !newAssignment.shiftTypeId ? "shiftTypeId" : null,
      !newAssignment.assignmentDate ? "assignmentDate" : null,
      !newAssignment.startTime ? "startTime" : null,
      !newAssignment.endTime ? "endTime" : null,
    ].filter(Boolean) as CreateField[];

    if (missingFields.length > 0) {
      setCreateSuccess(false);
      setCreateErrorFields(missingFields);
      return;
    }

    setCreating(true);
    setCreateErrorFields([]);
    setCreateSuccess(false);
    try {
      const payload = {
        departmentId: Number(newAssignment.departmentId),
        staffProfileId: Number(newAssignment.staffProfileId),
        shiftTypeId: Number(newAssignment.shiftTypeId),
        assignmentDate: newAssignment.assignmentDate,
        status: newAssignment.status,
        notes: newAssignment.notes.trim() || undefined,
      };

      if (editingAssignmentId) {
        await apiClient.patch(`/assignments/${editingAssignmentId}/`, payload);
      } else {
        await apiClient.post("/assignments/", payload);
      }
      await load();
      setError(null);
      setCreateSuccess(true);
      window.setTimeout(() => {
        closeCreateModal();
      }, 850);
    } catch (err) {
      setCreateSuccess(false);
      setError(err instanceof Error ? err.message : "Vardiya kaydedilemedi.");
      setCreating(false);
    }
  };

  const handleExcelExport = () => {
    void (async () => {
      if (!departmentFilter) {
        setError("Referans Excel çıktısı için önce birim seçmelisiniz.");
        return;
      }
      if (rows.length === 0) {
        setError("Excel çıktısı için önce listelenecek vardiya kaydı olmalıdır.");
        return;
      }

      try {
        const params = new URLSearchParams({ department: departmentFilter });
        if (statusFilter) params.set("status", statusFilter);

        const apiBaseUrl =
          process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";
        const response = await fetch(
          `${apiBaseUrl}/assignments/export-template/?${params.toString()}`,
          { credentials: "include" }
        );

        if (!response.ok) {
          let message = "Excel çıktısı oluşturulamadı.";
          try {
            const payload = (await response.json()) as { detail?: string };
            if (payload?.detail) {
              message = payload.detail;
            }
          } catch {
            // keep generic message
          }
          throw new Error(message);
        }

        const blob = await response.blob();
        const disposition = response.headers.get("Content-Disposition") ?? "";
        const matchedName = disposition.match(/filename="?([^"]+)"?/i);
        const fileName =
          matchedName?.[1] ?? `vardiya-cizelgesi-${new Date().toISOString().slice(0, 10)}.xlsx`;

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Excel çıktısı oluşturulamadı.");
      }
    })();
  };

  return (
    <>
    <style
      dangerouslySetInnerHTML={{
        __html: `
          @keyframes shiftDropdownIn {
            from {
              opacity: 0;
              transform: translateY(-6px) scale(0.98);
            }

            to {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }

          .shift-modal-button {
            transform: translateY(0) scale(1);
            transition:
              transform 160ms ease,
              filter 160ms ease,
              box-shadow 160ms ease,
              border-color 160ms ease,
              background 160ms ease;
          }

          .shift-modal-button:hover:not(:disabled) {
            transform: translateY(-1px);
            filter: brightness(1.02);
            box-shadow: 0 14px 28px rgba(37, 86, 232, 0.16) !important;
          }

          .shift-modal-button:active:not(:disabled) {
            transform: translateY(0) scale(0.985);
            filter: brightness(0.98);
          }

          .shift-modal-button:disabled {
            cursor: not-allowed;
            opacity: 0.82;
          }

          .shift-modal-dropdown-trigger:hover {
            border-color: #9db5ff !important;
            background: #fbfdff !important;
          }

          .shift-modal-dropdown-trigger:hover span:last-child {
            background: #e9efff !important;
          }

          .shift-modal-dropdown-option:hover {
            background: linear-gradient(135deg, #f1f6ff 0%, #ffffff 100%) !important;
            color: #2456e8 !important;
            transform: translateX(2px);
          }

          .shift-modal-dropdown-option:active {
            transform: translateX(1px) scale(0.99);
          }

          .shift-modal-toggle-row {
            transition:
              background 180ms ease,
              border-color 180ms ease,
              box-shadow 180ms ease,
              transform 180ms ease;
          }

          .shift-modal-toggle-row:hover {
            transform: translateY(-1px);
            border-color: #aebfff !important;
            background: #fbfdff !important;
            box-shadow: 0 14px 28px rgba(49, 95, 232, 0.10);
          }

          .shift-modal-toggle-row:active {
            transform: scale(0.995);
          }

          .shift-modal-toggle-track {
            transition:
              background 240ms cubic-bezier(0.2, 0.8, 0.2, 1),
              box-shadow 240ms ease,
              transform 180ms ease;
          }

          .shift-modal-toggle-row:hover .shift-modal-toggle-track {
            box-shadow: 0 0 0 5px rgba(49, 95, 232, 0.12);
          }

          .shift-modal-toggle-knob {
            transition:
              transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
              box-shadow 220ms ease;
          }

          .shift-modal-toggle-row:hover .shift-modal-toggle-knob {
            box-shadow: 0 5px 14px rgba(15, 23, 42, 0.26) !important;
          }

          .shift-filter-control {
            transition:
              border-color 160ms ease,
              box-shadow 160ms ease,
              background 160ms ease,
              color 160ms ease;
          }

          .shift-filter-control:hover {
            border-color: #cbd5e1 !important;
            background: #f8fafc !important;
            color: #0f172a !important;
          }

          .shift-filter-control:focus {
            border-color: #4f73ff !important;
            box-shadow:
              0 0 0 4px rgba(79, 115, 255, 0.14),
              0 12px 28px rgba(37, 99, 235, 0.12) !important;
          }

          .shift-filter-control:active {
            background: #eef4ff !important;
          }

          .shift-filter-dropdown-button:hover span:last-child {
            border-color: transparent !important;
            background: rgba(79, 115, 255, 0.10) !important;
          }

          .shift-filter-dropdown-option {
            transition:
              background 150ms ease,
              color 150ms ease;
          }

          .shift-filter-dropdown-option:hover {
            background: #eef2ff !important;
            color: #3730a3 !important;
          }

          .shift-filter-dropdown-option:active {
            background: #e0e7ff !important;
          }

          .shift-filter-button {
            transition:
              box-shadow 160ms ease,
              filter 160ms ease;
          }

          .shift-filter-button:hover {
            background: #f8fafc !important;
            color: #334155 !important;
          }

          .shift-filter-button:active {
            filter: brightness(0.98);
          }

          .shift-bulk-action {
            transition:
              filter 160ms ease,
              box-shadow 160ms ease,
              border-color 160ms ease,
              background 160ms ease;
          }

          .shift-bulk-action:hover:not(:disabled) {
            filter: brightness(1.02);
          }

          .shift-bulk-action:active:not(:disabled) {
            filter: brightness(0.97);
          }

          .shift-bulk-action:disabled {
            cursor: not-allowed;
            opacity: 0.72;
          }

          .shift-row-action {
            transition:
              transform 150ms ease,
              border-color 150ms ease,
              background 150ms ease,
              box-shadow 150ms ease,
              color 150ms ease;
          }

          .shift-row-action:hover {
            transform: translateY(-1px);
            border-color: #a8bbff !important;
            background: #f6f9ff !important;
            box-shadow: 0 10px 20px rgba(37, 99, 235, 0.12) !important;
          }

          .shift-row-action:active {
            transform: translateY(0) scale(0.94);
          }

          .shift-row-action-danger:hover {
            border-color: #fecaca !important;
            background: #fff1f2 !important;
            color: #dc2626 !important;
          }

          .shift-row-action-confirm:hover {
            border-color: #dc2626 !important;
            background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%) !important;
            color: #ffffff !important;
            box-shadow: 0 12px 24px rgba(220, 38, 38, 0.26) !important;
          }

          .shift-table-row td {
            transition:
              background 150ms ease,
              box-shadow 150ms ease;
          }

          .shift-table-row:hover td {
            background: #f7fbff !important;
            box-shadow: inset 0 1px 0 rgba(37, 99, 235, 0.04), inset 0 -1px 0 rgba(37, 99, 235, 0.04);
          }

          .shifts-table-scroll {
            scrollbar-width: none;
            -ms-overflow-style: none;
          }

          .shifts-table-scroll::-webkit-scrollbar {
            width: 0;
            height: 0;
            display: none;
          }

          .shifts-scroll-hint {
            animation: shiftsScrollHintFade 4.2s ease 1.2s forwards;
          }

          @keyframes shiftsScrollHintFade {
            0%, 42% {
              opacity: 1;
              transform: translateY(0);
            }

            100% {
              opacity: 0;
              transform: translateY(8px);
            }
          }
        `,
      }}
    />
    <main data-graphic-language="shadcn-ops" style={styles.main}>
      <section style={styles.pageShell}>
      <PageTopbarActions
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              className="h-9 rounded-lg border-slate-200 bg-white px-4 text-xs font-bold shadow-sm"
              onClick={handleExcelExport}
            >
              <Download className="size-4" />
              Excel çıktısı
            </Button>
            <Button type="button" className="h-9 rounded-lg px-4 text-xs font-bold shadow-sm" onClick={openCreateModal}>
              <Plus className="size-4" />
              Yeni vardiya
            </Button>
          </>
        }
      />

      <section style={styles.statsRow} aria-label="Vardiya özeti">
        {summaryStats.map((item) => {
          const Icon = item.icon;

          return (
            <Card key={item.label} className="overflow-hidden rounded-xl border-slate-200/90 bg-white shadow-sm">
              <CardHeader className="p-0">
                <div className="grid min-h-[86px] grid-cols-[44px_1fr] gap-3 px-4 py-3">
                  <span className={cn("grid size-11 place-items-center rounded-lg shadow-sm", item.iconClassName)}>
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0 self-center">
                    <p className="truncate text-xs font-bold text-slate-500">{item.label}</p>
                    <p className="font-data mt-1 truncate text-[22px] font-extrabold leading-none text-slate-950">{item.value}</p>
                    <p className="mt-1 truncate text-xs font-semibold text-slate-500">{item.note}</p>
                  </div>
                </div>
                <div className={cn("mx-4 mb-3 h-0.5 rounded-full", item.barClassName)}>
                  <div className={cn("h-full rounded-full", item.fillClassName)} style={{ width: item.fillWidth }} />
                </div>
              </CardHeader>
            </Card>
          );
        })}
      </section>

      {error && (
        <p style={styles.errorPanel}>{error}</p>
      )}

      <section style={styles.tableSection}>
        <div style={styles.tableHeader}>
          <div style={styles.tableTitleRow}>
            <h2 style={styles.tableTitle}>Vardiya Tablosu</h2>
          </div>
          <div
            data-testid="shifts-table-toolbar"
            className="shifts-table-header-controls grid grid-cols-[154px_132px_auto_auto_auto] items-center gap-2 max-xl:grid-cols-[148px_128px_auto_auto_auto] max-lg:w-full max-lg:grid-cols-1"
            style={styles.tableHeaderControls}
          >
            <FilterDropdown
              value={departmentFilter}
              ariaLabel="Birim filtresi"
              icon={<BriefcaseBusiness className="size-4" />}
              width={154}
              onChange={setDepartmentFilter}
              options={[
                { value: "", label: "Tümü" },
                ...departments.map((department) => ({
                  value: String(department.id),
                  label: department.name,
                })),
              ]}
            />
            <FilterDropdown
              value={statusFilter}
              ariaLabel="Durum filtresi"
              icon={<Filter className="size-4" />}
              width={132}
              onChange={(nextValue) => setStatusFilter(nextValue as typeof statusFilter)}
              options={[
                { value: "", label: "Tümü" },
                { value: "planned", label: "Taslak" },
                { value: "approved", label: "Onaylı" },
                { value: "cancelled", label: "İptal" },
              ]}
            />
            <button
              type="button"
              className="shift-bulk-action inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60"
              onClick={() => void performBulk("approve")}
              disabled={savingBulk !== null}
            >
              <Check className="size-4" />
              Taslakları onayla
            </button>
            <button
              type="button"
              className="shift-bulk-action inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 text-xs font-bold text-white shadow-sm transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60"
              onClick={() => void performBulk("delete")}
              disabled={savingBulk !== null}
            >
              <Trash2 className="size-4" />
              Temizle
            </button>
            <button
              type="button"
              className="shift-filter-button inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-none transition hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
              onClick={() => void load()}
              aria-label="Vardiyaları yenile"
            >
              <RefreshCw className="size-4" />
            </button>
          </div>
        </div>
        {loading && (
          <p style={styles.stateText}>Yükleniyor...</p>
        )}

        {!loading && (
          <>
            <div className="shifts-table-scroll" style={styles.tableWrap} onScroll={() => setShowScrollHint(false)}>
              <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Tarih</th>
                  <th style={styles.th}>Personel</th>
                  <th style={styles.th}>Birim</th>
                  <th style={styles.th}>Vardiya</th>
                  <th style={styles.th}>Başlangıç</th>
                  <th style={styles.th}>Bitiş</th>
                  <th style={styles.th}>Durum</th>
                  <th style={{ ...styles.th, textAlign: "center" }}>İşlem</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      style={{
                        ...styles.td,
                        textAlign: "center",
                        color: "#94a3b8",
                        padding: "32px 20px",
                      }}
                    >
                      Seçili filtrelere uygun vardiya kaydı bulunamadı.
                    </td>
                  </tr>
                ) : (
                  rows.map((row, idx) => {
                    const sc = statusColors[row.status] ?? {
                      bg: "#F1F5F9",
                      text: "#475569",
                    };
                    return (
                      <tr
                        key={row.id}
                        className="shift-table-row"
                        style={{
                          ...styles.tableRow,
                          backgroundColor:
                            idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                        }}
                      >
                        <td style={styles.td}>
                          <div style={styles.dateCell}>
                            <p style={styles.cellStrong}>
                              {formatDateTr(row.assignmentDate)}
                            </p>
                            <p style={styles.cellMuted}>
                              Plan günü
                            </p>
                          </div>
                        </td>
                        <td style={styles.td}>
                          <div style={styles.staffCell}>
                            <span style={styles.staffAvatar}>{row.staffProfileName.slice(0, 2).toLocaleUpperCase("tr-TR")}</span>
                            <span style={styles.staffName}>{row.staffProfileName}</span>
                          </div>
                        </td>
                        <td style={styles.td}>{row.departmentName}</td>
                        <td style={styles.td}>
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 6,
                              padding: "3px 10px",
                              borderRadius: 20,
                              fontSize: 12,
                              fontWeight: 700,
                              ...getSoftShiftBadgeStyle(row.shiftColor),
                            }}
                          >
                            {row.shiftTypeName}
                          </span>
                        </td>
                        <td style={styles.td}>
                          <div style={styles.dateCell}>
                            <p style={styles.cellStrong}>
                              {row.startTime
                                ? `${formatDateTr(row.assignmentDate).split(" ").slice(0,3).join(" ")} / ${row.startTime}`
                                : `${formatDateTr(row.assignmentDate)} / 08:00`}
                            </p>
                            <p style={styles.cellMuted}>
                              Başlangıç zamanı
                            </p>
                          </div>
                        </td>
                        <td style={styles.td}>
                          <div style={styles.dateCell}>
                            <p style={styles.cellStrong}>
                              {row.endTime
                                ? `${formatDateTr(row.assignmentDate).split(" ").slice(0,3).join(" ")} / ${row.endTime}`
                                : `${formatDateTr(row.assignmentDate)} / 08:00`}
                            </p>
                            <p style={styles.cellMuted}>
                              Bitiş zamanı
                            </p>
                          </div>
                        </td>
                        <td style={styles.td}>
                          <span
                            style={{
                              display: "inline-block",
                              padding: "4px 12px",
                              fontSize: 12,
                              fontWeight: 700,
                              borderRadius: 20,
                              backgroundColor: sc.bg,
                              color: sc.text,
                            }}
                          >
                            {statusLabelTr[row.status] ?? row.status}
                          </span>
                        </td>
                        <td style={{ ...styles.td, textAlign: "center" }}>
                          <div style={styles.rowActionGroup}>
                            <button
                              type="button"
                              className="shift-row-action"
                              style={styles.editBtn}
                              title="Düzenle"
                              aria-label="Vardiyayı düzenle"
                              onClick={() => openEditModal(row)}
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              className={`shift-row-action shift-row-action-danger ${
                                pendingDeleteId === row.id ? "shift-row-action-confirm" : ""
                              }`}
                              style={{
                                ...styles.deleteBtn,
                                ...(pendingDeleteId === row.id ? styles.deleteBtnConfirm : {}),
                              }}
                              onClick={() => void handleDelete(row.id)}
                              title={pendingDeleteId === row.id ? "Silmek için tekrar tıkla" : "Sil"}
                              aria-label={pendingDeleteId === row.id ? "Silme işlemini onayla" : "Vardiyayı sil"}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              </table>
              {showScrollHint ? (
                <div
                  className="shifts-scroll-hint"
                  style={styles.scrollHint}
                  aria-label="Liste kaydırılabilir"
                  role="img"
                  onAnimationEnd={() => setShowScrollHint(false)}
                >
                  <ChevronDown size={16} aria-hidden="true" />
                </div>
              ) : null}
            </div>
            <footer style={styles.tableFooter}>
              <span>Toplam {rows.length} vardiya</span>
            </footer>
          </>
        )}
      </section>
      </section>

      {showCreateModal && (
        <div style={styles.modalOverlay} onClick={closeCreateModal}>
          <section
            style={styles.modalCard}
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-shift-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div style={styles.modalHeader}>
              <div style={styles.modalTitleGroup}>
                <span style={styles.modalIconBox}>
                  <CalendarDays size={28} />
                </span>
                <div>
                  <h2 id="new-shift-modal-title" style={styles.modalTitle}>
                    {editingAssignmentId ? "Vardiya Düzenle" : "Vardiya Ekle"}
                  </h2>
                  <p style={styles.modalSubtitle}>
                    {editingAssignmentId
                      ? "Mevcut vardiya bilgilerini güncelleyin."
                      : "Yeni vardiya bilgilerini girerek takviminize ekleyin."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="shift-modal-button"
                style={styles.modalClose}
                onClick={closeCreateModal}
                aria-label="Modalı kapat"
              >
                <X size={22} />
              </button>
            </div>

            <div style={styles.modalTopGrid}>
              <label style={styles.modalField}>
                <span>Vardiya Adı</span>
                <span style={styles.modalInputShell}>
                  <CalendarDays size={17} />
                  <input
                    type="text"
                    placeholder="Örn: Sabah Vardiyası"
                    style={styles.modalInput}
                    value={newAssignment.shiftName}
                    onChange={(event) =>
                      setNewAssignment((previous) => ({
                        ...previous,
                        shiftName: event.target.value,
                      }))
                    }
                  />
                </span>
              </label>

              <label style={styles.modalField}>
                <span>Vardiya Tipi</span>
                <ModalDropdown
                  value={newAssignment.shiftTypeId}
                  placeholder="Vardiya tipi seçin"
                  options={shiftTypeDropdownOptions}
                  icon={<Tag size={17} />}
                  hasError={hasCreateFieldError("shiftTypeId")}
                  onChange={(value) => {
                    clearCreateFieldError("shiftTypeId");
                    setNewAssignment((previous) => ({
                      ...previous,
                      shiftTypeId: value,
                    }));
                  }}
                />
              </label>
            </div>

            <div style={styles.modalSectionCard}>
              <div style={styles.modalSectionHeader}>
                <CalendarDays size={17} />
                <div>
                  <h3 style={styles.modalSectionTitle}>Tarih ve Süre</h3>
                  <p style={styles.modalSectionText}>Vardiyanın başlayacağı tarih ve saat aralığını belirleyin.</p>
                </div>
              </div>

              <div style={styles.modalThreeGrid}>
                <label style={styles.modalField}>
                  <span>Tarih</span>
                  <span
                    style={{
                      ...styles.modalInputShell,
                      ...(hasCreateFieldError("assignmentDate") ? styles.modalInputShellError : {}),
                    }}
                  >
                    <CalendarDays size={17} />
                    <input
                      type="date"
                      style={styles.modalInput}
                      value={newAssignment.assignmentDate}
                      onChange={(event) => {
                        clearCreateFieldError("assignmentDate");
                        setNewAssignment((previous) => ({
                          ...previous,
                          assignmentDate: event.target.value,
                        }));
                      }}
                    />
                  </span>
                </label>

                <label style={styles.modalField}>
                  <span>Başlangıç Saati</span>
                  <ModalDropdown
                    value={newAssignment.startTime}
                    placeholder="Başlangıç saati seçin"
                    options={timeOptions}
                    icon={<Clock size={17} />}
                    hasError={hasCreateFieldError("startTime")}
                    onChange={(value) => {
                      clearCreateFieldError("startTime");
                      setNewAssignment((previous) => ({
                        ...previous,
                        startTime: value,
                      }));
                    }}
                  />
                </label>

                <label style={styles.modalField}>
                  <span>Bitiş Saati</span>
                  <ModalDropdown
                    value={newAssignment.endTime}
                    placeholder="Bitiş saati seçin"
                    options={timeOptions}
                    icon={<Clock size={17} />}
                    hasError={hasCreateFieldError("endTime")}
                    onChange={(value) => {
                      clearCreateFieldError("endTime");
                      setNewAssignment((previous) => ({
                        ...previous,
                        endTime: value,
                      }));
                    }}
                  />
                </label>
              </div>

              <label className="shift-modal-toggle-row" style={styles.nightShiftRow}>
                <div style={styles.nightShiftText}>
                  <Moon size={22} />
                  <div>
                    <strong style={styles.nightShiftTitle}>Gece vardiyası</strong>
                    <span style={styles.nightShiftDesc}>Vardiya 22:00 - 06:00 saatleri arasında</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={newAssignment.isNightShift}
                  onChange={(event) => {
                    const checked = event.target.checked;
                    clearCreateFieldError("startTime");
                    clearCreateFieldError("endTime");
                    setNewAssignment((previous) => ({
                      ...previous,
                      isNightShift: checked,
                      startTime: checked ? "22:00" : previous.startTime,
                      endTime: checked ? "06:00" : previous.endTime,
                    }));
                  }}
                  style={styles.hiddenCheckbox}
                />
                <span
                  className="shift-modal-toggle-track"
                  style={{
                    ...styles.modalSwitch,
                    background: newAssignment.isNightShift ? "#315fe8" : "#b9c3d8",
                  }}
                >
                  <span
                    className="shift-modal-toggle-knob"
                    style={{
                      ...styles.modalSwitchKnob,
                      transform: newAssignment.isNightShift
                        ? "translateX(20px)"
                        : "translateX(0)",
                    }}
                  />
                </span>
              </label>
            </div>

            <div style={styles.modalSectionCard}>
              <div style={styles.modalSectionHeader}>
                <Users size={17} />
                <div>
                  <h3 style={styles.modalSectionTitle}>Personel Ataması</h3>
                  <p style={styles.modalSectionText}>Vardiyada görev alacak personeli seçin.</p>
                </div>
              </div>
              <ModalDropdown
                value={newAssignment.staffProfileId}
                placeholder="Personel seçin"
                options={staffDropdownOptions}
                icon={<UserRound size={17} />}
                hasError={hasCreateFieldError("staffProfileId")}
                onChange={(value) => {
                  clearCreateFieldError("staffProfileId");
                  setNewAssignment((previous) => ({
                    ...previous,
                    staffProfileId: value,
                  }));
                }}
              />
              <input
                type="hidden"
                value={newAssignment.departmentId}
                onChange={() => undefined}
              />
            </div>

            <div style={styles.modalSectionCard}>
              <div style={styles.modalSectionHeader}>
                <FileText size={17} />
                <div>
                  <h3 style={styles.modalSectionTitle}>Açıklama <span style={styles.modalOptionalText}>(Opsiyonel)</span></h3>
                  <p style={styles.modalSectionText}>Vardiya ile ilgili not veya açıklama ekleyebilirsiniz.</p>
                </div>
              </div>
              <label style={styles.textareaShell}>
                <textarea
                  value={newAssignment.notes}
                  onChange={(event) =>
                    setNewAssignment((previous) => ({
                      ...previous,
                      notes: event.target.value.slice(0, 200),
                    }))
                  }
                  placeholder="Açıklama girin..."
                  style={styles.modalTextarea}
                />
                <span style={styles.textareaCounter}>{newAssignment.notes.length}/200</span>
              </label>
            </div>

            {duplicateAssignmentWarning ? (
              <div style={styles.warningPanel}>
                <span style={styles.warningPanelLabel}>Ön Uyarı</span>
                <strong style={styles.warningPanelValue}>{duplicateAssignmentWarning}</strong>
              </div>
            ) : null}

            <div style={styles.modalActions}>
              <button
                type="button"
                className="shift-modal-button"
                style={styles.modalSecondaryButton}
                onClick={closeCreateModal}
              >
                İptal
              </button>
              <button
                type="button"
                className="shift-modal-button"
                style={{
                  ...styles.modalPrimaryButton,
                  background: createSuccess
                    ? "linear-gradient(135deg, #10b981 0%, #059669 100%)"
                    : styles.modalPrimaryButton.background,
                  boxShadow: createSuccess
                    ? "0 14px 24px rgba(5,150,105,0.24)"
                    : styles.modalPrimaryButton.boxShadow,
                }}
                onClick={() => void handleCreateAssignment()}
                disabled={creating || createSuccess}
              >
                <Check size={17} />
                {createSuccess
                  ? editingAssignmentId
                    ? "Vardiya Güncellendi"
                    : "Vardiya Kaydedildi"
                  : creating
                    ? "Kaydediliyor..."
                    : editingAssignmentId
                      ? "Vardiyayı Güncelle"
                      : "Vardiyayı Kaydet"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════
   INLINE STYLES
   ═══════════════════════════════════════════════════════════ */

const styles: Record<string, React.CSSProperties> = {
  main: {
    padding: "24px 28px 18px",
    fontFamily: "var(--font-body), Inter, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    display: "flex",
    flexDirection: "column",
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
  },
  pageHeader: {
    marginBottom: 20,
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 18,
    flexShrink: 0,
  },
  pageTitleGroup: {
    minWidth: 0,
  },
  pageTitle: {
    margin: 0,
    fontFamily: "var(--font-heading), Manrope, Inter, sans-serif",
    fontSize: 26,
    fontWeight: 800,
    lineHeight: 1.08,
    letterSpacing: 0,
    color: "#0f172a",
  },
  pageDescription: {
    margin: "7px 0 0",
    maxWidth: 720,
    color: "#64748b",
    fontSize: 15,
    lineHeight: 1.55,
    fontWeight: 650,
  },
  pageActions: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 10,
    flexWrap: "wrap",
  },
  headerSecondaryButton: {
    height: 40,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 10,
    border: "1px solid #dbe6f5",
    background: "#ffffff",
    color: "#243754",
    padding: "0 16px",
    fontSize: 12,
    fontWeight: 800,
    cursor: "pointer",
    boxShadow: "none",
    whiteSpace: "nowrap" as const,
  },
  headerPrimaryButton: {
    height: 40,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 10,
    border: "1px solid #3946f3",
    background: "linear-gradient(135deg, #4c5bf6 0%, #3946f3 100%)",
    color: "#ffffff",
    padding: "0 18px",
    fontSize: 12,
    fontWeight: 800,
    cursor: "pointer",
    boxShadow: "0 8px 18px rgba(57, 70, 243, 0.18)",
    whiteSpace: "nowrap" as const,
  },

  /* ── stats row ── */
  statsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: 12,
    marginBottom: 12,
    flexShrink: 0,
  },
  statCard: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    background: "#ffffff",
    borderRadius: 12,
    padding: 0,
    border: "1px solid rgba(226, 232, 240, 0.95)",
    boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
  },
  statCardBlue: {
  },
  statCardGreen: {
  },
  statCardAmber: {
  },
  statCardPurple: {
  },
  statCardBody: {
    minHeight: 86,
    display: "grid",
    gridTemplateColumns: "44px minmax(0, 1fr)",
    alignItems: "center",
    columnGap: 13,
    padding: "12px 16px",
  },
  statIconBox: {
    width: 44,
    height: 44,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    justifySelf: "start",
  },
  statIconBlue: {
    color: "#4f73ff",
    background: "linear-gradient(145deg, #eef2ff 0%, #e7edff 100%)",
  },
  statIconGreen: {
    color: "#22c55e",
    background: "linear-gradient(145deg, #ecfdf5 0%, #dcfce7 100%)",
  },
  statIconAmber: {
    color: "#f59e0b",
    background: "linear-gradient(145deg, #fffbeb 0%, #fef3c7 100%)",
  },
  statIconPurple: {
    color: "#a855f7",
    background: "linear-gradient(145deg, #faf5ff 0%, #f3e8ff 100%)",
  },
  statMiniBadge: {
    position: "absolute",
    top: 14,
    right: 14,
    width: 28,
    height: 28,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
  },
  statMiniBadgeBlue: {
    color: "#4f73ff",
    background: "#eef2ff",
  },
  statMiniBadgeGreen: {
    color: "#22c55e",
    background: "#ecfdf5",
  },
  statMiniBadgeAmber: {
    color: "#f59e0b",
    background: "#fff7ed",
  },
  statMiniBadgePurple: {
    color: "#a855f7",
    background: "#faf5ff",
  },
  statContent: {
    minWidth: 0,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: 800,
    color: "#72809b",
    margin: "0 0 5px 0",
    letterSpacing: 0,
  },
  statValue: {
    maxWidth: "100%",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap" as const,
    fontFamily: "var(--font-data), 'JetBrains Mono', Consolas, monospace",
    fontSize: 22,
    fontWeight: 800,
    color: "#0f172a",
    margin: "0 0 5px 0",
    lineHeight: 1.05,
  },
  statDesc: {
    fontSize: 11,
    fontWeight: 600,
    color: "#8a96ad",
    margin: 0,
    lineHeight: 1.4,
  },
  statBar: {
    width: "calc(100% - 32px)",
    height: 1,
    margin: "auto 16px 0",
    overflow: "hidden",
    borderRadius: 999,
    background: "#e8eef8",
  },
  statBarBlue: {
    background: "#e0e7ff",
  },
  statBarGreen: {
    background: "#d1fae5",
  },
  statBarAmber: {
    background: "#fef3c7",
  },
  statBarPurple: {
    background: "#e0e7ff",
  },
  statBarFill: {
    display: "block",
    height: "100%",
    borderRadius: "inherit",
  },

  /* ── card ── */
  card: {
    background: "rgba(255,255,255,0.92)",
    borderRadius: 14,
    padding: "16px",
    border: "1px solid rgba(218,226,244,0.92)",
    boxShadow: "0 12px 28px rgba(15, 23, 42, 0.06)",
    backdropFilter: "blur(12px)",
    marginBottom: 12,
    flexShrink: 0,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 800,
    color: "#0f172a",
    margin: "0 0 12px 0",
  },

  filterPanel: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) minmax(300px, 360px)",
    gap: 16,
    alignItems: "stretch",
  },
  filterPanelMain: {
    minWidth: 0,
  },

  /* ── filter grid ── */
  filterGrid: {
    display: "grid",
    gridTemplateColumns: "minmax(132px, 170px) minmax(118px, 156px) minmax(130px, 168px) minmax(130px, 168px) auto auto",
    gap: 12,
    alignItems: "end",
  },
  filterLabel: {
    display: "flex",
    flexDirection: "column" as const,
    gap: 5,
    fontSize: 13,
    minWidth: 0,
  },
  filterLabelText: {
    fontSize: 12,
    fontWeight: 700,
    color: "#475569",
  },
  filterInput: {
    height: 40,
    borderRadius: 10,
    border: "1px solid #dbe6f5",
    padding: "0 12px",
    fontSize: 12,
    fontWeight: 700,
    color: "#243754",
    background: "linear-gradient(135deg, #ffffff 0%, #f8fbff 100%)",
    fontFamily: "inherit",
    outline: "none",
    width: "100%",
    boxShadow: "none",
    cursor: "pointer",
  },
  filterDropdown: {
    position: "relative",
    width: 150,
    minWidth: 132,
    flex: "0 0 auto",
  },
  filterDropdownButton: {
    height: 36,
    width: "100%",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    borderRadius: 8,
    border: "1px solid #e2e8f0",
    padding: "0 12px",
    fontSize: 12,
    fontWeight: 700,
    color: "#1e293b",
    background: "#ffffff",
    fontFamily: "inherit",
    outline: "none",
    boxShadow: "none",
    cursor: "pointer",
  },
  filterDropdownValue: {
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap" as const,
  },
  filterDropdownChevron: {
    width: 26,
    height: 26,
    borderRadius: 9,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flex: "0 0 auto",
    color: "#64748b",
    background: "#f1f5f9",
    border: "1px solid transparent",
    transition: "transform 160ms ease, background 160ms ease, color 160ms ease",
  },
  filterDropdownMenu: {
    position: "absolute",
    left: 0,
    right: 0,
    top: "calc(100% + 6px)",
    zIndex: 90,
    padding: 5,
    borderRadius: 10,
    border: "1px solid #dbe6f5",
    background: "rgba(255,255,255,0.98)",
    boxShadow: "0 18px 40px rgba(15,23,42,0.12)",
    animation: "shiftDropdownIn 160ms ease both",
  },
  filterDropdownItem: {
    width: "100%",
    minHeight: 32,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    border: "none",
    borderRadius: 10,
    padding: "0 10px",
    background: "transparent",
    color: "#334155",
    fontSize: 12,
    fontWeight: 600,
    fontFamily: "inherit",
    textAlign: "left" as const,
    cursor: "pointer",
  },
  filterDropdownItemActive: {
    color: "#1d4ed8",
    background: "linear-gradient(135deg, #eaf1ff 0%, #f8fbff 100%)",
    boxShadow: "inset 0.5px 0 0 #2563eb",
  },
  filterButton: {
    height: 40,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    padding: "0 18px",
    fontSize: 13,
    fontWeight: 800,
    color: "#ffffff",
    background: "linear-gradient(135deg, #4c5bf6 0%, #3946f3 100%)",
    border: "none",
    borderRadius: 10,
    cursor: "pointer",
    boxShadow: "0 10px 22px rgba(57, 70, 243, 0.18)",
    whiteSpace: "nowrap" as const,
  },
  refreshButton: {
    width: 40,
    height: 40,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#475569",
    background: "#ffffff",
    border: "1px solid #dbe6f5",
    borderRadius: 10,
    cursor: "pointer",
    boxShadow: "none",
  },

  /* ── bulk ── */
  bulkPanel: {
    borderLeft: "1px solid #e2e8f0",
    paddingLeft: 16,
    display: "flex",
    flexDirection: "column" as const,
    justifyContent: "space-between",
    minWidth: 0,
  },
  bulkHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 12,
  },
  bulkTitle: {
    fontSize: 15,
    fontWeight: 800,
    color: "#0f172a",
    margin: 0,
  },
  filterNote: {
    fontSize: 12,
    color: "#94a3b8",
    fontStyle: "italic",
  },
  bulkRow: {
    display: "flex",
    flexWrap: "wrap" as const,
    gap: 8,
    alignItems: "center",
    overflow: "visible",
  },
  bulkApprove: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 40,
    padding: "0 12px",
    fontSize: 12,
    fontWeight: 800,
    color: "#ffffff",
    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    border: "none",
    borderRadius: 10,
    cursor: "pointer",
    boxShadow: "0 8px 18px rgba(5, 150, 105, 0.16)",
    whiteSpace: "nowrap" as const,
  },
  bulkDelete: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 40,
    padding: "0 12px",
    fontSize: 12,
    fontWeight: 800,
    color: "#ffffff",
    background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
    border: "none",
    borderRadius: 10,
    cursor: "pointer",
    boxShadow: "0 8px 18px rgba(220, 38, 38, 0.14)",
    whiteSpace: "nowrap" as const,
  },
  bulkExcel: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 36,
    padding: "0 10px",
    fontSize: 12,
    fontWeight: 700,
    color: "#243754",
    background: "linear-gradient(135deg, #ffffff 0%, #f8fbff 100%)",
    border: "1px solid #dbe6f5",
    borderRadius: 12,
    cursor: "pointer",
    boxShadow: "0 6px 16px rgba(15, 23, 42, 0.04)",
    whiteSpace: "nowrap" as const,
  },
  bulkNew: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 36,
    padding: "0 10px",
    fontSize: 12,
    fontWeight: 700,
    color: "#ffffff",
    background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
    border: "none",
    borderRadius: 12,
    cursor: "pointer",
    boxShadow: "0 8px 18px rgba(15, 23, 42, 0.20)",
    whiteSpace: "nowrap" as const,
  },

  /* ── table ── */
  tableSection: {
    position: "relative",
    background: "rgba(255,255,255,0.95)",
    borderRadius: 18,
    border: "1px solid rgba(218,226,244,0.96)",
    boxShadow: "0 18px 42px rgba(23,37,84,0.08)",
    overflow: "visible",
    flex: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
  },
  tableHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
    padding: "12px 20px",
    borderBottom: "1px solid #e7edf7",
    flexShrink: 0,
    flexWrap: "nowrap",
    position: "relative",
    zIndex: 8,
    overflow: "visible",
  },
  tableTitleRow: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    flex: "0 0 auto",
  },
  tableTitle: {
    margin: 0,
    color: "#111b38",
    fontSize: 19,
    lineHeight: 1.2,
    fontWeight: 750,
    letterSpacing: 0,
  },
  tableHeaderControls: {
    flex: "1 1 640px",
    maxWidth: 690,
    minWidth: 0,
    paddingLeft: 12,
    overflow: "visible",
  },
  stateText: {
    padding: 24,
    margin: 0,
    color: "#64748b",
    fontSize: 13,
    fontWeight: 650,
  },
  tableWrap: {
    position: "relative",
    flex: 1,
    minHeight: 0,
    overflow: "auto" as const,
  },
  scrollHint: {
    position: "sticky",
    bottom: 12,
    left: "50%",
    zIndex: 4,
    width: 36,
    height: 36,
    margin: "0 auto",
    display: "grid",
    placeItems: "center",
    borderRadius: 999,
    border: "1px solid #dbe6f5",
    background: "rgba(255,255,255,0.96)",
    color: "#64748b",
    boxShadow: "0 10px 24px rgba(15,23,42,0.10)",
    pointerEvents: "none",
  },
  tableFooter: {
    position: "sticky" as const,
    bottom: 0,
    zIndex: 2,
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 12,
    padding: "11px 16px",
    borderTop: "1px solid #e7edf7",
    background: "rgba(255,255,255,0.96)",
    backdropFilter: "blur(10px)",
    fontSize: 12,
    fontWeight: 800,
    color: "#64748b",
  },
  tableFooterCount: {
    display: "inline-flex",
    alignItems: "center",
    minHeight: 26,
    padding: "0 12px",
    borderRadius: 999,
    background: "#eff6ff",
    color: "#2563eb",
    fontSize: 12,
    fontWeight: 800,
  },
  table: {
    width: "100%",
    borderCollapse: "separate" as const,
    borderSpacing: 0,
  },
  th: {
    position: "sticky" as const,
    top: 0,
    zIndex: 3,
    padding: "9px 18px",
    fontSize: 12,
    fontWeight: 800,
    color: "#667391",
    textAlign: "center" as const,
    borderBottom: "1px solid #e7edf7",
    background: "linear-gradient(180deg, #fbfdff 0%, #f7faff 100%)",
    whiteSpace: "nowrap" as const,
  },
  td: {
    padding: "13px 18px",
    fontSize: 13,
    color: "#263754",
    fontWeight: 650,
    borderBottom: "1px solid #edf2f8",
    verticalAlign: "middle" as const,
    textAlign: "center" as const,
    background: "#ffffff",
  },
  tableRow: {
    transition: "background 0.15s ease, box-shadow 0.15s ease",
  },
  dateCell: {
    display: "grid",
    gap: 3,
    justifyItems: "center",
    textAlign: "center" as const,
  },
  cellStrong: {
    margin: 0,
    color: "#1e293b",
    fontSize: 13,
    fontWeight: 750,
  },
  cellMuted: {
    margin: 0,
    color: "#94a3b8",
    fontSize: 11,
    fontWeight: 650,
  },
  staffCell: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    minWidth: 0,
  },
  staffAvatar: {
    width: 32,
    height: 32,
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
    borderRadius: 999,
    background: "#eef2ff",
    color: "#3946f3",
    fontFamily: "var(--font-data), 'JetBrains Mono', Consolas, monospace",
    fontSize: 11,
    fontWeight: 900,
  },
  staffName: {
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap" as const,
    color: "#0f172a",
    fontSize: 13,
    fontWeight: 800,
  },
  rowActionGroup: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    padding: 3,
    borderRadius: 10,
    background: "#f8fafc",
    border: "1px solid #eef2f7",
  },
  editBtn: {
    width: 30,
    height: 30,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#2563eb",
    background: "#ffffff",
    border: "1px solid #dbe6f5",
    borderRadius: 8,
    cursor: "pointer",
    boxShadow: "0 5px 12px rgba(15, 23, 42, 0.04)",
  },
  deleteBtn: {
    width: 30,
    height: 30,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#DC2626",
    background: "#ffffff",
    border: "1px solid #fee2e2",
    borderRadius: 8,
    cursor: "pointer",
    boxShadow: "0 5px 12px rgba(15, 23, 42, 0.04)",
  },
  errorPanel: {
    margin: "0 0 12px",
    borderRadius: 10,
    border: "1px solid #fecaca",
    background: "#fff1f2",
    color: "#b91c1c",
    padding: "10px 12px",
    fontSize: 13,
    fontWeight: 750,
    flexShrink: 0,
  },
  deleteBtnConfirm: {
    color: "#ffffff",
    background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
    borderColor: "#dc2626",
    boxShadow: "0 10px 22px rgba(220, 38, 38, 0.24)",
  },
  modalOverlay: {
    position: "fixed" as const,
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
    overflowY: "auto" as const,
    display: "flex",
    flexDirection: "column" as const,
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
    fontWeight: 700,
    letterSpacing: "-0.035em",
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
  modalField: {
    display: "grid",
    gap: 10,
    fontSize: 13,
    fontWeight: 700,
    color: "#101a3c",
  },
  modalInputShell: {
    height: 46,
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "0 16px",
    border: "1px solid #d4deef",
    borderRadius: 8,
    background: "#ffffff",
    color: "#315fe8",
  },
  modalInputShellError: {
    border: "1px solid #fb7185",
    background: "#fff1f2",
    boxShadow: "0 0 0 3px rgba(251,113,133,0.12)",
  },
  modalInput: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    border: "none",
    outline: "none",
    background: "transparent",
    color: "#10204a",
    fontSize: 14,
    fontWeight: 600,
    fontFamily: "inherit",
  },
  modalSelect: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    border: "none",
    outline: "none",
    appearance: "none",
    background: "transparent",
    color: "#61708f",
    fontSize: 14,
    fontWeight: 650,
    fontFamily: "inherit",
  },
  modalDropdown: {
    position: "relative",
    width: "100%",
  },
  modalDropdownButton: {
    width: "100%",
    height: 46,
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "0 10px 0 16px",
    border: "1px solid #d4deef",
    borderRadius: 8,
    background: "#ffffff",
    color: "#315fe8",
    cursor: "pointer",
    fontFamily: "inherit",
    textAlign: "left" as const,
    transition: "border-color 160ms ease, background 160ms ease, box-shadow 160ms ease",
  },
  modalDropdownIcon: {
    display: "inline-flex",
    color: "#315fe8",
  },
  modalDropdownValue: {
    flex: 1,
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap" as const,
    fontSize: 14,
    fontWeight: 650,
  },
  modalDropdownChevron: {
    width: 30,
    height: 30,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    background: "#f3f6ff",
    color: "#315fe8",
    transition: "transform 160ms ease, background 160ms ease",
  },
  modalDropdownMenu: {
    position: "absolute" as const,
    top: "calc(100% + 8px)",
    left: 0,
    right: 0,
    zIndex: 140,
    maxHeight: 228,
    overflowY: "auto" as const,
    padding: 6,
    border: "1px solid rgba(181,195,221,0.86)",
    borderRadius: 10,
    background: "rgba(255,255,255,0.98)",
    boxShadow: "0 22px 50px rgba(34,53,104,0.18)",
    animation: "shiftDropdownIn 160ms ease-out",
  },
  modalDropdownItem: {
    width: "100%",
    minHeight: 42,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: "9px 10px",
    border: "none",
    borderRadius: 8,
    background: "transparent",
    color: "#1b2b52",
    cursor: "pointer",
    fontFamily: "inherit",
    textAlign: "left" as const,
    transition: "background 140ms ease, color 140ms ease",
  },
  modalDropdownItemActive: {
    background: "linear-gradient(135deg, #eef4ff 0%, #f7faff 100%)",
    color: "#2456e8",
  },
  modalDropdownItemTitle: {
    display: "block",
    fontSize: 13,
    fontWeight: 700,
    lineHeight: 1.2,
  },
  modalDropdownItemDesc: {
    display: "block",
    marginTop: 4,
    fontSize: 11,
    fontWeight: 650,
    color: "#74829f",
  },
  modalSectionCard: {
    margin: "0 22px 12px",
    padding: "22px 18px 18px",
    border: "1px solid #dfe7f4",
    borderRadius: 10,
    background: "linear-gradient(180deg, #ffffff 0%, #fbfdff 100%)",
  },
  modalSectionHeader: {
    display: "flex",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 18,
    color: "#315fe8",
  },
  modalSectionTitle: {
    margin: 0,
    fontSize: 14,
    lineHeight: 1.25,
    fontWeight: 700,
    color: "#101a3c",
  },
  modalSectionText: {
    margin: "8px 0 0",
    fontSize: 12,
    lineHeight: 1.4,
    fontWeight: 600,
    color: "#61708f",
  },
  modalOptionalText: {
    fontWeight: 700,
    color: "#6b7893",
  },
  modalThreeGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 20,
  },
  nightShiftRow: {
    minHeight: 66,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 20,
    marginTop: 18,
    padding: "0 16px",
    border: "1px solid #e1e8f4",
    borderRadius: 8,
    background: "#ffffff",
    cursor: "pointer",
  },
  nightShiftText: {
    display: "flex",
    alignItems: "center",
    gap: 16,
    color: "#315fe8",
  },
  nightShiftTitle: {
    display: "block",
    fontSize: 13,
    lineHeight: 1.25,
    fontWeight: 700,
    color: "#101a3c",
  },
  nightShiftDesc: {
    display: "block",
    marginTop: 5,
    fontSize: 11,
    fontWeight: 650,
    color: "#61708f",
  },
  hiddenCheckbox: {
    position: "absolute",
    opacity: 0,
    pointerEvents: "none",
  },
  modalSwitch: {
    width: 42,
    height: 24,
    display: "inline-flex",
    alignItems: "center",
    padding: 2,
    borderRadius: 999,
    background: "#b9c3d8",
  },
  modalSwitchKnob: {
    width: 20,
    height: 20,
    borderRadius: "50%",
    background: "#ffffff",
    boxShadow: "0 2px 8px rgba(15,23,42,0.22)",
  },
  textareaShell: {
    position: "relative",
    display: "block",
  },
  modalTextarea: {
    width: "100%",
    height: 82,
    resize: "none" as const,
    boxSizing: "border-box" as const,
    border: "1px solid #d4deef",
    borderRadius: 8,
    outline: "none",
    padding: "15px 14px 24px",
    color: "#10204a",
    fontSize: 14,
    fontWeight: 600,
    fontFamily: "inherit",
    background: "#ffffff",
  },
  textareaCounter: {
    position: "absolute" as const,
    right: 13,
    bottom: 10,
    fontSize: 12,
    fontWeight: 700,
    color: "#7c89a4",
  },
  warningPanel: {
    margin: "0 22px 12px",
    display: "flex",
    flexDirection: "column" as const,
    justifyContent: "center",
    minHeight: 66,
    padding: "12px 16px",
    borderRadius: 10,
    border: "1px solid #fecaca",
    background: "#fff7f7",
  },
  warningPanelLabel: {
    fontSize: 11,
    fontWeight: 700,
    color: "#b91c1c",
    marginBottom: 4,
    textTransform: "uppercase" as const,
    letterSpacing: "0.04em",
  },
  warningPanelValue: {
    fontSize: 13,
    fontWeight: 750,
    color: "#991b1b",
    lineHeight: 1.45,
  },
  createErrorPanel: {
    margin: "0 22px 12px",
    padding: "14px 16px",
    borderRadius: 10,
    border: "1px solid #fecaca",
    background: "#fff1f2",
    color: "#991b1b",
    fontSize: 13,
    fontWeight: 700,
    lineHeight: 1.45,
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
    fontWeight: 700,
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
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 14px 24px rgba(35,75,220,0.24)",
  },};
