"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type IconButtonTone = "secondary" | "primary" | "danger" | "success";
type IconButtonSize = "sm" | "md" | "lg";

const toneClasses: Record<IconButtonTone, string> = {
  secondary: "border-[#DFE7F4] bg-white text-[#52627A] hover:border-[#C9D6EA] hover:bg-[#F7F9FD]",
  primary: "border-blue-100 bg-blue-50 text-[#3157E8] hover:border-blue-200 hover:bg-blue-100",
  danger: "border-red-100 bg-red-50 text-red-600 hover:border-red-200 hover:bg-red-100",
  success: "border-emerald-100 bg-emerald-50 text-emerald-600 hover:border-emerald-200 hover:bg-emerald-100",
};

const sizeClasses: Record<IconButtonSize, string> = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-11 w-11",
};

export type IconButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: IconButtonTone;
  size?: IconButtonSize;
};

const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, tone = "secondary", size = "md", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-xl border transition duration-150 active:scale-95 disabled:pointer-events-none disabled:opacity-50",
        toneClasses[tone],
        sizeClasses[size],
        className
      )}
      {...props}
    />
  )
);

IconButton.displayName = "IconButton";

export default IconButton;
