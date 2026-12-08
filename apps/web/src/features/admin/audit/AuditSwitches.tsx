"use client";

import { useTranslations } from "next-intl";
import { ClipboardIcon, LockIcon, ShieldIcon, UsersIcon } from "@/components/ui/icons";
import { AUDIT_SIDES, AUDIT_VIEWS, type AuditSide, type AuditView } from "./audit-rules";

const SIDE_ICONS = { team: ShieldIcon, store: UsersIcon } as const;
const VIEW_ICONS = { changes: ClipboardIcon, security: LockIcon } as const;

/**
 * The two halves of the logs as two large tabs: the store team's work (owner and staff) and the store's own (customers, guests,
 * background jobs). Each says in a line what it holds; the open one is lit orange with a bar along its foot.
 */
export function AuditSideSwitch({ side, onChange }: { side: AuditSide; onChange: (side: AuditSide) => void }) {
  const t = useTranslations("admin.audit");
  return (
    <div role="tablist" aria-label={t("sideLabel")} className="grid grid-cols-2 gap-3">
      {AUDIT_SIDES.map((option) => {
        const active = option === side;
        const Icon = SIDE_ICONS[option];
        return (
          <button
            key={option} type="button" role="tab" aria-selected={active} onClick={() => onChange(option)}
            className={`press group relative flex min-w-0 items-start gap-3 overflow-hidden rounded-card border p-3 text-start shadow-soft transition-[border-color,background-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange md:p-4 ${
              active ? "border-orange bg-orange-soft/50" : "border-line bg-surface hover:border-orange/50"
            }`}
          >
            <span
              aria-hidden="true"
              className={`flex size-10 shrink-0 items-center justify-center rounded-[12px] transition-colors duration-200 md:size-11 ${
                active ? "bg-orange text-on-orange" : "bg-sunken text-ink-muted group-hover:text-orange-text"
              }`}
            >
              <Icon size={20} />
            </span>
            <span className="flex min-w-0 flex-col gap-1">
              <span className="text-[15px] font-bold text-ink md:text-base">{t(`sides.${option}.title`)}</span>
              <span className="text-xs leading-5 text-ink-muted max-sm:hidden">{t(`sides.${option}.description`)}</span>
            </span>
            <span
              aria-hidden="true"
              className={`absolute inset-x-0 bottom-0 h-[3px] origin-center bg-orange transition-transform duration-300 ${active ? "scale-x-100" : "scale-x-0"}`}
            />
          </button>
        );
      })}
    </div>
  );
}

/** The two records of a side: changes to the data, and sign-in and security events; a segmented control at the head of the filters. */
export function AuditViewTabs({ view, onChange }: { view: AuditView; onChange: (view: AuditView) => void }) {
  const t = useTranslations("admin.audit");
  return (
    <div role="tablist" aria-label={t("viewLabel")} className="flex items-center gap-1 rounded-control border border-line bg-paper p-1 max-sm:w-full">
      {AUDIT_VIEWS.map((option) => {
        const active = option === view;
        const Icon = VIEW_ICONS[option];
        return (
          <button
            key={option} type="button" role="tab" aria-selected={active} onClick={() => onChange(option)}
            className={`inline-flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] px-3 text-[13px] font-bold transition-colors max-sm:flex-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange ${
              active ? "bg-carbon text-on-carbon shadow-soft" : "text-ink-muted hover:text-ink"
            }`}
          >
            <Icon size={15} />
            <span>{t(`views.${option}`)}</span>
          </button>
        );
      })}
    </div>
  );
}
