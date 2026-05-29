import { CalendarCheck, CircleOff, Sun } from "lucide-react";

export type AvailabilityRequestType = "leave" | "unavailable" | "preferred_off";

type RequestTypeSelectorProps = {
  value: AvailabilityRequestType;
  onChange: (value: AvailabilityRequestType) => void;
};

const options = [
  { value: "leave" as const, label: "İzin", icon: CalendarCheck, color: "text-blue-600" },
  { value: "unavailable" as const, label: "Uygun Değil", icon: CircleOff, color: "text-red-500" },
  { value: "preferred_off" as const, label: "Tercihli Boş Gün", icon: Sun, color: "text-orange-500" },
];

export function RequestTypeSelector({ value, onChange }: RequestTypeSelectorProps) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {options.map((option) => {
        const Icon = option.icon;
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`grid min-h-[72px] place-items-center gap-1 rounded-2xl border px-2 text-center text-[11px] font-black transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50 active:translate-y-0 ${
              active
                ? "border-blue-500 bg-blue-50 text-blue-800 shadow-[0_12px_24px_rgba(37,99,235,0.12)]"
                : "border-[#dfe7f4] bg-white text-[#0d1b4c]"
            }`}
          >
            <Icon className={`h-5 w-5 ${option.color}`} />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
