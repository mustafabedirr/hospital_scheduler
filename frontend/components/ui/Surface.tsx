import type { ReactNode } from "react";

type SurfaceProps = {
  children: ReactNode;
  className?: string;
};

export function Surface({ children, className = "" }: SurfaceProps) {
  return (
    <section
      className={`rounded-[18px] border border-[#dfe7f4] bg-white shadow-[0_14px_34px_rgba(23,37,84,0.06)] ${className}`}
    >
      {children}
    </section>
  );
}
