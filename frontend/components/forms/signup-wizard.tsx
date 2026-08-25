"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { CSSProperties, FormEvent, ReactNode, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  ClipboardList,
  Eye,
  EyeOff,
  FileUp,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Target,
  User,
  UserRoundPlus,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { register, type RegisterPayload } from "@/lib/auth";
import { ApiError } from "@/lib/api";

type Purpose = "personal" | "manager" | "invite";
type Step = 1 | 2 | 3 | 4;

type SignupWizardProps = {
  embedded?: boolean;
  onRequestLogin?: () => void;
};

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  purpose: Purpose | null;
  profession: string;
  workModel: string;
  importMethod: string;
  organizationName: string;
  unitName: string;
  unitType: string;
  inviteCode: string;
};

const STEPS = [
  { id: 1, label: "Hesap Oluşturma", icon: UserRoundPlus },
  { id: 2, label: "Amaç Seçimi", icon: Target },
  { id: 3, label: "Bilgiler", icon: ClipboardList },
  { id: 4, label: "Tamamla", icon: CheckCircle2 },
] as const;

const PURPOSE_CARDS: Array<{
  id: Purpose;
  title: string;
  description: string;
  icon: typeof User;
}> = [
  {
    id: "personal",
    title: "Bireysel Kullanım",
    description: "Takvim ve tercih yönetimi.",
    icon: User,
  },
  {
    id: "manager",
    title: "Birim Yönetimi",
    description: "Birim ve vardiya yönetimi.",
    icon: Building2,
  },
  {
    id: "invite",
    title: "Davet ile Katılım",
    description: "Davet koduyla katılın.",
    icon: Users,
  },
] as const;

const SIDE_FEATURES = [
  {
    title: "Akıllı Planlama",
    description: "Personel ihtiyaçlarını öngörün ve planlamanızı kolayca yapın.",
    icon: CalendarClock,
  },
  {
    title: "Veriye Dayalı Kararlar",
    description: "Analiz ve raporlarla doğru kararlar alın, performansı artırın.",
    icon: Sparkles,
  },
  {
    title: "Güvenli ve Erişilebilir",
    description: "Verileriniz güvende, sisteminiz her yerden erişilebilir.",
    icon: ShieldCheck,
  },
] as const;

const FOOTER_FEATURES = [
  {
    title: "KVKK Uyumlu",
    description: "Kişisel verileriniz mevzuata uygun şekilde korunur.",
    icon: ShieldCheck,
  },
  {
    title: "Güvenli Erişim",
    description: "Endüstri standartlarında şifreleme ile verileriniz güvende.",
    icon: Lock,
  },
  {
    title: "7/24 Destek",
    description: "Her zaman yanınızdayız. Destek ekibimizle iletişime geçin.",
    icon: Phone,
  },
] as const;

const initialState: FormState = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  purpose: null,
  profession: "",
  workModel: "Karma",
  importMethod: "Şimdilik boş başla",
  organizationName: "",
  unitName: "",
  unitType: "",
  inviteCode: "",
};

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

const authFieldControlClass =
  "h-10 rounded-[10px] border-slate-200 bg-white text-sm text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:border-[#4854f5] focus-visible:ring-[#4854f5]/20";

const DESIGN_WIDTH = 1060;
const DESIGN_HEIGHT = 720;
const DESIGN_GUTTER = 24;
const DESIGN_MAX_SCALE = 1.16;

function useScaledDesignArea(
  width: number,
  height: number,
  gutter = DESIGN_GUTTER,
  maxScale = DESIGN_MAX_SCALE,
) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const calculateScale = () => {
      const viewportWidth = window.visualViewport?.width ?? window.innerWidth;
      const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
      const availableWidth = Math.max(0, viewportWidth - gutter * 2);
      const availableHeight = Math.max(0, viewportHeight - gutter * 2);
      const nextScale = Math.min(maxScale, availableWidth / width, availableHeight / height);

      setScale(Number(Math.max(0.1, nextScale).toFixed(4)));
    };

    calculateScale();
    window.addEventListener("resize", calculateScale);
    window.visualViewport?.addEventListener("resize", calculateScale);

    return () => {
      window.removeEventListener("resize", calculateScale);
      window.visualViewport?.removeEventListener("resize", calculateScale);
    };
  }, [gutter, height, maxScale, width]);

  const frameStyle: CSSProperties = {
    width: width * scale,
    height: height * scale,
  };

  const canvasStyle: CSSProperties = {
    width,
    height,
    transform: `scale(${scale})`,
    transformOrigin: "top left",
  };

  return { frameStyle, canvasStyle, scale };
}

export default function SignupWizard({ embedded = false, onRequestLogin }: SignupWizardProps) {
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<FormState>(initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdUsername, setCreatedUsername] = useState<string | null>(null);
  const { frameStyle, canvasStyle } = useScaledDesignArea(DESIGN_WIDTH, DESIGN_HEIGHT);

  const canProceedStep1 = useMemo(
    () =>
      form.fullName.trim().length >= 3 &&
      form.email.trim().length > 5 &&
      form.password.length >= 8 &&
      form.password === form.confirmPassword,
    [form],
  );

  const canProceedStep2 = Boolean(form.purpose);
  const showPasswordHint = form.password.length > 0 && form.password.length < 8;

  const canProceedStep3 = useMemo(() => {
    if (form.purpose === "personal") return form.profession.trim().length > 1;
    if (form.purpose === "manager") {
      return (
        form.organizationName.trim().length > 1 &&
        form.unitName.trim().length > 1 &&
        form.unitType.trim().length > 1
      );
    }
    if (form.purpose === "invite") return form.inviteCode.trim().length >= 4;
    return false;
  }, [form]);

  const maxReachableStep = useMemo<Step>(() => {
    if (!canProceedStep1) return 1;
    if (!canProceedStep2) return 2;
    if (!canProceedStep3) return 3;
    return 4;
  }, [canProceedStep1, canProceedStep2, canProceedStep3]);

  const accountSummary = useMemo(() => {
    const map: Record<Purpose, string> = {
      personal: "Bireysel takviminizi kurup kişisel planlama ile devam edeceksiniz.",
      manager: "Birim, personel, kural ve vardiya yapısını siz yöneteceksiniz.",
      invite: "Davet kodu ile mevcut birime çalışan olarak bağlanacaksınız.",
    };
    return form.purpose ? map[form.purpose] : "";
  }, [form.purpose]);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const nextStep = () => {
    setError(null);
    setStep((current) => Math.min(4, current + 1) as Step);
  };

  const prevStep = () => {
    setError(null);
    setStep((current) => Math.max(1, current - 1) as Step);
  };

  const selectStep = (targetStep: Step) => {
    if (!createdUsername && targetStep > maxReachableStep) return;
    setError(null);
    setStep(targetStep);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!form.purpose) {
      setError("Lütfen kullanım amacınızı seçin.");
      return;
    }

    const payload: RegisterPayload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password,
      purpose: form.purpose,
      metadata: {
        profession: form.profession.trim(),
        workModel: form.workModel,
        importMethod: form.importMethod,
        organizationName: form.organizationName.trim(),
        unitName: form.unitName.trim(),
        unitType: form.unitType.trim(),
        inviteCode: form.inviteCode.trim(),
      },
    };

    setSubmitting(true);
    try {
      const response = await register(payload);
      setCreatedUsername(response.user.username);
      setStep(4);
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(caught.message);
      } else if (caught instanceof Error) {
        setError(caught.message);
      } else {
        setError("Kayıt sırasında beklenmeyen bir hata oluştu.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className={cn("signup-wizard", embedded ? "min-h-0" : "relative min-h-screen overflow-hidden bg-[#edf3ff]")}>
      {!embedded && <Image
        src="/images/signup/main-background.png"
        alt=""
        fill
        priority
        className="pointer-events-none object-cover object-center"
        sizes="100vw"
      />}
      {!embedded && <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(145deg,rgba(242,247,255,0.28),rgba(255,255,255,0.16),rgba(237,244,255,0.3))]" />}

      {!embedded && <Link
        href="/"
        className="absolute left-3 top-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[#dce7ff] bg-white/90 text-[#4568e6] shadow-[0_12px_30px_rgba(74,105,196,0.12)] transition hover:-translate-y-0.5 sm:left-5 sm:top-5"
        aria-label="Ana sayfaya dön"
      >
        <ArrowLeft className="h-4 w-4" />
      </Link>}

      <div className={cn(embedded ? "flex min-h-0 flex-1 flex-col" : "relative z-10 flex min-h-screen w-full items-center justify-center overflow-hidden p-3 sm:p-5")}>
        <div className={cn(embedded ? "flex min-h-0 flex-1 flex-col" : "relative shrink-0")} style={embedded ? undefined : frameStyle}>
          <div className={cn(embedded ? "flex min-h-0 flex-1 flex-col" : "absolute left-0 top-0")} style={embedded ? undefined : canvasStyle}>
            <section className={cn(
              "relative z-10",
              embedded
                ? "flex min-h-0 flex-1 flex-col overflow-visible bg-transparent"
                : "grid h-[720px] w-[1060px] grid-cols-[0.92fr_0.69fr] overflow-hidden rounded-[26px] border border-[#dfe8ff] bg-white/18 shadow-[0_22px_56px_rgba(53,85,176,0.14)] backdrop-blur-[12px]",
            )}>
          {!embedded && <Image
            src="/images/signup/signup-background.png"
            alt=""
            fill
            priority
            quality={100}
            unoptimized
            className="pointer-events-none object-cover object-[50%_0%]"
            sizes="1060px"
          />}
          {!embedded && <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(160deg,rgba(255,255,255,0.03),rgba(255,255,255,0.01),rgba(255,255,255,0))]" />}

          {!embedded && <aside className="relative flex overflow-hidden">

            <div className="ml-4 relative z-10 flex h-full w-full flex-col px-5 pb-3 pt-4">
              <div className="ml-1 flex items-center gap-3">
                <Image
                  src="/icons/medishift-brand-blue.svg"
                  alt="MediPlan"
                  width={30}
                  height={30}
                  unoptimized
                  className="h-8 w-auto shrink-0 object-contain"
                />
                <div>
                  <div className="text-[34px] font-bold tracking-[-0.04em] text-[#1e55e6]">
                    MediPlan
                  </div>
                </div>
              </div>

              <div className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full border border-[#dfe6ff] bg-white/72 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.05em] text-[#4854f5]">
                <ShieldCheck className="h-3 w-3" />
                Hastane Personel Organizasyon Sistemi
              </div>

              <div className="mt-4 max-w-[350px]">
                <h1 className="text-[38px] font-bold leading-[1] tracking-[-0.06em] text-[#19316f]">
                  Daha düzenli,
                  <br/>
                  daha verimli,
                  <br />
                  <span className="text-[#2c63f2]">daha iyi bir sağlık yönetimi</span>
                </h1>
                <p className="mt-4 max-w-[400px] text-[13px] leading-4 text-[#536786]">
                  MediPlan ile personel planlamanızı kolaylaştırın, süreçlerinizi optimize edin,
                  veriye dayalı kararlarla fark yaratın.
                </p>
              </div>

              <div className="mt-4 h-1 w-10 rounded-full bg-[#4854f5]" />

              <div className="mt-3 grid grid-cols-3 gap-0">
                {SIDE_FEATURES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className={cn(
                        "flex min-w-0 items-center gap-2.5 px-2 py-1.5",
                        item.title !== SIDE_FEATURES[SIDE_FEATURES.length - 1].title &&
                          "border-r border-[#d9e5ff]",
                      )}
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[12px] border border-[#dce7ff] bg-white/88 text-[#2a5ae8] shadow-[0_8px_18px_rgba(39,89,231,0.08)]">
                        <Icon className="h-4 w-4 stroke-[1.7]" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[12px] font-bold tracking-[-0.03em] text-[#23418f]">
                          {item.title}
                        </div>
                        <p className="mt-0.5 text-[11px] leading-4 text-[#60718e]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          </aside>}

          <section className={cn(
            "relative flex min-w-0 flex-col",
            embedded ? "min-h-0 flex-1 overflow-visible" : "-translate-x-2 bg-white/14 px-5 py-5",
          )}>
            <SignupStepper
              currentStep={step}
              completed={Boolean(createdUsername)}
              maxReachableStep={maxReachableStep}
              onStepSelect={selectStep}
            />

            <Card data-testid={embedded ? "signup-embedded-card" : undefined} className={cn(
              "flex min-h-0 flex-col",
              embedded
                ? "overflow-visible rounded-none border-0 bg-transparent p-0 shadow-none"
                : "rounded-[22px] border border-[#dfe8ff] bg-white/90 px-4 pb-2.5 pt-4 shadow-[0_18px_42px_rgba(53,85,176,0.08)]",
            )}>
              <CardContent
                data-testid={embedded ? "signup-embedded-content" : undefined}
                className={cn(
                  "p-0",
                  embedded && "overflow-visible px-1 py-1",
                )}
              >
              {createdUsername ? (
                <div className="flex h-full flex-col justify-center">
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e9f1ff] text-[#2759e7]">
                    <Check className="h-5 w-5" />
                  </div>
                    <h2 className="text-[26px] font-extrabold tracking-[-0.05em] text-[#1d2e52]">
                    Hesabınız hazır
                  </h2>
                    <p className="mt-1.5 max-w-[320px] text-xs leading-5 text-slate-600">
                    Kayıt tamamlandı. Giriş ekranında kullanıcı adı olarak e-posta adresinizi
                    kullanabilirsiniz.
                  </p>
                  <div className="mt-3 rounded-[14px] border border-[#dbe7ff] bg-[#fbfdff] p-3">
                    <div className="text-xs font-semibold text-[#70809d]">Giriş bilgisi</div>
                    <div className="mt-1 text-[15px] font-bold text-[#1d2e52]">
                      {createdUsername}
                    </div>
                    <p className="mt-1.5 text-[11px] leading-4 text-[#667792]">{accountSummary}</p>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3">
                    {onRequestLogin ? (
                      <button
                        type="button"
                        onClick={onRequestLogin}
                        className="inline-flex h-8 items-center justify-center rounded-xl bg-[#2759e7] px-3.5 text-[12px] font-bold text-white shadow-[0_14px_32px_rgba(39,89,231,0.28)]"
                      >
                        Giriş Yap
                      </button>
                    ) : (
                      <Link
                        href="/login"
                        className="inline-flex h-8 items-center justify-center rounded-xl bg-[#2759e7] px-3.5 text-[12px] font-bold text-white shadow-[0_14px_32px_rgba(39,89,231,0.28)]"
                      >
                        Giriş Yap
                      </Link>
                    )}
                    <Link
                      href="/"
                      className="inline-flex h-8 items-center justify-center rounded-xl border border-[#d7e3ff] px-3.5 text-[12px] font-semibold text-[#2b467e]"
                    >
                      Ana Sayfaya Dön
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, y: 10, filter: "blur(2px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -8, filter: "blur(2px)" }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="flex min-h-0 flex-col"
                    >
                    {step > 1 && (
                      <div className="mb-3">
                        <h2 className="font-[var(--font-heading)] text-[24px] font-bold tracking-[-0.04em] text-slate-950">
                          {step === 2
                            ? "Amaç seçin"
                            : step === 3
                              ? "Bilgileri tamamlayın"
                              : "Kaydı gözden geçirin"}
                        </h2>
                        {step !== 2 ? (
                          <p className="mt-1.5 text-[13px] leading-5 text-slate-500">
                            {step === 3 &&
                              "Seçtiğiniz kullanım amacına göre gerekli alanları tamamlayın."}
                            {step === 4 &&
                              "Kayıt tamamlanmadan önce seçtiğiniz akışı ve hesap özetini kontrol edin."}
                          </p>
                        ) : null}
                      </div>
                    )}

                    <div className="min-h-0 flex-2 pr-0.5">
                    {step === 1 && (
                      <div className="space-y-1">
                        <Field label="Ad Soyad" icon={User}>
                          <Input
                            value={form.fullName}
                            onChange={(event) => setField("fullName", event.target.value)}
                            placeholder="Adınızı ve soyadınızı girin"
                            className={cn(authFieldControlClass, "pl-12")}
                          />
                        </Field>
                        <Field label="E-posta" icon={Mail}>
                          <Input
                            type="email"
                            value={form.email}
                            onChange={(event) => setField("email", event.target.value)}
                            placeholder="ornek@email.com"
                            className={cn(authFieldControlClass, "pl-12")}
                          />
                        </Field>
                        <Field label="Telefon Numarası (Opsiyonel)" icon={Phone}>
                          <Input
                            value={form.phone}
                            onChange={(event) => setField("phone", event.target.value)}
                            placeholder="+90 (5XX) XXX XX XX"
                            className={cn(authFieldControlClass, "pl-12")}
                          />
                        </Field>
                        <div data-signup-password-row="true" className="grid grid-cols-2 gap-3">
                          <div>
                            <Field label="Şifre" icon={Lock}>
                              <PasswordInput
                                value={form.password}
                                onChange={(value) => setField("password", value)}
                                visible={showPassword}
                                onToggle={() => setShowPassword((current) => !current)}
                                placeholder="En az 8 karakter"
                              />
                            </Field>
                            {showPasswordHint ? (
                              <p className="mt-1 text-[10px] text-[#b24c4c]">
                                Şifreniz en az 8 karakter içermelidir.
                              </p>
                            ) : null}
                          </div>
                          <Field label="Şifre (Tekrar)" icon={Lock}>
                            <PasswordInput
                              value={form.confirmPassword}
                              onChange={(value) => setField("confirmPassword", value)}
                              visible={showConfirmPassword}
                              onToggle={() => setShowConfirmPassword((current) => !current)}
                              placeholder="Tekrar girin"
                            />
                          </Field>
                        </div>
                      </div>
                    )}

                    {step === 2 && (
                      <div className="grid gap-2.5">
                        {PURPOSE_CARDS.map((item) => {
                          const Icon = item.icon;
                          const active = form.purpose === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              aria-label={item.title}
                              onClick={() => setField("purpose", item.id)}
                              className={cn(
                                "flex items-center gap-3 rounded-[12px] border p-3 text-left transition-all duration-200",
                                active
                                  ? "border-[#4854f5] bg-[#f6f8ff] shadow-[0_14px_30px_rgba(72,84,245,0.14)]"
                                  : "border-slate-200 bg-white hover:border-[#cfd7ff] hover:bg-slate-50",
                              )}
                            >
                              <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#e2e7ff] bg-[#f2f5ff] text-[#4854f5]">
                                <Icon className="h-3.5 w-3.5" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-slate-950">{item.title}</div>
                                <p className="mt-0.5 text-xs leading-5 text-slate-500">
                                  {item.description}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {step === 3 && form.purpose === "personal" && (
                      <div className="grid gap-2.5">
                        <Field label="Meslek / Görev" icon={BriefcaseBusiness}>
                          <Input
                            value={form.profession}
                            onChange={(event) => setField("profession", event.target.value)}
                            placeholder="Hemşire, doktor, tekniker..."
                            className={cn(authFieldControlClass, "pl-12")}
                          />
                        </Field>
                        <Field label="Çalışma Modeli" icon={Clock3}>
                          <SelectField
                            value={form.workModel}
                            onChange={(value) => setField("workModel", value)}
                            options={["Mesaili", "Nöbetli", "Karma"]}
                          />
                        </Field>
                        <Field label="Liste Aktarma Yöntemi" icon={FileUp}>
                          <SelectField
                            value={form.importMethod}
                            onChange={(value) => setField("importMethod", value)}
                            options={[
                              "Şimdilik boş başla",
                              "Fotoğraf yükle",
                              "PDF / Excel yükle",
                              "Manuel takvimden ekle",
                            ]}
                          />
                        </Field>
                      </div>
                    )}

                    {step === 3 && form.purpose === "manager" && (
                      <div className="grid gap-2.5">
                        <Field label="Kurum Adı" icon={Building2}>
                          <Input
                            value={form.organizationName}
                            onChange={(event) => setField("organizationName", event.target.value)}
                            placeholder="Ör. Gölhisar Devlet Hastanesi"
                            className={cn(authFieldControlClass, "pl-12")}
                          />
                        </Field>
                        <Field label="Birim Adı" icon={Users}>
                          <Input
                            value={form.unitName}
                            onChange={(event) => setField("unitName", event.target.value)}
                            placeholder="Ör. Ameliyathane"
                            className={cn(authFieldControlClass, "pl-12")}
                          />
                        </Field>
                        <Field label="Birim Türü" icon={BriefcaseBusiness}>
                          <Input
                            value={form.unitType}
                            onChange={(event) => setField("unitType", event.target.value)}
                            placeholder="Anestezi / Acil / Yoğun Bakım"
                            className={cn(authFieldControlClass, "pl-12")}
                          />
                        </Field>
                        <Field label="Çalışma Modeli" icon={CalendarClock}>
                          <SelectField
                            value={form.workModel}
                            onChange={(value) => setField("workModel", value)}
                            options={[
                              "24 saat nöbet + 8 saat mesai",
                              "Standart vardiyalı çalışma",
                              "Esnek karma sistem",
                            ]}
                          />
                        </Field>
                      </div>
                    )}

                    {step === 3 && form.purpose === "invite" && (
                      <div className="grid gap-2.5">
                        <Field label="Davet Kodu" icon={Users}>
                          <Input
                            value={form.inviteCode}
                            onChange={(event) => setField("inviteCode", event.target.value)}
                            placeholder="Ör. MEDI-2026-ACIL"
                            className={cn(authFieldControlClass, "pl-12")}
                          />
                        </Field>
                        <div className="rounded-[12px] border border-slate-200 bg-[#f6f8ff] p-3 text-xs leading-5 text-slate-600">
                          Davet kodu ile mevcut birime çalışan olarak katılırsınız. Yetkileriniz
                          davet yapısına göre tanımlanır.
                        </div>
                      </div>
                    )}

                    {step === 4 && (
                      <div className="space-y-4">
                        <div className="rounded-[12px] border border-slate-200 bg-[#f6f8ff] p-3">
                          <div className="text-xs font-semibold text-slate-500">Seçilen akış</div>
                          <div className="mt-1 text-sm font-semibold text-slate-950">
                            {PURPOSE_CARDS.find((item) => item.id === form.purpose)?.title ?? "—"}
                          </div>
                          <p className="mt-1.5 text-xs leading-5 text-slate-600">{accountSummary}</p>
                        </div>

                        <div className="rounded-[12px] border border-slate-200 bg-white p-3 shadow-sm">
                          <div className="mb-2 text-xs font-semibold text-slate-500">Hesap özeti</div>
                            <dl className="space-y-2 text-xs text-slate-600">
                            <Row label="Ad Soyad" value={form.fullName} />
                            <Row label="E-posta" value={form.email} />
                            <Row label="Telefon" value={form.phone || "Belirtilmedi"} />
                            {form.purpose === "personal" && (
                              <>
                                <Row label="Meslek" value={form.profession} />
                                <Row label="Çalışma modeli" value={form.workModel} />
                                <Row label="İçe aktarma" value={form.importMethod} />
                              </>
                            )}
                            {form.purpose === "manager" && (
                              <>
                                <Row label="Kurum" value={form.organizationName} />
                                <Row label="Birim" value={form.unitName} />
                                <Row label="Birim türü" value={form.unitType} />
                              </>
                            )}
                            {form.purpose === "invite" && (
                              <Row label="Davet kodu" value={form.inviteCode} />
                            )}
                          </dl>
                        </div>
                      </div>
                    )}
                  </div>
                  </motion.div>
                  </AnimatePresence>

                  {error ? (
                    <p className="mt-2.5 rounded-[10px] border border-[#f7d1d1] bg-[#fff5f5] px-3 py-1.5 text-[11px] text-[#b24c4c]">
                      {error}
                    </p>
                  ) : null}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-3">
                    <div className="text-[13px] text-slate-500">
                      Zaten hesabınız var mı?{" "}
                      {onRequestLogin ? (
                        <button type="button" onClick={onRequestLogin} className="font-semibold text-[#4854f5] hover:underline">
                          Giriş Yap
                        </button>
                      ) : (
                        <Link href="/login" className="font-semibold text-[#4854f5] hover:underline">
                          Giriş Yap
                        </Link>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {step > 1 && step < 4 && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={prevStep}
                          className="h-10 rounded-[10px] border-slate-200 px-4 text-sm font-semibold text-slate-600"
                        >
                          Geri
                        </Button>
                      )}

                      {step === 1 && (
                        <Button
                          type="button"
                          onClick={nextStep}
                          disabled={!canProceedStep1}
                          className="h-10 rounded-[10px] bg-[#4854f5] px-4 text-sm font-semibold shadow-[0_10px_20px_rgba(72,84,245,0.18)] hover:bg-[#3c47df]"
                        >
                          Devam Et
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      )}

                      {step === 2 && (
                        <Button
                          type="button"
                          onClick={nextStep}
                          disabled={!canProceedStep2}
                          className="h-10 rounded-[10px] bg-[#4854f5] px-4 text-sm font-semibold shadow-[0_10px_20px_rgba(72,84,245,0.18)] hover:bg-[#3c47df]"
                        >
                          Devam Et
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      )}

                      {step === 3 && (
                        <Button
                          type="button"
                          onClick={nextStep}
                          disabled={!canProceedStep3}
                          className="h-10 rounded-[10px] bg-[#4854f5] px-4 text-sm font-semibold shadow-[0_10px_20px_rgba(72,84,245,0.18)] hover:bg-[#3c47df]"
                        >
                          Özeti Gör
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      )}

                      {step === 4 && (
                        <Button
                          type="submit"
                          disabled={submitting}
                          className="h-10 rounded-[10px] bg-[#4854f5] px-4 text-sm font-semibold shadow-[0_10px_20px_rgba(72,84,245,0.18)] hover:bg-[#3c47df]"
                        >
                          {submitting ? "Kaydediliyor..." : "Kayıt Ol"}
                        </Button>
                      )}
                    </div>
                  </div>
                </form>
              )}
              </CardContent>
            </Card>

            {!embedded && <div className="mt-3 grid grid-cols-3 gap-2 rounded-[18px] border border-[#e6ecfb] bg-white/82 px-3 py-2.5">
              {FOOTER_FEATURES.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-center gap-2">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[10px] bg-[#f3f7ff] text-[#2759e7]">
                      <Icon className="h-3.5 w-3.5 stroke-[1.8]" />
                    </div>
                    <div>
                      <div className="text-[11px] font-bold text-[#223768]">{item.title}</div>
                    </div>
                  </div>
                );
              })}
            </div>}

              </section>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

function SignupStepper({
  currentStep,
  completed,
  maxReachableStep,
}: {
  currentStep: Step;
  completed: boolean;
  maxReachableStep: Step;
  onStepSelect: (step: Step) => void;
}) {
  const progressValue = completed ? 100 : (currentStep / STEPS.length) * 100;
  const currentLabel = completed
    ? "Kayıt tamamlandı"
    : STEPS.find((item) => item.id === currentStep)?.label ?? "";
  const reachableLabel = STEPS.find((item) => item.id === maxReachableStep)?.label ?? "";

  return (
    <nav aria-label="Kayıt adımları" className="relative mb-3 w-full px-0 py-1.5">
      <div
        role="progressbar"
        aria-label="Kayıt ilerlemesi"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progressValue)}
        aria-valuetext={`${currentLabel}. Ulaşılabilir son adım: ${reachableLabel}`}
        className="relative h-[3px] w-full overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className="h-full rounded-full bg-[#4854f5] shadow-[0_0_12px_rgba(72,84,245,0.24)] transition-[width] duration-500 ease-out"
          style={{ width: `${progressValue}%` }}
        />
      </div>
    </nav>
  );
}

function PasswordInput({
  value,
  onChange,
  visible,
  onToggle,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
  placeholder: string;
}) {
  return (
    <div className="relative">
      <Input
        type={visible ? "text" : "password"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={cn(authFieldControlClass, "pl-12 pr-10")}
      />
      <button
        type="button"
        onClick={onToggle}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md text-slate-400 transition hover:text-[#4854f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4854f5]/30"
        aria-label={visible ? "Şifreyi gizle" : "Şifreyi göster"}
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

function SelectField({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          aria-label={value}
          aria-haspopup="listbox"
          className={cn(
            authFieldControlClass,
            "w-full justify-between pl-12 pr-3 text-left font-medium hover:bg-white",
          )}
        >
          <span className="truncate">{value}</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[--radix-popover-trigger-width] rounded-[12px] border-[#dde4f2] p-1 shadow-[0_18px_44px_rgba(54,69,126,0.16)]"
      >
        <div role="listbox" aria-label="Seçenekler" className="grid gap-1">
          {options.map((option) => (
            <PopoverClose asChild key={option}>
              <button
                type="button"
                role="option"
                aria-selected={option === value}
                onClick={() => onChange(option)}
                className={cn(
                  "flex w-full items-center justify-between rounded-[9px] px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-[#f4f6ff]",
                  option === value && "bg-[#eef2ff] text-[#4453f4]",
                )}
              >
                <span>{option}</span>
                {option === value ? <Check className="h-4 w-4" /> : null}
              </button>
            </PopoverClose>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function Field({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon: typeof User;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="block text-sm font-semibold text-slate-900">
        <span>{label}</span>
        <div className="relative mt-1.5">
          <Icon
            data-signup-field-icon="inside"
            className="pointer-events-none absolute left-4 top-1/2 z-10 h-[18px] w-[18px] -translate-y-1/2 text-slate-400"
          />
          {children}
        </div>
      </Label>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[10px] border border-slate-200 bg-slate-50/70 px-3 py-2">
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="text-right text-xs font-semibold text-slate-900">{value}</dd>
    </div>
  );
}
