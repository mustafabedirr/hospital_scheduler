import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import SignupWizard from "@/components/forms/signup-wizard";

describe("SignupWizard", () => {
  it("gömülü akışta giriş isteğini ortak auth deneyimine iletir", async () => {
    const user = userEvent.setup();
    const onRequestLogin = vi.fn();

    render(<SignupWizard embedded onRequestLogin={onRequestLogin} />);

    expect(screen.queryByRole("heading", { name: "Hesap oluşturun" })).not.toBeInTheDocument();
    expect(screen.queryByText("MediPlan'a hoş geldiniz. Temel hesap bilgilerinizi girerek başlayın.")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Ad Soyad")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Giriş Yap" }));

    expect(onRequestLogin).toHaveBeenCalledTimes(1);
  });

  it("gömülü kayıt panelinde input, stepper ve aksiyonları shadcn ritmiyle sunar", () => {
    render(<SignupWizard embedded />);

    expect(screen.getByRole("navigation", { name: "Kayıt adımları" })).toBeVisible();
    expect(screen.getByRole("progressbar", { name: "Kayıt ilerlemesi" })).toHaveClass("h-[3px]", "rounded-full");
    expect(screen.queryByRole("button", { name: "Hesap Oluşturma: Aktif" })).not.toBeInTheDocument();
    expect(screen.getByLabelText("Ad Soyad")).toHaveClass("h-10", "rounded-[10px]", "border-slate-200");
    expect(screen.getByRole("button", { name: /Devam Et/ })).toHaveClass("h-10", "bg-[#4854f5]");
  });

  it("signup alan ikonlarını login formundaki gibi input içinde gösterir", () => {
    const { container } = render(<SignupWizard embedded />);

    expect(screen.getByLabelText("Ad Soyad")).toHaveClass("pl-12");
    expect(container.querySelector("[data-signup-field-iconbox='outside']")).not.toBeInTheDocument();
    expect(container.querySelector("[data-signup-field-icon='inside']")).toBeInTheDocument();
  });

  it("şifre alanlarını kayıt formunda yatay aynı satırda sunar", () => {
    const { container } = render(<SignupWizard embedded />);

    expect(container.querySelector("[data-signup-password-row='true']")).toHaveClass("grid-cols-2");
    expect(screen.getByLabelText("Şifre")).toBeVisible();
    expect(screen.getByLabelText("Şifre (Tekrar)")).toBeVisible();
  });
});
