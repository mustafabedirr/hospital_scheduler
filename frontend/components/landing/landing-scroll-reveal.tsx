"use client";

import { ReactNode, useEffect, useRef } from "react";

type LandingScrollRevealProps = {
  children: ReactNode;
};

export function LandingScrollReveal({ children }: LandingScrollRevealProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const revealItems = Array.from(
      root.querySelectorAll<HTMLElement>("[data-landing-reveal]"),
    );

    if (!("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.setAttribute("data-landing-revealed", "true"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.setAttribute("data-landing-revealed", "true");
          observer.unobserve(entry.target);
        });
      },
      {
        rootMargin: "0px 0px -12% 0px",
        threshold: 0.16,
      },
    );

    revealItems.forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={rootRef} data-landing-reveal-root className="landing-reveal-root">
      {children}
    </div>
  );
}
