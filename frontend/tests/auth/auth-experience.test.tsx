import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

vi.mock("@/components/forms/login-form", () => ({
  LoginForm: ({ onRequestSignup }: { onRequestSignup?: () => void }) => (
    <button type="button" onClick={onRequestSignup}>
      Kayıt Ol
    </button>
  ),
}));

vi.mock("@/components/forms/signup-wizard", () => ({
  default: ({ onRequestLogin }: { onRequestLogin?: () => void }) => (
    <section aria-label="Kayıt kartı">
      <label>
        Ad Soyad
        <input />
      </label>
      <button type="button" onClick={onRequestLogin}>
        Giriş Yap
      </button>
    </section>
  ),
}));

import { AuthExperience } from "@/components/auth/auth-experience";

describe("AuthExperience", () => {
  beforeEach(() => {
    replace.mockClear();
  });

  it("login kartından kayıt moduna geçer ve signup adresini günceller", async () => {
    const user = userEvent.setup();

    render(<AuthExperience initialMode="login" />);

    await user.click(screen.getByRole("button", { name: "Kayıt Ol" }));

    expect(await screen.findByRole("heading", { name: "MediPlan hesabı oluşturun" })).toBeVisible();
    expect(screen.getByLabelText("Ad Soyad")).toBeVisible();
    expect(replace).toHaveBeenCalledWith("/signup");
  });

  it("signup kartından giriş moduna geçer ve login adresini günceller", async () => {
    const user = userEvent.setup();

    render(<AuthExperience initialMode="signup" />);

    await user.click(screen.getByRole("button", { name: "Giriş Yap" }));

    expect(await screen.findByRole("button", { name: "Kayıt Ol" })).toBeVisible();
    expect(replace).toHaveBeenCalledWith("/login");
  });

  it("mod değişiminde aynı kimlik doğrulama kartını kullanır", async () => {
    const user = userEvent.setup();

    render(<AuthExperience initialMode="login" />);

    const authCard = screen.getByRole("region", { name: "Kimlik doğrulama" });
    await user.click(screen.getByRole("button", { name: "Kayıt Ol" }));

    expect(authCard).toContainElement(
      await screen.findByRole("heading", { name: "MediPlan hesabı oluşturun" }),
    );
  });

  it("kompakt boyutu beyaz form kartında değil dış auth yüzeyinde uygular", () => {
    render(<AuthExperience initialMode="login" />);

    expect(screen.getByRole("main")).toHaveClass("grid", "place-items-center");
    expect(screen.getByRole("region", { name: "MediPlan giriş ekranı" })).toHaveClass("max-w-[1180px]", "h-[88dvh]");
    expect(screen.getByTestId("auth-form-column")).toHaveClass("h-full", "min-h-0");
    expect(screen.getByRole("region", { name: "Kimlik doğrulama" })).toHaveClass("max-w-[454px]", "h-[calc(100%-3rem)]", "max-h-full");
    expect(screen.getByRole("region", { name: "Kimlik doğrulama" })).not.toHaveClass("max-h-[calc(100dvh-48px)]");
    expect(screen.getByText("Akıllı Planlama").closest("article")).toHaveClass("p-2.5");
  });

  it("shadcn sekmeleriyle giriş ve kayıt modunu aynı kartta sunar", async () => {
    const user = userEvent.setup();

    render(<AuthExperience initialMode="login" />);

    const switcher = screen.getByRole("tablist", { name: "Kimlik doğrulama modu" });
    expect(switcher).toBeVisible();
    expect(screen.getByRole("tab", { name: "Giriş yap" })).toHaveAttribute("aria-selected", "true");

    await user.click(screen.getByRole("tab", { name: "Kayıt ol" }));

    expect(await screen.findByRole("heading", { name: "MediPlan hesabı oluşturun" })).toBeVisible();
    expect(replace).toHaveBeenCalledWith("/signup");
  });

  it("signup adresi için kayıt modunu ve ortak ürün mesajını başlatır", () => {
    render(<AuthExperience initialMode="signup" />);

    const productHeading = screen.getByRole("heading", { name: "Akıllı vardiya planlama ile iş yükünü dengele." });
    expect(screen.getByRole("heading", { name: "MediPlan hesabı oluşturun" })).toBeInTheDocument();
    expect(productHeading).toBeVisible();
    expect(productHeading).toHaveClass("text-[clamp(2.35rem,3.15vw,3.12rem)]");
  });

  it("auth kart başlığında planlama hesabı badge yapısını göstermez", () => {
    render(<AuthExperience initialMode="signup" />);

    expect(screen.queryByText("Planlama hesabı")).not.toBeInTheDocument();
  });

  it("kompakt auth kartında açıklama metnini kaldırır ve başlığı ortalar", () => {
    render(<AuthExperience initialMode="login" />);

    expect(screen.queryByText(/Vardiya/)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "MediPlan'a giriş yapın" })).toHaveClass("text-center");
    expect(screen.getByTestId("auth-card-header")).toHaveClass("px-5", "pb-3", "pt-5");
    expect(screen.getByTestId("auth-card-body")).toHaveClass("px-5", "py-4");
  });

  it("form tabanındaki auth notlarını kaldırır ve alanı form içeriğine bırakır", () => {
    render(<AuthExperience initialMode="login" />);

    expect(screen.queryByText("Rol bazlı erişim")).not.toBeInTheDocument();
    expect(screen.queryByText("Canlı vardiya verisi")).not.toBeInTheDocument();
    expect(screen.queryByText("Güvenli oturum")).not.toBeInTheDocument();
    expect(screen.queryByTestId("auth-card-notes")).not.toBeInTheDocument();
    expect(screen.getByTestId("auth-card-form-slot")).toHaveClass("flex-1");
  });

  it("dekorasyon katmanını viewport içinde dikeyde yüzde yetmiş alana boyutlandırır", () => {
    const { container } = render(<AuthExperience initialMode="login" />);

    expect(container.querySelector("[data-auth-decorations='true']")).toHaveClass(
      "top-1/2",
      "h-[88dvh]",
      "-translate-y-1/2",
    );
  });

  it("güven göstergelerini pazarlama panelindeki eski iç konumunda sunar", () => {
    render(<AuthExperience initialMode="login" />);

    const heroRegion = screen.getByRole("region", { name: "MediPlan giriş ekranı" });
    const trustBar = screen.getByLabelText("Güven göstergeleri");
    expect(heroRegion).toContainElement(trustBar);
    expect(trustBar).toHaveClass("mt-4", "lg:flex");
    expect(trustBar).not.toHaveClass("mt-auto");
    expect(trustBar).not.toHaveClass("mx-auto", "max-w-[1192px]");
    expect(trustBar).toHaveTextContent("KVKK uyumlu");
    expect(trustBar).toHaveTextContent("Güvenli altyapı");
    expect(trustBar).toHaveTextContent("%99.9 kesintisiz hizmet");
  });
});
