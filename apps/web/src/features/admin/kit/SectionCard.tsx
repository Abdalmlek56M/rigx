import type { ComponentType, ReactNode } from "react";

/**
 * An admin section as an ERP panel: a sunken head band (the icon on a tinted tile, the title and the section's actions) over
 * the content. `className` goes on the panel itself (grid placement); the content keeps a 12 px rhythm.
 */
export function SectionCard({ title, icon: Icon, actions, children, className }: {
  title: string;
  icon?: ComponentType<{ size?: number }>;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`flex min-w-0 flex-col overflow-hidden rounded-card border border-line bg-surface shadow-soft${className ? ` ${className}` : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sunken/60 px-4 py-3 md:px-5">
        <h2 className="m-0 flex min-w-0 items-center gap-2.5 type-section-title">
          {Icon ? (
            <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-orange-soft text-orange-text">
              <Icon size={18} />
            </span>
          ) : null}
          {title}
        </h2>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      <div className="flex min-w-0 flex-col gap-3 p-4 md:p-5">{children}</div>
    </section>
  );
}
