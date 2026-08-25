"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type Transition } from "framer-motion";
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  LockKeyhole,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { LandingHeader } from "@/components/landing/landing-header";
import { LoginForm } from "@/components/forms/login-form";
import SignupWizard from "@/components/forms/signup-wizard";

type AuthMode = "login" | "signup";

const benefits = [
  {
    icon: CalendarDays,
    title: "Akıllı Planlama",
    copy: "Nöbet, izin ve talepleri otomatik dengeleyin.",
    tone: "bg-[#eef2ff] text-[#3f4cf2]",
  },
  {
    icon: UsersRound,
    title: "Ekip Uyumu",
    copy: "Ekip içi iletişimi güçlendirin, uyumu artırın.",
    tone: "bg-[#f2eaff] text-[#7c3aed]",
  },
  {
    icon: ShieldCheck,
    title: "Güvenli Altyapı",
    copy: "Verileriniz KVKK uyumlu altyapı ile korunur.",
    tone: "bg-[#e9fbf2] text-[#20bd76]",
  },
  {
    icon: BarChart3,
    title: "Canlı Analiz",
    copy: "Performansı takip edin, kararları hızlandırın.",
    tone: "bg-[#fff3e7] text-[#f79009]",
  },
] as const;

const trustItems = [
  { icon: LockKeyhole, label: "KVKK uyumlu" },
  { icon: ShieldCheck, label: "Güvenli altyapı" },
  { icon: CheckCircle2, label: "Kesintisiz hizmet" },
] as const;

const loginSocialProviders = [
  { label: "Gmail", icon: "gmail" },
  { label: "Facebook", icon: "facebook" },
] as const;

export default function LoginPage() {
  const [mode, setMode] = useState<AuthMode>("login");
  const reducedMotion = useReducedMotion();
  const motionTransition: Transition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.32, ease: [0.22, 1, 0.36, 1] };

  return (
    <main className="relative min-h-[100dvh] overflow-x-hidden bg-[#f8faff] font-[var(--font-body)] text-[#111936]">
      <DecorativeBackdrop />
      <LandingHeader />

      <section
        aria-label="MediPlan giriş ekranı"
        className="relative z-10 mx-auto grid min-h-[calc(100dvh-72px)] w-full max-w-[1224px] animate-[mediplanPageEnter_420ms_cubic-bezier(0.22,1,0.36,1)_both] items-center gap-10 px-6 py-8 sm:px-10 lg:grid-cols-[minmax(500px,540px)_minmax(420px,490px)] lg:gap-12 lg:px-12 xl:gap-16 xl:px-14"
      >
        <section data-testid="login2-promo-panel" className="w-full max-w-[540px] py-6 lg:max-h-[590px] lg:py-0">
          <h1
            aria-label="Akıllı vardiya planlama ile iş yükünü dengele."
            className="max-w-[500px] font-[var(--font-heading)] text-[clamp(2.47rem,3.95vw,3.26rem)] font-bold leading-[0.98] tracking-[-0.045em] text-[#101734]"
          >
            Akıllı vardiya
            <br />
            planlama ile
            <br />
            <span className="text-[#4453f4]">iş yükünü</span> dengele.
          </h1>

          <p className="mt-[17px] max-w-[500px] text-[clamp(1.03rem,1.21vw,1.13rem)] leading-[1.55] text-[#65708b]">
            Adil, şeffaf ve verimli bir sistemle ekibinizin performansını artırın, süreçlerinizi kolaylaştırın.
          </p>

          <div data-testid="login2-benefits-grid" className="mt-6 grid gap-3.5 sm:grid-cols-2">
            {benefits.map(({ icon: Icon, title, copy, tone }) => (
              <article
                key={title}
                className="flex min-h-[86px] items-start gap-3.5 rounded-[14px] border border-[#dde4f2] bg-white/58 p-[17px] shadow-[0_18px_42px_rgba(54,69,126,0.06)] backdrop-blur-xl"
              >
                <span className={`grid h-[42px] w-[42px] shrink-0 place-items-center rounded-[12px] ${tone}`}>
                  <Icon className="h-[21px] w-[21px]" strokeWidth={2} />
                </span>
                <span>
                  <h2 className="text-[15px] font-semibold leading-5 text-[#111936]">{title}</h2>
                  <p className="mt-1 text-[14px] leading-[21px] text-[#65708b]">{copy}</p>
                </span>
              </article>
            ))}
          </div>

          <div
            aria-label="Güven göstergeleri"
            className="mt-4 grid gap-3 rounded-[14px] border border-[#dde4f2] bg-white/58 px-5 py-[13px] text-[14px] font-medium text-[#65708b] shadow-[0_18px_42px_rgba(54,69,126,0.05)] backdrop-blur-xl sm:grid-cols-3 sm:divide-x sm:divide-[#dde4f2]"
          >
            {trustItems.map(({ icon: Icon, label }) => (
              <span key={label} className="flex items-center justify-center gap-3 text-center">
                <Icon className="h-5 w-5 shrink-0 text-[#526078]" strokeWidth={1.9} />
                {label}
              </span>
            ))}
          </div>
        </section>

        <section className="flex w-full justify-center lg:justify-end">
          <div data-testid="login2-auth-card" className="w-full max-w-[463px] rounded-[22px] border border-white/80 bg-white/90 p-[25px] shadow-[0_34px_90px_rgba(69,83,137,0.18)] backdrop-blur-2xl sm:p-[34px] lg:p-[42px]">
            <h2 className="text-center font-[var(--font-heading)] text-[clamp(1.38rem,1.9vw,1.66rem)] font-medium italic leading-tight tracking-[-0.04em] text-[#111936]">
              {mode === "login" ? "MediPlan'a giriş yapın" : "MediPlan hesabı oluşturun"}
            </h2>

            <div
              role="tablist"
              aria-label="Kimlik doğrulama modu"
              className="relative mx-auto mt-[21px] grid h-[42px] w-3/4 grid-cols-2 rounded-[12px] border border-[#dde4f2] bg-[#f4f6fb] p-1 shadow-inner"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                onClick={() => setMode("login")}
                className={`relative z-10 grid place-items-center rounded-[9px] text-[14px] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4453f4] ${mode === "login" ? "font-semibold text-[#4453f4]" : "font-medium text-[#4d5873] hover:text-[#27335f]"}`}
              >
                {mode === "login" ? <TabHighlight transition={motionTransition} /> : null}
                Giriş yap
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signup"}
                onClick={() => setMode("signup")}
                className={`relative z-10 grid place-items-center rounded-[9px] text-[14px] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4453f4] ${mode === "signup" ? "font-semibold text-[#4453f4]" : "font-medium text-[#4d5873] hover:text-[#27335f]"}`}
              >
                {mode === "signup" ? <TabHighlight transition={motionTransition} /> : null}
                Kayıt ol
              </button>
            </div>

            <div className="mt-8">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={mode}
                  data-testid="login2-auth-motion-slot"
                  className="will-change-transform"
                  initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.985, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.985, filter: "blur(8px)" }}
                  transition={motionTransition}
                >
                  {mode === "login" ? (
                    <LoginForm
                      onRequestSignup={() => setMode("signup")}
                      socialProviders={loginSocialProviders}
                    />
                  ) : (
                    <SignupWizard embedded onRequestLogin={() => setMode("login")} />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>
      </section>
      <LoginFooter />
    </main>
  );
}

function TabHighlight({ transition }: { transition: Transition }) {
  return (
    <motion.span
      layoutId="login2-tab-highlight"
      data-testid="login2-tab-highlight"
      className="absolute inset-0 -z-10 rounded-[9px] bg-white shadow-[0_12px_24px_rgba(44,55,115,0.1)]"
      transition={transition}
    />
  );
}

function DecorativeBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-[10%] -top-[18%] h-[46rem] w-[46rem] rounded-full border border-[#cfdcff]" />
      <div className="absolute left-[41%] top-[15%] h-[132px] w-[132px] opacity-80 [background-image:radial-gradient(#b7c5fb_1.4px,transparent_1.4px)] [background-size:16px_16px]" />
      <div className="absolute -bottom-[18%] -left-[8%] h-[30rem] w-[30rem] rounded-full border border-[#cfdcff]" />
      <div className="absolute bottom-0 right-0 h-[38%] w-[38%] bg-[radial-gradient(circle_at_100%_100%,rgba(79,72,245,0.28),transparent_65%)]" />
    </div>
  );
}

function LoginFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-[#dde4f2]/80 bg-white/62 px-6 py-5 text-[13px] text-[#65708b] backdrop-blur-xl sm:px-10 lg:px-12">
      <div className="mx-auto flex w-full max-w-[1224px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p>© {year} MediPlan. Tüm hakları saklıdır.</p>
        <nav aria-label="Giriş alt bağlantıları" className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a href="/landing#features" className="transition hover:text-[#4453f4]">
            Özellikler
          </a>
          <a href="/landing#faq" className="transition hover:text-[#4453f4]">
            Yardım
          </a>
          <a href="/login2" className="transition hover:text-[#4453f4]">
            Klasik giriş
          </a>
        </nav>
      </div>
    </footer>
  );
}
