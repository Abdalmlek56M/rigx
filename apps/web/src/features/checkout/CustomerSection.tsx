"use client";

import { useTranslations } from "next-intl";
import { TextField } from "@/components/ui/TextField";
import { InfoIcon, UserIcon } from "@/components/ui/icons";
import { FormSection, OptionalPill, useFieldError, type SectionProps } from "./form-parts";

/** Name, mobile (+ WhatsApp tick), optional email with its confirmation; guests can sign in without leaving the page. */
export function CustomerSection({ form, set, errors, showLogin, onLogin, complete }: SectionProps & { showLogin: boolean; onLogin: () => void; complete: boolean }) {
  const t = useTranslations("checkout.customer");
  const error = useFieldError(errors);

  return (
    <FormSection
      step={1}
      icon={UserIcon}
      title={t("title")}
      complete={complete}
      aside={
        showLogin ? (
          <span className="flex items-center gap-2 rounded-full bg-surface py-1 ps-3 pe-1 text-[13px] text-ink-muted ring-1 ring-line">
            {t("haveAccount")}
            <button type="button" onClick={onLogin} className="press h-8 rounded-full bg-orange-soft px-3 text-[13px] font-bold text-orange-text transition-colors hover:bg-orange hover:text-on-orange">
              {t("login")}
            </button>
          </span>
        ) : undefined
      }
    >
      <div className="grid gap-3.5 sm:grid-cols-2">
        <TextField label={t("name")} name="name" value={form.name} onChange={(v) => set("name", v)} autoComplete="name" required error={error("name")} />
        <TextField
          label={t("phone")} name="phone" type="tel" ltr autoComplete="tel" placeholder="01xxxxxxxxx" required
          value={form.phone} onChange={(v) => set("phone", v)} error={error("phone")}
        />
      </div>
      <label className="flex min-h-11 w-fit cursor-pointer items-center gap-2.5 rounded-[12px] bg-sunken px-3 text-sm font-semibold ring-1 ring-line">
        <input
          type="checkbox" checked={form.phoneHasWhatsApp}
          onChange={(event) => {
            const checked = event.target.checked;
            set("phoneHasWhatsApp", checked);
            if (checked) set("whatsAppNumber", "");
          }}
          className="h-[18px] w-[18px] accent-orange"
        />
        {t("whatsApp")}
      </label>
      {form.phoneHasWhatsApp ? null : (
        <div className="grid gap-3.5 sm:grid-cols-2">
          <TextField
            label={t("whatsAppNumber")} labelEnd={<OptionalPill />} name="whatsAppNumber" type="tel" inputMode="tel"
            ltr autoComplete="tel" placeholder="01xxxxxxxxx" value={form.whatsAppNumber}
            onChange={(v) => set("whatsAppNumber", v)} error={error("whatsAppNumber")}
          />
        </div>
      )}
      <div className="grid gap-3.5 sm:grid-cols-2">
        <TextField
          label={t("email")} labelEnd={<OptionalPill />} name="email" type="email" ltr autoComplete="email"
          value={form.email} onChange={(v) => set("email", v)}
        />
        {form.email.trim() ? (
          <TextField
            label={t("emailConfirm")} name="emailConfirm" type="email" ltr autoComplete="off"
            value={form.emailConfirm} onChange={(v) => set("emailConfirm", v)} error={error("emailConfirm")}
          />
        ) : null}
      </div>
      <p className="m-0 flex items-center gap-2 rounded-[12px] bg-sunken/70 px-3 py-2 text-[13px] text-ink-muted">
        <span aria-hidden="true" className="flex text-orange-text"><InfoIcon size={14} /></span>
        {t("note")}
      </p>
    </FormSection>
  );
}
