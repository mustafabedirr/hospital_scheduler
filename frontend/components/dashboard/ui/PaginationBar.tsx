"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import IconButton from "./IconButton";

export type PaginationBarProps = {
  page: number;
  totalPages: number;
  totalLabel?: string;
  pageSizeLabel?: string;
  onPageChange?: (page: number) => void;
  className?: string;
};

function getVisiblePages(page: number, totalPages: number) {
  const start = Math.max(1, page - 1);
  const end = Math.min(totalPages, page + 1);
  const pages: number[] = [];
  for (let item = start; item <= end; item += 1) {
    pages.push(item);
  }
  return pages;
}

export default function PaginationBar({
  page,
  totalPages,
  totalLabel,
  pageSizeLabel,
  onPageChange,
  className,
}: PaginationBarProps) {
  const safeTotal = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotal);
  const visiblePages = getVisiblePages(safePage, safeTotal);

  return (
    <div className={cn("grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-sm", className)}>
      <div className="min-w-0 truncate font-medium text-[#72809A]">{totalLabel}</div>
      <div className="flex items-center justify-center gap-2">
        <IconButton
          size="sm"
          aria-label="Önceki sayfa"
          disabled={safePage <= 1}
          onClick={() => onPageChange?.(safePage - 1)}
        >
          <ChevronLeft className="h-4 w-4" />
        </IconButton>
        {visiblePages.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange?.(item)}
            className={cn(
              "h-8 min-w-8 rounded-lg border px-2 text-sm font-bold transition active:scale-95",
              item === safePage
                ? "border-violet-200 bg-violet-100 text-[#6D5DF6]"
                : "border-[#DFE7F4] bg-white text-[#52627A] hover:bg-[#F7F9FD]"
            )}
          >
            {item}
          </button>
        ))}
        <IconButton
          size="sm"
          aria-label="Sonraki sayfa"
          disabled={safePage >= safeTotal}
          onClick={() => onPageChange?.(safePage + 1)}
        >
          <ChevronRight className="h-4 w-4" />
        </IconButton>
      </div>
      <div className="flex justify-end">
        {pageSizeLabel ? (
          <span className="rounded-xl border border-[#DFE7F4] bg-white px-3 py-2 text-xs font-bold text-[#52627A]">
            {pageSizeLabel}
          </span>
        ) : null}
      </div>
    </div>
  );
}
