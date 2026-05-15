"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type FilterToolbarProps = React.HTMLAttributes<HTMLDivElement> & {
  left?: React.ReactNode;
  right?: React.ReactNode;
};

export default function FilterToolbar({
  left,
  right,
  className,
  children,
  ...props
}: FilterToolbarProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DFE7F4] bg-white/95 p-3 shadow-[0_14px_34px_rgba(15,23,42,0.04)]",
        className
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
        {left}
        {children}
      </div>
      {right ? <div className="flex shrink-0 flex-wrap items-center gap-2">{right}</div> : null}
    </div>
  );
}
