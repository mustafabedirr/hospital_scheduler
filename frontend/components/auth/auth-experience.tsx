"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  CalendarDays,
  ChartNoAxesCombined,
  CircleCheck,
  LockKeyhole,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { LoginForm } from "@/components/forms/login-form";
import SignupWizard from "@/components/forms/signup-wizard";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type AuthMode = "login" | "signup";

type AuthExperienceProps = {
  initialMode: AuthMode;
  loginPath?: string;
  signupPath?: string;
};

const benefits = [
  { icon: CalendarDays, title: "Akıllı Planlama", copy: "Nöbet, izin ve talepleri otomatik dengeleyin." },
  { icon: UsersRound, title: "Ekip Uyumu", copy: "Ekip içi iletişimi güçlendirin, uyumu artırın." },
  { icon: ShieldCheck, title: "Güvenli Altyapı", copy: "Verileriniz KVKK uyumlu altyapı ile korunur." },
  { icon: ChartNoAxesCombined, title: "Canlı Analiz", copy: "Performansı takip edin, kararları hızlandırın." },
] as const;

const trustItems = [
  { icon: LockKeyhole, label: "KVKK uyumlu" },
  { icon: ShieldCheck, label: "Güvenli altyapı" },
  { icon: CircleCheck, label: "%99.9 kesintisiz hizmet" },
] as const;

export function AuthExperience({ initialMode, loginPath = "/login", signupPath = "/signup" }: AuthExperienceProps) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const reducedMotion = useReducedMotion();

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    router.replace(nextMode === "login" ? loginPath : signupPath);
  };

  return (
    <main className="auth-experience grid min-h-[100dvh] place-items-center overflow-x-hidden bg-[linear-gradient(180deg,#f8faff_0%,#eef3ff_100%)] p-4 font-[var(--font-body)] text-[#172344] sm:p-6">
      <section
        aria-label="MediPlan giriş ekranı"
        className="relative mx-auto grid h-[88dvh] w-full max-w-[1180px] overflow-hidden rounded-[24px] border border-white/45 bg-[radial-gradient(circle_at_86%_9%,rgba(167,183,255,0.34),transparent_27%),radial-gradient(circle_at_19%_86%,rgba(28,44,211,0.35),transparent_31%),linear-gradient(118deg,#3946f3_0%,#4c5bf6_52%,#7488fb_100%)] px-5 py-6 shadow-[0_28px_72px_rgba(39,54,159,0.22)] sm:px-7 sm:py-7 md:grid-cols-[minmax(0,5fr)_minmax(390px,6fr)] md:items-center md:gap-6 lg:px-[4%] lg:py-8 xl:grid-cols-[minmax(340px,5fr)_minmax(454px,6fr)] xl:gap-8"
      >
        <Decorations />

        <section className="relative z-10 flex h-full max-w-[460px] flex-col text-white md:py-2 lg:py-3">
          <div className="flex items-center gap-4">
            <span className="grid h-[52px] w-[52px] place-items-center rounded-2xl border border-white/18 bg-white/14 shadow-[0_14px_30px_rgba(24,38,126,0.18)] backdrop-blur">
              <Image
                src="/icons/medishift-brand.png"
                alt="MediPlan"
                width={38}
                height={38}
                priority
                unoptimized
                className="h-[38px] w-[38px] object-contain"
              />
            </span>
            <span className="font-[var(--font-heading)] text-[30px] font-bold tracking-[-0.045em]">MediPlan</span>
          </div>

          <div className="mt-7 md:mt-8 lg:mt-9">
            <h1
              aria-label="Akıllı vardiya planlama ile iş yükünü dengele."
              className="max-w-[460px] font-[var(--font-heading)] text-[clamp(2.35rem,3.15vw,3.12rem)] font-bold leading-[1.01] tracking-[-0.045em]"
            >
              Akıllı vardiya
              <br />
              planlama ile
              <br />
              iş yükünü dengele.
            </h1>
            <p className="mt-4 max-w-[460px] text-[clamp(0.95rem,1.12vw,1.04rem)] leading-[1.55] text-white/85">
              Adil, şeffaf ve verimli bir sistemle ekibinizin performansını artırın, süreçlerinizi kolaylaştırın.
            </p>
          </div>

          <div className="mt-5 border-t border-white/15 pt-5 lg:mt-6">
            <div className="grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 lg:gap-x-5 lg:gap-y-4">
              {benefits.map(({ icon: Icon, title, copy }) => (
                <article key={title} className="flex min-w-0 items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-2.5 backdrop-blur-sm">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/14 text-white">
                    <Icon className="h-5 w-5" strokeWidth={1.9} />
                  </span>
                  <div className="pt-0.5">
                    <h2 className="text-[14px] font-semibold text-white">{title}</h2>
                    <p className="mt-0.5 text-[12px] leading-[1.45] text-white/75">{copy}</p>
                  </div>
                </article>
              ))}
            </div>

            <div aria-label="Güven göstergeleri" className="mt-4 hidden items-center divide-x divide-white/15 rounded-xl border border-white/15 bg-white/[0.04] px-1 py-2.5 text-[12px] text-white/85 lg:flex">
              {trustItems.map(({ icon: Icon, label }) => (
                <span key={label} className="flex flex-1 items-center justify-center gap-2 px-3 text-center">
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                  {label}
                </span>
              ))}
            </div>
          </div>

        </section>

        <section
          data-testid="auth-form-column"
          className="relative z-10 mt-8 flex h-full min-h-0 items-center justify-center md:mt-0 md:justify-end"
        >
          <Card
            role="region"
            aria-label="Kimlik doğrulama"
            className="flex h-[calc(100%-3rem)] max-h-full w-full max-w-[454px] overflow-hidden rounded-[24px] border border-white/65 bg-white/95 text-slate-950 shadow-[0_28px_80px_rgba(30,45,120,0.18)] backdrop-blur-xl"
          >
            <CardContent className="flex min-h-0 flex-1 flex-col p-0">
              <div
                data-testid="auth-card-header"
                className="shrink-0 border-b border-slate-100 bg-[linear-gradient(180deg,#ffffff_0%,#f8faff_100%)] px-5 pb-3 pt-5 sm:px-6 lg:px-7"
              >
                <div className="mb-4">
                  <h2 className="text-center font-[var(--font-heading)] text-[28px] font-bold leading-tight tracking-[-0.04em] text-slate-950">
                    {mode === "login" ? "MediPlan'a giriş yapın" : "MediPlan hesabı oluşturun"}
                  </h2>
                </div>

                <Tabs value={mode} onValueChange={(value) => switchMode(value as AuthMode)}>
                  <TabsList
                    aria-label="Kimlik doğrulama modu"
                    className="grid h-10 w-full grid-cols-2 rounded-[14px] border border-slate-200 bg-slate-100/80 p-1"
                  >
                    <TabsTrigger
                      value="login"
                      className="rounded-[10px] text-sm font-semibold text-slate-600 data-[state=active]:bg-white data-[state=active]:text-[#4854f5] data-[state=active]:shadow-[0_8px_18px_rgba(30,45,120,0.08)]"
                    >
                      Giriş yap
                    </TabsTrigger>
                    <TabsTrigger
                      value="signup"
                      className="rounded-[10px] text-sm font-semibold text-slate-600 data-[state=active]:bg-white data-[state=active]:text-[#4854f5] data-[state=active]:shadow-[0_8px_18px_rgba(30,45,120,0.08)]"
                    >
                      Kayıt ol
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              <div
                data-testid="auth-card-body"
                className="flex min-h-0 flex-1 flex-col px-5 py-4 sm:px-6 lg:px-7"
              >
                <motion.div
                  data-testid="auth-card-form-slot"
                  key={mode}
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="min-h-0 flex-1"
                >
                  {mode === "login" ? (
                    <LoginForm onRequestSignup={() => switchMode("signup")} />
                  ) : (
                    <SignupWizard embedded onRequestLogin={() => switchMode("login")} />
                  )}
                </motion.div>
              </div>
            </CardContent>
          </Card>
        </section>
      </section>
    </main>
  );
}

function Decorations() {
  return (
    <div
      aria-hidden="true"
      data-auth-decorations="true"
      className="pointer-events-none absolute inset-x-0 top-1/2 h-[88dvh] -translate-y-1/2 overflow-hidden"
    >
      <div className="absolute -left-[9%] -top-[30%] h-[62%] w-[48%] rounded-[50%] border border-white/[0.07]" />
      <div className="absolute left-[42%] top-[13%] h-[122px] w-[122px] opacity-55 [background-image:radial-gradient(rgba(255,255,255,0.65)_1.25px,transparent_1.25px)] [background-size:14px_14px]" />
      <div className="absolute -bottom-4 left-3 h-[112px] w-[112px] opacity-45 [background-image:radial-gradient(rgba(255,255,255,0.55)_1.2px,transparent_1.2px)] [background-size:14px_14px]" />
      <div className="absolute right-6 top-2 h-[90px] w-[90px] opacity-35 [background-image:radial-gradient(rgba(255,255,255,0.5)_1px,transparent_1px)] [background-size:13px_13px]" />
    </div>
  );
}
