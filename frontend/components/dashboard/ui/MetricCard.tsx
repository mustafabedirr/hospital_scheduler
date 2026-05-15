"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type MetricTone = "blue" | "purple" | "green" | "orange" | "red" | "slate";

const toneClasses: Record<MetricTone, { icon: string; accent: string; dot: string }> = {
  blue: {
    icon: "bg-blue-50 text-[#3157E8]",
    accent: "border-b-[#3157E8]",
    dot: "bg-[#3157E8]",
  },
  purple: {
    icon: "bg-violet-50 text-[#6D5DF6]",
    accent: "border-b-[#6D5DF6]",
    dot: "bg-[#6D5DF6]",
  },
  green: {
    icon: "bg-emerald-50 text-emerald-600",
    accent: "border-b-emerald-500",
    dot: "bg-emerald-500",
  },
  orange: {
    icon: "bg-orange-50 text-orange-500",
    accent: "border-b-orange-400",
    dot: "bg-orange-400",
  },
  red: {
    icon: "bg-red-50 text-red-500",
    accent: "border-b-red-400",
    dot: "bg-red-400",
  },
  slate: {
    icon: "bg-slate-100 text-slate-600",
    accent: "border-b-slate-300",
    dot: "bg-slate-400",
  },
};

export type MetricCardProps = {
  label: string;
  value: React.ReactNode;
  description?: string;
  icon?: React.ReactNode;
  tone?: MetricTone;
  trend?: React.ReactNode;
  className?: string;
};

export default function MetricCard({
  label,
  value,
  description,
  icon,
  tone = "blue",
  trend,
  className,
}: MetricCardProps) {
  const toneClass = toneClasses[tone];

  return (
    <article
      className={cn(
        "relative overflow-hidden rounded-2xl border border-[#DFE7F4] border-b-2 bg-white/95 p-4 shadow-[0_16px_40px_rgba(15,23,42,0.05)]",
        toneClass.accent,
        className
      )}
    >
      <div className="flex items-center gap-4">
        {icon ? (
          <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl", toneClass.icon)}>
            {icon}
          </div>
        ) : null}
        <div className="min-w-0">
          <p className="truncate text-xs font-bold uppercase tracking-[0.08em] text-[#72809A]">
            {label}
          </p>
          <div className="mt-1 text-2xl font-bold tracking-[-0.04em] text-[#101A3C]">
            {value}
          </div>
          {description ? (
            <p className="mt-1 flex items-center gap-2 text-sm font-medium text-[#64748B]">
              <span className={cn("h-1.5 w-1.5 rounded-full", toneClass.dot)} />
              {description}
            </p>
          ) : null}
        </div>
      </div>
      {trend ? <div className="absolute right-4 top-4">{trend}</div> : null}
    </article>
  );
}
