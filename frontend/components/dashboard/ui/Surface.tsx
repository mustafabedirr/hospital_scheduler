"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type SurfacePadding = "none" | "sm" | "md" | "lg";

const paddingClasses: Record<SurfacePadding, string> = {
  none: "p-0",
  sm: "p-3",
  md: "p-4",
  lg: "p-5",
};

export type SurfaceProps = React.HTMLAttributes<HTMLDivElement> & {
  as?: "div" | "section" | "article";
  padding?: SurfacePadding;
  fullHeight?: boolean;
};

export default function Surface({
  as: Component = "section",
  className,
  padding = "md",
  fullHeight = false,
  ...props
}: SurfaceProps) {
  return (
    <Component
      className={cn(
        "rounded-2xl border border-[#DFE7F4] bg-white/95 shadow-[0_16px_44px_rgba(15,23,42,0.05)]",
        paddingClasses[padding],
        fullHeight && "min-h-0 flex-1",
        className
      )}
      {...props}
    />
  );
}
