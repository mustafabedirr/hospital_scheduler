import { StatusBadge } from "@/components/ui/StatusBadge";

export type RequestHistoryStatus = "approved" | "rejected" | "pending";

export type RequestHistoryItem = {
  id: string | number;
  dateLabel: string;
  timeLabel: string;
  requestTypeLabel: string;
  createdAtLabel: string;
  status: RequestHistoryStatus;
};

type RequestHistoryCardProps = {
  item: RequestHistoryItem;
};

const statusText: Record<RequestHistoryStatus, string> = {
  approved: "Onaylandı",
  rejected: "Reddedildi",
  pending: "Beklemede",
};

export function RequestHistoryCard({ item }: RequestHistoryCardProps) {
  return (
    <article className="grid gap-2 rounded-2xl border border-[#dfe7f4] bg-white p-3 transition hover:-translate-y-0.5 hover:shadow-[0_14px_24px_rgba(15,23,42,0.08)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="m-0 text-sm font-black text-[#0d1b4c]">{item.dateLabel}</h3>
          <p className="m-0 mt-1 text-xs font-black text-[#0d1b4c]">{item.timeLabel}</p>
        </div>
        <StatusBadge status={item.status}>{statusText[item.status]}</StatusBadge>
      </div>
      <p className="m-0 text-xs font-black text-blue-700">{item.requestTypeLabel}</p>
      <p className="m-0 text-[11px] font-bold text-[#8a96ad]">Oluşturulma: {item.createdAtLabel}</p>
    </article>
  );
}
