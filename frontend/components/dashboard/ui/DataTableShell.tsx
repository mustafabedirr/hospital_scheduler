"use client";

import * as React from "react";
import { CircleHelp } from "lucide-react";
import { cn } from "@/lib/utils";

export type DataTableShellProps = {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
};

export default function DataTableShell({
  title,
  description,
  actions,
  footer,
  className,
  bodyClassName,
  children,
}: DataTableShellProps) {
  return (
    <section
      className={cn(
        "flex min-h-0 flex-col overflow-hidden rounded-2xl border border-[#DFE7F4] bg-white/95 shadow-[0_16px_44px_rgba(15,23,42,0.05)]",
        className
      )}
    >
      {(title || actions) && (
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E6ECF5] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            {title ? (
              <h2 className="truncate text-base font-bold tracking-[-0.02em] text-[#101A3C]">
                {title}
              </h2>
            ) : null}
            {description ? (
              <span className="group relative inline-flex">
                <CircleHelp className="h-4 w-4 text-[#72809A]" />
                <span className="pointer-events-none absolute left-0 top-6 z-50 hidden w-72 rounded-xl border border-[#DFE7F4] bg-white px-3 py-2 text-xs font-semibold leading-5 text-[#64748B] shadow-[0_18px_42px_rgba(15,23,42,0.12)] group-hover:block">
                  {description}
                </span>
              </span>
            ) : null}
          </div>
          {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
        </div>
      )}
      <div className={cn("min-h-0 flex-1 overflow-auto", bodyClassName)}>{children}</div>
      {footer ? (
        <div className="shrink-0 border-t border-[#E6ECF5] bg-white/95 px-4 py-3">
          {footer}
        </div>
      ) : null}
    </section>
  );
}
