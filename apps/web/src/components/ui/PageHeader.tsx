import type { ComponentType, ReactNode } from "react";
import { Atmosphere } from "@/components/atmosphere/Atmosphere";
import { Breadcrumb, type BreadcrumbItem } from "./Breadcrumb";

interface PageHeaderProps {
  title: ReactNode;
  /** A short line under the title; one sentence at most. */
  lead?: ReactNode;
  /** The page path, from the home page down to this one. */
  breadcrumb?: readonly BreadcrumbItem[];
  /** The accessible name of the breadcrumb ("مسار الصفحة"). */
  breadcrumbLabel?: string;
  /** Page-level actions on the end side (they wrap under the title on phones). */
  actions?: ReactNode;
  /** Content under the title row, inside the same header (a step indicator, for example). */
  below?: ReactNode;
  /** An icon before the title. */
  icon?: ComponentType<{ size?: number }>;
  /** A small line above the title (for example the invoice kind, or a brand's logo and name). */
  eyebrow?: ReactNode;
  /** The title's own direction when it is a code or a Latin model name. */
  titleDir?: "ltr" | "rtl" | "auto";
  /** Wrap the header in the page container (default); turn off inside a page that already has one. */
  contained?: boolean;
  /** The dark theme's animated backdrop (full-width page headers of hero-like pages only: catalog, builder, builds, services). */
  atmosphere?: boolean;
  /** `forge`: the dark panel of a tool page (RIGX Builder), dark in both themes; `wash` (default): the light header panel. */
  tone?: "wash" | "forge";
  className?: string;
}

/**
 * The top of every storefront page, as a panel of its own (never loose text on the page): an optional breadcrumb, a tinted icon
 * tile, the page title, an optional lead line and the page actions, over a soft warm/cool wash with a faint grid.
 */
export function PageHeader({ title, lead, breadcrumb, breadcrumbLabel, actions, below, icon: Icon, eyebrow, titleDir, contained = true, atmosphere = false, tone = "wash", className = "" }: PageHeaderProps) {
  const forge = tone === "forge";
  return (
    <header className={`${contained ? "shell " : ""}pb-6 pt-5 md:pt-7${className ? ` ${className}` : ""}`}>
      <div
        data-theme={forge ? "dark" : undefined}
        className={`relative isolate flex flex-col gap-5 overflow-hidden rounded-panel border border-line px-5 py-6 md:px-9 md:py-8 ${forge ? "bg-forge text-ink shadow-lift" : "bg-wash shadow-soft"}`}
      >
        {atmosphere ? <Atmosphere cover={forge} /> : null}
        {forge ? <div aria-hidden="true" className="pointer-events-none absolute -top-24 end-[8%] -z-10 size-72 rounded-full bg-orange/20 blur-[100px]" /> : null}
        {breadcrumb ? <Breadcrumb items={breadcrumb} label={breadcrumbLabel} currentDir={titleDir} /> : null}
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="flex min-w-0 items-start gap-4">
            {Icon ? (
              <span aria-hidden="true" className="icon-settle flex size-13 shrink-0 items-center justify-center rounded-[16px] bg-flame text-white shadow-[0_12px_26px_-12px_var(--orange-glow)] max-md:hidden">
                <Icon size={26} />
              </span>
            ) : null}
            <div className="flex min-w-0 flex-col gap-2">
              {eyebrow ? <div className="type-eyebrow flex items-center gap-2">{eyebrow}</div> : null}
              <h1 dir={titleDir} className="m-0 min-w-0 type-page-title [unicode-bidi:isolate]">{title}</h1>
              {lead ? <p className="m-0 max-w-[68ch] text-[15px] leading-7 text-ink-muted">{lead}</p> : null}
            </div>
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
        {below}
      </div>
    </header>
  );
}
