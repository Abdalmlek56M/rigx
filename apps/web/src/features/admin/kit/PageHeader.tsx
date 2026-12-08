"use client";

import type { ReactNode } from "react";
import { usePathname } from "@/i18n/navigation";
import { areaFor } from "../admin-nav";
import { AREA_ICONS } from "../admin-nav-icons";

/**
 * The top of every admin page, as a panel of its own: the area's icon on a flame tile (the same icon as in the sidebar), the
 * title and an optional subtitle, and the page's actions at the end (they wrap under the title on phones).
 */
export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  const area = areaFor(usePathname());
  const Icon = area ? AREA_ICONS[area.key] : null;
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-panel border border-line bg-wash px-4 py-4 shadow-soft md:px-6">
      <div className="flex min-w-0 items-center gap-3.5">
        {Icon ? (
          <span aria-hidden="true" className="icon-settle flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-flame text-white shadow-[0_12px_26px_-12px_var(--orange-glow)] md:size-12">
            <Icon size={22} />
          </span>
        ) : null}
        <div className="flex min-w-0 flex-col gap-0.5">
          <h1 className="m-0 type-block-title">{title}</h1>
          {subtitle ? <p className="m-0 text-sm text-ink-muted">{subtitle}</p> : null}
        </div>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

/** A form's message for errors that belong to no field. */
export function FormMessage({ message }: { message: string | null }) {
  return message ? <p role="alert" className="m-0 rounded-control bg-paper px-3 py-2 text-sm font-bold text-error-text">{message}</p> : null;
}
