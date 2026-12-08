import type { ReactNode } from "react";

/**
 * The head row of a section panel: a flame icon tile, the title (with an optional one-line hint under it) and the section's
 * actions on the end. Every storefront section opens with it, so a section title always sits inside its panel, never on the page.
 */
export function SectionHead({
  icon,
  title,
  hint,
  id,
  children
}: {
  /** The icon element at size 22 (an element, so server sections can hand it to client ones). */
  icon: ReactNode;
  title: string;
  hint?: string;
  id?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-3">
      <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-flame text-white shadow-[0_10px_22px_-12px_var(--orange-glow)] md:size-12">
        {icon}
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 id={id} className="m-0 type-block-title">{title}</h2>
        {hint ? <p className="m-0 truncate text-[13px] text-ink-muted">{hint}</p> : null}
      </div>
      {children ? <div className="ms-auto flex items-center gap-2">{children}</div> : null}
    </div>
  );
}

/** The panel a storefront section sits in (white card with the soft shadow). */
export const SECTION_PANEL = "reveal flex flex-col gap-5 rounded-panel border border-line bg-surface p-4 shadow-soft md:gap-6 md:p-6";

/** A "see all" link in a section head: a soft flame pill that fills on hover. */
export const SECTION_MORE_LINK =
  "press inline-flex h-10 items-center gap-1.5 rounded-full bg-orange-soft px-4 text-sm font-semibold text-orange-text transition-colors hover:bg-orange hover:text-white";
