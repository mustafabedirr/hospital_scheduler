import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { navigationItems, primaryCtaLabel } from "./landing-content";

export function LandingFooter() {
  return (
    <footer data-landing-reveal className="bg-card px-5 pb-8 pt-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 md:grid-cols-[1fr_auto_auto]">
          <div>
            <Link href="#top" className="inline-flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-primary">
                <Image src="/icons/medishift-icon-selected.svg" alt="" width={24} height={24} />
              </span>
              <span className="font-heading text-xl font-extrabold">MediPlan</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground">
              Sağlık ekiplerinin vardiya, izin ve iletişim süreçlerini tek bir anlaşılır çalışma
              alanında buluşturur.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-sm font-extrabold">Ürün</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {navigationItems.map((item) => (
                <li key={item.href}>
                  <a className="transition hover:text-primary" href={item.href}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-heading text-sm font-extrabold">Hesap</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li>
                <Link className="transition hover:text-primary" href="/login">
                  Giriş yap
                </Link>
              </li>
              <li>
                <Link className="inline-flex items-center gap-1 transition hover:text-primary" href="/signup">
                  {primaryCtaLabel}
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <Separator className="my-8" />
        <div className="flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} MediPlan. Tüm hakları saklıdır.</p>
          <p>Sağlık ekipleri için Türkiye'de tasarlandı.</p>
        </div>
      </div>
    </footer>
  );
}
