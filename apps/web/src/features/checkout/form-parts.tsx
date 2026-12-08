"use client";

import { useId, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { ButtonIcon } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/icons";
import type { CheckoutFormState, FieldKey } from "./checkout-request";

export type SetField = <K extends keyof CheckoutFormState>(key: K, value: CheckoutFormState[K]) => void;

export interface SectionProps {
  form: CheckoutFormState;
  set: SetField;
  errors: readonly FieldKey[];
}

/** The message for a flagged field, or `null` when the field is fine. */
export function useFieldError(errors: readonly FieldKey[]): (key: FieldKey) => string | null {
  const t = useTranslations("checkout.errors");
  return (key) => (errors.includes(key) ? t(key) : null);
}

/** "اختياري" as a quiet pill after a label, not inline text. */
export function OptionalPill() {
  const t = useTranslations("checkout");
  return <span className="rounded-full bg-sunken px-2 py-0.5 font-sans text-[11px] font-semibold text-ink-muted ring-1 ring-line">{t("optional")}</span>;
}

/**
 * One numbered checkout section, ERP-form style: a head band with the step number, a flame icon tile (a green tick once the
 * section is complete), the title and an optional action, then the fields on the card body. The admin POS reuses it without
 * a number or icon.
 */
export function FormSection({ step, icon: Icon, title, badge, hint, aside, complete = false, children }: {
  step?: number;
  icon?: ButtonIcon;
  title: string;
  /** A pill after the section title (for example "اختياري"). */
  badge?: ReactNode;
  hint?: string;
  aside?: ReactNode;
  /** Every required field of the section is filled in. */
  complete?: boolean;
  children: ReactNode;
}) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="overflow-hidden rounded-panel border border-line bg-surface shadow-soft">
      <header className="flex flex-wrap items-center gap-3 border-b border-line bg-sunken/60 px-4 py-3 md:px-5">
        {Icon ? (
          <span className="relative shrink-0">
            <span
              aria-hidden="true"
              className={`flex size-10 items-center justify-center rounded-[13px] transition-colors ${complete ? "bg-success-soft text-success-text ring-1 ring-success/30" : "bg-flame text-white shadow-[0_10px_22px_-12px_var(--orange-glow)]"}`}
            >
              <Icon size={19} />
            </span>
            {complete ? (
              <span aria-hidden="true" className="absolute -end-1 -bottom-1 flex size-[18px] items-center justify-center rounded-full bg-success text-white ring-2 ring-surface">
                <CheckIcon size={11} />
              </span>
            ) : null}
          </span>
        ) : null}
        <span className="flex min-w-0 flex-1 flex-col">
          {step ? <span aria-hidden="true" className="font-mono text-[11px] font-bold tabular-nums text-orange-text">{String(step).padStart(2, "0")}</span> : null}
          <h2 id={titleId} className="m-0 flex flex-wrap items-center gap-2 type-section-title">
            {title}
            {badge}
          </h2>
          {hint ? <p className="m-0 text-[13px] text-ink-muted">{hint}</p> : null}
        </span>
        {aside ? <div className="max-sm:w-full sm:ms-auto">{aside}</div> : null}
      </header>
      <div className="flex flex-col gap-4 p-4 md:p-5">{children}</div>
    </section>
  );
}

export function FieldAlert({ children }: { children: ReactNode }) {
  return children ? <p role="alert" className="m-0 text-xs text-error-text">{children}</p> : null;
}

interface ChipRadioProps {
  name: string;
  label: string;
  selected: boolean;
  onSelect: () => void;
  /** Optional groups let a second click clear the choice. */
  onClear?: () => void;
}

/** A pill that is a real radio input underneath (keyboard and screen readers work as for any radio group). */
export function ChipRadio({ name, label, selected, onSelect, onClear }: ChipRadioProps) {
  return (
    <label className="relative flex min-h-11 cursor-pointer items-center">
      <input
        type="radio"
        name={name}
        checked={selected}
        readOnly
        onClick={() => (selected && onClear ? onClear() : onSelect())}
        className="peer sr-only"
      />
      <span className="flex min-h-11 items-center rounded-full border border-input-line bg-surface px-4 text-sm transition-colors duration-150 peer-checked:border-transparent peer-checked:bg-flame peer-checked:font-bold peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-orange motion-reduce:transition-none">
        {label}
      </span>
    </label>
  );
}
