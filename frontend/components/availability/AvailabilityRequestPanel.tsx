import { Send, Trash2 } from "lucide-react";
import { Surface } from "@/components/ui/Surface";
import { RequestTypeSelector, type AvailabilityRequestType } from "./RequestTypeSelector";
import { SelectedDaysChips } from "./SelectedDaysChips";

export type ShiftScope = "all" | "mesai" | "nobet" | "gunduz" | "gece";

export type AvailabilityRequestDraft = {
  requestType: AvailabilityRequestType;
  selectedDates: string[];
  shiftScope: ShiftScope;
  note: string;
};

type AvailabilityRequestPanelProps = {
  draft: AvailabilityRequestDraft;
  saving: boolean;
  error: string | null;
  success: string | null;
  onChange: (draft: AvailabilityRequestDraft) => void;
  onClear: () => void;
  onSubmit: () => void;
};

const shiftScopes: Array<{ value: ShiftScope; label: string }> = [
  { value: "all", label: "Tüm Vardiyalar" },
  { value: "mesai", label: "Mesai" },
  { value: "nobet", label: "Nöbet" },
  { value: "gunduz", label: "Gündüz" },
  { value: "gece", label: "Gece" },
];

export function AvailabilityRequestPanel({
  draft,
  saving,
  error,
  success,
  onChange,
  onClear,
  onSubmit,
}: AvailabilityRequestPanelProps) {
  const disabled = saving || draft.selectedDates.length === 0 || !draft.requestType;

  return (
    <Surface className="grid gap-4 p-4">
      <div>
        <h2 className="m-0 text-base font-black text-[#0d1b4c]">Talep Oluştur</h2>
        <p className="m-0 mt-1 text-xs font-bold text-[#63708a]">
          {draft.selectedDates.length} gün seçildi
        </p>
      </div>

      <RequestTypeSelector
        value={draft.requestType}
        onChange={(requestType) => onChange({ ...draft, requestType })}
      />

      <div className="grid gap-2">
        <p className="m-0 text-xs font-black text-[#0d1b4c]">Seçilen Günler</p>
        <SelectedDaysChips
          dates={draft.selectedDates}
          onRemove={(date) =>
            onChange({
              ...draft,
              selectedDates: draft.selectedDates.filter((item) => item !== date),
            })
          }
        />
      </div>

      <div className="grid grid-cols-[0.9fr_1.1fr] gap-3">
        <label className="grid gap-1.5 text-xs font-black text-[#0d1b4c]">
          Vardiya
          <select
            value={draft.shiftScope}
            onChange={(event) => onChange({ ...draft, shiftScope: event.target.value as ShiftScope })}
            className="h-11 rounded-xl border border-[#dfe7f4] bg-white px-3 text-xs font-bold text-[#40506d] outline-none transition hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          >
            {shiftScopes.map((scope) => (
              <option key={scope.value} value={scope.value}>
                {scope.label}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1.5 text-xs font-black text-[#0d1b4c]">
          Not
          <textarea
            maxLength={150}
            value={draft.note}
            onChange={(event) => onChange({ ...draft, note: event.target.value.slice(0, 150) })}
            placeholder="Not eklemek ister misiniz?"
            className="h-20 resize-none rounded-xl border border-[#dfe7f4] bg-white p-3 text-xs font-bold text-[#40506d] outline-none transition hover:border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
          <span className="text-right text-[11px] font-bold text-[#8a96ad]">{draft.note.length} / 150</span>
        </label>
      </div>

      {error ? <div className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700">{error}</div> : null}
      {success ? <div className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">{success}</div> : null}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onClear}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#dfe7f4] bg-white text-xs font-black text-[#52617d] transition hover:-translate-y-0.5 hover:bg-[#f6f8fe] active:translate-y-0"
        >
          <Trash2 className="h-4 w-4" />
          Temizle
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={onSubmit}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 text-xs font-black text-white shadow-[0_14px_28px_rgba(37,99,235,0.24)] transition hover:-translate-y-0.5 hover:bg-blue-700 active:translate-y-0 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
        >
          <Send className="h-4 w-4" />
          {saving ? "Gönderiliyor..." : "Talebi Gönder"}
        </button>
      </div>
    </Surface>
  );
}
