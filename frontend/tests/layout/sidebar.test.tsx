import { render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

const storeMocks = vi.hoisted(() => ({
  sidebarCollapsed: false,
  toggleSidebar: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
}));

vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => <img {...props} />,
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("@/store/ui-store", () => ({
  useUiStore: (selector: (state: typeof storeMocks) => unknown) =>
    selector(storeMocks),
}));

import { Sidebar } from "@/components/layout/sidebar";

describe("Sidebar", () => {
  it("uses the MediPlan app navigation visual system", () => {
    render(
      <Sidebar
        user={{
          id: 1,
          username: "manager",
          firstName: "Mustafa",
          lastName: "Yönetici",
          email: "manager@example.com",
          isStaff: true,
          isSuperuser: true,
          canManageDepartment: true,
        }}
      />
    );

    expect(screen.getByTestId("mediplan-sidebar")).toHaveClass("mediplan-sidebar");
    expect(screen.getByText("MediPlan")).toBeInTheDocument();
    expect(screen.queryByText("Klinik operasyon paneli")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Dashboard/i })).toHaveClass("is-active");
    expect(screen.getByText("Operasyon")).toBeInTheDocument();
    expect(screen.getByText("Çalışma Alanı")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Raporlar/i })).not.toBeInTheDocument();
  });

  it("does not show the daily flow context card", () => {
    render(
      <Sidebar
        user={{
          id: 1,
          username: "manager",
          firstName: "Mustafa",
          lastName: "Yönetici",
          email: "manager@example.com",
          isStaff: true,
          isSuperuser: true,
          canManageDepartment: true,
        }}
      />
    );

    expect(screen.queryByText("Bugünkü akış")).not.toBeInTheDocument();
    expect(screen.queryByText("Vardiya ve ekip görünümü aktif")).not.toBeInTheDocument();
  });

  it("uses a larger brand name scale in the sidebar header", () => {
    const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");
    const brandNameRule = css.match(/\.mediplan-sidebar-brand-name\s*\{[^}]+}/)?.[0] ?? "";

    expect(brandNameRule).toContain("font-size: 24px");
  });

  it("renders the sidebar footer as a compact profile card above logout", () => {
    render(
      <Sidebar
        user={{
          id: 1,
          username: "manager",
          firstName: "Mustafa",
          lastName: "Yönetici",
          email: "manager@example.com",
          isStaff: true,
          isSuperuser: true,
          canManageDepartment: true,
        }}
      />
    );

    expect(screen.queryByText("Profilim")).not.toBeInTheDocument();
    expect(screen.queryByText("Ayarlar")).not.toBeInTheDocument();
    expect(screen.getByText(/Mustafa/)).toBeInTheDocument();
    expect(screen.getByText("Güvenli çıkış için tıklayın")).toBeInTheDocument();
  });

  it("defines the glass footer treatment classes", () => {
    const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");

    expect(css).toContain(".mediplan-sidebar-profile-card");
    expect(css).toContain(".mediplan-sidebar-avatar-status");
    expect(css).toContain(".mediplan-sidebar-logout-icon");
    expect(css).toContain(".mediplan-sidebar-logout-copy");
  });

  it("uses a smaller glass collapse control and removes the active left marker", () => {
    const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");
    const collapseButtonRule = css.match(/\.mediplan-sidebar-icon-button\s*\{[^}]+}/)?.[0] ?? "";

    expect(collapseButtonRule).toContain("width: 30px");
    expect(collapseButtonRule).toContain("height: 30px");
    expect(collapseButtonRule).toContain("border-radius: 9px");
    expect(css).not.toContain(".mediplan-sidebar-link.is-active::before");
  });

  it("removes sidebar icon boxes and uses larger medium-weight labels", () => {
    const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");
    const iconRule = css.match(/\.mediplan-sidebar-link-icon\s*\{[^}]+}/)?.[0] ?? "";
    const labelRule = css.match(/\.mediplan-sidebar-link-label\s*\{[^}]+}/)?.[0] ?? "";

    expect(iconRule).not.toContain("background:");
    expect(iconRule).not.toContain("border-radius:");
    expect(labelRule).toContain("font-size: 14px");
    expect(labelRule).toContain("font-weight: 700");
  });

  it("keeps the sidebar body compact against the reference composition", () => {
    const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");
    const sidebarRule = css.match(/\.mediplan-sidebar\s*\{[^}]+}/)?.[0] ?? "";
    const glowRule = css.match(/\.mediplan-sidebar-glow\s*\{[^}]+}/)?.[0] ?? "";
    const profileCardRule = css.match(/\.mediplan-sidebar-profile-card\s*\{[^}]+}/)?.[0] ?? "";
    const avatarRule = css.match(/\.mediplan-sidebar-avatar\s*\{[^}]+}/)?.[0] ?? "";
    const logoutRule = css.match(/\.mediplan-sidebar-logout\s*\{[^}]+}/)?.[0] ?? "";

    expect(sidebarRule).toContain("#2433d7");
    expect(glowRule).toContain("background-size: 34px 34px");
    expect(profileCardRule).toContain("padding: 11px 12px 12px");
    expect(profileCardRule).toContain("border-radius: 18px");
    expect(avatarRule).toContain("width: 44px");
    expect(logoutRule).toContain("min-height: 50px");
  });
});
