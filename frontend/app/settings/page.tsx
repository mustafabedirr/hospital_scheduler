"use client";

import type React from "react";
import { useState } from "react";
import {
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  DatabaseBackup,
  Globe2,
  HardDrive,
  HelpCircle,
  Info,
  Moon,
  Palette,
  Rocket,
  Save,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";

type SettingsTab = "general" | "notifications" | "security" | "backup" | "integrations";

const tabs = [
  { id: "general", label: "Genel Ayarlar", icon: Settings },
  { id: "notifications", label: "Bildirim Ayarları", icon: Bell },
  { id: "security", label: "Güvenlik", icon: ShieldCheck },
  { id: "backup", label: "Yedekleme", icon: DatabaseBackup },
  { id: "integrations", label: "Entegrasyonlar", icon: Globe2 },
] satisfies Array<{ id: SettingsTab; label: string; icon: React.ElementType }>;

const notificationOptions = [
  ["E-posta Bildirimleri", "Onay, vardiya ve sistem uyarıları e-posta ile gönderilsin."],
  ["Tarayıcı Bildirimleri", "Anlık panel bildirimleri tarayıcı üzerinden gösterilsin."],
  ["Vardiya Hatırlatmaları", "Yaklaşan vardiya ve nöbetler için hatırlatma oluşturulsun."],
  ["Haftalık Özet", "Her hafta çalışma planı ve analiz özeti gönderilsin."],
];

const securityOptions = [
  ["İki Faktörlü Doğrulama", "Yönetici hesapları için ek doğrulama kullanılsın."],
  ["Oturum Süresi", "Pasif oturumlar güvenlik için otomatik kapatılsın."],
  ["Rol Bazlı Erişim", "Yetkisiz kullanıcılar yönetim alanlarını görüntüleyemesin."],
];

const backupOptions = [
  ["Otomatik Yedekleme", "Sistem verileri günlük olarak güvenli alana yedeklensin."],
  ["Rapor Arşivi", "PDF ve Excel çıktıları arşiv alanında saklansın."],
  ["Geri Yükleme Noktası", "Kritik değişikliklerden önce geri yükleme noktası alınsın."],
];

const integrationOptions = [
  ["E-posta Servisi", "Bildirimler için kurumsal e-posta servisi bağlantısı."],
  ["Takvim Servisi", "Google / Outlook takvim senkronizasyonu."],
  ["Personel Sistemi", "Mevcut insan kaynakları sistemiyle veri aktarımı."],
];

const workingDays = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const colors = ["#4f46e5", "#a855f7", "#22c55e", "#f97316", "#e2e8f0"];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const [systemName, setSystemName] = useState("MediPlan Hastane Yönetim Sistemi");
  const [shiftStart, setShiftStart] = useState("08:00");
  const [weeklyHours, setWeeklyHours] = useState("45 saat");
  const [language, setLanguage] = useState("Türkçe");
  const [selectedDays, setSelectedDays] = useState(() => new Set(workingDays.slice(0, 5)));
  const [selectedColor, setSelectedColor] = useState(colors[0]);
  const [darkMode, setDarkMode] = useState(false);
  const [enabledNotifications, setEnabledNotifications] = useState(() => new Set(["E-posta Bildirimleri", "Vardiya Hatırlatmaları"]));
  const [enabledSecurity, setEnabledSecurity] = useState(() => new Set(["Rol Bazlı Erişim"]));
  const [enabledBackup, setEnabledBackup] = useState(() => new Set(["Otomatik Yedekleme"]));
  const [enabledIntegrations, setEnabledIntegrations] = useState(() => new Set(["E-posta Servisi"]));
  const [appearanceSaved, setAppearanceSaved] = useState(false);

  const toggleSetValue = (setter: React.Dispatch<React.SetStateAction<Set<string>>>, value: string) => {
    setter((current) => {
      const next = new Set(current);
      if (next.has(value)) {
        next.delete(value);
      } else {
        next.add(value);
      }
      return next;
    });
  };

  return (
    <main style={styles.page}>
      <style jsx global>{`
        .settings-tab,
        .settings-action,
        .settings-toggle,
        .settings-choice,
        .settings-color {
          transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease, background 180ms ease, color 180ms ease, opacity 180ms ease;
        }

        .settings-tab:hover {
          background: #f8faff !important;
          color: #3157e8 !important;
          transform: translateY(-1px);
        }

        .settings-tab:active,
        .settings-action:active,
        .settings-choice:active,
        .settings-color:active {
          transform: scale(0.97);
        }

        .settings-action:hover,
        .settings-choice:hover {
          border-color: #c7d2fe !important;
          box-shadow: 0 12px 26px rgba(49, 87, 232, 0.1);
        }

        .settings-toggle:hover {
          filter: brightness(0.98);
          box-shadow: 0 10px 22px rgba(15, 23, 42, 0.1);
        }

        .settings-save-icon:hover {
          border-color: #c7d2fe !important;
          background: #eef2ff !important;
          color: #3157e8 !important;
          transform: translateY(-1px);
          box-shadow: 0 12px 24px rgba(49, 87, 232, 0.14);
        }

        .settings-save-icon.is-saved:hover {
          border-color: #bbf7d0 !important;
          background: #12b981 !important;
          color: #fff !important;
          box-shadow: 0 12px 24px rgba(18, 185, 129, 0.18);
        }

        .settings-save-icon:active {
          transform: scale(0.93);
          box-shadow: none !important;
        }

        .settings-tooltip:hover > span {
          opacity: 1 !important;
          transform: translateY(0) !important;
          pointer-events: auto !important;
        }

        .settings-panel {
          animation: settingsPanelIn 260ms ease both;
        }

        @keyframes settingsPanelIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 1120px) {
          .settings-layout {
            grid-template-columns: 1fr !important;
            overflow-y: auto !important;
          }
        }

        @media (max-width: 760px) {
          .settings-tabs {
            grid-template-columns: 1fr !important;
          }

          .settings-setting-row {
            grid-template-columns: 40px minmax(0, 1fr) !important;
            align-items: flex-start !important;
          }

          .settings-setting-control {
            grid-column: 2 !important;
            justify-content: flex-start !important;
          }
        }
      `}</style>
      <nav className="settings-tabs" style={styles.tabs}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.label}
              type="button"
              className="settings-tab"
              style={{ ...styles.tab, ...(isActive ? styles.tabActive : {}) }}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={17} />
              {tab.label}
            </button>
          );
        })}
      </nav>

      <section className="settings-layout" style={styles.layout}>
        <div style={styles.mainColumn}>
          {activeTab === "general" ? (
            <div key="general" className="settings-panel" style={styles.generalPanel}>
              <section style={{ ...styles.card, ...styles.generalSettingsCard }}>
                <CardTitleWithTooltip
                  title="Genel Ayarlar"
                  tooltip="Sistem genelinde kullanılan temel ayarları düzenleyin."
                />
                <div style={styles.settingList}>
                  <SettingRow icon={HardDrive} tone="#4f46e5" bg="#eef2ff" title="Sistem Adı" text="Uygulama genelinde görüntülenecek sistem adını düzenleyin.">
                    <input style={{ ...styles.input, ...styles.controlSm }} value={systemName} onChange={(event) => setSystemName(event.target.value)} />
                  </SettingRow>
                  <SettingRow icon={Clock} tone="#16a34a" bg="#ecfdf3" title="Varsayılan Vardiya Başlangıcı" text="Vardiya programlarında varsayılan başlangıç saatini belirleyin.">
                    <input style={{ ...styles.inputCompact, ...styles.controlCompactSm }} type="time" value={shiftStart} onChange={(event) => setShiftStart(event.target.value)} />
                  </SettingRow>
                  <SettingRow icon={CalendarDays} tone="#f97316" bg="#fff7ed" title="Haftalık Çalışma Günleri" text="Varsayılan haftalık çalışma günlerini seçin.">
                    <div style={styles.dayGroupSm}>
                      {workingDays.map((day) => (
                        <button
                          key={day}
                          type="button"
                          className="settings-choice"
                          style={{ ...styles.day, ...styles.daySm, ...(selectedDays.has(day) ? styles.dayActive : {}) }}
                          onClick={() => toggleSetValue(setSelectedDays, day)}
                        >
                          {day}
                        </button>
                      ))}
                    </div>
                  </SettingRow>
                  <SettingRow icon={Clock} tone="#a855f7" bg="#f5edff" title="Haftalık Çalışma Saati" text="Personel için varsayılan haftalık çalışma saatini belirleyin.">
                    <select style={{ ...styles.inputCompact, ...styles.controlCompactSm }} value={weeklyHours} onChange={(event) => setWeeklyHours(event.target.value)}>
                      <option>40 saat</option>
                      <option>45 saat</option>
                      <option>48 saat</option>
                    </select>
                  </SettingRow>
                  <SettingRow icon={CalendarDays} tone="#ef4444" bg="#fff1f2" title="Tatil Günleri Takvimi" text="Resmi tatil günlerini ve özel günleri yönetin.">
                    <button type="button" className="settings-action" style={{ ...styles.outlineButton, ...styles.outlineButtonSm }}>Tatil Günlerini Yönet <ChevronRight size={15} /></button>
                  </SettingRow>
                </div>
              </section>

              <section style={{ ...styles.card, ...styles.appearanceSettingsCard }}>
                <CardTitleWithTooltip
                  title="Görünüm Ayarları"
                  tooltip="Uygulama görünümü ve tercihlerinizi özelleştirin."
                  action={
                    <button
                      type="button"
                      className={`settings-save-icon${appearanceSaved ? " is-saved" : ""}`}
                      style={{ ...styles.saveIconButton, ...styles.saveIconButtonSm, ...(appearanceSaved ? styles.saveIconButtonSuccess : {}) }}
                      onClick={() => setAppearanceSaved(true)}
                      aria-label="Görünüm ayarlarını kaydet"
                      title={appearanceSaved ? "Kaydedildi" : "Görünüm ayarlarını kaydet"}
                    >
                      {appearanceSaved ? <Check size={15} /> : <Save size={15} />}
                    </button>
                  }
                />
                <div style={styles.settingList}>
                  <SettingRow icon={Palette} tone="#4f46e5" bg="#eef2ff" title="Tema" text="Uygulama tema rengini seçin.">
                    <div style={styles.colorGroupSm}>
                      {colors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          className="settings-color"
                          style={{ ...styles.colorDot, ...styles.colorDotSm, background: color, ...(selectedColor === color ? styles.colorDotActive : {}) }}
                          onClick={() => {
                            setSelectedColor(color);
                            setAppearanceSaved(false);
                          }}
                          aria-label={`Tema rengi ${color}`}
                        >
                          {selectedColor === color ? "✓" : ""}
                        </button>
                      ))}
                    </div>
                  </SettingRow>
                  <SettingRow icon={Moon} tone="#64748b" bg="#f1f5f9" title="Koyu Mod" text="Koyu tema tercihini yönetin.">
                    <button
                      type="button"
                      className="settings-toggle"
                      style={{ ...styles.toggle, ...styles.toggleSm, ...(darkMode ? styles.toggleActive : {}) }}
                      onClick={() => {
                        setDarkMode((current) => !current);
                        setAppearanceSaved(false);
                      }}
                      aria-pressed={darkMode}
                    >
                      <span style={{ ...styles.toggleThumb, ...styles.toggleThumbSm, ...(darkMode ? styles.toggleThumbActive : {}) }} />
                    </button>
                  </SettingRow>
                  <SettingRow icon={Globe2} tone="#16a34a" bg="#ecfdf3" title="Dil" text="Uygulama dilini seçin.">
                    <select
                      style={{ ...styles.inputCompact, ...styles.controlCompactSm }}
                      value={language}
                      onChange={(event) => {
                        setLanguage(event.target.value);
                        setAppearanceSaved(false);
                      }}
                    >
                      <option>Türkçe</option>
                      <option>English</option>
                    </select>
                  </SettingRow>
                </div>
              </section>
            </div>
          ) : activeTab === "notifications" ? (
            <SettingsOptionPanel
              key="notifications"
              title="Bildirim Ayarları"
              text="Hangi olaylarda bildirim alınacağını ve bildirim kanallarını yönetin."
              icon={Bell}
              options={notificationOptions}
              enabled={enabledNotifications}
              onToggle={(value) => toggleSetValue(setEnabledNotifications, value)}
            />
          ) : activeTab === "security" ? (
            <SettingsOptionPanel
              key="security"
              title="Güvenlik"
              text="Oturum, doğrulama ve erişim davranışlarını yönetin."
              icon={ShieldCheck}
              options={securityOptions}
              enabled={enabledSecurity}
              onToggle={(value) => toggleSetValue(setEnabledSecurity, value)}
            />
          ) : activeTab === "backup" ? (
            <SettingsOptionPanel
              key="backup"
              title="Yedekleme"
              text="Veri yedekleme, arşivleme ve geri yükleme ayarlarını yönetin."
              icon={DatabaseBackup}
              options={backupOptions}
              enabled={enabledBackup}
              onToggle={(value) => toggleSetValue(setEnabledBackup, value)}
            />
          ) : (
            <SettingsOptionPanel
              key="integrations"
              title="Entegrasyonlar"
              text="Kurumsal servis bağlantılarını ve veri aktarım kanallarını yönetin."
              icon={Globe2}
              options={integrationOptions}
              enabled={enabledIntegrations}
              onToggle={(value) => toggleSetValue(setEnabledIntegrations, value)}
            />
          )}
        </div>

        <aside style={styles.sideColumn}>
          <section style={styles.card}>
            <h2 style={styles.cardTitle}>Sistem Bilgileri</h2>
            <InfoRow label="Sürüm" value="v2.4.1" />
            <InfoRow label="Son Güncelleme" value="10.05.2026 14:30" />
            <InfoRow label="Lisans Durumu" value="Aktif" success />
            <InfoRow label="Kullanıcı Lisansı" value="Limitsiz" />
            <button style={styles.wideOutline}><ShieldCheck size={16} />Sistem Lisansını Yönet <ChevronRight size={16} /></button>
          </section>

          <section style={styles.card}>
            <h2 style={styles.cardTitle}>Hızlı İşlemler</h2>
            {[
              { title: "Önbelleği Temizle", text: "Sistemdeki geçici verileri temizleyin.", icon: Rocket },
              { title: "Oturumları Yönet", text: "Aktif oturumları görüntüleyin ve yönetin.", icon: Users },
              { title: "Sistem Logları", text: "Sistem loglarını görüntüleyin.", icon: HardDrive },
              { title: "Destek Talebi Oluştur", text: "Teknik destek talebi oluşturun.", icon: HelpCircle },
            ].map((item) => {
              const Icon = item.icon;
              return (
              <button key={item.title} style={styles.actionCard}>
                <span style={styles.actionIcon}><Icon size={18} /></span>
                <span><strong>{item.title}</strong><em>{item.text}</em></span>
              </button>
              );
            })}
          </section>

          <section style={{ ...styles.card, ...styles.helpCard }}>
            <h2 style={styles.cardTitle}>Yardıma mı ihtiyacınız var?</h2>
            <p style={styles.cardText}>Ayarlar hakkında daha fazla bilgi için dokümantasyonu inceleyebilirsiniz.</p>
            <button style={styles.softButton}>Dokümantasyona Git <ChevronRight size={16} /></button>
          </section>
        </aside>
      </section>
    </main>
  );
}

function SettingRow({
  icon: Icon,
  tone,
  bg,
  title,
  text,
  children,
}: {
  icon: React.ElementType;
  tone: string;
  bg: string;
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <div className="settings-setting-row" style={styles.settingRow}>
      <span style={{ ...styles.settingIcon, color: tone, background: bg }}><Icon size={20} /></span>
      <div style={styles.settingMeta}>
        <strong style={styles.settingTitle}>{title}</strong>
        <span style={styles.settingText}>{text}</span>
      </div>
      <div className="settings-setting-control" style={styles.settingControl}>{children}</div>
    </div>
  );
}

function CardTitleWithTooltip({ title, tooltip, action }: { title: string; tooltip: string; action?: React.ReactNode }) {
  return (
    <div style={styles.cardTitleRow}>
      <div style={styles.cardTitleInfo}>
        <h2 style={styles.cardTitle}>{title}</h2>
        <span className="settings-tooltip" style={styles.tooltipWrap}>
          <Info size={14} />
          <span style={styles.tooltipBubble}>{tooltip}</span>
        </span>
      </div>
      {action}
    </div>
  );
}

function InfoRow({ label, value, success = false }: { label: string; value: string; success?: boolean }) {
  return (
    <div style={styles.infoRow}>
      <span>{label}</span>
      <strong style={success ? styles.successPill : undefined}>{value}</strong>
    </div>
  );
}

function SettingsOptionPanel({
  title,
  text,
  icon: Icon,
  options,
  enabled,
  onToggle,
}: {
  title: string;
  text: string;
  icon: React.ElementType;
  options: string[][];
  enabled: Set<string>;
  onToggle: (value: string) => void;
}) {
  return (
    <section className="settings-panel" style={styles.card}>
      <div style={styles.optionHeader}>
        <span style={styles.optionHeaderIcon}>
          <Icon size={21} />
        </span>
        <div>
          <h2 style={styles.cardTitle}>{title}</h2>
          <p style={{ ...styles.cardText, margin: "8px 0 0" }}>{text}</p>
        </div>
      </div>
      <div style={styles.optionGrid}>
        {options.map(([optionTitle, optionText]) => {
          const isEnabled = enabled.has(optionTitle);
          return (
            <button
              key={optionTitle}
              type="button"
              className="settings-choice"
              style={{ ...styles.optionCard, ...(isEnabled ? styles.optionCardActive : {}) }}
              onClick={() => onToggle(optionTitle)}
            >
              <span style={{ ...styles.optionStatus, ...(isEnabled ? styles.optionStatusActive : {}) }}>
                {isEnabled ? "✓" : ""}
              </span>
              <span style={styles.optionCopy}>
                <strong>{optionTitle}</strong>
                <em>{optionText}</em>
              </span>
            </button>
          );
        })}
      </div>
      <button type="button" className="settings-action" style={styles.primaryButton}>
        <CalendarDays size={17} />
        Ayarları Kaydet
      </button>
    </section>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { height: "100%", minHeight: 0, overflow: "hidden", padding: 16, background: "linear-gradient(135deg,#f8fbff,#f3f7ff)", color: "#101a36", display: "flex", flexDirection: "column", boxSizing: "border-box" },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 },
  title: { margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: "-0.035em" },
  subtitle: { margin: "8px 0 0", color: "#5f6d88", fontSize: 14, fontWeight: 600 },
  search: { width: 290, height: 44, border: "1px solid #dfe7f5", borderRadius: 12, background: "#fff", display: "flex", alignItems: "center", gap: 12, padding: "0 14px", color: "#71809e" },
  tabs: { display: "grid", gridTemplateColumns: "repeat(5,1fr)", background: "rgba(255,255,255,.9)", border: "1px solid #e4ebf7", borderRadius: 14, overflow: "hidden", marginBottom: 10, flexShrink: 0 },
  tab: { height: 46, borderTop: 0, borderRight: 0, borderBottom: "2px solid transparent", borderLeft: 0, background: "transparent", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, color: "#53617e", fontWeight: 700, cursor: "pointer" },
  tabActive: { color: "#4f46e5", background: "#f7f9ff", borderBottom: "2px solid #4f46e5" },
  layout: { display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(250px,300px)", gap: 10, flex: 1, minHeight: 0, overflow: "hidden" },
  mainColumn: { display: "flex", flexDirection: "column", gap: 10, minHeight: 0, overflow: "auto", paddingRight: 2 },
  sideColumn: { display: "flex", flexDirection: "column", gap: 10, minHeight: 0, overflow: "auto", paddingRight: 2 },
  generalPanel: { display: "flex", flexDirection: "column", gap: 10, flex: 1, minHeight: 0, overflow: "hidden" },
  card: { border: "1px solid #e0e7f3", borderRadius: 16, background: "rgba(255,255,255,.94)", padding: 14, boxShadow: "0 14px 34px rgba(23,37,84,.055)" },
  generalSettingsCard: { flex: "1.35 1 0", minHeight: 0, display: "flex", flexDirection: "column" },
  appearanceSettingsCard: { flex: "1 1 0", minHeight: 0, display: "flex", flexDirection: "column" },
  cardTitle: { margin: 0, fontSize: 17, fontWeight: 700, letterSpacing: "-0.02em" },
  cardTitleRow: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 10 },
  cardTitleInfo: { display: "flex", alignItems: "center", gap: 8, minWidth: 0 },
  tooltipWrap: { position: "relative", width: 24, height: 24, borderRadius: 999, background: "#eef2ff", color: "#4f46e5", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "help" },
  tooltipBubble: { position: "absolute", left: 30, top: "50%", transform: "translateY(-50%) translateY(4px)", width: 280, border: "1px solid #dfe7f4", borderRadius: 12, background: "#fff", color: "#52617c", padding: "9px 11px", fontSize: 12, fontWeight: 600, lineHeight: 1.45, boxShadow: "0 14px 34px rgba(23,37,84,.12)", opacity: 0, pointerEvents: "none", transition: "opacity 180ms ease, transform 180ms ease", zIndex: 10 },
  cardText: { margin: "8px 0 14px", color: "#64748b", fontSize: 14, fontWeight: 600 },
  settingList: { borderTop: "1px solid #edf2f7", flex: 1, minHeight: 0, display: "flex", flexDirection: "column" },
  settingRow: { display: "grid", gridTemplateColumns: "42px minmax(0,1fr) minmax(220px,320px)", gap: 10, alignItems: "center", padding: "9px 0", borderBottom: "1px solid #edf2f7", flex: 1, minHeight: 62 },
  settingIcon: { width: 36, height: 36, borderRadius: 11, display: "inline-flex", alignItems: "center", justifyContent: "center" },
  settingMeta: { display: "flex", flexDirection: "column", gap: 2 },
  settingTitle: { fontSize: 14, fontWeight: 700, color: "#14213f" },
  settingText: { marginTop: 0, fontSize: 12, lineHeight: 1.35, fontWeight: 600, color: "#74819a" },
  settingControl: { display: "flex", justifyContent: "flex-end", alignItems: "center" },
  input: { width: "100%", height: 40, border: "1px solid #dbe5f6", borderRadius: 10, padding: "0 13px", color: "#334155", fontWeight: 600 },
  inputCompact: { minWidth: 140, height: 40, border: "1px solid #dbe5f6", borderRadius: 10, padding: "0 13px", color: "#334155", fontWeight: 700, background: "#fff", outline: "none" },
  controlSm: { height: 36, padding: "0 12px", fontSize: 13 },
  controlCompactSm: { minWidth: 126, height: 36, padding: "0 12px", fontSize: 13 },
  field: { minWidth: 150, height: 42, border: "1px solid #dbe5f6", borderRadius: 10, display: "inline-flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px", color: "#334155", fontWeight: 700, background: "#fff" },
  dayGroup: { display: "flex", gap: 8 },
  dayGroupSm: { display: "flex", gap: 6 },
  day: { width: 42, height: 38, borderRadius: 9, border: 0, background: "#eef2f7", color: "#475569", fontWeight: 700 },
  daySm: { width: 38, height: 34, borderRadius: 8, fontSize: 12 },
  dayActive: { background: "#4f46e5", color: "#fff", boxShadow: "0 12px 24px rgba(79,70,229,.22)" },
  outlineButton: { height: 42, border: "1px solid #dbe5f6", borderRadius: 10, background: "#fff", color: "#4f46e5", fontWeight: 700, padding: "0 14px", display: "inline-flex", alignItems: "center", gap: 8 },
  outlineButtonSm: { height: 38, padding: "0 13px", gap: 7, fontSize: 13 },
  colorGroup: { display: "flex", gap: 14 },
  colorGroupSm: { display: "flex", gap: 12 },
  colorDot: { width: 38, height: 38, borderRadius: 999, border: "3px solid #fff", color: "#fff", fontWeight: 800, boxShadow: "0 12px 24px rgba(15,23,42,.12)" },
  colorDotSm: { width: 34, height: 34, fontSize: 12 },
  colorDotActive: { outline: "3px solid rgba(79,70,229,.22)", transform: "translateY(-1px)" },
  toggle: { width: 52, height: 30, border: 0, borderRadius: 999, background: "#cbd5e1", padding: 4, display: "flex", justifyContent: "flex-start", cursor: "pointer" },
  toggleSm: { width: 47, height: 27, padding: 3 },
  toggleActive: { background: "linear-gradient(135deg,#3157e8,#7c3aed)", justifyContent: "flex-end" },
  toggleThumb: { width: 22, height: 22, borderRadius: 999, background: "#fff", boxShadow: "0 6px 12px rgba(15,23,42,.16)", transition: "transform 180ms ease" },
  toggleThumbSm: { width: 21, height: 21 },
  toggleThumbActive: { transform: "translateX(0)" },
  saveIconButton: { width: 36, height: 36, border: "1px solid #dbe5f6", borderRadius: 11, background: "#fff", color: "#64748b", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0, flexShrink: 0 },
  saveIconButtonSm: { width: 32, height: 32, borderRadius: 10 },
  saveIconButtonSuccess: { border: "1px solid #bbf7d0", background: "#12b981", color: "#fff", boxShadow: "0 12px 24px rgba(18,185,129,.18)" },
  primaryButton: { marginTop: 14, height: 42, border: 0, borderRadius: 10, background: "#4f46e5", color: "#fff", fontWeight: 700, padding: "0 16px", display: "inline-flex", alignItems: "center", gap: 9, boxShadow: "0 16px 30px rgba(79,70,229,.24)" },
  infoRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "11px 0", color: "#58657f", fontSize: 13, fontWeight: 600 },
  successPill: { background: "#dcfce7", color: "#16a34a", padding: "5px 10px", borderRadius: 999 },
  wideOutline: { width: "100%", height: 44, border: "1px solid #dbe5f6", borderRadius: 10, background: "#fff", color: "#4f46e5", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px", marginTop: 12 },
  actionCard: { width: "100%", minHeight: 52, border: "1px solid #e5ebf5", borderRadius: 12, background: "#fff", display: "flex", alignItems: "center", gap: 10, padding: 9, marginTop: 7, textAlign: "left", cursor: "pointer" },
  actionIcon: { width: 34, height: 34, borderRadius: 10, background: "#eef2ff", color: "#4f46e5", display: "inline-flex", alignItems: "center", justifyContent: "center" },
  helpCard: { background: "linear-gradient(135deg,#f7f8ff,#eef4ff)" },
  softButton: { height: 40, border: 0, borderRadius: 10, background: "#fff", color: "#4f46e5", fontWeight: 700, padding: "0 14px", display: "inline-flex", alignItems: "center", gap: 8 },
  optionHeader: { display: "flex", alignItems: "center", gap: 12, marginBottom: 14 },
  optionHeaderIcon: { width: 42, height: 42, borderRadius: 13, background: "#eef2ff", color: "#4f46e5", display: "inline-flex", alignItems: "center", justifyContent: "center" },
  optionGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 10 },
  optionCard: { minHeight: 76, border: "1px solid #e4ebf7", borderRadius: 13, background: "#fff", padding: 12, display: "flex", alignItems: "flex-start", gap: 11, textAlign: "left", cursor: "pointer" },
  optionCardActive: { border: "1px solid #c7d2fe", background: "linear-gradient(135deg,#f8faff,#ffffff)", boxShadow: "0 14px 30px rgba(49,87,232,.08)" },
  optionStatus: { width: 23, height: 23, borderRadius: 999, border: "1px solid #cbd5e1", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, flexShrink: 0 },
  optionStatusActive: { border: "1px solid #4f46e5", background: "#4f46e5" },
  optionCopy: { display: "flex", flexDirection: "column", gap: 7, color: "#101a36" },
};
