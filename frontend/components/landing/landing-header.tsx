"use client";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { navigationItems } from "./landing-content";

export function LandingHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-white/70 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 rounded-md" aria-label="MediPlan ana sayfa"><span className="grid size-10 place-items-center rounded-xl bg-primary"><Image src="/icons/medishift-icon-selected.svg" alt="" width={24} height={24} /></span><span className="text-xl font-extrabold">MediPlan</span></Link>
        <nav aria-label="Ana navigasyon" className="hidden items-center gap-1 lg:flex">{navigationItems.map((item) => <Button key={item.href} asChild variant="ghost"><a href={item.href}>{item.label}</a></Button>)}</nav>
        <div className="hidden items-center gap-2 lg:flex"><Button asChild variant="ghost"><Link href="/login">Giriş yap</Link></Button><Button asChild className="rounded-xl"><Link href="/signup">Demo talep et</Link></Button></div>
        <Button type="button" size="icon" variant="ghost" className="lg:hidden" aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? "Menüyü kapat" : "Menüyü aç"} onClick={() => setOpen((value) => !value)}>{open ? <X /> : <Menu />}</Button>
      </div>
      {open ? <nav id="mobile-navigation" aria-label="Mobil navigasyon" className="border-t border-border bg-card px-5 py-4 lg:hidden"><div className="mx-auto flex max-w-7xl flex-col gap-1">{navigationItems.map((item) => <Button key={item.href} asChild variant="ghost" className="justify-start"><a href={item.href} onClick={() => setOpen(false)}>{item.label}</a></Button>)}<div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-4"><Button asChild variant="outline"><Link href="/login">Giriş yap</Link></Button><Button asChild><Link href="/signup">Demo talep et</Link></Button></div></div></nav> : null}
    </header>
  );
}
