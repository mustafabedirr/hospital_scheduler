"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type StatusTone = "success" | "warning" | "danger" | "info" | "pending" | "neutral";

const toneClasses: Record<StatusTone, string> = {
  success: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  warning: "bg-orange-50 text-orange-700 ring-orange-100",
  danger: "bg-red-50 text-red-700 ring-red-100",
  info: "bg-blue-50 text-[#3157E8] ring-blue-100",
  pending: "bg-violet-50 text-[#6D5DF6] ring-violet-100",
  neutral: "bg-slate-100 text-slate-600 ring-slate-200",
};

export type StatusBadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  tone?: StatusTone;
  dot?: boolean;
};

export default function StatusBadge({
  tone = "neutral",
  dot = false,
  className,
  children,
  ...props
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1",
        toneClasses[tone],
        className
      )}
      {...props}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}
