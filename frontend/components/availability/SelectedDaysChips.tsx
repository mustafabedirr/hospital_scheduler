import { X } from "lucide-react";

type SelectedDaysChipsProps = {
  dates: string[];
  onRemove: (date: string) => void;
};

function formatShortDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
  });
}

export function SelectedDaysChips({ dates, onRemove }: SelectedDaysChipsProps) {
  if (dates.length === 0) {
    return <p className="m-0 text-xs font-bold text-[#8a96ad]">Takvimden gün seçin.</p>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {dates.map((date) => (
        <button
          key={date}
          type="button"
          onClick={() => onRemove(date)}
          className="inline-flex h-7 items-center gap-1.5 rounded-full bg-blue-50 px-2.5 text-xs font-black text-blue-700 transition hover:bg-blue-100 active:scale-[0.98]"
        >
          {formatShortDate(date)}
          <X className="h-3.5 w-3.5" />
        </button>
      ))}
    </div>
  );
}
