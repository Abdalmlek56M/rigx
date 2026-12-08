import type { ComponentType, ReactNode } from "react";

const EDGES = { default: "border-line", invalid: "border-error", accent: "border-orange" } as const;

/**
 * An admin section as an ERP panel: a sunken head band (the icon on a tinted tile, the title and the section's actions) over
 * the content. `className` goes on the panel itself (grid placement); the content keeps a 12 px rhythm. `tone` colours the edge (a
 * required answer missing, a result to notice); `field` names the form field the panel stands for, so a blocked save can scroll to it
 * and focus it. `flush` drops the content padding for a list or table that runs edge to edge under the head.
 */
export function SectionCard({ title, icon: Icon, actions, children, className, tone = "default", field, role, flush = false }: {
  title: string;
  icon?: ComponentType<{ size?: number }>;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  tone?: keyof typeof EDGES;
  field?: string;
  role?: "status";
  flush?: boolean;
}) {
  return (
    <section
      data-field={field} tabIndex={field ? -1 : undefined} role={role}
      className={`flex min-w-0 flex-col overflow-hidden rounded-card border bg-surface shadow-soft ${EDGES[tone]}${field ? " focus:outline-2 focus:outline-offset-2 focus:outline-orange" : ""}${className ? ` ${className}` : ""}`}
    >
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
      <div className={`flex min-w-0 flex-col${flush ? "" : " gap-3 p-4 md:p-5"}`}>{children}</div>
    </section>
  );
}
