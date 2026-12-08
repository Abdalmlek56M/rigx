import type { ComponentType, ReactNode } from "react";
import type { StatusTone } from "./status-badge-rules";

// Soft tinted pills with a hairline of their own colour: the colour says the status without shouting over the content.
const TONES: Record<StatusTone, string> = {
  neutral: "bg-sunken text-ink-muted ring-line",
  success: "bg-success-soft text-success ring-success/25",
  warning: "bg-orange-soft text-orange-text ring-orange/30",
  danger: "bg-error-soft text-error-text ring-error-text/25",
  info: "bg-violet-soft text-violet-text ring-violet/25"
};

interface StatusBadgeProps {
  tone: StatusTone;
  /** A small mark before the word (check, clock, alert). */
  icon?: ComponentType<{ size?: number }>;
  children: ReactNode;
}

/** One pill for every status on the site: order, warranty, request, payment, condition and void invoices. */
export function StatusBadge({ tone, icon: Icon, children }: StatusBadgeProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${TONES[tone]}`}>
      {Icon ? <Icon size={13} /> : null}
      {children}
    </span>
  );
}
