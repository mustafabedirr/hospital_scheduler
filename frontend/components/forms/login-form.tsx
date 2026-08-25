"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";

const DASHBOARD_LOADING_KEY = "medishift-dashboard-loading";

type LoginFormProps = {
  onSubmitStart?: () => void;
  onSubmitError?: () => void;
  onRequestSignup?: () => void;
  socialProviders?: readonly SocialProvider[];
};

type SocialProvider = {
  label: string;
  icon: "google" | "microsoft" | "gmail" | "facebook";
};

const defaultSocialProviders: SocialProvider[] = [
  { label: "Google ile devam et", icon: "google" },
  { label: "Microsoft ile devam et", icon: "microsoft" },
];

export function LoginForm({
  onSubmitStart,
  onSubmitError,
  onRequestSignup,
  socialProviders = defaultSocialProviders,
}: LoginFormProps) {
  const router = useRouter();
  const { login, loading } = useAuth();
  const [rememberMe, setRememberMe] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.sessionStorage.removeItem(DASHBOARD_LOADING_KEY);
  }, []);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    onSubmitStart?.();
    window.sessionStorage.setItem(DASHBOARD_LOADING_KEY, "1");

    const result = await login(username, password);
    if (!result.ok) {
      window.sessionStorage.removeItem(DASHBOARD_LOADING_KEY);
      onSubmitError?.();
      setError("Giriş başarısız. Bilgileri kontrol edip tekrar deneyin.");
      return;
    }

    document.cookie = "hwm_session=1; Path=/; SameSite=Lax";
    router.push("/dashboard");
  };

  return (
    <form className="space-y-3" onSubmit={onSubmit} noValidate={false}>
      <div>
        <Label htmlFor="login-identifier" className="mb-1.5 block text-sm font-semibold text-slate-900">
          E-posta veya kullanıcı adı
        </Label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
          <Input
            id="login-identifier"
            type="text"
            name="username"
            autoComplete="username"
            required
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="ornek@hastane.com veya kullaniciadi"
            className="h-10 rounded-[10px] border-slate-200 bg-white pl-12 pr-4 text-[15px] text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:border-[#4854f5] focus-visible:ring-[#4854f5]/20"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="login-password" className="mb-1.5 block text-sm font-semibold text-slate-900">
          Şifre
        </Label>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
          <Input
            id="login-password"
            type={showPassword ? "text" : "password"}
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Şifrenizi girin"
            className="h-10 rounded-[10px] border-slate-200 bg-white pl-12 pr-12 text-[15px] text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:border-[#4854f5] focus-visible:ring-[#4854f5]/20"
          />
          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md text-slate-400 transition hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4854f5]"
            aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
          >
            {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 text-sm">
        <label className="flex cursor-pointer items-center gap-2.5 text-slate-600">
          <input
            type="checkbox"
            name="remember_me"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-[#4854f5] focus:ring-[#4854f5]"
          />
          <span>Beni hatırla</span>
        </label>
        <button type="button" className="font-semibold text-[#3f4cf2] transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4854f5]">
          Şifremi unuttum?
        </button>
      </div>

      {error ? <p role="alert" className="rounded-[10px] border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

      <Button type="submit" disabled={loading} className="h-10 w-full rounded-[10px] bg-[#4854f5] text-base font-semibold text-white shadow-[0_12px_24px_rgba(72,84,245,0.2)] transition hover:bg-[#3c47df] focus-visible:ring-[#4854f5]">
        {loading ? "Giriş yapılıyor..." : <span className="inline-flex items-center gap-3">Giriş yap <ArrowRight className="h-4 w-4" /></span>}
      </Button>

      <div className="flex items-center gap-3 py-0 text-sm text-slate-500">
        <span className="h-px flex-1 bg-slate-200" />
        <span>veya şununla devam et</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {socialProviders.map((provider) => (
          <button key={provider.label} type="button" className="flex h-9 items-center justify-center gap-2 rounded-[10px] border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4854f5]">
            <SocialProviderMark icon={provider.icon} />
            {provider.label}
          </button>
        ))}
      </div>

      <p className="pt-1 text-center text-sm text-slate-500">
        Hesabınız yok mu?{" "}
        {onRequestSignup ? (
          <button type="button" onClick={onRequestSignup} className="font-semibold text-[#3f4cf2] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4854f5]">Ücretsiz başlayın</button>
        ) : (
          <Link href="/signup" className="font-semibold text-[#3f4cf2] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4854f5]">Ücretsiz başlayın</Link>
        )}
      </p>
    </form>
  );
}

function SocialProviderMark({ icon }: { icon: SocialProvider["icon"] }) {
  if (icon === "microsoft") {
    return <MicrosoftMark />;
  }
  if (icon === "gmail") {
    return <GoogleMark testId="login2-google-mark" />;
  }
  if (icon === "facebook") {
    return <FacebookMark />;
  }
  return <GoogleMark />;
}

function GoogleMark({ testId }: { testId?: string }) {
  return (
    <span
      aria-hidden="true"
      data-testid={testId}
      className="grid h-5 w-5 place-items-center rounded-full bg-white text-[17px] font-bold leading-none shadow-[inset_0_0_0_1px_rgba(203,213,225,0.9)]"
    >
      <span className="bg-[conic-gradient(from_-35deg,#4285f4_0_25%,#34a853_0_44%,#fbbc05_0_67%,#ea4335_0_84%,#4285f4_0)] bg-clip-text text-transparent">
        G
      </span>
    </span>
  );
}

function MicrosoftMark() {
  return <span aria-hidden="true" className="grid h-4 w-4 grid-cols-2 gap-[1px]"><i className="bg-[#f25022]" /><i className="bg-[#7fba00]" /><i className="bg-[#00a4ef]" /><i className="bg-[#ffb900]" /></span>;
}

function FacebookMark() {
  return (
    <span aria-hidden="true" className="grid h-5 w-5 place-items-center rounded-full bg-[#1877f2] text-[15px] font-bold leading-none text-white">
      f
    </span>
  );
}
