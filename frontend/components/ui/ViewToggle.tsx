import type { ReactNode } from "react";

export type ViewToggleOption<T extends string> = {
  value: T;
  label: string;
  icon?: ReactNode;
};

type ViewToggleProps<T extends string> = {
  value: T;
  options: Array<ViewToggleOption<T>>;
  onChange: (value: T) => void;
  className?: string;
};

export function ViewToggle<T extends string>({
  value,
  options,
  onChange,
  className = "",
}: ViewToggleProps<T>) {
  return (
    <div
      className={`inline-flex items-center rounded-xl border border-[#dfe7f4] bg-white p-1 ${className}`}
    >
      {options.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`inline-flex h-8 items-center justify-center gap-2 rounded-lg px-3 text-xs font-extrabold transition ${
              active
                ? "bg-blue-600 text-white shadow-[0_10px_22px_rgba(37,99,235,0.22)]"
                : "text-[#52617d] hover:bg-[#f3f7ff] hover:text-blue-600"
            }`}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
