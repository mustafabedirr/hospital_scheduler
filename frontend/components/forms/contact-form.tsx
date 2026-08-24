"use client";

import { FormEvent, useState } from "react";
import { Mail, MessageSquareText, Send, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type ContactFormValues = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type ContactFormProps = {
  onSubmit?: (values: ContactFormValues) => void;
};

export function ContactForm({ onSubmit }: ContactFormProps) {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const values: ContactFormValues = {
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      subject: String(formData.get("subject") ?? "").trim(),
      message: String(formData.get("message") ?? "").trim(),
    };

    onSubmit?.(values);
    setSubmitted(true);
  };

  return (
    <Card className="w-full max-w-xl rounded-[18px] border-slate-200/80 bg-white shadow-[0_18px_48px_rgba(30,45,120,0.08)]">
      <CardHeader className="space-y-2 pb-5">
        <CardTitle className="font-[var(--font-heading)] text-2xl font-bold tracking-[-0.03em] text-slate-950">
          İletişime geçin
        </CardTitle>
        <CardDescription className="text-sm leading-6 text-slate-500">
          Planlama ekibiniz için ihtiyaçlarınızı paylaşın, size uygun akışı birlikte netleştirelim.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contact-name" className="font-semibold text-slate-900">
                Ad soyad
              </Label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="contact-name"
                  name="name"
                  required
                  placeholder="Mustafa Kaya"
                  className="h-11 rounded-[10px] border-slate-200 bg-white pl-10 text-slate-900 shadow-none focus-visible:border-[#4854f5] focus-visible:ring-[#4854f5]/20"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-email" className="font-semibold text-slate-900">
                E-posta adresi
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  placeholder="ornek@hastane.com"
                  className="h-11 rounded-[10px] border-slate-200 bg-white pl-10 text-slate-900 shadow-none focus-visible:border-[#4854f5] focus-visible:ring-[#4854f5]/20"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-subject" className="font-semibold text-slate-900">
              Konu
            </Label>
            <Input
              id="contact-subject"
              name="subject"
              required
              placeholder="Demo talebi"
              className="h-11 rounded-[10px] border-slate-200 bg-white text-slate-900 shadow-none focus-visible:border-[#4854f5] focus-visible:ring-[#4854f5]/20"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-message" className="font-semibold text-slate-900">
              Mesaj
            </Label>
            <div className="relative">
              <MessageSquareText className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <Textarea
                id="contact-message"
                name="message"
                required
                placeholder="Ekibiniz, vardiya yoğunluğu ve beklentilerinizi kısaca yazın."
                className="min-h-[132px] resize-none rounded-[10px] border-slate-200 bg-white pl-10 text-slate-900 shadow-none focus-visible:border-[#4854f5] focus-visible:ring-[#4854f5]/20"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p role="status" className="min-h-5 text-sm font-medium text-emerald-600">
              {submitted ? "Mesajınız alındı." : ""}
            </p>
            <Button type="submit" size="lg" className="rounded-[10px] bg-[#4854f5] px-6 shadow-[0_12px_24px_rgba(72,84,245,0.18)] hover:bg-[#3c47df]">
              Mesaj gönder
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
