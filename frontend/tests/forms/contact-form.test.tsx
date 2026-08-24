import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ContactForm } from "@/components/forms/contact-form";

describe("ContactForm", () => {
  it("iletişim alanlarını gösterir", () => {
    render(<ContactForm />);

    expect(screen.getByRole("heading", { name: "İletişime geçin" })).toBeVisible();
    expect(screen.getByLabelText("Ad soyad")).toBeVisible();
    expect(screen.getByLabelText("E-posta adresi")).toBeVisible();
    expect(screen.getByLabelText("Konu")).toBeVisible();
    expect(screen.getByLabelText("Mesaj")).toBeVisible();
    expect(screen.getByRole("button", { name: "Mesaj gönder" })).toBeVisible();
  });

  it("gönderimde temizlenmiş form verisini iletir", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<ContactForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("Ad soyad"), "  Mustafa Kaya  ");
    await user.type(screen.getByLabelText("E-posta adresi"), "  mustafa@example.com  ");
    await user.type(screen.getByLabelText("Konu"), "  Demo talebi  ");
    await user.type(screen.getByLabelText("Mesaj"), "  Vardiya planlama için bilgi almak istiyorum.  ");
    await user.click(screen.getByRole("button", { name: "Mesaj gönder" }));

    expect(onSubmit).toHaveBeenCalledWith({
      name: "Mustafa Kaya",
      email: "mustafa@example.com",
      subject: "Demo talebi",
      message: "Vardiya planlama için bilgi almak istiyorum.",
    });
    expect(screen.getByRole("status")).toHaveTextContent("Mesajınız alındı.");
  });
});
