import { Bell } from "lucide-react";
import { Surface } from "@/components/ui/Surface";
import { RequestHistoryCard, type RequestHistoryItem } from "./RequestHistoryCard";

type RequestHistoryPanelProps = {
  items: RequestHistoryItem[];
  loading?: boolean;
};

export function RequestHistoryPanel({ items, loading = false }: RequestHistoryPanelProps) {
  return (
    <Surface className="grid gap-3 p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="m-0 text-base font-black text-[#0d1b4c]">Talep Geçmişi</h2>
        <button type="button" className="text-xs font-black text-blue-700 transition hover:text-blue-800">
          Tümünü Gör
        </button>
      </div>

      <div className="grid max-h-[360px] gap-3 overflow-auto pr-1">
        {loading ? (
          <div className="rounded-2xl border border-dashed border-[#dfe7f4] bg-[#fbfdff] p-4 text-center text-xs font-bold text-[#8a96ad]">
            Talepler yükleniyor...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#dfe7f4] bg-[#fbfdff] p-4 text-center text-xs font-bold text-[#8a96ad]">
            Henüz talep bulunmuyor.
          </div>
        ) : (
          items.slice(0, 5).map((item) => <RequestHistoryCard key={item.id} item={item} />)
        )}
      </div>

      <div className="inline-flex items-start gap-2 rounded-2xl bg-[#f3f6ff] p-3 text-xs font-bold text-[#52617d]">
        <Bell className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        Talebiniz onaylandığında size bildirim gönderilecektir.
      </div>
    </Surface>
  );
}
