"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FolderArchive,
  GitBranch,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MessageSquare,
  Settings,
  Sparkles,
  Store,
  Users,
} from "lucide-react";
import type { AuthUser } from "@/lib/auth";
import { useUiStore } from "@/store/ui-store";

const generalLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, managerOnly: false },
  { href: "/approvals", label: "Onaylar", icon: ClipboardCheck, managerOnly: false },
  { href: "/shifts", label: "Vardiyalar", icon: ListChecks, managerOnly: true },
  { href: "/staff", label: "Personel", icon: Users, managerOnly: true },
  { href: "/auto-schedule", label: "Otomatik Liste", icon: Sparkles, managerOnly: true },
  { href: "/shift-market", label: "Vardiya Pazarı", icon: Store, managerOnly: false },
  { href: "/analytics", label: "Analiz", icon: BarChart3, managerOnly: true },
];

const userLinks = [
  { href: "/dashboard/chat", label: "Kurumsal Chat", icon: MessageSquare, managerOnly: false },
  { href: "/calendar", label: "Takvim", icon: CalendarDays, managerOnly: false },
];

const managerProfileLinks = [
  { href: "/archive", label: "Arşiv / Evrak", icon: FolderArchive },
  { href: "/settings", label: "Ayarlar", icon: Settings },
  { href: "/department-control", label: "Birim Kontrolü", icon: GitBranch },
];

type SidebarProps = {
  onLogout?: () => void;
  isLoggingOut?: boolean;
  user?: AuthUser | null;
};

function roleLabel(user?: AuthUser | null) {
  if (!user) return "Personel";
  if (user.isSuperuser) return "Yönetici";
  if (user.canManageDepartment) return "Birim Yetkilisi";
  return "Personel";
}

function classNames(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function Sidebar({ onLogout, isLoggingOut = false, user = null }: SidebarProps) {
  const pathname = usePathname();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const hasManagerAccess = Boolean(user?.isSuperuser || user?.canManageDepartment);
  const visibleGeneralLinks = generalLinks.filter(
    (link) =>
      (!link.managerOnly || hasManagerAccess) &&
      !(!hasManagerAccess && link.href === "/approvals")
  );
  const visibleUserLinks = userLinks.filter(
    (link) => !link.managerOnly || hasManagerAccess
  );
  const displayName =
    `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim() ||
    user?.username ||
    "kullanıcı";
  const avatarLetter = (displayName[0] || "K").toUpperCase();
  const isActiveLink = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  const renderNavGroup = (
    label: string,
    links: typeof generalLinks
  ) => (
    <section className="mediplan-sidebar-group">
      {!collapsed ? <p className="mediplan-sidebar-group-label">{label}</p> : null}
      <nav className="mediplan-sidebar-nav" aria-label={label}>
        {links.map((link) => {
          const Icon = link.icon;
          const active = isActiveLink(link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={classNames(
                "mediplan-sidebar-link",
                active && "is-active",
                collapsed && "is-collapsed"
              )}
              aria-current={active ? "page" : undefined}
              title={collapsed ? link.label : undefined}
            >
              <span className="mediplan-sidebar-link-icon">
                <Icon size={19} />
              </span>
              {!collapsed ? <span className="mediplan-sidebar-link-label">{link.label}</span> : null}
            </Link>
          );
        })}
      </nav>
    </section>
  );

  return (
    <>
      <aside
        className={classNames("mediplan-sidebar", collapsed && "is-collapsed")}
        data-testid="mediplan-sidebar"
      >
        <div className="mediplan-sidebar-glow" aria-hidden="true" />

        <header className="mediplan-sidebar-header">
          <button
            type="button"
            onClick={collapsed ? toggleSidebar : undefined}
            className="mediplan-sidebar-brand"
            title={collapsed ? "Sidebar aç" : undefined}
            aria-label={collapsed ? "Sidebar aç" : "MediPlan"}
          >
            <span className="mediplan-sidebar-logo">
              <Image
                src="/icons/medishift-brand.png"
                alt="MediPlan"
                width={30}
                height={30}
                unoptimized
              />
            </span>
            {!collapsed ? (
              <span className="mediplan-sidebar-brand-copy">
                <span className="mediplan-sidebar-brand-name">MediPlan</span>
              </span>
            ) : null}
          </button>

          {!collapsed ? (
            <button
              type="button"
              onClick={toggleSidebar}
              className="mediplan-sidebar-icon-button"
              title="Sidebar daralt"
              aria-label="Sidebar daralt"
            >
              <ChevronLeft size={16} />
            </button>
          ) : null}
        </header>

        <div className="mediplan-sidebar-scroll">
          {renderNavGroup("Operasyon", visibleGeneralLinks)}
          {renderNavGroup("Çalışma Alanı", visibleUserLinks)}
        </div>

        <footer className="mediplan-sidebar-footer">
          <div className={classNames("mediplan-sidebar-profile-card", collapsed && "is-collapsed")}>
            <div
              role={hasManagerAccess ? "button" : undefined}
              tabIndex={hasManagerAccess ? 0 : undefined}
              onClick={() => {
                if (!collapsed && hasManagerAccess) {
                  setProfileMenuOpen((value) => !value);
                }
              }}
              onKeyDown={(event) => {
                if (!collapsed && hasManagerAccess && (event.key === "Enter" || event.key === " ")) {
                  event.preventDefault();
                  setProfileMenuOpen((value) => !value);
                }
              }}
              className={classNames(
                "mediplan-sidebar-profile",
                collapsed && "is-collapsed",
                hasManagerAccess && !collapsed && "is-clickable"
              )}
            >
              <span className="mediplan-sidebar-avatar-wrap">
                <span className="mediplan-sidebar-avatar">{avatarLetter}</span>
                {!collapsed ? <span className="mediplan-sidebar-avatar-status" aria-hidden="true" /> : null}
              </span>
              {!collapsed ? (
                <span className="mediplan-sidebar-profile-copy">
                  <span className="mediplan-sidebar-profile-name">{displayName}</span>
                  <span className="mediplan-sidebar-profile-role">{roleLabel(user)}</span>
                </span>
              ) : null}
              {!collapsed && hasManagerAccess ? (
                <ChevronRight
                  size={22}
                  className={classNames("mediplan-sidebar-profile-arrow", profileMenuOpen && "is-open")}
                />
              ) : null}
            </div>

          </div>

          <button
            type="button"
            onClick={onLogout}
            disabled={isLoggingOut}
            className={classNames("mediplan-sidebar-logout", collapsed && "is-collapsed")}
            title={collapsed ? "Çıkış Yap" : undefined}
          >
            <span className="mediplan-sidebar-logout-icon">
              <LogOut size={22} />
            </span>
            {!collapsed ? (
              <span className="mediplan-sidebar-logout-copy">
                <span>{isLoggingOut ? "Çıkış..." : "Çıkış Yap"}</span>
                <small>Güvenli çıkış için tıklayın</small>
              </span>
            ) : null}
          </button>
        </footer>
      </aside>

      {!collapsed && hasManagerAccess && profileMenuOpen ? (
        <div className="mediplan-sidebar-profile-menu">
          {managerProfileLinks.map((item) => {
            const Icon = item.icon;
            const active = isActiveLink(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setProfileMenuOpen(false)}
                className={classNames("mediplan-sidebar-profile-menu-item", active && "is-active")}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      ) : null}
    </>
  );
}
