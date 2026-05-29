import type { ReactNode } from "react";

type StatusBadgeProps = {
  status: "approved" | "rejected" | "pending" | "info";
  children: ReactNode;
};

const statusClass = {
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
  pending: "bg-orange-50 text-orange-700",
  info: "bg-blue-50 text-blue-700",
};

export function StatusBadge({ status, children }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-extrabold ${statusClass[status]}`}
    >
      {children}
    </span>
  );
}
