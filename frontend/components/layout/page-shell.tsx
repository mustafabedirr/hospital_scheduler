import type { ReactNode } from "react";

type PageShellProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
};

export function PageShell({
  eyebrow,
  title,
  description,
  actions,
  children,
}: PageShellProps) {
  return (
    <section className="mediplan-page-shell" data-testid="mediplan-page-shell">
      <header className="mediplan-page-header">
        <div className="mediplan-page-heading">
          {eyebrow ? <span className="mediplan-page-eyebrow">{eyebrow}</span> : null}
          <h1>{title}</h1>
          {description ? <p>{description}</p> : null}
        </div>
        {actions ? <div className="mediplan-page-actions">{actions}</div> : null}
      </header>
      <div className="mediplan-page-surface">{children}</div>
    </section>
  );
}
