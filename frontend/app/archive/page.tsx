"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type React from "react";
import {
  Archive,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eraser,
  FileArchive,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderPlus,
  Grid2X2,
  MoreVertical,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";

type StatItem = {
  label: string;
  value: string;
  note: string;
  icon: React.ComponentType<{ size?: number }>;
  tone: string;
  bg: string;
};

type DocumentItem = {
  name: string;
  description: string;
  type: "PDF" | "DOCX" | "XLSX" | "PPTX";
  folder: string;
  uploadedAt: string;
  uploadedAtValue: string;
  owner: string;
  size: string;
};

const stats: StatItem[] = [
  {
    label: "Toplam Belge",
    value: "342",
    note: "Tüm klasörlerdeki belge sayısı",
    icon: Folder,
    tone: "#3157d5",
    bg: "#edf3ff",
  },
  {
    label: "Klasör",
    value: "18",
    note: "Toplam klasör sayısı",
    icon: FileArchive,
    tone: "#15904f",
    bg: "#eaf8ef",
  },
  {
    label: "Bu Ay Yüklenen",
    value: "27",
    note: "Mayıs ayında yüklenen belgeler",
    icon: Upload,
    tone: "#0f766e",
    bg: "#e8f7f4",
  },
  {
    label: "Kullanım",
    value: "2.45 GB",
    note: "Toplam depolama kullanımı",
    icon: ShieldCheck,
    tone: "#7c3f1d",
    bg: "#fff1e7",
  },
];

const folders = [
  ["Tümü", "342"],
  ["İdari Evrak", "64"],
  ["Personel Evrakları", "98"],
  ["Sözleşmeler", "45"],
  ["Raporlar", "56"],
  ["Bildirimler", "28"],
  ["Finansal Belgeler", "23"],
  ["Eğitim Dokümanları", "16"],
  ["Diğer", "12"],
] as const;

const docs: DocumentItem[] = [
  {
    name: "Personel Sözleşmesi - Ahmet Soylu.pdf",
    description: "Ahmet Soylu'ya ait güncel sözleşme",
    type: "PDF",
    folder: "Sözleşmeler",
    uploadedAt: "13 Mayıs 2026 14:20",
    uploadedAtValue: "2026-05-13T14:20:00",
    owner: "Mustafa Bedir",
    size: "1.2 MB",
  },
  {
    name: "Vardiya Planlama Talimatı.docx",
    description: "Haftalık vardiya planlama talimatı",
    type: "DOCX",
    folder: "İdari Evrak",
    uploadedAt: "12 Mayıs 2026 09:15",
    uploadedAtValue: "2026-05-12T09:15:00",
    owner: "Mustafa Bedir",
    size: "245 KB",
  },
  {
    name: "Personel İzin Takip Tablosu.xlsx",
    description: "2026 yılı izin takip tablosu",
    type: "XLSX",
    folder: "Raporlar",
    uploadedAt: "10 Mayıs 2026 16:40",
    uploadedAtValue: "2026-05-10T16:40:00",
    owner: "Mustafa Bedir",
    size: "560 KB",
  },
  {
    name: "Oryantasyon Sunumu.pptx",
    description: "Yeni personel oryantasyon sunumu",
    type: "PPTX",
    folder: "Eğitim Dokümanları",
    uploadedAt: "09 Mayıs 2026 11:30",
    uploadedAtValue: "2026-05-09T11:30:00",
    owner: "Mustafa Bedir",
    size: "5.6 MB",
  },
  {
    name: "Maaş Bordrosu - Nisan 2026.pdf",
    description: "Nisan 2026 maaş bordrosu",
    type: "PDF",
    folder: "Finansal Belgeler",
    uploadedAt: "08 Mayıs 2026 10:05",
    uploadedAtValue: "2026-05-08T10:05:00",
    owner: "Mustafa Bedir",
    size: "1.8 MB",
  },
  {
    name: "KVKK Aydınlatma Metni.docx",
    description: "Kişisel verilerin korunması metni",
    type: "DOCX",
    folder: "İdari Evrak",
    uploadedAt: "07 Mayıs 2026 15:22",
    uploadedAtValue: "2026-05-07T15:22:00",
    owner: "Mustafa Bedir",
    size: "320 KB",
  },
  {
    name: "İş Sağlığı ve Güvenliği Prosedürü.pdf",
    description: "İSG prosedür ve talimatları",
    type: "PDF",
    folder: "Eğitim Dokümanları",
    uploadedAt: "06 Mayıs 2026 13:10",
    uploadedAtValue: "2026-05-06T13:10:00",
    owner: "Mustafa Bedir",
    size: "2.1 MB",
  },
  {
    name: "Personel Devam Çizelgesi.xlsx",
    description: "Aylık personel devam çizelgesi",
    type: "XLSX",
    folder: "Raporlar",
    uploadedAt: "05 Mayıs 2026 08:50",
    uploadedAtValue: "2026-05-05T08:50:00",
    owner: "Mustafa Bedir",
    size: "780 KB",
  },
];

const typeOptions = ["Tümü", "PDF", "DOCX", "XLSX", "PPTX"] as const;
const dateOptions = ["Tüm Tarihler", "Bu Hafta", "Bu Ay"] as const;
const sortOptions = ["Son Eklenen", "İlk Eklenen", "Belge Adı"] as const;
const pageSizeOptions = [5, 10, 20] as const;

type ArchiveDropdownProps = {
  id: string;
  label: string;
  options: readonly string[];
  value: string;
  isOpen: boolean;
  onOpenChange: (id: string | null) => void;
  onChange: (value: string) => void;
  compact?: boolean;
};

function typeStyle(type: DocumentItem["type"]) {
  if (type === "PDF") return { bg: "#fee2e2", color: "#dc2626", icon: FileText };
  if (type === "XLSX") return { bg: "#dcfce7", color: "#15803d", icon: FileSpreadsheet };
  if (type === "PPTX") return { bg: "#ffedd5", color: "#ea580c", icon: FileText };
  return { bg: "#dbeafe", color: "#2563eb", icon: FileText };
}

function isInsideDateRange(uploadedAtValue: string, range: (typeof dateOptions)[number]) {
  if (range === "Tüm Tarihler") return true;

  const uploadedAt = new Date(uploadedAtValue).getTime();
  const end = new Date("2026-05-14T23:59:59").getTime();
  const start =
    range === "Bu Hafta"
      ? new Date("2026-05-08T00:00:00").getTime()
      : new Date("2026-05-01T00:00:00").getTime();

  return uploadedAt >= start && uploadedAt <= end;
}

function ArchiveDropdown({
  id,
  label,
  options,
  value,
  isOpen,
  onOpenChange,
  onChange,
  compact,
}: ArchiveDropdownProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        onOpenChange(null);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen, onOpenChange]);

  return (
    <div
      ref={rootRef}
      style={{
        ...styles.dropdownField,
        ...(compact ? styles.dropdownFieldCompact : {}),
        ...(isOpen ? styles.dropdownFieldOpen : {}),
      }}
    >
      <span style={{ ...styles.fieldLabel, ...(compact ? styles.fieldLabelCompact : {}) }}>{label}</span>
      <button
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className="dropdown-trigger"
        onClick={() => onOpenChange(isOpen ? null : id)}
        style={{ ...styles.dropdownButton, ...(compact ? styles.dropdownButtonCompact : {}) }}
        type="button"
      >
        <span style={styles.dropdownValue}>{value}</span>
        <span
          className={isOpen ? "chevron chevron-button is-open" : "chevron chevron-button"}
          style={{ ...styles.chevronButton, ...(compact ? styles.chevronButtonCompact : {}) }}
        >
          <ChevronDown size={16} />
        </span>
      </button>
      {isOpen ? (
        <div aria-label={label} className="dropdown-menu is-open" role="listbox" style={styles.dropdownMenu}>
          {options.map((option) => {
            const isSelected = option === value;
            return (
              <button
                aria-selected={isSelected}
                className="dropdown-option"
                key={option}
                onClick={() => {
                  onChange(option);
                  onOpenChange(null);
                }}
              role="option"
              style={{ ...styles.dropdownOption, ...(isSelected ? styles.dropdownOptionActive : {}) }}
              type="button"
            >
              <span style={styles.dropdownOptionText}>{option}</span>
              {isSelected ? <Check size={14} /> : null}
            </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export default function ArchivePage() {
  const [activeFolder, setActiveFolder] = useState("Tümü");
  const [typeFilter, setTypeFilter] = useState<(typeof typeOptions)[number]>("Tümü");
  const [dateFilter, setDateFilter] = useState<(typeof dateOptions)[number]>("Tüm Tarihler");
  const [sortBy, setSortBy] = useState<(typeof sortOptions)[number]>("Son Eklenen");
  const [pageSize, setPageSize] = useState<(typeof pageSizeOptions)[number]>(10);
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<"table" | "compact">("table");
  const [selectedDoc, setSelectedDoc] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderNote, setNewFolderNote] = useState("");
  const [customFolders, setCustomFolders] = useState<Array<[string, string]>>([]);
  const [actionMenuDoc, setActionMenuDoc] = useState<string | null>(null);
  const [archiveNotice, setArchiveNotice] = useState<string | null>(null);

  const allFolders = useMemo(() => [...folders, ...customFolders], [customFolders]);

  const filteredDocs = useMemo(() => {
    return docs
      .filter((doc) => activeFolder === "Tümü" || doc.folder === activeFolder)
      .filter((doc) => typeFilter === "Tümü" || doc.type === typeFilter)
      .filter((doc) => isInsideDateRange(doc.uploadedAtValue, dateFilter))
      .sort((first, second) => {
        if (sortBy === "Belge Adı") {
          return first.name.localeCompare(second.name, "tr");
        }

        const firstDate = new Date(first.uploadedAtValue).getTime();
        const secondDate = new Date(second.uploadedAtValue).getTime();
        return sortBy === "Son Eklenen" ? secondDate - firstDate : firstDate - secondDate;
      });
  }, [activeFolder, dateFilter, sortBy, typeFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredDocs.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleDocs = filteredDocs.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const resetPage = () => setPage(1);

  const showNotice = (message: string) => {
    setArchiveNotice(message);
    window.setTimeout(() => setArchiveNotice(null), 2200);
  };

  const handleAddFolder = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const folderName = newFolderName.trim();
    if (!folderName) {
      showNotice("Klasör adı boş bırakılamaz.");
      return;
    }

    const exists = allFolders.some(([name]) => name.toLocaleLowerCase("tr") === folderName.toLocaleLowerCase("tr"));
    if (exists) {
      showNotice("Bu isimde bir klasör zaten var.");
      return;
    }

    setCustomFolders((items) => [...items, [folderName, "0"]]);
    setActiveFolder(folderName);
    setNewFolderName("");
    setNewFolderNote("");
    setIsFolderModalOpen(false);
    resetPage();
    showNotice(`${folderName} klasörü oluşturuldu.`);
  };

  const handleDownloadDoc = (doc: DocumentItem) => {
    const fileContent = `${doc.name}\n${doc.description}\nKlasör: ${doc.folder}\nYüklenme: ${doc.uploadedAt}`;
    const blob = new Blob([fileContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = doc.name.replace(/\.[^.]+$/, ".txt");
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setSelectedDoc(doc.name);
    setActionMenuDoc(null);
    showNotice(`${doc.name} indiriliyor.`);
  };

  const handleRowAction = (doc: DocumentItem, action: string) => {
    setSelectedDoc(doc.name);
    setActionMenuDoc(null);
    showNotice(`${doc.name} için ${action} işlemi hazırlandı.`);
  };

  return (
    <main style={styles.page}>
      <style jsx>{`
        .control,
        .dropdown-trigger,
        .dropdown-option,
        .action-menu-button,
        .action-button,
        .folder-item,
        .modal-icon-button,
        .modal-primary-button,
        .modal-secondary-button,
        .modal-input,
        .row-icon,
        .page-button {
          transition:
            transform 150ms ease,
            box-shadow 150ms ease,
            border-color 150ms ease,
            background 150ms ease,
            color 150ms ease;
        }

        .control:hover,
        .dropdown-trigger:hover,
        .action-menu-button:hover,
        .action-button:hover,
        .modal-icon-button:hover,
        .modal-primary-button:hover,
        .modal-secondary-button:hover,
        .row-icon:hover,
        .page-button:hover {
          border-color: #91b2ff;
          box-shadow: 0 12px 24px rgba(31, 65, 144, 0.12);
          transform: translateY(-1px);
        }

        .folder-item:hover {
          background: #edf4ff;
          color: #2454cc;
          transform: translateX(2px);
        }

        .control:focus,
        .dropdown-trigger:focus,
        .dropdown-option:focus,
        .action-menu-button:focus,
        .action-button:focus,
        .folder-item:focus,
        .modal-icon-button:focus,
        .modal-primary-button:focus,
        .modal-secondary-button:focus,
        .modal-input:focus,
        .row-icon:focus,
        .page-button:focus {
          outline: 3px solid rgba(49, 87, 213, 0.18);
          outline-offset: 2px;
        }

        .control:active,
        .dropdown-trigger:active,
        .dropdown-option:active,
        .action-menu-button:active,
        .action-button:active,
        .folder-item:active,
        .modal-icon-button:active,
        .modal-primary-button:active,
        .modal-secondary-button:active,
        .row-icon:active,
        .page-button:active {
          transform: translateY(1px) scale(0.98);
          box-shadow: 0 5px 12px rgba(31, 65, 144, 0.1);
        }

        .chevron {
          transition: transform 180ms ease, background 180ms ease, color 180ms ease;
        }

        .chevron.is-open {
          transform: rotate(180deg) scale(1.03);
          background: #3157d5;
          color: #ffffff;
          box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.24), 0 8px 14px rgba(49, 87, 213, 0.22);
        }

        .chevron-button:hover {
          background: #dfe9ff;
          transform: translateY(-1px);
        }

        .dropdown-menu.is-open {
          animation: dropdown-in 140ms ease both;
          overflow-y: auto;
        }

        @keyframes dropdown-in {
          from {
            opacity: 0;
            transform: translateY(-6px) scale(0.98);
          }

          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .dropdown-option:hover {
          background: #edf4ff;
          color: #2454cc;
          transform: translateX(2px);
        }

        .dropdown-option:active {
          background: #dfe9ff;
          transform: translateX(2px) scale(0.98);
        }

        .action-menu-button:hover {
          background: #edf4ff;
          color: #2454cc;
        }

        .modal-input:hover {
          border-color: #acc2ff;
          box-shadow: 0 10px 22px rgba(31, 65, 144, 0.08);
        }

        .archive-table th {
          padding: 15px 18px;
          text-align: left;
          background: #f8fbff;
          color: #65728f;
          font-size: 12px;
          font-weight: 800;
          border-bottom: 1px solid #e7edf7;
          white-space: nowrap;
        }

        .archive-table td {
          padding: 14px 18px;
          color: #172033;
          font-size: 13px;
          border-bottom: 1px solid #edf2f8;
          vertical-align: middle;
        }

        .archive-table tbody tr {
          cursor: pointer;
          transition: background 160ms ease, box-shadow 160ms ease;
        }

        .archive-table tbody tr:hover {
          background: #f8fbff;
          box-shadow: inset 3px 0 0 #3157d5;
        }

        .archive-table tbody tr.is-selected {
          background: #edf4ff;
          box-shadow: inset 3px 0 0 #3157d5;
        }

        @media (max-width: 1180px) {
          .stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }

          .content-grid {
            grid-template-columns: 1fr !important;
          }
        }

        @media (max-width: 760px) {
          .stats-grid,
          .toolbar,
          .footer {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      <section className="stats-grid" style={styles.statsGrid} aria-label="Arşiv özetleri">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.label} style={styles.statCard}>
              <span style={{ ...styles.statIcon, color: item.tone, background: item.bg }}>
                <Icon size={28} />
              </span>
              <div>
                <p style={styles.statLabel}>{item.label}</p>
                <strong style={styles.statValue}>{item.value}</strong>
                <p style={styles.statNote}>{item.note}</p>
              </div>
            </article>
          );
        })}
      </section>

      <section className="content-grid" style={styles.contentGrid}>
        <aside style={styles.leftRail}>
          <div style={styles.panel}>
            <div style={styles.panelHeader}>
              <h2 style={styles.panelTitle}>Klasörler</h2>
              <button
                aria-label="Yeni klasör"
                className="action-button"
                onClick={() => setIsFolderModalOpen(true)}
                style={styles.iconButton}
                type="button"
              >
                <FolderPlus size={18} />
              </button>
            </div>
            <div style={styles.folderList}>
              {allFolders.map(([name, count]) => {
                const isActive = activeFolder === name;
                return (
                  <button
                    aria-pressed={isActive}
                    className="folder-item"
                    key={name}
                    onClick={() => {
                      setActiveFolder(name);
                      resetPage();
                    }}
                    style={{ ...styles.folderItem, ...(isActive ? styles.folderItemActive : {}) }}
                    type="button"
                  >
                    <span style={styles.folderName}>
                      <Folder size={17} />
                      {name}
                    </span>
                    <span className="font-medium">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={styles.panel}>
            <h2 style={styles.sideTitle}>Depolama Kullanımı</h2>
            <div style={styles.storageRow}>
              <strong>2.45 GB</strong>
              <span>/ 10 GB</span>
              <em>%24.5</em>
            </div>
            <div style={styles.progress}>
              <span style={{ width: "24.5%" }} />
            </div>
            <button className="action-button" type="button" style={styles.softButton}>
              Detaylı Kullanım
            </button>
          </div>
        </aside>

        <section style={styles.tableCard}>
          <div className="toolbar" style={styles.toolbar}>
            <ArchiveDropdown
              id="type"
              isOpen={openDropdown === "type"}
              label="Belge Türü"
              onChange={(value) => {
                setTypeFilter(value as (typeof typeOptions)[number]);
                resetPage();
              }}
              onOpenChange={setOpenDropdown}
              options={typeOptions}
              value={typeFilter}
            />

            <ArchiveDropdown
              id="date"
              isOpen={openDropdown === "date"}
              label="Tarih Aralığı"
              onChange={(value) => {
                setDateFilter(value as (typeof dateOptions)[number]);
                resetPage();
              }}
              onOpenChange={setOpenDropdown}
              options={dateOptions}
              value={dateFilter}
            />

            <ArchiveDropdown
              id="sort"
              isOpen={openDropdown === "sort"}
              label="Sıralama"
              onChange={(value) => {
                setSortBy(value as (typeof sortOptions)[number]);
                resetPage();
              }}
              onOpenChange={setOpenDropdown}
              options={sortOptions}
              value={sortBy}
            />

            <button
              aria-pressed={viewMode === "compact"}
              className="action-button"
              onClick={() => setViewMode((mode) => (mode === "table" ? "compact" : "table"))}
              style={{ ...styles.viewButton, ...(viewMode === "compact" ? styles.viewButtonActive : {}) }}
              type="button"
            >
              <Grid2X2 size={16} />
              {viewMode === "table" ? "Sıkı Görünüm" : "Tablo Görünümü"}
            </button>
            <button
              aria-label="Filtreleri temizle"
              className="action-button"
              onClick={() => {
                setActiveFolder("Tümü");
                setTypeFilter("Tümü");
                setDateFilter("Tüm Tarihler");
                setSortBy("Son Eklenen");
                setPage(1);
              }}
              style={styles.clearIconButton}
              type="button"
            >
              <Eraser size={17} />
            </button>
          </div>

          <div style={styles.tableWrap}>
            <table className="archive-table" style={styles.table}>
              <thead>
                <tr>
                  <th>Belge Adı</th>
                  <th>Tür</th>
                  <th>Klasör</th>
                  <th>Yüklenme Tarihi</th>
                  <th>Boyut</th>
                  <th>İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {visibleDocs.map((doc) => {
                  const type = typeStyle(doc.type);
                  const Icon = type.icon;
                  const isSelected = selectedDoc === doc.name;
                  return (
                    <tr
                      className={isSelected ? "is-selected" : undefined}
                      key={doc.name}
                      onClick={() => {
                        setSelectedDoc(doc.name);
                        setActionMenuDoc(null);
                      }}
                    >
                      <td>
                        <div style={styles.docName}>
                          <span style={{ ...styles.docIcon, color: type.color, background: type.bg }}>
                            <Icon size={18} />
                          </span>
                          <div>
                            <strong>{doc.name}</strong>
                            {viewMode === "table" ? <p style={styles.rowNote}>{doc.description}</p> : null}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span style={{ ...styles.typeBadge, color: type.color, background: type.bg }}>
                          {doc.type}
                        </span>
                      </td>
                      <td>
                        <span style={styles.folderBadge}>{doc.folder}</span>
                      </td>
                      <td>
                        <strong>{doc.uploadedAt}</strong>
                        {viewMode === "table" ? <p style={styles.rowNote}>{doc.owner}</p> : null}
                      </td>
                      <td>{doc.size}</td>
                      <td>
                        <div style={styles.rowActions}>
                          <button
                            aria-label={`${doc.name} indir`}
                            className="row-icon"
                            onClick={(event) => {
                              event.stopPropagation();
                              handleDownloadDoc(doc);
                            }}
                            style={styles.rowIcon}
                            type="button"
                          >
                            <Download size={16} />
                          </button>
                          <button
                            aria-label={`${doc.name} seçenekleri`}
                            className="row-icon"
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelectedDoc(doc.name);
                              setActionMenuDoc((current) => (current === doc.name ? null : doc.name));
                            }}
                            style={styles.rowIcon}
                            type="button"
                          >
                            <MoreVertical size={16} />
                          </button>
                          {actionMenuDoc === doc.name ? (
                            <div style={styles.actionMenu} onClick={(event) => event.stopPropagation()}>
                              <button
                                className="action-menu-button"
                                onClick={() => handleRowAction(doc, "önizleme")}
                                style={styles.actionMenuButton}
                                type="button"
                              >
                                Önizle
                              </button>
                              <button
                                className="action-menu-button"
                                onClick={() => handleRowAction(doc, "paylaşım")}
                                style={styles.actionMenuButton}
                                type="button"
                              >
                                Paylaş
                              </button>
                              <button
                                className="action-menu-button"
                                onClick={() => handleRowAction(doc, "arşiv notu")}
                                style={styles.actionMenuButton}
                                type="button"
                              >
                                Not Ekle
                              </button>
                            </div>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {visibleDocs.length === 0 ? (
              <div style={styles.emptyState}>Seçili filtrelerle eşleşen belge bulunamadı.</div>
            ) : null}
          </div>

          <footer className="footer" style={styles.footer}>
            <span style={styles.footerInfo}>
              <Archive size={16} />
              {filteredDocs.length} belge görüntüleniyor
            </span>
            <span style={styles.footerPageText}>
              Sayfa {currentPage} / {pageCount}
            </span>
            <div style={styles.pages}>
              <button
                aria-label="Önceki sayfa"
                className="page-button"
                disabled={currentPage === 1}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                style={styles.pageButton}
                type="button"
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
                <button
                  aria-current={currentPage === pageNumber ? "page" : undefined}
                  className="page-button"
                  key={pageNumber}
                  onClick={() => setPage(pageNumber)}
                  style={{
                    ...styles.pageButton,
                    ...(currentPage === pageNumber ? styles.pageButtonActive : {}),
                  }}
                  type="button"
                >
                  {pageNumber}
                </button>
              ))}
              <button
                aria-label="Sonraki sayfa"
                className="page-button"
                disabled={currentPage === pageCount}
                onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
                style={styles.pageButton}
                type="button"
              >
                <ChevronRight size={16} />
              </button>
            </div>
            <ArchiveDropdown
              compact
              id="pageSize"
              isOpen={openDropdown === "pageSize"}
              label="Sayfa"
              onChange={(value) => {
                setPageSize(Number(value) as (typeof pageSizeOptions)[number]);
                setPage(1);
              }}
              onOpenChange={setOpenDropdown}
              options={pageSizeOptions.map((option) => `${option}`)}
              value={`${pageSize}`}
            />
          </footer>
        </section>
      </section>

      {isFolderModalOpen ? (
        <div
          style={styles.modalOverlay}
          onClick={() => setIsFolderModalOpen(false)}
          role="presentation"
        >
          <form style={styles.folderModal} onClick={(event) => event.stopPropagation()} onSubmit={handleAddFolder}>
            <div style={styles.modalHeader}>
              <span style={styles.modalIcon}>
                <FolderPlus size={22} />
              </span>
              <div>
                <h2 style={styles.modalTitle}>Yeni Klasör</h2>
                <p style={styles.modalSubtitle}>Arşiv belgelerini düzenlemek için yeni bir klasör oluşturun.</p>
              </div>
              <button
                aria-label="Kapat"
                className="modal-icon-button"
                onClick={() => setIsFolderModalOpen(false)}
                style={styles.modalCloseButton}
                type="button"
              >
                <X size={17} />
              </button>
            </div>

            <label style={styles.modalField}>
              <span>Klasör Adı</span>
              <input
                autoFocus
                className="modal-input"
                onChange={(event) => setNewFolderName(event.target.value)}
                placeholder="Örn. Klinik Protokoller"
                style={styles.modalInput}
                value={newFolderName}
              />
            </label>

            <label style={styles.modalField}>
              <span>Kısa Not</span>
              <textarea
                className="modal-input"
                onChange={(event) => setNewFolderNote(event.target.value)}
                placeholder="Bu klasörde tutulacak belgeler için kısa açıklama"
                rows={3}
                style={styles.modalTextarea}
                value={newFolderNote}
              />
            </label>

            <div style={styles.modalActions}>
              <button
                className="modal-secondary-button"
                onClick={() => setIsFolderModalOpen(false)}
                style={styles.modalSecondaryButton}
                type="button"
              >
                Vazgeç
              </button>
              <button className="modal-primary-button" style={styles.modalPrimaryButton} type="submit">
                Klasör Oluştur
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {archiveNotice ? <div style={styles.noticeToast}>{archiveNotice}</div> : null}
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    height: "100%",
    overflow: "auto",
    padding: 28,
    background: "linear-gradient(135deg,#f8fbff,#f3f7ff)",
    color: "#101a36",
    fontFamily: "'Inter','Segoe UI',sans-serif",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4,minmax(0,1fr))",
    gap: 16,
    marginBottom: 20,
  },
  statCard: {
    minHeight: 126,
    border: "1px solid #e0e7f3",
    borderRadius: 14,
    background: "rgba(255,255,255,.94)",
    display: "flex",
    alignItems: "center",
    gap: 18,
    padding: 22,
    boxShadow: "0 16px 34px rgba(23,37,84,.07)",
  },
  statIcon: {
    width: 58,
    height: 58,
    borderRadius: 14,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  statLabel: { margin: 0, fontSize: 13, color: "#6b7895", fontWeight: 700 },
  statValue: { display: "block", margin: "7px 0", fontSize: 28, fontWeight: 800 },
  statNote: { margin: 0, color: "#71809e", fontSize: 12, fontWeight: 650 },
  contentGrid: { display: "grid", gridTemplateColumns: "300px 1fr", gap: 18 },
  leftRail: { display: "flex", flexDirection: "column", gap: 14 },
  panel: {
    border: "1px solid #e0e7f3",
    borderRadius: 14,
    background: "rgba(255,255,255,.95)",
    padding: 18,
    boxShadow: "0 16px 34px rgba(23,37,84,.06)",
  },
  panelHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  panelTitle: { margin: 0, fontSize: 16, fontWeight: 800 },
  sideTitle: { margin: "0 0 18px", fontSize: 16, fontWeight: 800 },
  folderList: { display: "flex", flexDirection: "column", gap: 8 },
  folderItem: {
    minHeight: 42,
    border: "1px solid transparent",
    borderRadius: 10,
    background: "transparent",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    padding: "0 12px",
    color: "#172033",
    cursor: "pointer",
    fontWeight: 700,
    fontFamily: "inherit",
    textAlign: "left",
  },
  folderItemActive: { background: "#eaf1ff", border: "1px solid #bdd0ff", color: "#2454cc" },
  folderName: { display: "inline-flex", alignItems: "center", gap: 10, minWidth: 0 },
  iconButton: {
    width: 42,
    height: 42,
    border: "1px solid #dbe5f6",
    background: "#fff",
    borderRadius: 10,
    color: "#3157d5",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 20,
    fontWeight: 800,
    fontFamily: "inherit",
  },
  storageRow: { display: "flex", gap: 4, alignItems: "baseline", color: "#3157d5", fontSize: 13 },
  progress: {
    height: 8,
    borderRadius: 99,
    background: "#e8edfb",
    margin: "12px 0 22px",
    overflow: "hidden",
  },
  softButton: {
    width: "100%",
    height: 44,
    border: "1px solid #d9e4ff",
    borderRadius: 10,
    background: "#edf4ff",
    color: "#2454cc",
    fontWeight: 800,
    cursor: "pointer",
    fontFamily: "inherit",
  },
  tableCard: {
    border: "1px solid #e0e7f3",
    borderRadius: 14,
    background: "rgba(255,255,255,.96)",
    overflow: "visible",
    boxShadow: "0 16px 34px rgba(23,37,84,.07)",
  },
  toolbar: {
    position: "relative",
    zIndex: 50,
    display: "grid",
    gridTemplateColumns: "minmax(145px, 190px) minmax(145px, 190px) minmax(145px, 190px) 160px 44px",
    gap: 12,
    padding: 18,
    alignItems: "end",
  },
  fieldLabel: {
    color: "#65728f",
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: "0.02em",
    textTransform: "uppercase",
  },
  fieldLabelCompact: {
    display: "none",
  },
  dropdownField: {
    position: "relative",
    display: "grid",
    gap: 7,
    minWidth: 0,
    zIndex: 3,
  },
  dropdownFieldOpen: {
    zIndex: 80,
  },
  dropdownFieldCompact: {
    width: 126,
    justifySelf: "end",
    gap: 0,
  },
  dropdownButton: {
    width: "100%",
    height: 42,
    border: "1px solid #dbe5f6",
    background: "linear-gradient(180deg, #ffffff, #f8fbff)",
    borderRadius: 10,
    color: "#263b61",
    fontWeight: 800,
    cursor: "pointer",
    padding: "0 6px 0 12px",
    fontFamily: "inherit",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    boxShadow: "0 8px 18px rgba(15, 23, 42, 0.04)",
  },
  dropdownButtonCompact: {
    height: 32,
    padding: "0 5px 0 10px",
    fontSize: 12,
  },
  dropdownValue: {
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  chevronButton: {
    width: 30,
    height: 30,
    borderRadius: 8,
    background: "#edf4ff",
    color: "#3157d5",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  chevronButtonCompact: {
    width: 24,
    height: 24,
    borderRadius: 7,
  },
  dropdownMenu: {
    position: "absolute",
    top: "calc(100% + 4px)",
    left: 0,
    right: 0,
    maxHeight: 260,
    overflowY: "auto",
    border: "1px solid #dbe5f6",
    borderRadius: 12,
    background: "#ffffff",
    padding: 6,
    boxShadow: "0 18px 42px rgba(23, 37, 84, 0.16)",
    zIndex: 90,
  },
  dropdownOption: {
    width: "100%",
    minHeight: 34,
    border: "none",
    borderRadius: 8,
    background: "transparent",
    color: "#43536f",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    padding: "0 10px",
    textAlign: "left",
    fontFamily: "inherit",
    fontSize: 13,
    fontWeight: 800,
  },
  dropdownOptionActive: {
    background: "#eaf1ff",
    color: "#2454cc",
  },
  dropdownOptionText: {
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  viewButton: {
    height: 42,
    border: "1px solid #d9e4ff",
    borderRadius: 10,
    background: "#edf4ff",
    color: "#2454cc",
    fontWeight: 800,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    fontFamily: "inherit",
  },
  viewButtonActive: { background: "#3157d5", border: "1px solid #3157d5", color: "#fff" },
  clearIconButton: {
    width: 42,
    height: 42,
    border: "1px solid #dbe5f6",
    borderRadius: 10,
    background: "#fff",
    color: "#3157d5",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "inherit",
  },
  tableWrap: { position: "relative", zIndex: 1, overflow: "auto", minHeight: 130 },
  table: { width: "100%", borderCollapse: "collapse" },
  docName: { display: "flex", alignItems: "center", gap: 12, minWidth: 260 },
  docIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  typeBadge: { padding: "6px 10px", borderRadius: 999, fontSize: 12, fontWeight: 800 },
  folderBadge: { padding: "6px 10px", borderRadius: 8, background: "#f1f5f9", color: "#52617d", fontWeight: 800 },
  rowNote: { margin: "5px 0 0", color: "#6b7895", fontSize: 12, fontWeight: 650 },
  rowActions: { position: "relative", display: "flex", gap: 6 },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    border: "1px solid #dbe5f6",
    background: "#fff",
    color: "#3157d5",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  actionMenu: {
    position: "absolute",
    top: "calc(100% + 5px)",
    right: 0,
    zIndex: 40,
    width: 132,
    border: "1px solid #dbe5f6",
    borderRadius: 12,
    background: "#ffffff",
    padding: 6,
    boxShadow: "0 18px 38px rgba(23, 37, 84, 0.16)",
  },
  actionMenuButton: {
    width: "100%",
    minHeight: 32,
    border: "none",
    borderRadius: 8,
    background: "transparent",
    color: "#43536f",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    padding: "0 10px",
    textAlign: "left",
    fontFamily: "inherit",
    fontSize: 12,
    fontWeight: 800,
  },
  emptyState: {
    padding: 36,
    textAlign: "center",
    color: "#65728f",
    fontSize: 13,
    fontWeight: 800,
  },
  footer: {
    display: "grid",
    gridTemplateColumns: "1fr auto auto 140px",
    gap: 10,
    alignItems: "center",
    padding: "8px 14px",
    borderTop: "1px solid #e7edf7",
    color: "#52617d",
    fontWeight: 800,
  },
  footerInfo: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    minWidth: 0,
    color: "#52617d",
    fontSize: 13,
    fontWeight: 800,
  },
  footerPageText: {
    color: "#65728f",
    fontSize: 13,
    fontWeight: 800,
  },
  pages: { display: "flex", gap: 8, justifyContent: "center" },
  pageButton: {
    minWidth: 30,
    height: 30,
    borderRadius: 8,
    border: "1px solid #dbe5f6",
    background: "#fff",
    color: "#52617d",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 800,
  },
  pageButtonActive: { background: "#3157d5", border: "1px solid #3157d5", color: "#fff" },
  pageSizeField: { display: "grid", gap: 6 },
  pageSizeSelect: {
    width: "100%",
    height: 38,
    border: "1px solid #dbe5f6",
    background: "#fff",
    borderRadius: 10,
    color: "#263b61",
    fontWeight: 800,
    cursor: "pointer",
    padding: "0 10px",
    fontFamily: "inherit",
  },
  modalOverlay: {
    position: "fixed",
    inset: 0,
    zIndex: 120,
    display: "grid",
    placeItems: "center",
    padding: 24,
    background: "rgba(15, 23, 42, 0.34)",
    backdropFilter: "blur(10px)",
  },
  folderModal: {
    width: "min(460px, 100%)",
    border: "1px solid rgba(219, 229, 246, 0.95)",
    borderRadius: 16,
    background: "linear-gradient(180deg, #ffffff, #f8fbff)",
    padding: 18,
    boxShadow: "0 30px 80px rgba(15, 23, 42, 0.24)",
    color: "#101a36",
  },
  modalHeader: {
    display: "grid",
    gridTemplateColumns: "46px 1fr 36px",
    gap: 12,
    alignItems: "start",
    marginBottom: 18,
  },
  modalIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    background: "#edf4ff",
    color: "#3157d5",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: {
    margin: 0,
    color: "#101a36",
    fontSize: 18,
    fontWeight: 900,
  },
  modalSubtitle: {
    margin: "5px 0 0",
    color: "#65728f",
    fontSize: 12,
    fontWeight: 700,
    lineHeight: 1.45,
  },
  modalCloseButton: {
    width: 34,
    height: 34,
    border: "1px solid #dbe5f6",
    borderRadius: 9,
    background: "#ffffff",
    color: "#52617d",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  modalField: {
    display: "grid",
    gap: 8,
    marginBottom: 14,
    color: "#52617d",
    fontSize: 12,
    fontWeight: 900,
  },
  modalInput: {
    width: "100%",
    height: 42,
    border: "1px solid #dbe5f6",
    borderRadius: 11,
    background: "#ffffff",
    color: "#172033",
    padding: "0 12px",
    fontFamily: "inherit",
    fontSize: 13,
    fontWeight: 750,
    outline: "none",
  },
  modalTextarea: {
    width: "100%",
    resize: "vertical",
    minHeight: 82,
    border: "1px solid #dbe5f6",
    borderRadius: 11,
    background: "#ffffff",
    color: "#172033",
    padding: "11px 12px",
    fontFamily: "inherit",
    fontSize: 13,
    fontWeight: 750,
    outline: "none",
  },
  modalActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 18,
  },
  modalSecondaryButton: {
    height: 38,
    border: "1px solid #dbe5f6",
    borderRadius: 10,
    background: "#ffffff",
    color: "#52617d",
    cursor: "pointer",
    padding: "0 14px",
    fontFamily: "inherit",
    fontWeight: 850,
  },
  modalPrimaryButton: {
    height: 38,
    border: "1px solid #3157d5",
    borderRadius: 10,
    background: "#3157d5",
    color: "#ffffff",
    cursor: "pointer",
    padding: "0 16px",
    fontFamily: "inherit",
    fontWeight: 900,
    boxShadow: "0 12px 24px rgba(49, 87, 213, 0.22)",
  },
  noticeToast: {
    position: "fixed",
    right: 24,
    bottom: 24,
    zIndex: 130,
    maxWidth: 360,
    border: "1px solid #c8d7ff",
    borderRadius: 12,
    background: "#ffffff",
    color: "#263b61",
    padding: "12px 14px",
    boxShadow: "0 18px 44px rgba(23, 37, 84, 0.16)",
    fontSize: 13,
    fontWeight: 850,
  },
};
