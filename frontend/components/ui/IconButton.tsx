import type { ButtonHTMLAttributes, ReactNode } from "react";

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  label: string;
};

export function IconButton({ children, label, className = "", ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#dbe5f6] bg-white text-[#40506d] transition hover:-translate-y-0.5 hover:border-blue-200 hover:bg-[#f3f7ff] hover:text-blue-600 active:translate-y-0 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
