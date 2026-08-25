import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/ui/sidebar", async () => {
  const actual = await vi.importActual<typeof import("@/components/ui/sidebar")>(
    "@/components/ui/sidebar",
  );

  return {
    ...actual,
    SidebarTrigger: () => <button type="button">Generated sidebar trigger</button>,
  };
});

import Header from "@/components/shadcn-space/blocks/topbar-06/header";

describe("topbar-06 Header", () => {
  it("aligns the sidebar toggle and title on one brand-height row without subtitle", () => {
    const onToggleSidebar = vi.fn();

    render(
      <Header
        title="Admin Dashboard"
        subtitle="Vardiya kapasitesi ve ekip yogunlugunu izleyin."
        sidebarCollapsed={false}
        onToggleSidebar={onToggleSidebar}
      />,
    );

    const collapseButton = screen.getByRole("button", { name: "Sidebar daralt" });
    const heading = screen.getByRole("heading", { name: "Admin Dashboard" });

    expect(collapseButton).toHaveClass("rounded-none");
    expect(collapseButton).not.toHaveClass("border");
    expect(collapseButton.querySelector("svg")).toHaveClass("size-5");
    expect(heading).toHaveClass("font-semibold");
    expect(heading).toHaveClass("leading-none");
    expect(heading).not.toHaveClass("font-black");
    expect(heading.parentElement).toHaveClass("flex");
    expect(heading.parentElement).toHaveClass("items-center");
    expect(screen.queryByText("Vardiya kapasitesi ve ekip yogunlugunu izleyin.")).not.toBeInTheDocument();
    expect(screen.queryByAltText("logo")).not.toBeInTheDocument();
  });

  it("opens action menus inside opaque surfaces", async () => {
    render(
      <Header
        title="Admin Dashboard"
        subtitle="Vardiya kapasitesi ve ekip yogunlugunu izleyin."
        sidebarCollapsed={false}
        onToggleSidebar={vi.fn()}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Dil seçimi" }));

    expect(await screen.findByRole("menu")).toHaveClass("bg-white");
  });

  it("localizes the language menu for hospital operations", async () => {
    render(
      <Header
        title="Admin Dashboard"
        subtitle="Vardiya kapasitesi ve ekip yogunlugunu izleyin."
        sidebarCollapsed={false}
        onToggleSidebar={vi.fn()}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Dil seçimi" }));

    expect(await screen.findByText("Türkçe")).toBeInTheDocument();
    expect(screen.getByText("English")).toBeInTheDocument();
    expect(screen.queryByText("English (UK)")).not.toBeInTheDocument();
  });

  it("shows hospital scheduling notifications in Turkish", async () => {
    render(
      <Header
        title="Admin Dashboard"
        subtitle="Vardiya kapasitesi ve ekip yogunlugunu izleyin."
        sidebarCollapsed={false}
        onToggleSidebar={vi.fn()}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Bildirimler" }));

    expect(await screen.findByText("Bildirimler")).toBeInTheDocument();
    expect(screen.getByText("5 yeni")).toBeInTheDocument();
    expect(screen.getByText("Onay bekleyen izin talebi")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tüm bildirimleri gör" })).toBeInTheDocument();
    expect(screen.queryByText("Event Today")).not.toBeInTheDocument();
  });

  it("shows project-specific Turkish profile menu actions", async () => {
    render(
      <Header
        title="Admin Dashboard"
        subtitle="Vardiya kapasitesi ve ekip yogunlugunu izleyin."
        sidebarCollapsed={false}
        onToggleSidebar={vi.fn()}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Profil menüsü" }));

    expect(await screen.findByText("MediPlan Kullanıcısı")).toBeInTheDocument();
    expect(screen.getByText("Operasyon yöneticisi")).toBeInTheDocument();
    expect(screen.getByText("Profilim")).toBeInTheDocument();
    expect(screen.getByText("Nöbet tercihlerim")).toBeInTheDocument();
    expect(screen.getByText("Çıkış yap")).toBeInTheDocument();
    expect(screen.queryByText("My Subscription")).not.toBeInTheDocument();
  });

  it("renders page-level actions before the utility controls", () => {
    render(
      <Header
        title="Vardiya Yönetimi"
        sidebarCollapsed={false}
        onToggleSidebar={vi.fn()}
        actions={<button type="button">Yeni vardiya</button>}
      />,
    );

    expect(screen.getByRole("button", { name: "Yeni vardiya" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bildirimler" })).toBeInTheDocument();
  });
});
