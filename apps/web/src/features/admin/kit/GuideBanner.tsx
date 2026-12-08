"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDownIcon, InfoIcon } from "@/components/ui/icons";

interface GuideBannerProps {
  title: string;
  body: string;
  defaultOpen?: boolean;
}

/** Calm, collapsible contextual explanation bar for nuanced operational screens. */
export function GuideBanner({ title, body, defaultOpen = false }: GuideBannerProps) {
  const t = useTranslations("admin.kit.guide");
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-card border border-line bg-surface shadow-soft">
      <button
        type="button" aria-expanded={open} onClick={() => setOpen((current) => !current)}
        className="flex min-h-11 w-full items-center justify-between gap-3 px-4 py-2.5 text-start text-xs font-bold text-ink hover:bg-paper/60 sm:text-sm"
      >
        <span className="flex items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-soft text-orange-text">
            <InfoIcon size={14} />
          </span>
          <span>{title}</span>
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
          <span className="hidden sm:inline">{open ? t("hide") : t("show")}</span>
          <span aria-hidden="true" className={`flex transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
            <ChevronDownIcon size={16} />
          </span>
        </span>
      </button>
      {open ? (
        <div className="border-t border-line px-4 py-3 text-sm leading-relaxed text-ink-muted">
          {body}
        </div>
      ) : null}
    </div>
  );
}
