"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type ShiftTone = "mesai" | "nobet" | "izin" | "dinlenme" | "empty";

const toneClasses: Record<ShiftTone, string> = {
  mesai: "border-emerald-200 bg-emerald-50 text-emerald-700",
  nobet: "border-violet-200 bg-violet-50 text-[#6D5DF6]",
  izin: "border-orange-200 bg-orange-50 text-orange-700",
  dinlenme: "border-slate-200 bg-slate-100 text-slate-600",
  empty: "border-slate-200 bg-white text-slate-500",
};

export type ShiftChipProps = React.HTMLAttributes<HTMLSpanElement> & {
  tone?: ShiftTone;
  shortLabel?: string;
};

export default function ShiftChip({
  tone = "empty",
  shortLabel,
  className,
  children,
  ...props
}: ShiftChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-bold leading-none",
        toneClasses[tone],
        className
      )}
      {...props}
    >
      {shortLabel ? (
        <span className="flex h-4 w-4 items-center justify-center rounded border border-current bg-white/60 text-[10px]">
          {shortLabel}
        </span>
      ) : null}
      {children}
    </span>
  );
}
