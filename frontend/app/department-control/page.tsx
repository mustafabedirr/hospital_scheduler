"use client";

import type React from "react";
import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  BriefcaseMedical,
  CalendarCheck,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  HeartPulse,
  Info,
  Loader2,
  RefreshCw,
  Save,
  Scan,
  ScanLine,
  Search,
  ShieldCheck,
  Table,
  UploadCloud,
  Users,
} from "lucide-react";
import { apiClient } from "@/lib/api";

type Department = {
  id: number;
  name: string;
  code: string;
};

type ShiftType = {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  isNight: boolean;
  color: string;
};

type UnitRequirement = {
  id: number;
  departmentId: number;
  departmentName: string;
  shiftTypeId: number;
  shiftTypeName: string;
  requiredCount: number;
  monday: boolean;
  tuesday: boolean;
  wednesday: boolean;
  thursday: boolean;
  friday: boolean;
  saturday: boolean;
  sunday: boolean;
  isActive: boolean;
};

type RequirementMatrix = Record<number, Record<WeekdayKey, number>>;
type HolidayMatrix = Record<number, number>;
type PlanningShiftRow = Pick<ShiftType, "id" | "name" | "startTime" | "endTime" | "isNight" | "color"> & {
  virtual?: boolean;
};

type WeekdayKey =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

const weekdays: Array<{ key: WeekdayKey; short: string; label: string }> = [
  { key: "monday", short: "Pzt", label: "Pazartesi" },
  { key: "tuesday", short: "Sal", label: "Salı" },
  { key: "wednesday", short: "Çar", label: "Çarşamba" },
  { key: "thursday", short: "Per", label: "Perşembe" },
  { key: "friday", short: "Cum", label: "Cuma" },
  { key: "saturday", short: "Cmt", label: "Cumartesi" },
  { key: "sunday", short: "Paz", label: "Pazar" },
];

const defaultWorkingDays: WeekdayKey[] = ["monday", "tuesday", "wednesday", "thursday", "friday"];

const tabs = ["Genel Bakış", "İhtiyaç Planlaması", "Vardiya Dağılımı", "Bayram İhtiyacı", "Belge Okuma"];

const supplementalPlanningRows: PlanningShiftRow[] = [
  {
    id: -101,
    name: "İzinli",
    startTime: "00:00",
    endTime: "00:00",
    isNight: false,
    color: "#f97316",
    virtual: true,
  },
  {
    id: -102,
    name: "Vardiya Yok",
    startTime: "00:00",
    endTime: "00:00",
    isNight: false,
    color: "#94a3b8",
    virtual: true,
  },
];

const staffRows = [
  ["Elif Ömercik", "Hemşire", "Mesai", "Aktif"],
  ["Ahmet Soylu", "Teknisyen", "Nöbet", "Aktif"],
  ["Demet Çelik Gelen", "Hemşire", "Mesai", "Aktif"],
  ["Emir Oral", "Hemşire", "Gece", "Aktif"],
];

const activityRows = [
  ["İhtiyaç planı güncellendi", "İş günleri için vardiya ihtiyacı yenilendi.", "Bugün 14:30"],
  ["Vardiya tipi eklendi", "Otomatik Liste ekranından yeni vardiya tipi tanımlandı.", "Dün 16:45"],
  ["Belge okuma taslağı", "OCR ile personel listesi aktarımı hazırlandı.", "10.05.2026 09:20"],
];

function createEmptyMatrix(shiftTypes: ShiftType[]): RequirementMatrix {
  return shiftTypes.reduce<RequirementMatrix>((acc, shiftType) => {
    acc[shiftType.id] = weekdays.reduce<Record<WeekdayKey, number>>((dayAcc, day) => {
      dayAcc[day.key] = 0;
      return dayAcc;
    }, {} as Record<WeekdayKey, number>);
    return acc;
  }, {});
}

function buildMatrix(shiftTypes: ShiftType[], requirements: UnitRequirement[]) {
  const matrix = createEmptyMatrix(shiftTypes);

  requirements.forEach((requirement) => {
    if (!matrix[requirement.shiftTypeId]) {
      matrix[requirement.shiftTypeId] = weekdays.reduce<Record<WeekdayKey, number>>((acc, day) => {
        acc[day.key] = 0;
        return acc;
      }, {} as Record<WeekdayKey, number>);
    }

    weekdays.forEach((day) => {
      if (requirement[day.key]) {
        matrix[requirement.shiftTypeId][day.key] = requirement.requiredCount;
      }
    });
  });

  return matrix;
}

function formatTimeRange(shiftType: ShiftType) {
  return `${shiftType.startTime.slice(0, 5)} - ${shiftType.endTime.slice(0, 5)}`;
}

function getShiftKind(shiftType: ShiftType) {
  const normalized = shiftType.name.toLocaleLowerCase("tr-TR");
  if (normalized.includes("nöbet") || normalized.includes("nobet")) return "Nöbet";
  if (shiftType.isNight || normalized.includes("gece")) return "Gece";
  if (normalized.includes("izin")) return "İzin";
  if (normalized.includes("vardiya yok") || normalized.includes("çalışmayacak")) return "Vardiya Yok";
  return "Mesai";
}

function getShiftTone(shiftType: ShiftType) {
  const kind = getShiftKind(shiftType);
  if (kind === "Nöbet" || kind === "Gece") return { bg: "#f3e8ff", text: "#6d28d9", border: "#ddd6fe" };
  if (kind === "İzin") return { bg: "#fff7ed", text: "#c2410c", border: "#fed7aa" };
  if (kind === "Vardiya Yok") return { bg: "#f8fafc", text: "#64748b", border: "#e2e8f0" };
  return { bg: "#ecfdf5", text: "#047857", border: "#bbf7d0" };
}

function getRequirementRows(shiftTypes: ShiftType[]): PlanningShiftRow[] {
  const normalizedNames = shiftTypes.map((shiftType) => shiftType.name.toLocaleLowerCase("tr-TR"));
  const hasLeaveRow = normalizedNames.some((name) => name.includes("izin"));
  const hasNoShiftRow = normalizedNames.some((name) => name.includes("vardiya yok") || name.includes("çalışmayacak"));

  return [
    ...shiftTypes,
    ...supplementalPlanningRows.filter((row) => {
      const normalized = row.name.toLocaleLowerCase("tr-TR");
      if (normalized.includes("izin")) return !hasLeaveRow;
      if (normalized.includes("vardiya yok")) return !hasNoShiftRow;
      return true;
    }),
  ];
}

function sumMatrix(matrix: RequirementMatrix, shiftTypes: ShiftType[]) {
  return shiftTypes.reduce((total, shiftType) => {
    const row = matrix[shiftType.id];
    if (!row) return total;
    return total + weekdays.reduce((dayTotal, day) => dayTotal + (row[day.key] || 0), 0);
  }, 0);
}

export default function DepartmentControlPage() {
  const [activeTab, setActiveTab] = useState(tabs[1]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [shiftTypes, setShiftTypes] = useState<ShiftType[]>([]);
  const [requirements, setRequirements] = useState<UnitRequirement[]>([]);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | null>(null);
  const [matrix, setMatrix] = useState<RequirementMatrix>({});
  const [holidayNeeds, setHolidayNeeds] = useState<HolidayMatrix>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const selectedDepartment = departments.find((department) => department.id === selectedDepartmentId) ?? null;
  const totalWeeklyNeed = useMemo(() => sumMatrix(matrix, shiftTypes), [matrix, shiftTypes]);
  const totalHolidayNeed = useMemo(
    () => Object.values(holidayNeeds).reduce((total, value) => total + value, 0),
    [holidayNeeds]
  );
  const activeRequirementCount = requirements.filter((item) => item.isActive).length;
  const isRequirementPlanning = activeTab === "İhtiyaç Planlaması";

  const loadBaseData = useCallback(async () => {
    setLoading(true);
    setMessage(null);
    try {
      const [departmentResponse, shiftTypeResponse] = await Promise.all([
        apiClient.get<Department[]>("/departments/"),
        apiClient.get<{ shiftTypes: ShiftType[] }>("/shift-types/"),
      ]);

      const nextDepartments = departmentResponse ?? [];
      const nextShiftTypes = shiftTypeResponse.shiftTypes ?? [];
      setDepartments(nextDepartments);
      setShiftTypes(nextShiftTypes);
      setSelectedDepartmentId((current) => current ?? nextDepartments[0]?.id ?? null);
      setMatrix((current) => {
        if (Object.keys(current).length > 0) return current;
        return createEmptyMatrix(nextShiftTypes);
      });
      setHolidayNeeds((current) => {
        if (Object.keys(current).length > 0) return current;
        return nextShiftTypes.reduce<HolidayMatrix>((acc, shiftType) => {
          acc[shiftType.id] = 0;
          return acc;
        }, {});
      });
    } catch {
      setMessage("Birim ve vardiya tipi verileri alınamadı.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadRequirements = useCallback(async (departmentId: number, currentShiftTypes: ShiftType[]) => {
    setMessage(null);
    try {
      const response = await apiClient.get<{ unitRequirements: UnitRequirement[] }>(
        `/unit-requirements/?department=${departmentId}`
      );
      const nextRequirements = response.unitRequirements ?? [];
      setRequirements(nextRequirements);
      setMatrix(buildMatrix(currentShiftTypes, nextRequirements));
    } catch {
      setRequirements([]);
      setMatrix(createEmptyMatrix(currentShiftTypes));
      setMessage("Birim ihtiyaçları alınamadı.");
    }
  }, []);

  useEffect(() => {
    void loadBaseData();
  }, [loadBaseData]);

  useEffect(() => {
    if (!selectedDepartmentId || shiftTypes.length === 0) return;
    void loadRequirements(selectedDepartmentId, shiftTypes);
  }, [loadRequirements, selectedDepartmentId, shiftTypes]);

  const updateNeed = (shiftTypeId: number, day: WeekdayKey, value: number) => {
    setMatrix((current) => ({
      ...current,
      [shiftTypeId]: {
        ...current[shiftTypeId],
        [day]: Math.max(0, value),
      },
    }));
  };

  const updateHolidayNeed = (shiftTypeId: number, value: number) => {
    setHolidayNeeds((current) => ({ ...current, [shiftTypeId]: Math.max(0, value) }));
  };

  const saveRequirements = async () => {
    if (!selectedDepartmentId) {
      setMessage("Önce birim seçilmelidir.");
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      await Promise.all(requirements.map((requirement) => apiClient.delete(`/unit-requirements/${requirement.id}/`)));

      const payloads = shiftTypes.flatMap((shiftType) => {
        const row = matrix[shiftType.id] ?? {};
        return weekdays
          .map((day) => ({
            day,
            count: Number(row[day.key] || 0),
          }))
          .filter((item) => item.count > 0)
          .map((item) => ({
            departmentId: selectedDepartmentId,
            shiftTypeId: shiftType.id,
            requiredCount: item.count,
            monday: item.day.key === "monday",
            tuesday: item.day.key === "tuesday",
            wednesday: item.day.key === "wednesday",
            thursday: item.day.key === "thursday",
            friday: item.day.key === "friday",
            saturday: item.day.key === "saturday",
            sunday: item.day.key === "sunday",
            isActive: true,
          }));
      });

      await Promise.all(payloads.map((payload) => apiClient.post("/unit-requirements/", payload)));
      await loadRequirements(selectedDepartmentId, shiftTypes);
      setMessage("Birim ihtiyaç planı kaydedildi.");
    } catch {
      setMessage("İhtiyaç planı kaydedilemedi.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main style={styles.page}>
      <div style={styles.headerWrapper}>
        <section style={styles.departmentTopCard}>
          <div style={styles.departmentTitle}>
            <span style={styles.heartIcon}>
              <HeartPulse size={22} />
            </span>
            <div>
              <h2 style={{ fontSize: 21, fontWeight: 700, margin: 0, color: "#1e293b" }}>{selectedDepartment?.name ?? "Birim seçilmedi"}</h2>
              <p style={{ fontSize: 13, color: "#64748b", margin: "2px 0 0" }}>İş gücü ve özel gün ihtiyaçlarınızı otomatik liste motoru üzerinden kullanabilirsiniz.</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <button
              type="button"
              className="interactive-element"
              style={styles.refreshIconButton}
              onClick={() => void loadBaseData()}
              aria-label="Verileri yenile"
              title="Verileri yenile"
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </section>

        <div style={styles.headerDivider} />

        <nav style={styles.pageTabBar} aria-label="Birim kontrolü sekmeleri">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              className={activeTab === tab ? "page-tab-active" : "page-tab"}
              style={activeTab === tab ? styles.pageTabActive : styles.pageTab}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {message ? <div style={message.includes("kaydedildi") ? styles.successMessage : styles.errorMessage}>{message}</div> : null}

      {isRequirementPlanning ? (
        <section style={styles.fullWidthContent}>
          {loading ? (
            <div style={styles.loadingState}>
              <Loader2 className="department-spin" size={22} />
              Veriler yükleniyor...
            </div>
          ) : (
            <DepartmentTabContent
              activeTab={activeTab}
              shiftTypes={shiftTypes}
              matrix={matrix}
              holidayNeeds={holidayNeeds}
              selectedDepartment={selectedDepartment}
              departments={departments}
              selectedDepartmentId={selectedDepartmentId}
              onDepartmentChange={setSelectedDepartmentId}
              updateNeed={updateNeed}
              updateHolidayNeed={updateHolidayNeed}
              saveRequirements={saveRequirements}
              saving={saving}
            />
          )}
        </section>
      ) : (
        <>
          <section style={styles.controlCard}>
            <label style={styles.searchField}>
              <span>Birim</span>
              <select
                style={styles.select}
                value={selectedDepartmentId ?? ""}
                onChange={(event) => setSelectedDepartmentId(Number(event.target.value))}
              >
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </label>
            <label style={styles.searchField}>
              <span>Arama</span>
              <div style={styles.fakeInput}>
                <Search size={16} />
                <span>Vardiya tipi, personel veya belge ara...</span>
              </div>
            </label>
            <div style={styles.workingDaysBox}>
              <strong>Ayarlar kaynaklı iş günleri</strong>
              <div style={styles.dayPills}>
                {weekdays.map((day) => (
                  <span key={day.key} style={defaultWorkingDays.includes(day.key) ? styles.dayPillActive : styles.dayPill}>
                    {day.short}
                  </span>
                ))}
              </div>
            </div>
          </section>

          <section style={styles.metricsGrid}>
            <MetricCard icon={BriefcaseMedical} label="Seçili Birim" value={selectedDepartment?.name ?? "-"} note="Birim kapsamı" tone="#3157e8" bg="#eef4ff" />
            <MetricCard icon={ClipboardList} label="Haftalık İhtiyaç" value={totalWeeklyNeed} note="Gün bazlı toplam vardiya ihtiyacı" tone="#16a34a" bg="#ecfdf5" />
            <MetricCard icon={CalendarDays} label="Vardiya Tipi" value={shiftTypes.length} note="Otomatik Liste ile ortak kaynak" tone="#7c3aed" bg="#f3e8ff" />
            <MetricCard icon={CalendarCheck} label="Bayram İhtiyacı" value={totalHolidayNeed} note="Resmi ve dini bayram planı" tone="#f97316" bg="#fff7ed" />
          </section>

          <section style={styles.layout}>
        <div style={styles.mainColumn}>
          <section style={styles.departmentCard}>
            {loading ? (
              <div style={styles.loadingState}>
                <Loader2 className="department-spin" size={22} />
                Veriler yükleniyor...
              </div>
            ) : (
              <DepartmentTabContent
                activeTab={activeTab}
                shiftTypes={shiftTypes}
                matrix={matrix}
                holidayNeeds={holidayNeeds}
                selectedDepartment={selectedDepartment}
                departments={departments}
                selectedDepartmentId={selectedDepartmentId}
                onDepartmentChange={setSelectedDepartmentId}
                updateNeed={updateNeed}
                updateHolidayNeed={updateHolidayNeed}
                saveRequirements={saveRequirements}
                saving={saving}
              />
            )}
          </section>
        </div>

        <aside style={styles.sideColumn}>
          <section style={styles.sideCard}>
            <h2>İhtiyaç Özeti</h2>
            <div style={styles.summaryDonut}>
              <strong>{totalWeeklyNeed}</strong>
              <span>haftalık</span>
            </div>
            <Legend color="#22c55e" title="Aktif gereksinim" value={activeRequirementCount} />
            <Legend color="#7c3aed" title="Tanımlı vardiya tipi" value={shiftTypes.length} />
            <Legend color="#f97316" title="Bayram ihtiyacı" value={totalHolidayNeed} />
          </section>

          <section style={styles.sideCard}>
            <div style={styles.ocrHeader}>
              <span style={styles.ocrIcon}>
                <ScanLine size={22} />
              </span>
              <div>
                <h2>Belge Okuma</h2>
                <p>OCR ile liste, ihtiyaç ve çalışan bilgilerini sisteme aktarın.</p>
              </div>
            </div>
            <div style={styles.uploadBox}>
              <UploadCloud size={28} />
              <strong>Liste dosyası yükle</strong>
              <span>Excel, PDF veya görsel formatındaki personel listeleri için hazır alan.</span>
            </div>
            {["Mevcut listeyi oku", "Birim ihtiyaçlarını çıkar", "Çalışan bilgilerini eşleştir"].map((item) => (
              <div key={item} style={styles.ocrStep}>
                <Check size={15} />
                <span>{item}</span>
              </div>
            ))}
            <button style={styles.secondaryAction}>OCR Akışını Başlat</button>
          </section>

          <section style={styles.sideCard}>
            <h2>Son İşlemler</h2>
            <div style={styles.activityList}>
              {activityRows.map(([title, text, date]) => (
                <article key={title} style={styles.activityItem}>
                  <strong>{title}</strong>
                  <span>{text}</span>
                  <em>{date}</em>
                </article>
              ))}
            </div>
          </section>
        </aside>
      </section>
        </>
      )}

      <style jsx global>{`
        .department-spin {
          animation: departmentSpin 800ms linear infinite;
        }

        .need-stepper-input {
          appearance: textfield;
          -moz-appearance: textfield;
        }

        .need-stepper-input::-webkit-outer-spin-button,
        .need-stepper-input::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }

        .need-stepper-row {
          transition: border-color 180ms ease, background 180ms ease, box-shadow 180ms ease;
        }

        .need-stepper-row:hover {
          border-color: #c8d5ec !important;
          background: #fbfdff !important;
          box-shadow: 0 8px 18px rgba(15, 23, 42, 0.05);
        }

        .need-stepper-button {
          opacity: 0.82;
          transition: opacity 180ms ease, transform 160ms ease, background 180ms ease, color 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
        }

        .need-stepper-button:hover {
          opacity: 1;
          border-color: #c7d2fe !important;
          background: #eef2ff !important;
          color: #3157e8 !important;
          box-shadow: 0 6px 14px rgba(49, 87, 232, 0.12);
          transform: translateY(-1px) scale(1.04);
        }

        .need-stepper-button:active {
          transform: scale(0.9);
          box-shadow: none !important;
        }

        .week-picker-nav {
          transition: background 180ms ease, color 180ms ease, transform 160ms ease;
        }

        .week-picker-nav:not(:disabled):hover {
          background: #eef2ff !important;
          color: #3157e8 !important;
        }

        .week-picker-nav:not(:disabled):active {
          transform: scale(0.94);
        }

        .week-picker-nav:disabled {
          cursor: not-allowed !important;
          opacity: 0.42;
        }

        @keyframes departmentSpin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        
        .view-toggle-btn {
          transition: all 0.2s ease;
        }
        .view-toggle-btn:active {
          transform: scale(0.95);
        }
        .view-toggle-btn:hover {
          background-color: #f8fafc !important;
          color: #3157e8 !important;
        }
        .view-toggle-btn-active {
          transition: transform 0.2s ease;
        }
        .view-toggle-btn-active:active {
          transform: scale(0.95);
        }

        .dropdown-item-btn {
          transition: background-color 0.2s ease;
        }
        .dropdown-item-btn:hover {
          background-color: #f8fafc;
          color: #3157e8 !important;
        }

        .page-tab {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .page-tab:hover {
          background: rgba(248, 250, 252, 0.6) !important;
          color: #3b82f6 !important;
        }
        .page-tab-active {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .interactive-element {
          transition: all 0.2s ease;
        }
        .interactive-element:hover {
          filter: brightness(0.95);
          transform: translateY(-1px);
        }
        .interactive-element:active {
          transform: translateY(1px);
        }
        .primary-btn {
          transition: all 0.2s ease;
        }
        .primary-btn:hover {
          box-shadow: 0 4px 12px rgba(49, 87, 232, 0.3);
          transform: translateY(-1px);
        }
        .primary-btn:active {
          transform: translateY(1px);
          box-shadow: none;
        }
      `}</style>
    </main>
  );
}

function DepartmentTabContent({
  activeTab,
  shiftTypes,
  matrix,
  holidayNeeds,
  selectedDepartment,
  departments,
  selectedDepartmentId,
  onDepartmentChange,
  updateNeed,
  updateHolidayNeed,
  saveRequirements,
  saving,
}: {
  activeTab: string;
  shiftTypes: ShiftType[];
  matrix: RequirementMatrix;
  holidayNeeds: HolidayMatrix;
  selectedDepartment: Department | null;
  departments: Department[];
  selectedDepartmentId: number | null;
  onDepartmentChange: (departmentId: number) => void;
  updateNeed: (shiftTypeId: number, day: WeekdayKey, value: number) => void;
  updateHolidayNeed: (shiftTypeId: number, value: number) => void;
  saveRequirements: () => Promise<void>;
  saving: boolean;
}) {
  const [planView, setPlanView] = useState("Haftalık");
  const [isWeekDropdownOpen, setIsWeekDropdownOpen] = useState(false);
  const [isTemplateDropdownOpen, setIsTemplateDropdownOpen] = useState(false);
  const [selectedWeek, setSelectedWeek] = useState("5 - 11 Mayıs 2026");
  const [selectedTemplate, setSelectedTemplate] = useState("Yaz Dönemi Şablonu");

  const weeks = ["5 - 11 Mayıs 2026", "12 - 18 Mayıs 2026", "19 - 25 Mayıs 2026", "26 Mayıs - 1 Haziran 2026"];
  const templates = ["Yaz Dönemi Şablonu", "Ramazan Şablonu", "Standart Kış Şablonu"];
  const currentWeekIndex = Math.max(0, weeks.indexOf(selectedWeek));
  const goToWeek = (direction: -1 | 1) => {
    const nextIndex = Math.min(weeks.length - 1, Math.max(0, currentWeekIndex + direction));
    setSelectedWeek(weeks[nextIndex]);
    setIsWeekDropdownOpen(false);
  };

  if (activeTab === "İhtiyaç Planlaması") {
    const requirementRows = getRequirementRows(shiftTypes);

    return (
      <section style={styles.requirementPanel}>
        <div style={styles.requirementToolbar}>
          <div style={styles.requirementField}>
            <span>Planlama Haftası</span>
            <div style={styles.weekPickerGroup}>
              <button
                type="button"
                className="week-picker-nav"
                style={styles.weekPickerNavLeft}
                onClick={() => goToWeek(-1)}
                aria-label="Önceki hafta"
                disabled={currentWeekIndex === 0}
              >
                <ChevronLeft size={15} />
              </button>
              <div style={{ position: "relative", flex: 1, minWidth: 0 }}>
                <button type="button" className="interactive-element" style={styles.weekSelectButton} onClick={() => { setIsWeekDropdownOpen(!isWeekDropdownOpen); setIsTemplateDropdownOpen(false); }}>
                  <CalendarDays size={16} />
                  {selectedWeek}
                  <ChevronDown size={12} />
                </button>
                {isWeekDropdownOpen && (
                  <div style={styles.dropdownMenu}>
                    {weeks.map(week => (
                      <button key={week} type="button" className="dropdown-item-btn" style={styles.dropdownItem} onClick={() => { setSelectedWeek(week); setIsWeekDropdownOpen(false); }}>
                        {week}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="button"
                className="week-picker-nav"
                style={styles.weekPickerNavRight}
                onClick={() => goToWeek(1)}
                aria-label="Sonraki hafta"
                disabled={currentWeekIndex === weeks.length - 1}
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
          <div style={styles.requirementField}>
            <span>Birim</span>
            <select
              className="interactive-element"
              style={styles.requirementSelect}
              value={selectedDepartmentId ?? ""}
              onChange={(event) => onDepartmentChange(Number(event.target.value))}
            >
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
          </div>
          <div style={styles.requirementField}>
            <span>Şablon Yükle</span>
            <div style={{ position: "relative" }}>
              <button type="button" className="interactive-element" style={styles.selectLikeButton} onClick={() => { setIsTemplateDropdownOpen(!isTemplateDropdownOpen); setIsWeekDropdownOpen(false); }}>
                {selectedTemplate}
                <ChevronDown size={12} />
              </button>
              {isTemplateDropdownOpen && (
                <div style={styles.dropdownMenu}>
                  {templates.map(template => (
                    <button key={template} type="button" className="dropdown-item-btn" style={styles.dropdownItem} onClick={() => { setSelectedTemplate(template); setIsTemplateDropdownOpen(false); }}>
                      {template}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div style={styles.requirementActions}>
            <button type="button" className="interactive-element" style={styles.templateButton} onClick={() => alert("Şablon başarıyla kaydedildi")}>
              <Save size={16} />
              Şablonu Kaydet
            </button>
            <button type="button" className="primary-btn" style={styles.saveButton} onClick={() => void saveRequirements()} disabled={saving}>
              {saving ? <Loader2 className="department-spin" size={16} /> : <Save size={16} />}
              {saving ? "Kaydediliyor..." : "Planlamayı Kaydet"}
            </button>
          </div>
        </div>

        <div style={styles.weeklyPlanCard}>
          <div style={styles.weeklyPlanHeader}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <h3 style={styles.weeklyPlanTitle}>Haftalık İhtiyaç Planı</h3>
              <span title="Her gün için ihtiyaç duyulan vardiya türlerini ve kişi sayılarını belirleyin. İhtiyaç miktarını günlere ve vardiyaya göre seçerek planı oluşturun.">
                <Info size={16} color="#64748b" style={{ cursor: "help" }} />
              </span>
            </div>
            <div style={styles.viewToggleGroup}>
              <button
                type="button"
                className={planView === "Haftalık" ? "view-toggle-btn-active" : "view-toggle-btn"}
                style={planView === "Haftalık" ? styles.viewToggleActive : styles.viewToggle}
                onClick={() => setPlanView("Haftalık")}
              >
                <CalendarDays size={15} />
                Haftalık
              </button>
              <button
                type="button"
                className={planView === "Tablo" ? "view-toggle-btn-active" : "view-toggle-btn"}
                style={planView === "Tablo" ? styles.viewToggleActive : styles.viewToggle}
                onClick={() => setPlanView("Tablo")}
              >
                <Table size={15} />
                Tablo
              </button>
              <button
                type="button"
                className={planView === "Özet" ? "view-toggle-btn-active" : "view-toggle-btn"}
                style={planView === "Özet" ? styles.viewToggleActive : styles.viewToggle}
                onClick={() => setPlanView("Özet")}
              >
                <Scan size={15} />
                Özet
              </button>
            </div>
          </div>

          {planView === "Haftalık" ? (
            <>
              <div
                style={{
                  ...styles.weeklyNeedMatrix,
                  gridTemplateRows: `78px repeat(${requirementRows.length}, minmax(72px, 1fr)) 70px`,
                }}
              >
                <div style={styles.weeklyNeedCorner} />
                {weekdays.map((day, index) => (
                  <div key={day.key} style={styles.weeklyNeedDayHeader}>
                    <strong>{day.label}</strong>
                    <span>{index + 5} Mayıs</span>
                  </div>
                ))}

                {requirementRows.map((shiftType) => {
                  const tone = getShiftTone(shiftType);
                  return (
                    <Fragment key={shiftType.id}>
                      <div style={styles.weeklyNeedRowLabel}>
                        <span style={{ ...styles.shiftDot, background: shiftType.color || tone.text }} />
                        <strong>{shiftType.name}</strong>
                      </div>
                      {weekdays.map((day) => {
                        const value = matrix[shiftType.id]?.[day.key] ?? 0;
                        return (
                          <div key={`${shiftType.id}-${day.key}`} style={styles.weeklyNeedCell}>
                            <div className="need-stepper-row" style={styles.needStepperRow}>
                              <button
                                type="button"
                                className="need-stepper-button"
                                style={styles.needStepperButton}
                                onClick={() => updateNeed(shiftType.id, day.key, value - 1)}
                                aria-label={`${shiftType.name} azalt`}
                              >
                                −
                              </button>
                              <input
                                className="need-stepper-input"
                                type="number"
                                min={0}
                                style={styles.needStepperInput}
                                value={value}
                                onChange={(event) => updateNeed(shiftType.id, day.key, Number(event.target.value))}
                                aria-label={`${shiftType.name} ${day.label} ihtiyacı`}
                              />
                              <button
                                type="button"
                                className="need-stepper-button"
                                style={styles.needStepperButton}
                                onClick={() => updateNeed(shiftType.id, day.key, value + 1)}
                                aria-label={`${shiftType.name} artır`}
                              >
                                +
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </Fragment>
                  );
                })}

                <div style={styles.weeklyNeedTotalLabel}>Toplam</div>
                {weekdays.map((day) => {
                  const dayTotal = requirementRows.reduce((total, shiftType) => total + (matrix[shiftType.id]?.[day.key] ?? 0), 0);
                  return (
                    <div key={`${day.key}-total`} style={styles.weeklyNeedTotalCell}>
                      <strong>{dayTotal}</strong>
                    </div>
                  );
                })}
              </div>
              <footer style={styles.weeklyNeedFooter}>
                <span style={styles.weeklyNeedInfo}>
                  <Info size={15} />
                  Toplam ihtiyaç sayıları, aktif vardiya ihtiyaçlarınızın gün bazlı toplamını göstermektedir.
                </span>
                <span style={styles.weeklyNeedSaveMeta}>Son kaydetme: 12 Mayıs 2026 14:32</span>
                <span style={styles.weeklyNeedSaved}>
                  Kaydedildi
                  <Check size={14} />
                </span>
              </footer>
            </>
          ) : planView === "Tablo" ? (
            <div style={styles.matrixWrap}>
              <table style={styles.matrixTable}>
                <thead>
                  <tr>
                    <th style={styles.matrixHeader}>Vardiya Türü</th>
                    {weekdays.map((day) => (
                      <th key={day.key} style={{ ...styles.matrixHeader, textAlign: "center" }}>{day.short}</th>
                    ))}
                    <th style={{ ...styles.matrixHeader, textAlign: "center" }}>Toplam</th>
                  </tr>
                </thead>
                <tbody>
                  {requirementRows.map((shiftType) => {
                    const tone = getShiftTone(shiftType);
                    const weeklyTotal = weekdays.reduce((total, day) => total + (matrix[shiftType.id]?.[day.key] ?? 0), 0);
                    return (
                      <tr key={shiftType.id}>
                        <td style={styles.matrixCell}>
                          <div style={styles.matrixShiftInfo}>
                            <span style={{ ...styles.shiftDot, background: shiftType.color || tone.text }} />
                            {shiftType.name}
                          </div>
                        </td>
                        {weekdays.map((day) => {
                          const value = matrix[shiftType.id]?.[day.key] ?? 0;
                          return (
                            <td key={day.key} style={{ ...styles.matrixCell, textAlign: "center" }}>
                              <input
                                type="number"
                                min={0}
                                style={styles.matrixNeedInput}
                                value={value}
                                onChange={(e) => updateNeed(shiftType.id, day.key, Number(e.target.value))}
                              />
                            </td>
                          );
                        })}
                        <td style={{ ...styles.matrixCell, textAlign: "center", fontWeight: 800, color: "#3157e8" }}>
                          {weeklyTotal}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={styles.summaryWrap}>
              {requirementRows.map((shiftType) => {
                const tone = getShiftTone(shiftType);
                const weeklyTotal = weekdays.reduce((total, day) => total + (matrix[shiftType.id]?.[day.key] ?? 0), 0);
                return (
                  <div key={shiftType.id} style={styles.summaryItem}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ ...styles.shiftDotLarge, background: shiftType.color || tone.text }} />
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <strong style={{ fontSize: 14, color: "#0f172a" }}>{shiftType.name}</strong>
                        <span style={{ fontSize: 12, color: "#64748b" }}>{getShiftKind(shiftType)} vardiyası</span>
                      </div>
                    </div>
                    <div style={styles.summaryValueBox}>
                      <strong style={{ fontSize: 20, color: "#3157e8" }}>{weeklyTotal}</strong>
                      <span style={{ fontSize: 12, color: "#64748b" }}>kişi</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </section>
    );
  }

  if (activeTab === "Vardiya Dağılımı") {
    return (
      <section style={styles.tabPanel}>
        <PanelHeader
          title="Vardiya tipi dağılımı"
          text="Otomatik Liste ekranında tanımlanan vardiya tipleri burada da görüntülenir."
        />
        <div style={styles.shiftCards}>
          {shiftTypes.map((shiftType) => {
            const tone = getShiftTone(shiftType);
            const weeklyTotal = weekdays.reduce((total, day) => total + (matrix[shiftType.id]?.[day.key] ?? 0), 0);
            return (
              <article key={shiftType.id} style={{ ...styles.shiftDistributionCard, borderLeft: `4px solid ${shiftType.color}` }}>
                <div style={styles.shiftDistributionHeader}>
                  <span style={{ ...styles.shiftDotLarge, background: shiftType.color }} />
                  <div>
                    <strong>{shiftType.name}</strong>
                    <p>{formatTimeRange(shiftType)}</p>
                  </div>
                </div>
                <span style={{ ...styles.kindBadge, background: tone.bg, color: tone.text, border: `1px solid ${tone.border}` }}>
                  {getShiftKind(shiftType)}
                </span>
                <em>{weeklyTotal} haftalık ihtiyaç</em>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  if (activeTab === "Bayram İhtiyacı") {
    return (
      <section style={styles.tabPanel}>
        <PanelHeader
          title="Resmi ve dini bayram ihtiyacı"
          text="Özel günlerde korunacak minimum vardiya ihtiyacını belirleyin."
        />
        <div style={styles.holidayGrid}>
          {shiftTypes.map((shiftType) => {
            const tone = getShiftTone(shiftType);
            return (
              <article key={shiftType.id} style={styles.holidayCard}>
                <div>
                  <strong>{shiftType.name}</strong>
                  <span>{formatTimeRange(shiftType)}</span>
                </div>
                <span style={{ ...styles.kindBadge, background: tone.bg, color: tone.text, border: `1px solid ${tone.border}` }}>
                  {getShiftKind(shiftType)}
                </span>
                <input
                  type="number"
                  min={0}
                  style={styles.holidayInput}
                  value={holidayNeeds[shiftType.id] ?? 0}
                  onChange={(event) => updateHolidayNeed(shiftType.id, Number(event.target.value))}
                  aria-label={`${shiftType.name} bayram ihtiyacı`}
                />
              </article>
            );
          })}
        </div>
        <div style={styles.warningBox}>
          <AlertTriangle size={16} />
          <span>Bayram ihtiyacı için kalıcı backend alanı henüz yok. Bu bölüm UI akışını hazırlar; kalıcı kayıt için ayrı API eklenmelidir.</span>
        </div>
      </section>
    );
  }

  if (activeTab === "Belge Okuma") {
    return (
      <section style={styles.tabPanel}>
        <PanelHeader title="OCR ile aktarım" text="Liste, ihtiyaç planı ve personel bilgilerini belge üzerinden içeri alın." />
        <div style={styles.ocrPanel}>
          <div style={styles.uploadBoxLarge}>
            <UploadCloud size={34} />
            <strong>Belgeyi bu alana yükleyin</strong>
            <span>Excel, PDF veya görsel dosyası desteklenecek şekilde tasarlanmıştır.</span>
          </div>
          <div style={styles.ocrChecklist}>
            {["Liste satırlarını ayrıştır", "Vardiya tipleriyle eşleştir", "Birim ihtiyaçlarını öner", "Onay sonrası sisteme aktar"].map((item) => (
              <div key={item}>
                <Check size={15} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section style={styles.tabPanel}>
      <div style={styles.overviewGrid}>
        <MiniStat title="Birim Personeli" value="18" note="Aktif çalışan" icon={Users} />
        <MiniStat title="Haftalık İhtiyaç" value={sumMatrix(matrix, shiftTypes)} note="Toplam vardiya ihtiyacı" icon={ClipboardList} />
        <MiniStat title="Vardiya Tipleri" value={shiftTypes.length} note="Tanımlı tip" icon={CalendarDays} />
        <MiniStat title="Plan Uyumu" value="92%" note="Son dönem" icon={BarChart3} />
      </div>
      <DataTable headers={["Personel", "Ünvan", "Planlanan Vardiya", "Durum"]} rows={staffRows} />
    </section>
  );
}

function PanelHeader({ title, text }: { title: string; text: string }) {
  return (
    <div style={styles.panelHeader}>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  note,
  tone,
  bg,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  note: string;
  tone: string;
  bg: string;
}) {
  return (
    <article style={styles.metricCard}>
      <span style={{ ...styles.metricIcon, color: tone, background: bg }}>
        <Icon size={23} />
      </span>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
        <em>{note}</em>
      </div>
    </article>
  );
}

function MiniStat({ title, value, note, icon: Icon }: { title: string; value: React.ReactNode; note: string; icon: React.ElementType }) {
  return (
    <article style={styles.miniStat}>
      <span>
        <Icon size={20} />
      </span>
      <div>
        <p>{title}</p>
        <strong>{value}</strong>
        <em>{note}</em>
      </div>
    </article>
  );
}

function DataTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <table style={styles.tabTable}>
      <thead>
        <tr>
          {headers.map((header) => (
            <th key={header}>{header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.join("-")}>
            {row.map((cell, index) => (
              <td key={`${cell}-${index}`}>
                {index === row.length - 1 ? <span style={styles.statusPill}>{cell}</span> : cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Legend({ color, title, value }: { color: string; title: string; value: React.ReactNode }) {
  return (
    <div style={styles.legendRow}>
      <span style={{ background: color }} />
      <p>{title}</p>
      <strong>{value}</strong>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    padding: "16px 18px 16px 10px",
    background: "linear-gradient(135deg,#f8fbff,#f3f7ff)",
    color: "#101a36",
    boxSizing: "border-box",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: 14,
  },
  titleIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    background: "#eef2ff",
    color: "#4f46e5",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    margin: 0,
    fontSize: 26,
    fontWeight: 700,
    letterSpacing: "-0.035em",
  },
  subtitle: {
    margin: "7px 0 0",
    color: "#5f6d88",
    fontSize: 14,
    fontWeight: 600,
  },
  refreshButton: {
    height: 40,
    border: "1px solid #dbe5f6",
    borderRadius: 11,
    background: "#fff",
    color: "#3157e8",
    fontWeight: 700,
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    padding: "0 14px",
    cursor: "pointer",
  },
  refreshIconButton: {
    width: 40,
    height: 40,
    border: "1px solid #dbe5f6",
    borderRadius: 12,
    background: "#fff",
    color: "#3157e8",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    padding: 0,
  },
  controlCard: {
    display: "grid",
    gridTemplateColumns: "260px 1fr 330px",
    gap: 14,
    border: "1px solid #e0e7f3",
    borderRadius: 18,
    background: "rgba(255,255,255,.94)",
    padding: 16,
    marginBottom: 16,
    boxShadow: "0 16px 38px rgba(23,37,84,.06)",
    flexShrink: 0,
  },
  headerWrapper: {
    border: "1px solid #dfe7f4",
    borderRadius: 16,
    background: "rgba(255,255,255,.94)",
    marginBottom: 10,
    boxShadow: "0 14px 34px rgba(23,37,84,.05)",
    flexShrink: 0,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  departmentTopCard: {
    minHeight: 74,
    padding: "14px 18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 18,
  },
  headerDivider: {
    height: 1,
    background: "#dfe7f4",
    width: "100%",
  },
  pageTabBar: {
    height: 48,
    display: "grid",
    gridTemplateColumns: "repeat(5,1fr)",
    alignItems: "stretch",
  },
  dropdownMenu: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    marginTop: 4,
    background: "#fff",
    border: "1px solid #dbe5f6",
    borderRadius: 12,
    boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
    zIndex: 10,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
  dropdownItem: {
    padding: "10px 12px",
    background: "transparent",
    border: "none",
    textAlign: "left",
    fontSize: 13,
    color: "#172044",
    fontWeight: 600,
    cursor: "pointer",
    borderBottom: "1px solid #f1f5f9",
  },
  pageTab: {
    position: "relative",
    border: 0,
    background: "transparent",
    color: "#53617e",
    fontSize: 14,
    fontWeight: 700,
    cursor: "pointer",
  },
  pageTabActive: {
    position: "relative",
    border: 0,
    background: "linear-gradient(180deg,#ffffff,#fbfcff)",
    color: "#3157e8",
    fontSize: 14,
    fontWeight: 800,
    cursor: "pointer",
    boxShadow: "inset 0 -3px 0 #6d5df6",
  },
  searchField: {
    display: "flex",
    flexDirection: "column",
    gap: 7,
    fontSize: 12,
    fontWeight: 700,
    color: "#273653",
  },
  select: {
    height: 42,
    border: "1px solid #dbe5f6",
    borderRadius: 12,
    padding: "0 12px",
    background: "#fff",
    color: "#10204a",
    fontWeight: 700,
    outline: "none",
  },
  fakeInput: {
    height: 42,
    border: "1px solid #dbe5f6",
    borderRadius: 12,
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "0 12px",
    background: "#fff",
    color: "#8a96ad",
  },
  workingDaysBox: {
    border: "1px solid #e5ebf5",
    borderRadius: 14,
    padding: "10px 12px",
    background: "#f8fbff",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  dayPills: {
    display: "flex",
    gap: 6,
  },
  dayPill: {
    minWidth: 34,
    height: 28,
    borderRadius: 8,
    background: "#edf2f7",
    color: "#64748b",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 12,
    fontWeight: 800,
  },
  dayPillActive: {
    minWidth: 34,
    height: 28,
    borderRadius: 8,
    background: "#4f46e5",
    color: "#fff",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 12,
    fontWeight: 800,
    boxShadow: "0 10px 20px rgba(79,70,229,.18)",
  },
  successMessage: {
    marginBottom: 14,
    border: "1px solid #bbf7d0",
    borderRadius: 12,
    background: "#ecfdf5",
    color: "#047857",
    padding: "10px 14px",
    fontSize: 13,
    fontWeight: 700,
  },
  errorMessage: {
    marginBottom: 14,
    border: "1px solid #fecaca",
    borderRadius: 12,
    background: "#fff1f2",
    color: "#dc2626",
    padding: "10px 14px",
    fontSize: 13,
    fontWeight: 700,
  },
  metricsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4,1fr)",
    gap: 14,
    marginBottom: 16,
  },
  metricCard: {
    minHeight: 104,
    border: "1px solid #e0e7f3",
    borderRadius: 18,
    background: "#fff",
    padding: 18,
    display: "flex",
    alignItems: "center",
    gap: 16,
    boxShadow: "0 16px 38px rgba(23,37,84,.06)",
  },
  metricIcon: {
    width: 52,
    height: 52,
    borderRadius: 15,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  layout: {
    display: "grid",
    gridTemplateColumns: "1fr 330px",
    gap: 14,
    flex: 1,
    overflow: "hidden",
  },
  fullWidthContent: {
    minWidth: 0,
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  mainColumn: {
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    overflowY: "auto",
    paddingRight: 6,
  },
  sideColumn: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
    overflowY: "auto",
    paddingRight: 6,
  },
  departmentCard: {
    border: "1px solid #e0e7f3",
    borderRadius: 20,
    background: "#fff",
    overflow: "hidden",
    boxShadow: "0 16px 38px rgba(23,37,84,.07)",
  },
  departmentHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottom: "1px solid #e9eef7",
  },
  departmentTitle: {
    display: "flex",
    alignItems: "center",
    gap: 15,
  },
  heartIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    background: "#f1edff",
    color: "#6d5dfc",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  primarySmall: {
    height: 40,
    border: 0,
    borderRadius: 11,
    background: "#4f46e5",
    color: "#fff",
    fontWeight: 700,
    padding: "0 14px",
    cursor: "pointer",
    boxShadow: "0 14px 24px rgba(79,70,229,.2)",
  },
  tabBar: {
    display: "grid",
    gridTemplateColumns: "repeat(5,1fr)",
    padding: "0 18px",
    borderBottom: "1px solid #e9eef7",
  },
  tab: {
    height: 48,
    border: 0,
    background: "transparent",
    color: "#53617e",
    fontWeight: 700,
    cursor: "pointer",
  },
  activeTab: {
    height: 48,
    border: 0,
    background: "linear-gradient(180deg,#f8faff,#fff)",
    color: "#4f46e5",
    fontWeight: 700,
    borderBottom: "2px solid #4f46e5",
    cursor: "pointer",
  },
  loadingState: {
    minHeight: 340,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    color: "#64748b",
    fontWeight: 700,
  },
  tabPanel: {
    padding: 18,
  },
  panelHeader: {
    marginBottom: 14,
  },
  requirementPanel: {
    padding: "0 0 0 0",
    background: "transparent",
    display: "flex",
    flexDirection: "column",
    gap: 10,
    flex: 1,
    minHeight: 0,
    overflow: "hidden",
  },
  requirementToolbar: {
    border: "1px solid #dfe7f4",
    borderRadius: 16,
    background: "rgba(255,255,255,.96)",
    padding: "16px 18px",
    display: "grid",
    gridTemplateColumns: "minmax(260px, 1.05fr) minmax(190px, 0.72fr) minmax(220px, 0.78fr) minmax(280px, 1.15fr)",
    alignItems: "end",
    gap: 18,
    boxShadow: "0 14px 32px rgba(23,37,84,.05)",
    flexShrink: 0,
  },
  requirementField: {
    display: "flex",
    flexDirection: "column",
    gap: 7,
    color: "#263653",
    fontSize: 12,
    fontWeight: 800,
  },
  weekSelectButton: {
    height: 40,
    width: "100%",
    border: 0,
    borderLeft: "1px solid #e8eef8",
    borderRight: "1px solid #e8eef8",
    borderRadius: 0,
    background: "#fff",
    color: "#172044",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    padding: "0 12px",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
  },
  weekPickerGroup: {
    height: 40,
    display: "flex",
    alignItems: "stretch",
    border: "1px solid #dbe5f6",
    borderRadius: 12,
    background: "#fff",
    overflow: "hidden",
  },
  weekPickerNavLeft: {
    width: 40,
    border: 0,
    background: "#fff",
    color: "#64748b",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    padding: 0,
    flexShrink: 0,
  },
  weekPickerNavRight: {
    width: 40,
    border: 0,
    background: "#fff",
    color: "#64748b",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    padding: 0,
    flexShrink: 0,
  },
  selectLikeButton: {
    height: 40,
    border: "1px solid #dbe5f6",
    borderRadius: 12,
    background: "#fff",
    color: "#172044",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    padding: "0 13px",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
  },
  requirementSelect: {
    height: 40,
    border: "1px solid #dbe5f6",
    borderRadius: 12,
    background: "#fff",
    color: "#172044",
    padding: "0 13px",
    fontSize: 13,
    fontWeight: 700,
    outline: "none",
    cursor: "pointer",
  },
  weekStepper: {
    display: "flex",
    gap: 2,
  },
  weekNavButton: {
    width: 36,
    height: 40,
    border: "1px solid #dbe5f6",
    borderRadius: 12,
    background: "#fff",
    color: "#64748b",
    fontSize: 12,
    lineHeight: 1,
    cursor: "pointer",
    padding: 0,
  },
  requirementActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 10,
    width: "100%",
  },
  templateButton: {
    height: 40,
    border: "1px solid #b8c8ff",
    borderRadius: 12,
    background: "#fff",
    color: "#3157e8",
    fontSize: 13,
    fontWeight: 800,
    padding: "0 16px",
    cursor: "pointer",
    whiteSpace: "nowrap",
    minWidth: 160,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  weeklyPlanCard: {
    border: "1px solid #dfe7f4",
    borderRadius: 18,
    background: "#fff",
    padding: "18px 20px 14px",
    boxShadow: "0 14px 32px rgba(23,37,84,.05)",
    flex: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
  },
  weeklyPlanHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    marginBottom: 14,
  },
  weeklyPlanTitle: {
    margin: 0,
    fontSize: 18,
    fontWeight: 700,
    color: "#243754",
    letterSpacing: "-0.02em",
  },
  weeklyPlanDescription: {
    margin: "6px 0 0",
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    color: "#66748e",
    fontSize: 13,
    fontWeight: 600,
  },
  viewToggleGroup: {
    display: "flex",
    gap: 6,
    border: "1px solid #dfe7f4",
    borderRadius: 12,
    padding: 4,
    background: "#fff",
  },
  viewToggle: {
    height: 34,
    border: 0,
    borderRadius: 9,
    background: "transparent",
    color: "#596781",
    fontSize: 13,
    fontWeight: 700,
    padding: "0 12px",
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
    cursor: "pointer",
  },
  viewToggleActive: {
    height: 34,
    border: 0,
    borderRadius: 9,
    background: "#f0edff",
    color: "#4f46e5",
    fontSize: 13,
    fontWeight: 800,
    padding: "0 13px",
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
    cursor: "pointer",
  },
  weeklyNeedMatrix: {
    display: "grid",
    gridTemplateColumns: "112px repeat(7, minmax(108px, 1fr))",
    gridTemplateRows: "78px repeat(4, minmax(72px, 1fr)) 70px",
    border: "1px solid #e5ebf5",
    borderRadius: 14,
    overflow: "hidden",
    background: "#eef3fb",
    gap: 1,
    flex: 1,
    minHeight: 0,
  },
  weeklyNeedCorner: {
    background: "#ffffff",
  },
  weeklyNeedDayHeader: {
    display: "grid",
    placeItems: "center",
    alignContent: "center",
    gap: 7,
    background: "#ffffff",
    color: "#0f1b3d",
    textAlign: "center",
    fontSize: 13,
    fontWeight: 800,
  },
  weeklyNeedRowLabel: {
    minWidth: 0,
    display: "flex",
    alignItems: "center",
    gap: 9,
    background: "#ffffff",
    color: "#172044",
    padding: "0 14px",
    fontSize: 13,
    fontWeight: 800,
  },
  weeklyNeedCell: {
    display: "grid",
    placeItems: "center",
    background: "#ffffff",
    padding: 10,
  },
  weeklyNeedTotalLabel: {
    display: "grid",
    placeItems: "center",
    background: "#f1f0ff",
    color: "#3157e8",
    fontSize: 13,
    fontWeight: 900,
  },
  weeklyNeedTotalCell: {
    display: "grid",
    placeItems: "center",
    background: "#f1f0ff",
    color: "#3157e8",
    fontSize: 20,
    fontWeight: 900,
  },
  weeklyNeedFooter: {
    minHeight: 48,
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto auto",
    alignItems: "center",
    gap: 16,
    border: "1px solid #e5ebf5",
    borderTop: "none",
    borderRadius: "0 0 12px 12px",
    padding: "0 14px",
    color: "#66748e",
    fontSize: 12,
    fontWeight: 650,
  },
  weeklyNeedInfo: {
    minWidth: 0,
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
  },
  weeklyNeedSaveMeta: {
    whiteSpace: "nowrap",
  },
  weeklyNeedSaved: {
    height: 30,
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
    borderRadius: 999,
    background: "#dcfce7",
    color: "#16a34a",
    padding: "0 12px",
    fontSize: 12,
    fontWeight: 900,
    whiteSpace: "nowrap",
  },
  weekCardsGrid: {
    display: "flex",
    border: "1px solid #f1f5f9",
    borderRadius: 12,
    background: "#f1f5f9",
    gap: 1,
    overflow: "hidden",
    flex: 1,
    minHeight: 0,
  },
  dayNeedCard: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    background: "#fff",
    minWidth: 0,
    minHeight: 0,
  },
  dayNeedHeader: {
    textAlign: "center",
    padding: "10px 0",
    borderBottom: "1px solid #f1f5f9",
    display: "flex",
    flexDirection: "column",
    gap: 2,
  },
  dayNeedHeaderDay: {
    color: "#0f172a",
    fontWeight: 700,
    fontSize: 14,
  },
  dayNeedHeaderDate: {
    fontSize: 12,
    color: "#64748b",
  },
  dayNeedRows: {
    padding: "clamp(8px, 1vh, 12px)",
    display: "flex",
    flexDirection: "column",
    gap: "clamp(6px, 0.9vh, 8px)",
    flex: 1,
    justifyContent: "space-evenly",
    minHeight: 0,
  },
  needStepperRow: {
    width: "min(102px, 100%)",
    height: 40,
    border: "1px solid #e2e8f0",
    borderRadius: 8,
    background: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 9px",
  },
  needStepperLabel: {
    minWidth: 0,
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    color: "#334155",
    fontSize: 12,
    fontWeight: 600,
    overflow: "hidden",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
  },
  needStepperControl: {
    display: "flex",
    alignItems: "center",
    gap: 2,
    flexShrink: 0,
  },
  needStepperButton: {
    width: 22,
    height: 22,
    border: "1px solid transparent",
    borderRadius: 999,
    background: "transparent",
    color: "#64748b",
    fontSize: 14,
    fontWeight: 700,
    lineHeight: 1,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    padding: 0,
  },
  needStepperInput: {
    width: 26,
    border: 0,
    background: "transparent",
    color: "#0f172a",
    textAlign: "center",
    fontSize: 15,
    fontWeight: 900,
    outline: "none",
    padding: 0,
  },
  dayTotalBox: {
    marginTop: "auto",
    padding: "8px 0",
    borderRadius: 10,
    background: "#f0f5ff",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 2,
    margin: "8px 10px 10px 10px",
  },
  dayTotalLabel: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: 600,
  },
  dayTotalValue: {
    fontSize: 16,
    color: "#3157e8",
    fontWeight: 800,
  },
  shiftTypeOverview: {
    border: "1px solid #dfe7f4",
    borderRadius: 18,
    background: "#fff",
    padding: 18,
    boxShadow: "0 14px 32px rgba(23,37,84,.05)",
    flexShrink: 0,
  },
  shiftTypeOverviewHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sortButton: {
    border: 0,
    background: "transparent",
    color: "#7a879d",
    fontSize: 12,
    fontWeight: 800,
    cursor: "pointer",
  },
  shiftTypeOverviewGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4,minmax(0,1fr))",
    gap: 12,
    marginBottom: 16,
  },
  shiftTypeMiniCard: {
    border: "1px solid #e2e8f0",
    borderLeftWidth: 4,
    borderLeftStyle: "solid",
    borderRadius: 12,
    background: "#fff",
    padding: 16,
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  shiftTypeMiniCardContent: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },
  shiftTypeMiniCardTitle: {
    fontSize: 14,
    fontWeight: 700,
  },
  shiftTypeMiniCardSub: {
    fontSize: 12,
    color: "#64748b",
  },
  shiftTypeMiniCardTime: {
    fontSize: 12,
    fontWeight: 600,
    color: "#334155",
    marginTop: 2,
    marginBottom: 6,
  },
  shiftTypeMiniFooter: {
    display: "inline-flex",
    alignItems: "center",
    gap: 5,
    color: "#475569",
    fontSize: 13,
    fontWeight: 700,
  },
  shiftTypeEditButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    border: "1px solid #e2e8f0",
    background: "#fff",
    color: "#64748b",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  addShiftTypeButton: {
    height: 40,
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    background: "#fff",
    color: "#3157e8",
    fontSize: 13,
    fontWeight: 700,
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    padding: "0 16px",
    cursor: "pointer",
  },
  matrixWrap: {
    border: "1px solid #e5ebf5",
    borderRadius: 16,
    overflow: "auto",
  },
  matrixTable: {
    width: "100%",
    borderCollapse: "separate",
    borderSpacing: 0,
    minWidth: 860,
  },
  shiftInfo: {
    display: "grid",
    gridTemplateColumns: "12px minmax(160px,1fr) auto",
    gap: 10,
    alignItems: "center",
  },
  shiftDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
  },
  needInput: {
    width: 66,
    height: 34,
    border: "1px solid #dbe5f6",
    borderRadius: 10,
    textAlign: "center",
    fontWeight: 800,
    color: "#101a36",
    background: "#fff",
    outline: "none",
  },
  saveBar: {
    marginTop: 14,
    border: "1px solid #dbeafe",
    borderRadius: 14,
    background: "#eff6ff",
    color: "#3157e8",
    padding: 12,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    fontSize: 13,
    fontWeight: 700,
  },
  saveButton: {
    height: 40,
    border: 0,
    borderRadius: 11,
    background: "#3157e8",
    color: "#fff",
    fontSize: 13,
    fontWeight: 800,
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    padding: "0 16px",
    cursor: "pointer",
    whiteSpace: "nowrap",
    minWidth: 170,
    boxShadow: "0 14px 28px rgba(49,87,232,.22)",
  },
  shiftCards: {
    display: "grid",
    gridTemplateColumns: "repeat(3,minmax(0,1fr))",
    gap: 12,
  },
  shiftDistributionCard: {
    minHeight: 132,
    borderTop: "1px solid #e5ebf5",
    borderRight: "1px solid #e5ebf5",
    borderBottom: "1px solid #e5ebf5",
    borderLeft: "4px solid #4f46e5",
    borderRadius: 16,
    padding: 15,
    background: "#fff",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  shiftDistributionHeader: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  shiftDotLarge: {
    width: 13,
    height: 13,
    borderRadius: 999,
    flexShrink: 0,
  },
  kindBadge: {
    display: "inline-flex",
    alignSelf: "flex-start",
    border: "1px solid transparent",
    borderRadius: 999,
    padding: "5px 10px",
    fontSize: 12,
    fontWeight: 800,
  },
  holidayGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2,minmax(0,1fr))",
    gap: 12,
  },
  holidayCard: {
    border: "1px solid #e5ebf5",
    borderRadius: 16,
    background: "#fff",
    padding: 14,
    display: "grid",
    gridTemplateColumns: "1fr auto 80px",
    alignItems: "center",
    gap: 12,
  },
  holidayInput: {
    width: 76,
    height: 36,
    border: "1px solid #dbe5f6",
    borderRadius: 10,
    textAlign: "center",
    fontWeight: 800,
  },
  warningBox: {
    marginTop: 14,
    display: "flex",
    gap: 10,
    alignItems: "center",
    border: "1px solid #fed7aa",
    borderRadius: 14,
    background: "#fff7ed",
    color: "#c2410c",
    padding: 12,
    fontSize: 13,
    fontWeight: 700,
  },
  overviewGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4,1fr)",
    gap: 12,
    marginBottom: 14,
  },
  miniStat: {
    border: "1px solid #e5ebf5",
    borderRadius: 15,
    padding: 14,
    display: "flex",
    gap: 12,
    alignItems: "center",
    background: "#fff",
  },
  tabTable: {
    width: "100%",
    borderCollapse: "separate",
    borderSpacing: 0,
    overflow: "hidden",
    border: "1px solid #e5ebf5",
    borderRadius: 14,
    fontSize: 13,
  },
  statusPill: {
    display: "inline-flex",
    alignItems: "center",
    borderRadius: 999,
    padding: "5px 10px",
    background: "#eef2ff",
    color: "#4f46e5",
    fontWeight: 700,
  },
  ocrPanel: {
    display: "grid",
    gridTemplateColumns: "1fr 320px",
    gap: 16,
  },
  uploadBoxLarge: {
    minHeight: 220,
    border: "1px dashed #b9c8df",
    borderRadius: 18,
    background: "linear-gradient(180deg,#f8fbff,#ffffff)",
    color: "#4f46e5",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    gap: 9,
    padding: 20,
  },
  ocrChecklist: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  sideCard: {
    border: "1px solid #e0e7f3",
    borderRadius: 18,
    background: "#fff",
    padding: 20,
    boxShadow: "0 16px 38px rgba(23,37,84,.06)",
  },
  summaryDonut: {
    width: 122,
    height: 122,
    borderRadius: 999,
    margin: "12px auto 18px",
    background: "radial-gradient(circle,#fff 45%,transparent 46%),conic-gradient(#22c55e 0 66%,#7c3aed 66% 86%,#f97316 86% 100%)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  legendRow: {
    display: "grid",
    gridTemplateColumns: "10px 1fr auto",
    gap: 10,
    alignItems: "center",
    fontSize: 13,
    fontWeight: 700,
    marginTop: 10,
  },
  ocrHeader: {
    display: "flex",
    gap: 12,
    alignItems: "center",
    marginBottom: 14,
  },
  ocrIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    background: "#eef2ff",
    color: "#4f46e5",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  uploadBox: {
    minHeight: 132,
    border: "1px dashed #b9c8df",
    borderRadius: 16,
    background: "linear-gradient(180deg,#f8fbff,#ffffff)",
    color: "#4f46e5",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    gap: 8,
    padding: 16,
    marginBottom: 12,
  },
  ocrStep: {
    display: "flex",
    alignItems: "center",
    gap: 9,
    minHeight: 34,
    borderRadius: 10,
    color: "#334155",
    fontSize: 13,
    fontWeight: 700,
  },
  secondaryAction: {
    width: "100%",
    height: 40,
    marginTop: 12,
    border: 0,
    borderRadius: 12,
    background: "#4f46e5",
    color: "#fff",
    fontWeight: 700,
    boxShadow: "0 14px 26px rgba(79,70,229,.2)",
  },
  activityList: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  activityItem: {
    border: "1px solid #e5ebf5",
    borderRadius: 14,
    padding: 12,
    display: "flex",
    flexDirection: "column",
    gap: 5,
    background: "#fff",
  },
  emptyView: {
    minHeight: 200,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    color: "#64748b",
    fontSize: 14,
    fontWeight: 600,
    background: "#f8fafc",
    borderRadius: 12,
    border: "1px dashed #cbd5e1",
  },
  matrixHeader: {
    padding: "12px 16px",
    borderBottom: "1px solid #e2e8f0",
    textAlign: "left",
    fontSize: 13,
    fontWeight: 700,
    color: "#64748b",
    background: "#f8fafc",
  },
  matrixCell: {
    padding: "12px 16px",
    borderBottom: "1px solid #e2e8f0",
    fontSize: 13,
    color: "#334155",
    fontWeight: 600,
  },
  matrixShiftInfo: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  matrixNeedInput: {
    width: 44,
    height: 32,
    border: "1px solid #e2e8f0",
    borderRadius: 8,
    textAlign: "center",
    fontWeight: 700,
    color: "#0f172a",
    outline: "none",
  },
  summaryWrap: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
    gap: 16,
    padding: 16,
    background: "#f8fafc",
    borderRadius: 12,
    border: "1px solid #e2e8f0",
  },
  summaryItem: {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: 12,
    padding: 16,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  summaryValueBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
  },
};
