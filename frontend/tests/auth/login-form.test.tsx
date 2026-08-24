import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({ login: vi.fn(), loading: false }),
}));

import { LoginForm } from "@/components/forms/login-form";

describe("LoginForm", () => {
  it("referans login alanlarını ve sağlayıcı seçeneklerini erişilebilir biçimde sunar", () => {
    render(<LoginForm />);

    expect(screen.getByLabelText("E-posta veya kullanıcı adı")).toHaveAttribute("type", "text");
    expect(screen.getByLabelText("E-posta veya kullanıcı adı")).toHaveAttribute("placeholder", "ornek@hastane.com veya kullaniciadi");
    expect(screen.getByLabelText("E-posta veya kullanıcı adı")).toHaveClass("h-10");
    expect(screen.getByLabelText("Şifre")).toHaveAttribute("placeholder", "Şifrenizi girin");
    expect(screen.getByLabelText("Şifre")).toHaveClass("h-10");
    expect(screen.getByRole("button", { name: "Giriş yap" })).toHaveClass("h-10");
    expect(screen.getByRole("button", { name: "Google ile devam et" })).toHaveClass("h-9");
    expect(screen.getByRole("button", { name: "Microsoft ile devam et" })).toHaveClass("h-9");
    expect(screen.getByRole("link", { name: "Ücretsiz başlayın" })).toHaveAttribute("href", "/signup");
  });

  it("kart içi kayıt ol isteğini üst auth deneyimine iletir", async () => {
    const user = userEvent.setup();
    const onRequestSignup = vi.fn();

    render(<LoginForm onRequestSignup={onRequestSignup} />);

    await user.click(screen.getByRole("button", { name: "Ücretsiz başlayın" }));

    expect(onRequestSignup).toHaveBeenCalledTimes(1);
  });
});
