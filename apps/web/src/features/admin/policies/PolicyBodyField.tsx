"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { BulletListIcon, HeadingIcon } from "@/components/ui/icons";
import { fieldClass } from "@/components/ui/field-class";
import { Button } from "../kit/Button";
import { applyPolicyFormat, type PolicyFormat } from "./policy-format";

/**
 * A policy's body field with an integrated editor header & labeled formatting toolbar (`# ` section heading, `- ` bullet list).
 */
export function PolicyBodyField({
  label,
  name,
  dir,
  value,
  onChange,
  error
}: {
  label: string;
  name: string;
  dir: "rtl" | "ltr";
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
}) {
  const t = useTranslations("admin.policies.toolbar");
  const area = useRef<HTMLTextAreaElement>(null);
  const errorId = `${name}-error`;

  function format(kind: PolicyFormat) {
    const field = area.current;
    if (!field) return;
    const edit = applyPolicyFormat(value, field.selectionStart, field.selectionEnd, kind);
    onChange(edit.text);
    requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(edit.selectionStart, edit.selectionEnd);
    });
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={name} className="text-xs font-bold text-ink">
          {label}
        </label>
        <div role="toolbar" aria-label={t("label", { field: label })} className="flex items-center gap-1.5">
          <Button type="button" size="sm" variant="secondary" icon={HeadingIcon} onClick={() => format("heading")}>
            {t("heading")}
          </Button>
          <Button type="button" size="sm" variant="secondary" icon={BulletListIcon} onClick={() => format("list")}>
            {t("list")}
          </Button>
        </div>
      </div>
      <textarea
        ref={area}
        id={name}
        name={name}
        dir={dir}
        rows={13}
        maxLength={40000}
        required={dir === "rtl"}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={`${fieldClass} h-auto min-h-[280px] resize-y py-3 leading-7`}
      />
      {error ? (
        <span id={errorId} role="alert" className="text-xs font-medium text-error-text">
          {error}
        </span>
      ) : null}
    </div>
  );
}
