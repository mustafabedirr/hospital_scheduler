"use client";

import * as React from "react";
import { CircleHelp } from "lucide-react";
import { cn } from "@/lib/utils";

export type PageHeaderProps = {
  title: string;
  description?: string;
  eyebrow?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
};

export default function PageHeader({
  title,
  description,
  eyebrow,
  icon,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn("flex items-start justify-between gap-4", className)}>
      <div className="flex min-w-0 items-start gap-3">
        {icon ? (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#DFE7F4] bg-white/90 text-[#3157E8] shadow-[0_12px_26px_rgba(49,87,232,0.08)]">
            {icon}
          </div>
        ) : null}
        <div className="min-w-0">
          {eyebrow ? (
            <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#3157E8]">
              {eyebrow}
            </p>
          ) : null}
          <div className="flex min-w-0 items-center gap-2">
            <h1 className="truncate text-2xl font-bold tracking-[-0.035em] text-[#101A3C]">
              {title}
            </h1>
            {description ? (
              <span className="group relative inline-flex">
                <CircleHelp className="h-4 w-4 text-[#72809A]" aria-hidden="true" />
                <span className="pointer-events-none absolute left-1/2 top-6 z-50 hidden w-72 -translate-x-1/2 rounded-xl border border-[#DFE7F4] bg-white px-3 py-2 text-xs font-semibold leading-5 text-[#64748B] shadow-[0_18px_42px_rgba(15,23,42,0.12)] group-hover:block">
                  {description}
                </span>
              </span>
            ) : null}
          </div>
        </div>
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>
  );
}
