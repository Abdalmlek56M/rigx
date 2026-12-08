import type { ComponentType, ReactNode } from "react";

const TONES = {
  orange: "bg-orange-soft text-orange-text",
  success: "bg-success-soft text-success",
  danger: "bg-error-soft text-error-text",
  warning: "bg-warning-soft text-warning",
  violet: "bg-violet-soft text-violet-text",
  neutral: "bg-sunken text-ink-muted"
} as const;

export type StatTone = keyof typeof TONES;

/**
 * A headline number of an admin screen as a panel: the icon on a tinted tile beside its name, the figure large, a note under it (a
 * comparison, what it counts). `aside` sits at the end of the figure's line (a sparkline). Lifts a little under the pointer.
 */
export function StatCard({ label, value, note, icon: Icon, tone = "orange", aside }: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  icon: ComponentType<{ size?: number }>;
  tone?: StatTone;
  aside?: ReactNode;
}) {
  return (
    <div className="lift flex min-w-0 flex-col justify-between gap-3 rounded-card border border-line bg-surface p-4 shadow-soft">
      <div className="flex items-center gap-2.5">
        <span aria-hidden="true" className={`flex size-10 shrink-0 items-center justify-center rounded-[12px] ${TONES[tone]}`}>
          <Icon size={19} />
        </span>
        <span className="min-w-0 flex-1 text-sm font-bold text-ink">{label}</span>
      </div>
      <div className="flex items-end justify-between gap-3">
        <span className="type-figure min-w-0 truncate text-[26px] leading-none">{value}</span>
        {aside}
      </div>
      {note ? <span className="text-xs font-medium text-ink-muted">{note}</span> : null}
    </div>
  );
}
