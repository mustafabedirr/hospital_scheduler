"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { navigationItems, primaryCtaLabel } from "./landing-content";

export function LandingHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/90 backdrop-blur-xl">
      <div className="landing-shell flex h-[72px] items-center justify-between">
        <Link href="#top" className="flex items-center gap-3 rounded-lg" aria-label="MediPlan ana sayfa"><span className="grid size-10 place-items-center rounded-xl bg-primary shadow-sm"><Image className="landing-brand-mark-spin" src="/icons/medishift-icon-selected.svg" alt="" width={24} height={24} priority /></span><span className="font-heading text-xl font-extrabold tracking-[-0.035em]">MediPlan</span></Link>
        <nav aria-label="Ana navigasyon" className="hidden items-center gap-1 lg:flex">{navigationItems.map((item) => <Button key={item.href} asChild variant="ghost" className="rounded-xl text-muted-foreground"><a href={item.href}>{item.label}</a></Button>)}</nav>
        <div className="hidden items-center gap-2 lg:flex"><Button asChild variant="ghost" className="rounded-xl"><Link href="/login">Giriş yap</Link></Button><Button asChild className="rounded-xl px-5"><Link href="/signup">{primaryCtaLabel}</Link></Button></div>
        <Button type="button" size="icon" variant="outline" className="rounded-xl lg:hidden" aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? "Menüyü kapat" : "Menüyü aç"} onClick={() => setOpen((value) => !value)}>{open ? <X /> : <Menu />}</Button>
      </div>
      {open ? <nav id="mobile-navigation" aria-label="Mobil navigasyon" className="border-t border-border bg-card py-4 lg:hidden"><div className="landing-shell flex flex-col gap-1">{navigationItems.map((item) => <Button key={item.href} asChild variant="ghost" className="justify-start rounded-xl"><a href={item.href} onClick={() => setOpen(false)}>{item.label}</a></Button>)}<div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-4"><Button asChild variant="outline" className="rounded-xl"><Link href="/login">Giriş yap</Link></Button><Button asChild className="rounded-xl"><Link href="/signup">{primaryCtaLabel}</Link></Button></div></div></nav> : null}
    </header>
  );
}
