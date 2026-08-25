import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({ login: vi.fn(), loading: false }),
}));

import LoginPage from "@/app/login/page";
import LegacyLoginPage from "@/app/login2/page";

describe("LoginPage", () => {
  it("login adresinde referans tasarima uygun tanitim paneli ve giris formunu sunar", async () => {
    const user = userEvent.setup();

    render(<LoginPage />);

    expect(screen.getByRole("main")).toHaveClass("min-h-[100dvh]", "overflow-x-hidden", "bg-[#f8faff]");
    expect(screen.getByRole("banner")).toBeVisible();
    expect(screen.getByRole("contentinfo")).toHaveClass("border-t", "bg-white/62", "backdrop-blur-xl");
    expect(screen.getByRole("navigation", { name: "Giriş alt bağlantıları" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Klasik giriş" })).toHaveAttribute("href", "/login2");
    expect(screen.getByRole("region", { name: "MediPlan giriş ekranı" })).toHaveClass(
      "grid",
      "min-h-[calc(100dvh-72px)]",
      "max-w-[1224px]",
      "lg:grid-cols-[minmax(500px,540px)_minmax(420px,490px)]",
      "lg:gap-12",
      "animate-[mediplanPageEnter_420ms_cubic-bezier(0.22,1,0.36,1)_both]",
    );
    expect(screen.getByTestId("login2-promo-panel")).toHaveClass("lg:max-h-[590px]", "lg:py-0");
    expect(screen.getByTestId("login2-promo-panel")).not.toHaveTextContent("MediPlan");
    expect(screen.getByTestId("login2-benefits-grid")).toHaveClass("mt-6", "gap-3.5");
    expect(screen.getByText("Akıllı Planlama").closest("article")).toHaveClass("min-h-[86px]", "p-[17px]");
    expect(screen.getByLabelText("Güven göstergeleri")).toHaveClass("mt-4", "py-[13px]", "text-[14px]");
    expect(screen.getByLabelText("Güven göstergeleri")).toHaveTextContent("Kesintisiz hizmet");
    expect(screen.getByLabelText("Güven göstergeleri")).not.toHaveTextContent("%99.9 kesintisiz hizmet");
    expect(
      screen.getByRole("heading", {
        name: "Akıllı vardiya planlama ile iş yükünü dengele.",
      }),
    ).toHaveClass("font-bold", "text-[clamp(2.47rem,3.95vw,3.26rem)]");
    expect(screen.getByText("Akıllı Planlama")).toHaveClass("font-semibold", "text-[15px]");
    expect(screen.getByText("Ekip Uyumu")).toBeVisible();
    expect(screen.getByText("Güvenli Altyapı")).toBeVisible();
    expect(screen.getByText("Canlı Analiz")).toBeVisible();
    expect(screen.getByRole("heading", { name: "MediPlan'a giriş yapın" })).toHaveClass(
      "font-medium",
      "italic",
      "text-[clamp(1.38rem,1.9vw,1.66rem)]",
    );
    expect(screen.getByTestId("login2-auth-card")).toHaveClass("max-w-[463px]", "lg:p-[42px]");
    expect(screen.getByLabelText("Kimlik doğrulama modu")).toHaveClass("mx-auto", "mt-[21px]", "h-[42px]", "w-3/4");
    expect(screen.getByRole("tab", { name: "Giriş yap" })).toHaveClass("font-semibold");
    expect(screen.getByRole("tab", { name: "Kayıt ol" })).toHaveClass("font-medium");
    expect(screen.getByRole("button", { name: "Giriş yap" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Gmail" })).toBeVisible();
    expect(screen.getByTestId("login2-google-mark")).toBeVisible();
    expect(screen.getByRole("button", { name: "Facebook" })).toBeVisible();
    expect(screen.getByTestId("login2-auth-motion-slot")).toHaveClass("will-change-transform");
    expect(screen.queryByRole("button", { name: "Google ile devam et" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Microsoft ile devam et" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Kayıt ol" }));

    expect(screen.getByRole("heading", { name: "MediPlan hesabı oluşturun" })).toHaveClass(
      "font-medium",
      "italic",
      "text-[clamp(1.38rem,1.9vw,1.66rem)]",
    );
    expect(await screen.findByLabelText("Ad Soyad")).toBeInTheDocument();
    expect(screen.getByTestId("signup-embedded-card")).toHaveClass("overflow-visible");
    expect(screen.getByTestId("signup-embedded-content")).toHaveClass("overflow-visible", "px-1", "py-1");
    expect(screen.getByTestId("signup-embedded-content")).not.toHaveClass("overflow-y-auto");
    expect(screen.getByTestId("login2-tab-highlight")).toBeVisible();
    expect(screen.getByRole("tab", { name: "Kayıt ol" })).toHaveAttribute("aria-selected", "true");
  });

  it("login2 adresinde klasik auth deneyimini yedek olarak sunar", () => {
    render(<LegacyLoginPage />);

    expect(screen.getByRole("region", { name: "MediPlan giriş ekranı" })).toBeVisible();
    expect(screen.getByTestId("auth-form-column")).toBeVisible();
    expect(screen.getByRole("tab", { name: "Giriş yap" })).toHaveAttribute("aria-selected", "true");
  });
});
