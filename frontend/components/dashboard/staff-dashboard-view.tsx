"use client";

import {
  ArrowRight,
  Bell,
  Bot,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardPlus,
  Clock3,
  FileText,
  Megaphone,
  MessageSquare,
  Moon,
  Search,
  TrendingUp,
  Umbrella,
} from "lucide-react";
import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import type { AuthUser } from "@/lib/auth";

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

const shiftStyles: Record<ShiftKind, { bg: string; text: string }> = {
  Gündüz: { bg: "#ecfdf3", text: "#078247" },
  Akşam: { bg: "#eef4ff", text: "#1554d1" },
  Gece: { bg: "#f2eafe", text: "#6d35d5" },
  Nöbet: { bg: "#f2eafe", text: "#6d35d5" },
  İzinli: { bg: "#fff7ed", text: "#ea580c" },
  Dinlenme: { bg: "#f8fafc", text: "#64748b" },
};

const requestTypeLabel: Record<string, string> = {
  leave: "Yıllık izin",
  unavailable: "Uygun değilim",
  preferred_off: "Tercihli izin",
};

const requestStatusLabel: Record<AvailabilityRequestRow["approvalStatus"], string> = {
  pending: "Beklemede",
  approved: "Onaylandı",
  rejected: "Reddedildi",
};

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

function formatWeekRange(startDate: Date) {
  const endDate = addDays(startDate, 6);
  const startMonth = startDate.toLocaleDateString("tr-TR", { month: "long" });
  const endMonth = endDate.toLocaleDateString("tr-TR", { month: "long" });

  if (startDate.getMonth() === endDate.getMonth()) {
    return `${startDate.getDate()} - ${endDate.getDate()} ${endMonth} ${endDate.getFullYear()}`;
  }

  return `${startDate.getDate()} ${startMonth} - ${endDate.getDate()} ${endMonth} ${endDate.getFullYear()}`;
}

function normalizeTime(value?: string | null) {
  return value ? value.slice(0, 5) : "";
}

function inferShiftKind(assignment?: AssignmentRow): ShiftKind {
  if (!assignment) return "Dinlenme";
  const label = assignment.shiftTypeName.toLocaleLowerCase("tr-TR");
  const start = normalizeTime(assignment.startTime);

  if (label.includes("izin")) return "İzinli";
  if (label.includes("nöbet") || label.includes("nobet")) return "Nöbet";
  if (label.includes("mesai") || label.includes("gündüz") || label.includes("gunduz")) return "Gündüz";
  if (label.includes("gece") || start >= "20:00" || start < "08:00") return "Gece";
  if (label.includes("akşam") || label.includes("aksam") || start >= "16:00") return "Akşam";
  return "Gündüz";
}

function formatAssignmentTime(assignment?: AssignmentRow) {
  if (!assignment) return "Dinlenme";
  const label = assignment.shiftTypeName.toLocaleLowerCase("tr-TR");
  if (label.includes("nöbet") || label.includes("nobet")) return "20:00 - 08:00";

  const start = normalizeTime(assignment.startTime) || "08:00";
  const end = normalizeTime(assignment.endTime) || "16:00";
  return `${start} - ${end}`;
}

function getAssignmentHours(assignment: AssignmentRow) {
  const start = normalizeTime(assignment.startTime);
  const end = normalizeTime(assignment.endTime);
  if (!start || !end) return inferShiftKind(assignment) === "Nöbet" ? 12 : 8;

  const [startHour, startMinute] = start.split(":").map(Number);
  const [endHour, endMinute] = end.split(":").map(Number);
  const startTotal = startHour * 60 + startMinute;
  let endTotal = endHour * 60 + endMinute;
  if (endTotal <= startTotal) endTotal += 24 * 60;
  return Math.max(1, Math.round((endTotal - startTotal) / 60));
}

function formatDisplayName(user: AuthUser | null) {
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim();
  return fullName || user?.username || "Ekip arkadaşı";
}

function formatShortDate(date: Date) {
  return date.toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
}

function formatRequestRange(request: AvailabilityRequestRow) {
  const start = new Date(request.startDate);
  const end = new Date(request.endDate);
  if (Number.isNaN(start.getTime())) return request.startDate;
  if (request.startDate === request.endDate || Number.isNaN(end.getTime())) {
    return start.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
  }

  return `${start.toLocaleDateString("tr-TR", { day: "numeric", month: "long" })} - ${end.toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })}`;
}

function StaffStatCard({
  icon,
  label,
  value,
  meta,
  accent,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  meta: string;
  accent: "blue" | "green" | "amber" | "purple";
}) {
  const palette = {
    blue: { bg: "#eef4ff", color: "#2654d8" },
    green: { bg: "#eafaf0", color: "#159447" },
    amber: { bg: "#fff3d8", color: "#d88400" },
    purple: { bg: "#f1e9ff", color: "#6d35d5" },
  }[accent];

  return (
    <article style={styles.statCard}>
      <span style={{ ...styles.statIcon, background: palette.bg, color: palette.color }}>{icon}</span>
      <div style={styles.statText}>
        <p style={styles.statLabel}>{label}</p>
        <strong style={styles.statValue}>{value}</strong>
        <span style={styles.statMeta}>{meta}</span>
      </div>
    </article>
  );
}

function StaffPanel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section style={styles.panel}>
      <div style={styles.panelHeader}>
        <h2 style={styles.panelTitle}>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function StaffDashboardView({
  user,
  assignments,
  requests,
  weekStart,
  weekDates,
  navigateSchedule,
}: {
  user: AuthUser | null;
  assignments: AssignmentRow[];
  requests: AvailabilityRequestRow[];
  weekStart: Date;
  weekDates: Date[];
  navigateSchedule: (direction: -1 | 1) => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const displayName = formatDisplayName(user);
  const firstName = displayName.split(" ")[0] || displayName;
  const normalizedName = displayName.toLocaleLowerCase("tr-TR");
  const staffAssignments = assignments
    .filter((assignment) => {
      if (user?.staffProfileId && assignment.staffProfileId === user.staffProfileId) return true;
      if (user?.staffProfileId && assignment.staffProfileId && assignment.staffProfileId !== user.staffProfileId) return false;
      return assignment.staffProfileName.toLocaleLowerCase("tr-TR").includes(normalizedName);
    })
    .sort((left, right) => left.assignmentDate.localeCompare(right.assignmentDate));
  const weekDateKeys = weekDates.map(toIsoDate);
  const todayKey = toIsoDate(new Date());
  const todaysShift = staffAssignments.find((assignment) => assignment.assignmentDate === todayKey) ?? staffAssignments[0];
  const upcomingShift = staffAssignments.find((assignment) => assignment.assignmentDate >= todayKey) ?? staffAssignments[0];
  const weeklyAssignments = staffAssignments.filter((assignment) => weekDateKeys.includes(assignment.assignmentDate));
  const weeklyHours = weeklyAssignments.reduce((sum, assignment) => sum + getAssignmentHours(assignment), 0);
  const relevantRequests = requests
    .filter((request) => request.approvalStatus !== "rejected")
    .filter((request) => request.staffProfileName.toLocaleLowerCase("tr-TR").includes(firstName.toLocaleLowerCase("tr-TR")))
    .slice(0, 3);
  const requestFallback: AvailabilityRequestRow[] = [
    {
      id: -1,
      staffProfileName: displayName,
      startDate: toIsoDate(addDays(new Date(), 3)),
      endDate: toIsoDate(addDays(new Date(), 3)),
      requestType: "leave",
      notes: "",
      approvalStatus: "approved",
      created_at: "",
    },
    {
      id: -2,
      staffProfileName: displayName,
      startDate: toIsoDate(addDays(new Date(), 5)),
      endDate: toIsoDate(addDays(new Date(), 5)),
      requestType: "unavailable",
      notes: "",
      approvalStatus: "pending",
      created_at: "",
    },
  ];
  const searchNeedle = searchQuery.trim().toLocaleLowerCase("tr-TR");
  const visibleRequests = relevantRequests.length > 0 ? relevantRequests : requestFallback;
  const filteredRequests = visibleRequests.filter((request) => {
    if (!searchNeedle) return true;
    return `${requestTypeLabel[request.requestType] || request.requestType} ${formatRequestRange(request)} ${requestStatusLabel[request.approvalStatus]}`
      .toLocaleLowerCase("tr-TR")
      .includes(searchNeedle);
  });
  const announcements = useMemo(
    () => [
      ["Grip Aşısı Uygulaması", "1 Haziran itibarıyla grip aşısı uygulaması başlayacaktır.", "28 Mayıs 2026"],
      ["Eğitim Programı", "Temel Yaşam Desteği eğitimi 2 Haziran'da gerçekleşecektir.", "27 Mayıs 2026"],
      ["Sistem Güncellemesi", "29 Mayıs Cuma 22:00 - 23:00 arasında güncelleme yapılacaktır.", "27 Mayıs 2026"],
    ],
    []
  );
  const filteredAnnouncements = announcements.filter(([title, copy, date]) => {
    if (!searchNeedle) return true;
    return `${title} ${copy} ${date}`.toLocaleLowerCase("tr-TR").includes(searchNeedle);
  });
  const usableLeaveDays = Math.max(0, 14 - relevantRequests.filter((request) => request.requestType === "leave").length);
  const performanceScore = weeklyAssignments.length > 0 ? 92 : 88;
  const scheduleCards = weekDates.map((date) => {
    const dateKey = toIsoDate(date);
    const assignment = staffAssignments.find((item) => item.assignmentDate === dateKey);
    const kind = inferShiftKind(assignment);
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;

    return {
      date,
      assignment,
      kind,
      style: assignment ? shiftStyles[kind] : { bg: isWeekend ? "#f8fafc" : "#f9fbff", text: "#64748b" },
    };
  });
  const quickActions = [
    { label: "Vardiya Talebi Oluştur", href: "/shift-market", icon: <ClipboardPlus size={18} /> },
    { label: "İzin Talebi Oluştur", href: "/calendar", icon: <Umbrella size={18} /> },
    { label: "Vardiya Takvimim", href: "/calendar", icon: <CalendarDays size={18} /> },
    { label: "Mesaj Gönder", href: "/dashboard/chat", icon: <MessageSquare size={18} /> },
    { label: "Duyuruları Gör", href: "#staff-announcements", icon: <Megaphone size={18} /> },
  ];

  return (
    <main className="staff-dashboard-shell" style={styles.shell}>
      <style jsx global>{`
        .staff-dashboard-layout {
          grid-template-columns: minmax(0, 1fr) 340px;
        }

        .staff-dashboard-stats {
          grid-template-columns: repeat(4, minmax(170px, 1fr));
        }

        .staff-dashboard-week {
          grid-template-columns: repeat(7, minmax(118px, 1fr));
        }

        .staff-dashboard-middle {
          grid-template-columns: 0.92fr 0.78fr 1.3fr;
        }

        .staff-dashboard-interactive {
          transition: transform 160ms ease, border-color 160ms ease, background 160ms ease, box-shadow 160ms ease, color 160ms ease;
        }

        .staff-dashboard-interactive:hover {
          transform: translateY(-2px);
          border-color: #cbd8f4 !important;
          box-shadow: 0 16px 30px rgba(37, 64, 140, 0.12) !important;
        }

        .staff-dashboard-interactive:active {
          transform: translateY(0) scale(0.985);
        }

        .staff-dashboard-soft-button:hover {
          background: #e6ecff !important;
          color: #243fd3 !important;
        }

        .staff-dashboard-search:focus-within {
          border-color: #93b4ff !important;
          box-shadow: 0 0 0 4px rgba(59, 91, 219, 0.1), 0 12px 26px rgba(25, 49, 111, 0.07) !important;
        }

        .staff-dashboard-donut {
          animation: staffDonutIn 780ms cubic-bezier(.2,.8,.2,1) both;
        }

        .staff-dashboard-score-circle {
          animation: staffScorePulse 920ms cubic-bezier(.2,.8,.2,1) both;
        }

        .staff-dashboard-progress-fill {
          transform-origin: left center;
          animation: staffProgressGrow 820ms cubic-bezier(.2,.8,.2,1) both;
        }

        .staff-dashboard-announcement-copy {
          font-size: 11px !important;
          line-height: 1.45 !important;
        }

        @keyframes staffDonutIn {
          from {
            opacity: 0;
            transform: scale(.88) rotate(-18deg);
            filter: saturate(.82);
          }
          to {
            opacity: 1;
            transform: scale(1) rotate(0deg);
            filter: saturate(1);
          }
        }

        @keyframes staffScorePulse {
          0% {
            opacity: 0;
            transform: scale(.86);
            box-shadow: inset 0 0 0 8px rgba(96,201,120,.24), 0 0 0 0 rgba(96,201,120,.18);
          }
          70% {
            opacity: 1;
            transform: scale(1.03);
            box-shadow: inset 0 0 0 8px rgba(96,201,120,.16), 0 0 0 12px rgba(96,201,120,.08);
          }
          100% {
            opacity: 1;
            transform: scale(1);
            box-shadow: inset 0 0 0 8px rgba(96,201,120,.12), 0 0 0 0 rgba(96,201,120,0);
          }
        }

        @keyframes staffProgressGrow {
          from {
            transform: scaleX(.08);
            opacity: .35;
          }
          to {
            transform: scaleX(1);
            opacity: 1;
          }
        }

        @media (max-width: 1320px) {
          .staff-dashboard-layout {
            grid-template-columns: 1fr !important;
          }

          .staff-dashboard-content,
          .staff-dashboard-rail {
            grid-template-rows: none !important;
          }
        }

        @media (max-width: 1040px) {
          .staff-dashboard-stats,
          .staff-dashboard-middle {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }

        @media (max-width: 760px) {
          .staff-dashboard-shell {
            padding: 16px !important;
          }

          .staff-dashboard-header,
          .staff-dashboard-stats,
          .staff-dashboard-middle {
            grid-template-columns: 1fr !important;
          }

          .staff-dashboard-week {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }
      `}</style>
      <div className="staff-dashboard-layout" style={styles.layout}>
        <div className="staff-dashboard-content" style={styles.content}>
          <header className="staff-dashboard-header" style={styles.header}>
            <div>
              <h1 style={styles.greeting}>Günaydın, {firstName}!</h1>
              <p style={styles.headerCopy}>Bugün vardiya planını, taleplerini ve performansını tek ekrandan takip edebilirsin.</p>
            </div>
            <div style={styles.headerActions}>
              <label className="staff-dashboard-search" style={styles.searchBox}>
                <Search size={18} />
                <input
                  style={styles.searchInput}
                  placeholder="Ara (vardiya, talep, duyuru...)"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
              </label>
              <button
                type="button"
                className="staff-dashboard-interactive"
                style={styles.iconButton}
                aria-label="Bildirimler"
                onClick={() => document.querySelector("#staff-announcements")?.scrollIntoView({ behavior: "smooth", block: "start" })}
              >
                <Bell size={18} />
                <span style={styles.notificationDot}>3</span>
              </button>
            </div>
          </header>

          <section className="staff-dashboard-stats" style={styles.statGrid}>
            <StaffStatCard
              icon={<CalendarDays size={18} />}
              label="Bugünkü Vardiyan"
              value={todaysShift ? formatAssignmentTime(todaysShift) : "Dinlenme"}
              meta={todaysShift?.departmentName || "Planlanmış vardiya yok"}
              accent="blue"
            />
            <StaffStatCard
              icon={<Clock3 size={18} />}
              label="Bu Hafta Toplam"
              value={`${weeklyHours} saat`}
              meta={`${weeklyAssignments.length} vardiya`}
              accent="purple"
            />
            <StaffStatCard icon={<Umbrella size={18} />} label="İzin Bakiyen" value={`${usableLeaveDays} gün`} meta="Yıllık izin" accent="amber" />
            <StaffStatCard icon={<TrendingUp size={18} />} label="Son 4 Hafta Skorun" value={`${performanceScore}%`} meta="Çok iyi" accent="green" />
          </section>

          <StaffPanel
            title="Haftalık Vardiya Takvimin"
            action={
              <div style={styles.weekControls}>
                <button type="button" className="staff-dashboard-interactive" style={styles.smallIconButton} onClick={() => navigateSchedule(-1)} aria-label="Önceki hafta">
                  <ChevronLeft size={17} />
                </button>
                <strong style={styles.weekRange}>{formatWeekRange(weekStart)}</strong>
                <button type="button" className="staff-dashboard-interactive" style={styles.smallIconButton} onClick={() => navigateSchedule(1)} aria-label="Sonraki hafta">
                  <ChevronRight size={17} />
                </button>
              </div>
            }
          >
            <div className="staff-dashboard-week" style={styles.weekGrid}>
              {scheduleCards.map((item) => (
                <article key={toIsoDate(item.date)} style={styles.dayCard}>
                  <p style={styles.dayName}>{item.date.toLocaleDateString("tr-TR", { weekday: "long" })}</p>
                  <span style={styles.dayDate}>{formatShortDate(item.date)}</span>
                  <div style={{ ...styles.shiftBlock, background: item.style.bg, color: item.style.text }}>
                    <strong style={styles.shiftTitle}>{item.assignment?.shiftTypeName || item.kind}</strong>
                    {item.assignment ? <span style={styles.shiftTime}>{formatAssignmentTime(item.assignment)}</span> : null}
                    <small style={styles.shiftDepartment}>{item.assignment?.departmentName || "Plan yok"}</small>
                  </div>
                </article>
              ))}
            </div>
            <div style={styles.scheduleNote}>
              <CheckCircle2 size={16} />
              <span>Vardiya değişikliği ve izin taleplerini takvim ekranından onaya gönderebilirsin.</span>
              <button type="button" className="staff-dashboard-soft-button" style={styles.linkButton} onClick={() => window.location.assign("/calendar")}>
                Vardiya Takvimime Git <ArrowRight size={15} />
              </button>
            </div>
          </StaffPanel>

          <section className="staff-dashboard-middle" style={styles.middleGrid}>
            <StaffPanel title="İzin Bakiyem">
              <div style={styles.leaveWrap}>
                <div className="staff-dashboard-donut" style={styles.donut}>
                  <strong>{usableLeaveDays}</strong>
                  <span>gün</span>
                </div>
                <div style={styles.legendList}>
                  <span><i style={{ ...styles.legendDot, background: "#4fc978" }} /> Kullanılabilir 14 gün</span>
                  <span><i style={{ ...styles.legendDot, background: "#ffb44a" }} /> Planlanan {relevantRequests.length} gün</span>
                  <span><i style={{ ...styles.legendDot, background: "#7c5cff" }} /> Kullanılan 9 gün</span>
                </div>
              </div>
            </StaffPanel>

            <StaffPanel title="Son Taleplerim" action={<button type="button" className="staff-dashboard-soft-button" style={styles.textAction} onClick={() => window.location.assign("/calendar")}>Tümünü Gör</button>}>
              <div style={styles.requestList}>
                {filteredRequests.length === 0 ? (
                  <div style={styles.emptyState}>Aramana uygun talep bulunamadı.</div>
                ) : filteredRequests.map((request) => (
                  <article key={request.id} style={styles.requestItem}>
                    <span style={styles.requestIcon}><FileText size={16} /></span>
                    <div style={styles.requestBody}>
                      <strong>{requestTypeLabel[request.requestType] || request.requestType}</strong>
                      <small>{formatRequestRange(request)}</small>
                    </div>
                    <span
                      style={{
                        ...styles.statusPill,
                        ...(request.approvalStatus === "approved"
                          ? styles.statusApproved
                          : request.approvalStatus === "pending"
                            ? styles.statusPending
                            : styles.statusRejected),
                      }}
                    >
                      {requestStatusLabel[request.approvalStatus]}
                    </span>
                  </article>
                ))}
              </div>
            </StaffPanel>

            <StaffPanel title="Performansım">
              <div style={styles.performanceGrid}>
                <div style={styles.performanceWrap}>
                  <div className="staff-dashboard-score-circle" style={styles.scoreCircle}>{performanceScore}%</div>
                  <div>
                    <strong style={styles.performanceTitle}>Genel Skor</strong>
                    <p style={styles.performanceCopy}>Çok iyi</p>
                  </div>
                </div>
                <div style={styles.performanceBars}>
                  {[
                    ["Zamanında Giriş", 98],
                    ["Vardiya Tamamlama", 96],
                    ["Hasta Memnuniyeti", 90],
                    ["Ekip İş Birliği", 86],
                  ].map(([label, value]) => (
                    <div key={String(label)} style={styles.progressRow}>
                      <span>{label}</span>
                      <strong>{value}%</strong>
                      <i
                        className="staff-dashboard-progress-fill"
                        style={{
                          gridColumn: "1 / -1",
                          display: "block",
                          height: 4,
                          width: `${value}%`,
                          borderRadius: 999,
                          background: Number(value) < 88 ? "#f59e0b" : "#60c978",
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </StaffPanel>
          </section>

          <StaffPanel title="Hızlı İşlemler">
            <div style={styles.quickGrid}>
              {quickActions.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  className="staff-dashboard-interactive staff-dashboard-soft-button"
                  style={styles.quickAction}
                  onClick={() => {
                    if (action.href.startsWith("#")) {
                      document.querySelector(action.href)?.scrollIntoView({ behavior: "smooth", block: "start" });
                      return;
                    }
                    window.location.assign(action.href);
                  }}
                >
                  <span>{action.icon}</span>
                  {action.label}
                </button>
              ))}
            </div>
          </StaffPanel>
        </div>

        <aside id="staff-announcements" className="staff-dashboard-rail" style={styles.rightRail}>
          <StaffPanel title="Duyurular">
            <div style={styles.announcementList}>
              {filteredAnnouncements.map(([title, copy, date]) => (
                <article key={title} style={styles.announcementItem}>
                  <span style={styles.announcementIcon}><Megaphone size={17} /></span>
                  <div>
                    <strong>{title}</strong>
                    <p className="staff-dashboard-announcement-copy">{copy}</p>
                    <small>{date}</small>
                  </div>
                </article>
              ))}
            </div>
          </StaffPanel>

          <StaffPanel title="Yaklaşan Vardiyan">
            <div style={styles.upcomingCard}>
              <span style={styles.moonIcon}><Moon size={26} /></span>
              <div>
                <strong>{upcomingShift?.shiftTypeName || "Dinlenme"}</strong>
                <p>{upcomingShift ? formatAssignmentTime(upcomingShift) : "Planlanmış vardiya yok"}</p>
                <small>{upcomingShift?.departmentName || "Takvim boş"}</small>
              </div>
              <span style={styles.upcomingDate}>{upcomingShift ? formatShortDate(new Date(upcomingShift.assignmentDate)) : "-"}</span>
            </div>
            <button type="button" className="staff-dashboard-interactive staff-dashboard-soft-button" style={styles.fullButton} onClick={() => window.location.assign("/calendar")}>Detayları Gör</button>
          </StaffPanel>

          <section style={styles.aiPanel}>
            <div style={styles.aiHeader}>
              <span style={styles.botAvatar}><Bot size={26} /></span>
              <div>
                <h2>AI Asistan</h2>
                <p>Çevrimiçi</p>
              </div>
            </div>
            <p style={styles.aiCopy}>Merhaba {firstName}! Vardiya planın ve taleplerin için sana yardımcı olabilirim.</p>
            {["Vardiya değişikliği talebi oluştur", "İzin bakiyemi hesapla", "Bu hafta vardiya istatistiklerim"].map((item) => (
              <button key={item} type="button" className="staff-dashboard-interactive" style={styles.aiAction} onClick={() => window.location.assign("/dashboard/chat")}>
                {item}
                <ArrowRight size={15} />
              </button>
            ))}
            <button type="button" className="staff-dashboard-interactive" style={styles.chatButton} onClick={() => window.location.assign("/dashboard/chat")}>
              Sohbete Başla <ArrowRight size={16} />
            </button>
          </section>
        </aside>
      </div>
    </main>
  );
}

const styles: Record<string, CSSProperties> = {
  shell: {
    height: "100%",
    overflow: "hidden",
    boxSizing: "border-box",
    padding: 16,
    background: "#f6f8ff",
    color: "#0b1540",
    fontFamily: "'Inter', 'Segoe UI', sans-serif",
  },
  layout: {
    display: "grid",
    gap: 14,
    alignItems: "stretch",
    height: "100%",
    minHeight: 0,
  },
  content: {
    display: "grid",
    gap: 14,
    minWidth: 0,
    minHeight: 0,
    gridTemplateRows: "auto auto minmax(210px, 1fr) minmax(170px, 0.82fr) minmax(76px, auto)",
  },
  header: {
    display: "grid",
    gap: 14,
    gridTemplateColumns: "minmax(0, 1fr) minmax(320px, 430px)",
    alignItems: "center",
  },
  greeting: {
    margin: 0,
    fontSize: 26,
    lineHeight: 1.15,
    fontWeight: 900,
    letterSpacing: 0,
  },
  headerCopy: {
    margin: "8px 0 0",
    color: "#526180",
    fontSize: 14,
    fontWeight: 700,
  },
  headerActions: {
    display: "flex",
    gap: 12,
    justifyContent: "flex-end",
    minWidth: 0,
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    flex: 1,
    minWidth: 0,
    height: 48,
    padding: "0 14px",
    border: "1px solid #dde5f5",
    borderRadius: 16,
    background: "#fff",
    color: "#50608a",
    boxShadow: "0 12px 26px rgba(25, 49, 111, 0.07)",
  },
  searchInput: {
    minWidth: 0,
    flex: 1,
    border: 0,
    outline: 0,
    background: "transparent",
    color: "#0b1540",
    fontSize: 13,
    fontWeight: 700,
  },
  iconButton: {
    position: "relative",
    display: "grid",
    placeItems: "center",
    width: 48,
    height: 48,
    border: "1px solid #dde5f5",
    borderRadius: 16,
    background: "#fff",
    color: "#2442a2",
    boxShadow: "0 12px 26px rgba(25, 49, 111, 0.07)",
    cursor: "pointer",
  },
  notificationDot: {
    position: "absolute",
    top: 8,
    right: 8,
    display: "grid",
    placeItems: "center",
    minWidth: 16,
    height: 16,
    borderRadius: 999,
    background: "#4f46e5",
    color: "#fff",
    fontSize: 10,
    fontWeight: 900,
  },
  statGrid: {
    display: "grid",
    gap: 10,
  },
  statCard: {
    display: "flex",
    gap: 14,
    alignItems: "center",
    minHeight: 92,
    padding: "14px 16px",
    border: "1px solid #e1e8f5",
    borderRadius: 14,
    background: "#fff",
    boxShadow: "0 14px 34px rgba(24, 50, 115, 0.08)",
  },
  statIcon: {
    display: "grid",
    placeItems: "center",
    width: 36,
    height: 36,
    borderRadius: 12,
    flexShrink: 0,
  },
  statText: {
    minWidth: 0,
  },
  statLabel: {
    margin: 0,
    color: "#53627f",
    fontSize: 12,
    fontWeight: 800,
  },
  statValue: {
    display: "block",
    marginTop: 8,
    color: "#0b1540",
    fontSize: 19,
    fontWeight: 950,
    overflowWrap: "anywhere",
  },
  statMeta: {
    display: "block",
    marginTop: 6,
    color: "#6b7894",
    fontSize: 12,
    fontWeight: 800,
  },
  panel: {
    minWidth: 0,
    minHeight: 0,
    height: "100%",
    overflow: "hidden",
    boxSizing: "border-box",
    padding: 14,
    border: "1px solid #e1e8f5",
    borderRadius: 16,
    background: "#fff",
    boxShadow: "0 16px 38px rgba(24, 50, 115, 0.08)",
  },
  panelHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 12,
  },
  panelTitle: {
    margin: 0,
    color: "#0b1540",
    fontSize: 16,
    fontWeight: 950,
    letterSpacing: 0,
  },
  weekControls: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  smallIconButton: {
    display: "grid",
    placeItems: "center",
    width: 32,
    height: 32,
    border: "1px solid #dfe6f4",
    borderRadius: 10,
    background: "#f8faff",
    color: "#2f49bd",
    cursor: "pointer",
  },
  weekRange: {
    minWidth: 160,
    textAlign: "center",
    fontSize: 14,
    fontWeight: 950,
  },
  weekGrid: {
    display: "grid",
    gap: 10,
  },
  dayCard: {
    minWidth: 0,
    display: "grid",
    gap: 8,
    padding: 10,
    borderRight: "1px solid #edf1f8",
  },
  dayName: {
    margin: 0,
    color: "#0d1742",
    fontSize: 12,
    fontWeight: 950,
    textAlign: "center",
    textTransform: "capitalize",
  },
  dayDate: {
    color: "#62708d",
    fontSize: 11,
    fontWeight: 800,
    textAlign: "center",
  },
  shiftBlock: {
    display: "grid",
    gap: 6,
    minHeight: 76,
    padding: 10,
    borderRadius: 10,
    overflow: "hidden",
  },
  shiftTitle: {
    fontSize: 13,
    fontWeight: 950,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  shiftTime: {
    color: "#1f2d50",
    fontSize: 12,
    fontWeight: 800,
  },
  shiftDepartment: {
    color: "#53627f",
    fontSize: 11,
    fontWeight: 800,
  },
  scheduleNote: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    minHeight: 48,
    marginTop: 16,
    padding: "12px 14px",
    border: "1px solid #e4ebf8",
    borderRadius: 14,
    background: "#fbfcff",
    color: "#526180",
    fontSize: 12,
    fontWeight: 800,
  },
  linkButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    marginLeft: "auto",
    border: 0,
    background: "transparent",
    color: "#304ee8",
    fontSize: 12,
    fontWeight: 950,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  middleGrid: {
    display: "grid",
    gap: 14,
  },
  leaveWrap: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 18,
    marginBottom: 18,
    minHeight: 130,
  },
  donut: {
    display: "grid",
    placeItems: "center",
    width: 126,
    height: 126,
    borderRadius: "50%",
    background: "conic-gradient(#4fc978 0 58%, #7c5cff 58% 82%, #ffb44a 82% 100%)",
    color: "#0b1540",
    boxShadow: "inset 0 0 0 22px #fff, 0 18px 34px rgba(79, 201, 120, 0.14)",
  },
  legendList: {
    display: "grid",
    gap: 10,
    color: "#53627f",
    fontSize: 12,
    fontWeight: 800,
  },
  legendDot: {
    display: "inline-block",
    width: 8,
    height: 8,
    borderRadius: 999,
    marginRight: 6,
  },
  fullButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: "100%",
    minHeight: 42,
    border: 0,
    borderRadius: 12,
    background: "#eef2ff",
    color: "#304ee8",
    fontSize: 12,
    fontWeight: 950,
    cursor: "pointer",
  },
  textAction: {
    border: 0,
    background: "transparent",
    color: "#304ee8",
    fontSize: 12,
    fontWeight: 950,
    cursor: "pointer",
  },
  requestList: {
    display: "grid",
    gap: 9,
  },
  requestItem: {
    display: "grid",
    gridTemplateColumns: "38px minmax(0, 1fr) auto",
    alignItems: "center",
    gap: 12,
  },
  requestIcon: {
    display: "grid",
    placeItems: "center",
    width: 38,
    height: 38,
    borderRadius: 12,
    background: "#fff1f2",
    color: "#e11d48",
  },
  requestBody: {
    display: "grid",
    gap: 4,
    minWidth: 0,
  },
  statusPill: {
    padding: "6px 9px",
    borderRadius: 999,
    fontSize: 10,
    fontWeight: 950,
    whiteSpace: "nowrap",
  },
  statusApproved: {
    background: "#dcfce7",
    color: "#16833f",
  },
  statusPending: {
    background: "#fff7ed",
    color: "#d97706",
  },
  statusRejected: {
    background: "#fee2e2",
    color: "#dc2626",
  },
  emptyState: {
    border: "1px dashed #dbe4f3",
    borderRadius: 12,
    padding: 12,
    background: "#f8faff",
    color: "#667391",
    fontSize: 12,
    fontWeight: 800,
    textAlign: "center",
  },
  performanceGrid: {
    display: "grid",
    gridTemplateColumns: "minmax(132px, 0.72fr) minmax(0, 1.28fr)",
    alignItems: "center",
    gap: 16,
    minHeight: 130,
  },
  performanceWrap: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 0,
  },
  performanceBars: {
    display: "grid",
    gap: 8,
    minWidth: 0,
  },
  scoreCircle: {
    display: "grid",
    placeItems: "center",
    width: 82,
    height: 82,
    borderRadius: "50%",
    border: "0",
    background: "radial-gradient(circle at center, #ffffff 54%, transparent 55%), conic-gradient(#60c978 0 92%, #e6f4ec 92% 100%)",
    color: "#159447",
    fontSize: 20,
    fontWeight: 950,
  },
  performanceTitle: {
    color: "#0b1540",
    fontSize: 14,
    fontWeight: 950,
  },
  performanceCopy: {
    margin: "6px 0 0",
    color: "#159447",
    fontSize: 13,
    fontWeight: 900,
  },
  progressRow: {
    position: "relative",
    display: "grid",
    gridTemplateColumns: "1fr auto",
    gap: 8,
    paddingBottom: 4,
    marginTop: 0,
    color: "#243152",
    fontSize: 11,
    fontWeight: 900,
  },
  quickGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
    gap: 10,
  },
  quickAction: {
    display: "grid",
    placeItems: "center",
    gap: 8,
    minHeight: 64,
    border: 0,
    borderRadius: 12,
    background: "#f7f9ff",
    color: "#1e2a4b",
    fontSize: 11,
    fontWeight: 900,
    cursor: "pointer",
  },
  rightRail: {
    display: "grid",
    gap: 12,
    minWidth: 0,
    minHeight: 0,
    height: "100%",
    alignContent: "stretch",
    gridTemplateRows: "minmax(185px, 1fr) minmax(130px, 0.68fr) minmax(220px, 1fr)",
  },
  announcementList: {
    display: "grid",
    gap: 12,
  },
  announcementItem: {
    display: "grid",
    gridTemplateColumns: "40px minmax(0, 1fr)",
    gap: 12,
    color: "#1e2a4b",
  },
  announcementIcon: {
    display: "grid",
    placeItems: "center",
    width: 40,
    height: 40,
    borderRadius: 14,
    background: "#eef4ff",
    color: "#304ee8",
  },
  upcomingCard: {
    display: "grid",
    gridTemplateColumns: "56px minmax(0, 1fr) auto",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  moonIcon: {
    display: "grid",
    placeItems: "center",
    width: 56,
    height: 56,
    borderRadius: 20,
    background: "#f1e9ff",
    color: "#6d35d5",
  },
  upcomingDate: {
    color: "#35456d",
    fontSize: 12,
    fontWeight: 950,
    textAlign: "right",
  },
  aiPanel: {
    padding: 18,
    border: "1px solid #dfe1ff",
    borderRadius: 16,
    background: "linear-gradient(145deg,#f7f7ff 0%,#ecebff 100%)",
    boxShadow: "0 18px 42px rgba(69, 56, 190, 0.14)",
  },
  aiHeader: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  botAvatar: {
    display: "grid",
    placeItems: "center",
    width: 54,
    height: 54,
    borderRadius: 20,
    background: "#0f1c44",
    color: "#91e7ff",
    boxShadow: "0 0 0 8px rgba(98, 92, 255, 0.14)",
  },
  aiCopy: {
    margin: "14px 0",
    color: "#34425f",
    fontSize: 12,
    fontWeight: 800,
    lineHeight: 1.5,
  },
  aiAction: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    minHeight: 38,
    marginTop: 8,
    padding: "0 12px",
    border: 0,
    borderRadius: 10,
    background: "rgba(255,255,255,0.86)",
    color: "#26375d",
    fontSize: 11,
    fontWeight: 900,
    cursor: "pointer",
  },
  chatButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: "100%",
    minHeight: 44,
    marginTop: 16,
    border: 0,
    borderRadius: 12,
    background: "#4338e8",
    color: "#fff",
    fontSize: 13,
    fontWeight: 950,
    cursor: "pointer",
    boxShadow: "0 14px 26px rgba(67, 56, 232, 0.22)",
  },
};
